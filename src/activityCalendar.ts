import type { ApprovedActivity } from './data/activities';

export const BANGKOK = "Asia/Bangkok";
function dateParts(ms: number) {
  const parts = new Intl.DateTimeFormat("en-CA", {timeZone:BANGKOK,year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(ms);
  return Object.fromEntries(parts.filter(p=>p.type!=="literal").map(p=>[p.type,p.value]));
}
export function dateKey(ms: number): string {
  const p=dateParts(ms); return `${p.year}-${p.month}-${p.day}`;
}
export function validDateKey(key: string): boolean {
  if(!/^\d{4}-\d{2}-\d{2}$/.test(key)) return false;
  const t=Date.parse(key+"T12:00:00+07:00");
  return Number.isFinite(t)&&dateKey(t)===key;
}
export function deadlineInfo(value?:string): {key:string; sortTime:number; timed:boolean}|null {
  if(!value)return null;
  if(validDateKey(value))return {key:value,sortTime:Date.parse(value+"T23:59:59.999+07:00"),timed:false};
  if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})$/.test(value)||!validDateKey(value.slice(0,10)))return null;
  const t=Date.parse(value);return Number.isFinite(t)?{key:dateKey(t),sortTime:t,timed:true}:null;
}
export function dateText(key:string) {
  return new Intl.DateTimeFormat("th-TH",{timeZone:BANGKOK,day:"numeric",month:"long",year:"numeric"}).format(Date.parse(key+"T12:00:00+07:00"));
}
export function deadlineLabel(value?:string) {
  const d=deadlineInfo(value); if(!d)return "ยังไม่ระบุวัน";
  if(!d.timed)return dateText(d.key)+" · ไม่ระบุเวลา";
  return dateText(d.key)+" · "+new Intl.DateTimeFormat("th-TH",{timeZone:BANGKOK,hour:"2-digit",minute:"2-digit",hour12:false}).format(d.sortTime)+" น.";
}
export function deadlineStatus(value: string|undefined, now: number): "unknown"|"upcoming"|"today"|"closed" {
  const d=deadlineInfo(value); if(!d)return "unknown"; if(d.sortTime<now)return "closed"; return d.key===dateKey(now)?"today":"upcoming";
}
export function monthMove(key:string, delta:number):string {
  const [y,m]=key.split("-").map(Number);
  const date=new Date(Date.UTC(y,m-1+delta,1,12));
  return date.toISOString().slice(0,7);
}
export function monthCells(month:string):(string|null)[] {
  const [y,m]=month.split("-").map(Number);
  const start=(new Date(Date.UTC(y,m-1,1)).getUTCDay()+6)%7;
  const length=new Date(Date.UTC(y,m,0)).getUTCDate();
  const cells:(string|null)[]=Array(start).fill(null);
  for(let d=1;d<=length;d++)cells.push(month+"-"+String(d).padStart(2,"0"));
  while(cells.length%7)cells.push(null);
  return cells;
}
export function validHttps(value?:string):string|undefined {
  if(!value)return undefined;try{const u=new URL(value);return u.protocol==="https:"&&!u.username&&!u.password?u.href:undefined;}catch{return undefined;}
}
export function igPostUrl(value?:string):string|undefined {
  const url=validHttps(value);if(!url)return undefined;
  const u=new URL(url);return /^(www\.)?instagram\.com$/.test(u.hostname)&&/^\/(?:p|reel)\/[A-Za-z0-9_-]+\/?$/.test(u.pathname)?u.href:undefined;
}
export function activityRoute(id:string):string {return "#activities?id="+encodeURIComponent(id);}
export function currentActivityId(hash=location.hash):string|null {
  if(hash.split("?")[0]!=="#activities")return null;
  return new URLSearchParams(hash.split("?")[1]||"").get("id");
}
// Duplicate IDs and malformed source URLs are rejected. Future approval/publication dates are never shown.
export function releaseActivities(rows:ApprovedActivity[],now:number):ApprovedActivity[] {
  const counts=new Map<string,number>();
  rows.forEach(a=>counts.set(a.id,(counts.get(a.id)||0)+1));
  return rows.filter(a=>{
    const approved=Date.parse(a.websiteApprovedAt||"");
    const published=Date.parse(a.publishedAt);
    if(a.status!=="published"||!/^[a-zA-Z0-9_-]+$/.test(a.id)||counts.get(a.id)!==1||!validHttps(a.officialUrl)||!validDateKey(a.lastCheckedOn)||a.lastCheckedOn>dateKey(now)||a.registrationState!=="unverified"||!Number.isFinite(approved)||approved>now||!Number.isFinite(published)||published>now||approved>published||(a.deadline&&!deadlineInfo(a.deadline)))return false;
    return true;
  });
}
export function chronological(a:ApprovedActivity,b:ApprovedActivity):number {
  return (deadlineInfo(a.deadline)?.sortTime??Infinity)-(deadlineInfo(b.deadline)?.sortTime??Infinity)||a.id.localeCompare(b.id);
}
