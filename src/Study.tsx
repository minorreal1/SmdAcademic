import React,{useState} from "react";
import {sourceLinks} from "./data/sourceLinks";
import {examCatalog} from "./data/examCatalog";
import {ArrowUpRight,Printer} from "lucide-react";
import "./study.css";

const paths=[
 {title:"NETSAT",steps:[
 ["review-s51","ตรวจรอบสอบก่อนอ่าน","ถ้าสอบรูปแบบเดิม เปิดวิชาที่จะสอบแล้วจดหัวข้อที่ยังไม่มั่นใจไว้ 3 เรื่อง"],
 ["review-s52","เช็กความเปลี่ยนแปลงรอบ 2/2570","ใช้หน้านี้เมื่อเตรียมรอบ 2/2570 เท่านั้น เทียบชื่อวิชาและรูปแบบกับรอบที่สมัคร"],
 ["review-s01","ปิดช่องว่างทีละบท","เลือกชั้นและบทที่ตรงกับหัวข้อแรก ดูตัวอย่างแล้วปิดวิดีโอลองอธิบายด้วยคำของตัวเอง"]]},
 {title:"A-Level คณิต 1",steps:[
 ["official-alevel-math1-blueprint","อ่านโครงสร้างก่อนจับเวลา","เลือกโจทย์ตัวอย่างหนึ่งข้อ ปิดเฉลยไว้แล้วเขียนว่าต้องหาอะไรและโจทย์ให้ข้อมูลใดบ้าง"],
 ["review-s01","ย้อนดูแนวคิดที่ติด","หาบทเรียนคณิตศาสตร์ตามระดับชั้น ลองทำโจทย์เดิมอีกครั้งโดยไม่เปิดวิธีทำ"],
 ["review-s55","ฝึกอ่านโจทย์จากสถานการณ์","เลือกโจทย์คณิตศาสตร์ PISA แล้วแยกข้อมูลที่จำเป็นออกจากบริบท ใช้ฝึกตีความเพิ่มเติม รูปแบบต่างจาก A-Level"]]},
 {title:"ภาษาอังกฤษ",steps:[
 ["review-s14","จับหลักจากบทสนทนา","เลือกหัวข้อไวยากรณ์ B1–B2 ดูคลิปหนึ่งเรื่องแล้วเขียนตัวอย่างใหม่สองประโยค"],
 ["review-s26","ลองใช้กับโจทย์ใหม่","กรองตามทักษะ ระดับ และเวลาที่มี ทำกิจกรรมหนึ่งชุดแล้วอธิบายข้อที่ผิด"]]},
 {title:"สอวน.",steps:[
 ["official-posn-archive","เลือกวิชาและปี","เปิดโจทย์จากมูลนิธิ ลองทำหนึ่งข้อแล้วทำเครื่องหมายตรงขั้นที่เริ่มไม่แน่ใจ"],
 ["review-s01","กลับไปทบทวนพื้นฐาน","หาบทเรียนที่เกี่ยวข้องแล้วลองแก้ข้อเดิมด้วยวิธีใหม่ เปรียบเทียบว่าขั้นไหนเปลี่ยนไป"]]}
];
const pages=[
 ["ปก","ระบุโครงการและคณะที่สมัครให้ตรงประกาศ ลองย่อเป็นภาพเล็กแล้วยังอ่านชื่อโครงการได้ไหม"],
 ["ประวัติ","เลือกทักษะที่มีหลักฐานรองรับ เช่น ทักษะการสื่อสารที่ใช้ตอนสอนน้อง แล้วบอกว่าจะเห็นหลักฐานที่หน้าใด"],
 ["ผลการเรียน","ตรวจชื่อเอกสารและอายุคะแนนกับประกาศรอบจริง แยกไฟล์สำหรับยื่นออกจากสำเนาที่จะให้เพื่อนดู"],
 ["เหตุผลที่เลือกเรียน","เริ่มจากเหตุการณ์หนึ่งที่เปลี่ยนมุมมอง เล่าว่าหลังจากนั้นคุณลงมือทำอะไร และอยากเรียนรู้อะไรต่อ"],
 ["ประสบการณ์ในโรงพยาบาล","แยกสิ่งที่สังเกตจากสิ่งที่ได้รับมอบหมาย งดภาพผู้ป่วย ชื่อ เลขเวชระเบียน และรายละเอียดที่เชื่อมถึงบุคคลได้"],
 ["ผลงานวิชาการ","เลือกหนึ่งปัญหาที่เคยแก้ อธิบายวิธีคิดและสิ่งที่ปรับหลังได้รับคำแนะนำ"],
 ["ค่ายและการเรียนรู้นอกห้อง","จับคู่กิจกรรมที่ต่อยอดกัน แล้วอธิบายว่าได้นำทักษะจากครั้งแรกไปใช้อย่างไร"],
 ["หลักฐานและรางวัล","วางหลักฐานถัดจากข้อความที่ต้องการยืนยัน ระบุระดับการแข่งขันและบทบาทตามจริง"],
 ["จิตอาสา","เริ่มจากความต้องการของผู้รับประโยชน์ ระบุสิ่งที่ทำ ผลที่เห็น และสิ่งที่ยังประเมินไม่ได้"],
 ["ทำงานเป็นทีม","เลือกช่วงที่ทีมเห็นต่าง อธิบายข้อเสนอของคุณ วิธีตัดสินใจร่วมกัน และผลที่เกิดขึ้น"],
 ["โครงงาน","เรียงคำถาม วิธีศึกษา ผล และข้อจำกัด กำกับให้ชัดว่าส่วนไหนทำเอง ส่วนไหนเป็นงานของทีม"],
 ["ตรวจฉบับส่ง","ตรวจจำนวนหน้า ขนาดไฟล์ และลิงก์ตามประกาศ เปิดไฟล์บนมือถืออีกครั้งก่อนส่ง เก็บฉบับเผยแพร่แยกจากฉบับจริง"]
];
function useChecks(key:string){
 const [done,set]=useState<string[]>(()=>{try{const a=JSON.parse(localStorage.getItem(key)||"[]");return Array.isArray(a)?a:[]}catch{return []}});
 const [temporary,warn]=useState(false);
 function toggle(id:string){
  const next=done.includes(id)?done.filter(x=>x!==id):[...done,id];
  set(next);try{localStorage.setItem(key,JSON.stringify(next))}catch{warn(true)}
 }
 return {done,toggle,temporary}
}
export function Study({portfolio=false}:{portfolio?:boolean}){
 const [choice,select]=useState(0);
 const {done,toggle,temporary}=useChecks(portfolio?"smd-port-v1":"smd-steps-v1");
 const rows=portfolio?pages.map(([title,task],i)=>({title,task,id:"page"+i,source:undefined})):paths[choice].steps.map(([key,title,task])=>({title,task,id:choice+"-"+key,source:[...examCatalog,...sourceLinks].find(x=>x.id===key)}));
 const count=rows.filter(x=>done.includes(x.id)).length;
 return <section className="study">
 {portfolio?<button className="text-button" onClick={()=>window.print()}><Printer size={18}/> พิมพ์แผนพร้อมสถานะ</button>:<>
 <h2>เริ่มอ่านตามเป้าหมาย</h2>
 <div className="filter-options">{paths.map((p,i)=><button key={p.title} className="filter-chip" aria-pressed={choice===i} onClick={()=>select(i)}>{p.title}</button>)}</div></>}
 <p role="status">ทำแล้ว {count} จาก {rows.length} · {temporary?"เก็บได้ถึงตอนปิดหน้านี้":"บันทึกในเบราว์เซอร์นี้"}</p>
 {rows.map(({id,title,task,source},i)=><article key={id}>
 <label><input type="checkbox" checked={done.includes(id)} onChange={()=>toggle(id)}/>{portfolio?"หน้า "+(i+1)+" · ":""}{title}</label>
 <p>{task}</p>{source&&<a className="text-button" target="_blank" rel="noopener noreferrer" href={source.url}>{source.title}<ArrowUpRight size={16}/></a>}
 </article>)}
 </section>
}
