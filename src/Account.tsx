import {useState,useEffect,useRef,type FormEvent} from "react";
import {X,Cloud,ShieldCheck,ArrowRight} from "lucide-react";
import "./account.css";

type Member={id:string;username:string;createdAt:string;sessionCount:number};
type Session={user:{id:string;username:string;isAdmin:boolean}|null;bookmarks?:string[]};
type Props={onClose:()=>void;saved:string[];onSaved:(ids:string[])=>void};
const groups=[["exam:","ข้อสอบ"],["source:","แหล่งเรียนรู้"],["activity:","กิจกรรม"]];

export default function Account({onClose,saved,onSaved}:Props){
  const modal=useRef<HTMLDialogElement>(null);
  const active=useRef<AbortController|null>(null);
  const [session,setSession]=useState<Session>();
  const [members,setMembers]=useState<Member[]>();
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const [signup,setSignup]=useState(false);
  const [confirm,setConfirm]=useState<"merge"|"replace"|Member>();
  const user=session?.user,remote=session?.bookmarks??[];
  const local=[...new Set(saved)],merged=[...new Set([...local,...remote])];
  const differs=merged.length!==local.length||merged.length!==remote.length;

  async function request(action?:string,fields:Record<string,unknown>={}){
    if(active.current)return;
    const controller=new AbortController();
    active.current=controller;
    const timeout=window.setTimeout(()=>controller.abort(),15000);
    setBusy(true);setError("");setNotice("");setConfirm(undefined);
    try{
      const response=await fetch("/api/account",{
        method:action?"POST":"GET",cache:"no-store",credentials:"same-origin",signal:controller.signal,
        headers:action?{"Content-Type":"application/json"}:{},
        body:action?JSON.stringify({action,userId:user?.id,...fields}):undefined
      });
      if(active.current!==controller)return;
      if(!response.headers.get("content-type")?.includes("application/json")||response.status>=500){
        setError("ระบบบัญชียังไม่พร้อมใช้งาน คุณยังบันทึกรายการในเครื่องนี้ได้");return;
      }
      const data=await response.json();
      if(active.current!==controller)return;
      if(!response.ok){
        if([401,403].includes(response.status)){setSession({user:null});setMembers(undefined)}
        setError(typeof data.error==="string"&&data.error.length<180?data.error:"ทำรายการไม่สำเร็จ กรุณาลองอีกครั้ง");return;
      }
      if(action==="users"||action==="revoke"){
        if(!Array.isArray(data.users))throw new Error();
        setMembers(data.users);
        if(action==="revoke")setNotice("สิ้นสุดเซสชันแล้ว");
        return;
      }
      if(data.user!==null&&(!data.user?.id||!Array.isArray(data.bookmarks)))throw new Error();
      setSession(data);setMembers(undefined);
      if(action==="bookmarks"&&user&&data.user?.id===user.id){onSaved(data.bookmarks);setNotice("อัปเดตรายการแล้ว")}
      if(action==="logout"){setSignup(false);setNotice("ออกจากระบบแล้ว รายการในเครื่องยังอยู่ในเบราว์เซอร์นี้")}
    }catch{
      if(active.current===controller)setError("ติดต่อระบบบัญชีไม่ได้ กรุณาตรวจสอบการเชื่อมต่อแล้วโหลดใหม่");
    }finally{
      window.clearTimeout(timeout);
      if(active.current===controller){active.current=null;setBusy(false)}
    }
  }

  useEffect(()=>{
    const dialog=modal.current!;
    dialog.showModal();void request();
    return ()=>{active.current?.abort();active.current=null;dialog.close()};
  },[]);

  function authenticate(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    const form=new FormData(event.currentTarget);
    void request(signup?"signup":"login",{username:form.get("username"),password:form.get("password")});
  }
  function apply(){
    if(!confirm||!user)return;
    if(typeof confirm==="object")void request("revoke",{id:confirm.id});
    else void request("bookmarks",{previous:remote,bookmarks:confirm==="merge"?merged:local});
  }

  return <dialog ref={modal} className="smd-profile" aria-labelledby="account-title"
    onCancel={e=>{e.preventDefault();if(confirm)setConfirm(undefined);else onClose()}}>
    <header>
      <h2 id="account-title">{members?"จัดการสมาชิก":user?user.username:"บัญชีของฉัน"}</h2>
      <button aria-label="ปิดหน้าบัญชี" onClick={onClose}><X size={20}/></button>
    </header>
    <div role="status">{busy?"กำลังติดต่อระบบ…":notice}</div>
    {error&&<div className="profile-error"><p role="alert">{error}</p>
      <button disabled={busy} onClick={()=>request()}>โหลดใหม่</button></div>}
    {confirm?<section>
      <p>{typeof confirm==="object"
        ?<>ออกจากระบบทุกอุปกรณ์ของ <strong>{confirm.username}</strong> หรือไม่? เจ้าของบัญชียังเข้าสู่ระบบใหม่ได้</>
        :confirm==="merge"
        ?<>รวมเป็น <strong>{merged.length} รายการ</strong> ทั้งในบัญชีและเครื่องนี้ รายการจะยังอยู่ในเครื่องหลังออกจากระบบ</>
        :<>ใช้ {local.length} รายการในเครื่องแทนรายการในบัญชีของ <strong>{user?.username}</strong> ระบบจะลบ {merged.length-local.length} รายการที่มีเฉพาะในบัญชี</>}</p>
      <button autoFocus onClick={()=>setConfirm(undefined)}>ยกเลิก</button>
      <button className="profile-primary" onClick={apply}>ยืนยัน</button>
    </section>:members?<section>
      <button disabled={busy} onClick={()=>{setMembers(undefined);setNotice("")}}>กลับไปยังบัญชี</button>
      <p>สมาชิกใหม่ล่าสุด สูงสุด 100 คน</p>
      <ul>{members.map(m=><li key={m.id}><div><strong>{m.username}</strong>
        <p>{new Date(m.createdAt).toLocaleDateString("th-TH")} · {m.sessionCount} เซสชัน</p></div>
        {m.id!==user?.id&&m.sessionCount>0&&<button disabled={busy} aria-label={"สิ้นสุดเซสชันของ "+m.username} onClick={()=>setConfirm(m)}>จบเซสชัน</button>}
      </li>)}</ul>
    </section>:<>
      <table>
        <caption>รายการที่บันทึก</caption>
        <thead><tr><th scope="col">หมวด</th><th scope="col">ในเครื่อง</th>{user&&<th scope="col">ในบัญชี</th>}</tr></thead>
        <tbody>{groups.map(([prefix,label])=><tr key={prefix}><th scope="row">{label}</th>
          <td>{local.filter(k=>k.startsWith(prefix)).length}</td>
          {user&&<td>{remote.filter(k=>k.startsWith(prefix)).length}</td>}</tr>)}</tbody>
      </table>
      {user?<section>
        <p>{differs?"เลือกวิธีอัปเดตเมื่อพร้อม ระบบจะไม่ซิงก์อัตโนมัติ":"รายการในเครื่องตรงกับบัญชีแล้ว"}</p>
        {differs&&(merged.length<=500
          ?<button className="profile-primary" disabled={busy} onClick={()=>setConfirm("merge")}><Cloud size={19}/>รวมรายการทั้งสองที่</button>
          :<p>บัญชีเก็บได้สูงสุด 500 รายการ</p>)}
        {merged.length>local.length&&local.length<=500&&<button disabled={busy} onClick={()=>setConfirm("replace")}>ใช้รายการในเครื่องแทนที่ในบัญชี</button>}
        {user.isAdmin&&<button disabled={busy} onClick={()=>request("users")}><ShieldCheck size={19}/>จัดการสมาชิก</button>}
        <button disabled={busy} onClick={()=>request("logout")}>ออกจากระบบ</button>
      </section>:session&&<form key={String(signup)} onSubmit={authenticate}>
        <p>{signup?"สร้างบัญชีเพื่อเก็บรายการไว้ใช้ข้ามเครื่อง":"เข้าสู่ระบบเพื่อเรียกดูรายการจากอุปกรณ์อื่น"}</p>
        <label>ชื่อผู้ใช้
          <input required autoComplete="username" autoCapitalize="none" spellCheck={false} name="username" minLength={3} maxLength={32} pattern="[a-zA-Z0-9_\-]{3,32}" title="ใช้ A–Z, a–z, 0–9, _ หรือ - จำนวน 3–32 ตัว"/>
          {signup&&<small>ใช้ A–Z, a–z, 0–9, _ หรือ - จำนวน 3–32 ตัว</small>}
        </label>
        <label>รหัสผ่าน
          <input required type="password" autoComplete={signup?"new-password":"current-password"} name="password" minLength={12} maxLength={128}/>
          {signup&&<small>ใช้รหัสผ่านยาว 12–128 ตัวอักษร</small>}
        </label>
        <button type="submit" className="profile-primary" disabled={busy}>{signup?"สร้างบัญชี":"เข้าสู่ระบบ"}<ArrowRight size={18}/></button>
        <button type="button" disabled={busy} onClick={()=>{setError("");setNotice("");setSignup(!signup)}}>
          {signup?"มีบัญชีแล้ว เข้าสู่ระบบ":"สร้างบัญชีใหม่"}
        </button>
      </form>}
    </>}
  </dialog>
}
