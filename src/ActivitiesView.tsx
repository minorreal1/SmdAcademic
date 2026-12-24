import React,{useEffect,useMemo,useRef,useState} from "react";
import { ArrowUpRight, Bookmark, CalendarDays, ChevronLeft, ChevronRight, Search, Instagram, X } from "lucide-react";
import { approvedActivities, type ApprovedActivity } from "./data/activities";
import { activityRoute, currentActivityId, dateKey, dateText, deadlineInfo, deadlineLabel, deadlineStatus, monthCells, monthMove, releaseActivities, chronological, validHttps, igPostUrl, BANGKOK } from "./activityCalendar";

const categories=["การแข่งขัน","ค่าย","ทุนการศึกษา","กิจกรรมวิชาการ","อื่น ๆ"];
const disciplines=["วิทยาศาสตร์และคณิตศาสตร์","แพทยศาสตร์และสุขภาพ","เทคโนโลยีและวิศวกรรม","ภาษาและมนุษยศาสตร์","สังคมศาสตร์","ธุรกิจและเศรษฐศาสตร์","ศิลปะและการออกแบบ","สหวิทยาการ"];
const grades=["ม.1","ม.2","ม.3","ม.4","ม.5","ม.6"];
const statusLabels={unknown:"ยังไม่ระบุวัน",upcoming:"ยังไม่ถึงกำหนด",today:"ครบกำหนดวันนี้",closed:"พ้นกำหนดแล้ว"};
const formatMonth=(month:string)=>new Intl.DateTimeFormat("th-TH",{timeZone:BANGKOK,month:"long",year:"numeric"}).format(Date.parse(month+"-15T12:00:00+07:00"));
const keyNorm=(s:string)=>s.normalize("NFKC").toLocaleLowerCase().replace(/[\s._-]/g,"");
type Props={bookmarks:string[],toggleBookmark:(key:string)=>void,records?:ApprovedActivity[]};
export default function ActivitiesView({bookmarks,toggleBookmark,records=approvedActivities}:Props) {
  const [now,setNow]=useState(Date.now);
  useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()),30_000);return()=>clearInterval(timer)},[]);
  const today=dateKey(now);
  const [month,setMonth]=useState(()=>dateKey(Date.now()).slice(0,7));
  const [day,setDay]=useState<string|null>(null);
  const [query,setQuery]=useState("");
  const [grade,setGrade]=useState("All");
  const [category,setCategory]=useState("All");
  const [discipline,setDiscipline]=useState("All");
  const [status,setStatus]=useState("All");
  const [savedOnly,setSavedOnly]=useState(false);
  const [routeId,setRouteId]=useState(()=>currentActivityId());
  useEffect(()=>{const change=()=>setRouteId(currentActivityId()); window.addEventListener("hashchange",change);return()=>window.removeEventListener("hashchange",change)},[]);
  const previousRoute=useRef(routeId);
  useEffect(()=>{if(routeId!==null)document.getElementById("activity-title")?.focus({preventScroll:true});else if(previousRoute.current!==null)document.querySelector<HTMLElement>("#main-content h1")?.focus({preventScroll:true});previousRoute.current=routeId;},[routeId]);
  const released=useMemo(()=>releaseActivities(records,now).sort(chronological),[records,now]);
  const saved=released.filter(a=>bookmarks.includes("activity:"+a.id));
  const filtered=released.filter(a=>{
    const state=deadlineStatus(a.deadline,now);
    return (!savedOnly||bookmarks.includes("activity:"+a.id))&&(grade==="All"||a.grades.some(g=>g===grade))&&(category==="All"||a.category===category)&&(discipline==="All"||a.discipline===discipline)&&(status==="All"||state===status||(status==="open"&&(state==="upcoming"||state==="today")))&&keyNorm([a.title,a.organizer,a.description,a.category,a.discipline,...a.grades].join(" ")).includes(keyNorm(query));
  });
  const selected=day?filtered.filter(a=>deadlineInfo(a.deadline)?.key===day):filtered;
  const next=selected.filter(a=>["today","upcoming"].includes(deadlineStatus(a.deadline,now)));
  const past=selected.filter(a=>deadlineStatus(a.deadline,now)==="closed").sort((a,b)=>chronological(b,a));
  const unknown=selected.filter(a=>deadlineStatus(a.deadline,now)==="unknown");
  const monthRecords=filtered.filter(a=>deadlineInfo(a.deadline)?.key.startsWith(month));
  const dateCounts=new Map<string,number>(); monthRecords.forEach(a=>{let key=deadlineInfo(a.deadline)!.key;dateCounts.set(key,(dateCounts.get(key)||0)+1)});
  const changeMonth=(delta:number)=>{setMonth(v=>monthMove(v,delta));setDay(null)};
  const reset=()=>{setQuery("");setGrade("All");setCategory("All");setDiscipline("All");setStatus("All");setSavedOnly(false);setDay(null)};
  const bookmark=(a:ApprovedActivity)=>{
    const isSaved=bookmarks.includes("activity:"+a.id);
    return <button type="button" className="bookmark-button activity-save" onClick={()=>toggleBookmark("activity:"+a.id)} aria-label={(isSaved?"นำออกจากรายการที่บันทึก: ":"บันทึกกิจกรรม: ")+a.title} aria-pressed={isSaved}><Bookmark size={19} fill={isSaved?"currentColor":"none"} aria-hidden="true"/></button>
  };
  const openLinks=(a:ApprovedActivity)=>{const ig=igPostUrl(a.instagramUrl),source=validHttps(a.sourceUrl),official=validHttps(a.officialUrl),announcement=validHttps(a.announcementUrl);return <div className="activity-actions"><a className="primary-button" href={validHttps(a.officialUrl)} target="_blank" rel="noopener noreferrer">รายละเอียด / สมัครที่ต้นทาง <ArrowUpRight size={17}/></a>{validHttps(a.announcementUrl)&&<a className="secondary-button" href={validHttps(a.announcementUrl)} target="_blank" rel="noopener noreferrer">ประกาศรายละเอียด <ArrowUpRight size={16}/></a>}{source&&source!==official&&source!==announcement&&<a className="secondary-button" href={source} target="_blank" rel="noopener noreferrer">ที่มาข้อมูลกำหนดการ <ArrowUpRight size={16}/></a>}{ig&&<a className="secondary-button" href={ig} target="_blank" rel="noopener noreferrer"><Instagram size={17}/> โพสต์ SMD Academic</a>}</div>};
  const row=(a:ApprovedActivity)=>{
    const d=deadlineInfo(a.deadline),state=deadlineStatus(a.deadline,now);
    return <article key={a.id} className="activity-item"><a className="activity-item-link" href={activityRoute(a.id)}><div className="activity-date-tile" aria-hidden="true">{d?<><strong>{Number(d.key.slice(8))}</strong><span>{new Intl.DateTimeFormat("th-TH",{month:"short",timeZone:BANGKOK}).format(Date.parse(d.key+"T12:00:00+07:00"))}</span></>:<CalendarDays size={22}/>}</div><div className="activity-title-copy"><div className="activity-meta">{a.category} · {a.organizer}</div><h3>{a.title}</h3><p>{deadlineLabel(a.deadline)} · {statusLabels[state]}</p><p className="activity-verification-note">ยังไม่ยืนยันสถานะรับสมัครแบบสด</p></div><ChevronRight size={18} aria-hidden="true"/></a>{bookmark(a)}</article>
  };
  const select=(label:string,value:string,values:string[],change:(s:string)=>void)=><label className="exam-select"><span>{label}</span><select value={value} onChange={e=>change(e.target.value)} aria-label={label}><option value="All">ทั้งหมด</option>{values.map(v=><option key={v} value={v}>{v}</option>)}</select></label>;
  if(routeId!==null){
    const a=released.find(a=>a.id===routeId);
    return <div className="catalog activity-page"><a className="activity-back" href="#activities"><ChevronLeft size={18}/> กลับสู่ปฏิทินกิจกรรม</a>{!a?<div className="activity-detail-surface"><h1 id="activity-title" tabIndex={-1}>ไม่พบกิจกรรมนี้</h1><p>อาจยังไม่เผยแพร่ หรือลิงก์ไม่ถูกต้อง ลองค้นจากปฏิทินกิจกรรม</p></div>:<article className="activity-detail-surface"><div className="activity-detail-top"><span className="eyebrow">{a.category} / {a.discipline}</span>{bookmark(a)}</div><h1 id="activity-title" tabIndex={-1}>{a.title}</h1><p className="activity-organizer">{a.organizer}</p><div className="activity-detail-deadline"><CalendarDays size={24}/><div><span>กำหนดส่ง / รับสมัคร</span><strong>{deadlineLabel(a.deadline)}</strong><span>{statusLabels[deadlineStatus(a.deadline,now)]}{a.deadlineNote?" · "+a.deadlineNote:""}</span></div></div><p className="activity-description">{a.description}</p><dl className="activity-facts"><div><dt>สำหรับนักเรียน</dt><dd>{a.grades.join(" · ")}</dd></div>{a.eventWhen&&<div><dt>วันจัดกิจกรรม</dt><dd>{a.eventWhen}</dd></div>}{a.place&&<div><dt>สถานที่ / รูปแบบ</dt><dd>{a.place}</dd></div>}</dl><div className="activity-source-check"><strong>ตรวจข้อมูลล่าสุด {dateText(a.lastCheckedOn)}</strong><p>{a.sourceNote||"ยังไม่ได้ยืนยันสถานะการรับสมัครแบบสด"}</p></div>{openLinks(a)}<p className="catalog-note">ตรวจเงื่อนไข เวลา และสถานะรับสมัครจากผู้จัดก่อนดำเนินการ เว็บไซต์ SMD ไม่ได้รับสมัครแทนผู้จัด</p></article>}</div>
  }
  return <div className="catalog activity-page page-enter">
    <header className="page-heading"><div className="eyebrow">03 / ACADEMIC ACTIVITIES</div><h1 tabIndex={-1}>Activity Calendar</h1><p>ติดตามกำหนดรับสมัครและส่งผลงาน เก็บกิจกรรมที่สนใจไว้ในเครื่อง แล้วเปิดสมัครจากต้นทาง</p></header>
    <section className="activity-calendar-layout">
      <div className="activity-calendar-glass">
        <div className="activity-calendar-head"><div><span className="eyebrow">กำหนดส่ง / รับสมัคร</span><h2 id="calendar-month" aria-live="polite">{formatMonth(month)}</h2></div><div className="activity-calendar-controls"><button className="icon-button" aria-label="เดือนก่อนหน้า" onClick={()=>changeMonth(-1)}><ChevronLeft size={21}/></button><button className="filter-chip" onClick={()=>{setMonth(today.slice(0,7));setDay(null)}}>วันนี้</button><button className="icon-button" aria-label="เดือนถัดไป" onClick={()=>changeMonth(1)}><ChevronRight size={21}/></button></div></div>
        <div className="activity-week" aria-hidden="true">{["จ","อ","พ","พฤ","ศ","ส","อา"].map(d=><span key={d}>{d}</span>)}</div>
        <div className="activity-days" role="group" aria-label="เลือกวันครบกำหนด">{monthCells(month).map((k,i)=>{if(!k)return <span className="activity-calendar-blank" key={"blank"+i}/>;const n=dateCounts.get(k)||0;return <button className={"activity-calendar-day"+(k===today?" is-today":"")+(n?" has-event":"")} key={k} aria-pressed={k===day} aria-current={k===today?"date":undefined} aria-label={dateText(k)+(k===today?", วันนี้":"")+", "+n+" กิจกรรม"} onClick={()=>setDay(v=>v===k?null:k)}><span>{Number(k.slice(8))}</span><small>{n?n+" รายการ":" "}</small></button>})}</div>
        <div className="activity-calendar-foot"><span><b className="activity-calendar-key"/> {monthRecords.length} กำหนดส่งในเดือนนี้</span><small>เวลาไทย (ICT)</small></div>
      </div>
      <aside className="activity-next">
        <div className="activity-side-head"><span className="eyebrow">NEXT DEADLINES</span><h2>{day?dateText(day):"กำหนดถัดไป"}</h2>{day&&<button className="text-button" onClick={()=>setDay(null)}>ดูทุกวัน</button>}</div>
        {(next.length?next.slice(0,4):day?selected:[]).map(a=><a className="activity-next-row" key={a.id} href={activityRoute(a.id)}><span>{deadlineLabel(a.deadline)}</span><strong>{a.title}</strong><small>{a.organizer}</small></a>)}
        {!next.length&&(!day||!selected.length)&&<div className="activity-side-empty"><CalendarDays size={27}/><p>{day?"ไม่พบกำหนดส่งในวันนี้":"ยังไม่มีกำหนดส่งที่ตรงกับตัวกรอง"}</p>{!released.length&&<a href="https://www.instagram.com/smdacademic/" target="_blank" rel="noopener noreferrer">ติดตาม SMD Academic <ArrowUpRight size={15}/></a>}</div>}
      </aside>
    </section>
    <section className="activity-filter-shell" aria-label="ค้นและกรองกิจกรรมทั้งหมด">
      <div className="search-field"><Search size={20} aria-hidden="true"/><input aria-label="ค้นหากิจกรรมหรือผู้จัด" type="search" placeholder="ค้นหากิจกรรมหรือผู้จัด" value={query} onChange={e=>setQuery(e.target.value)}/>{query&&<button className="icon-button" aria-label="ล้างคำค้นหา" onClick={()=>setQuery("")}><X size={18}/></button>}</div>
      <div className="activity-filter-grid">{select("ระดับชั้น",grade,grades,setGrade)}{select("ประเภทกิจกรรม",category,categories,setCategory)}{select("สาขา",discipline,disciplines,setDiscipline)}<label className="exam-select"><span>กำหนดส่ง</span><select aria-label="กำหนดส่ง" value={status} onChange={e=>setStatus(e.target.value)}><option value="All">ทั้งหมด</option><option value="open">ยังไม่ถึงกำหนด</option><option value="today">ครบกำหนดวันนี้</option><option value="closed">พ้นกำหนดแล้ว</option><option value="unknown">ไม่ระบุวัน</option></select></label></div>
      <div className="activity-filter-foot"><button className="filter-chip" aria-pressed={savedOnly} onClick={()=>setSavedOnly(v=>!v)}><Bookmark size={17} aria-hidden="true"/> ที่บันทึกไว้ ({saved.length})</button><button className="text-button" onClick={reset}>ล้างตัวกรอง</button><small>เฉพาะเบราว์เซอร์นี้</small></div>
    </section>
    <section className="activity-chronological" aria-label="รายการกิจกรรม">
      <div className="section-heading"><div><h2>{day?dateText(day):savedOnly?"กิจกรรมที่บันทึกไว้":"กิจกรรมทั้งหมด"}</h2><p aria-live="polite">{selected.length} กิจกรรม{day?" ในวันที่เลือก":""}</p></div>{day&&<button className="text-button" onClick={()=>setDay(null)}>ยกเลิกเลือกวัน</button>}</div>
      {!selected.length&&<div className="activity-empty-state"><CalendarDays size={34}/><h3>{released.length?"ไม่พบกิจกรรมที่ตรงกัน":"กำลังเตรียมคลังกิจกรรม"}</h3><p>{released.length?"ลองเปลี่ยนวันหรือปรับตัวกรอง":"จะแสดงเฉพาะประกาศที่ผ่านการตรวจสอบและอนุมัติให้เผยแพร่ ยังไม่มีรายการที่เผยแพร่ผ่านคลังนี้"}</p>{released.length?<button className="secondary-button" onClick={reset}>ล้างตัวกรอง</button>:<a className="secondary-button" href="https://www.instagram.com/smdacademic/" target="_blank" rel="noopener noreferrer"><Instagram size={18}/> Instagram SMD Academic</a>}</div>}
      {next.length>0&&<section className="activity-group"><h3>ยังไม่ถึงกำหนด</h3>{next.map(row)}</section>}
      {unknown.length>0&&<section className="activity-group"><h3>ยังไม่ระบุวัน</h3>{unknown.map(row)}</section>}
      {past.length>0&&<section className="activity-group"><h3>พ้นกำหนดแล้ว</h3>{past.map(row)}</section>}
      <p className="catalog-note">กำหนดในปฏิทินเป็นเวลาไทย หากผู้จัดไม่ระบุเวลา จะระบุเพียงวันที่ ยังไม่ได้ยืนยันสถานะรับสมัครแบบสด โปรดตรวจเงื่อนไขจากผู้จัดโดยตรง</p>
    </section>
    <section className="activity-evergreen" aria-label="แหล่งเตรียมสอบแนะนำ"><div className="section-heading"><div><h2>แหล่งเตรียมสอบแนะนำ</h2><p>เปิดดูได้ตามสะดวก ไม่ใช่กิจกรรมที่มีกำหนดสมัคร</p></div></div><div className="activity-evergreen-links"><a className="resource-row" href="https://www.roonpii.com/papers" target="_blank" rel="noopener noreferrer"><div className="resource-copy"><h3>Roonpii คลังข้อสอบเก่า</h3><p>ค้นลิงก์เอกสารจากหลายแหล่ง ตรวจที่มาและสิทธิ์ก่อนนำไปใช้</p></div><ArrowUpRight className="outbound" size={19}/></a><a className="resource-row" href="https://www.mytcas.com/blueprint/" target="_blank" rel="noopener noreferrer"><div className="resource-copy"><h3>myTCAS Blueprint</h3><p>ดูโครงสร้างและตัวอย่างข้อสอบจากผู้จัดสอบโดยตรง</p></div><ArrowUpRight className="outbound" size={19}/></a></div></section>
  </div>
}
