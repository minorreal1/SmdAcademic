/** Only records approved for public release may be added here.
 * Future sync must validate approval, origin, identifiers, rights and deadline
 * before updating this dataset. Never ingest draft or pending IG posts.
 * Dates use YYYY-MM-DD if the organizer did not specify a time; otherwise
 * include the source timezone, e.g. 2027-02-14T17:00:00+07:00.
 * Website approval is independent from Instagram post approval. The approval
 * record itself (reviewer identity/message) must not be embedded in public code.
 */
export type ActivityGrade = "ม.1" | "ม.2" | "ม.3" | "ม.4" | "ม.5" | "ม.6";
export type ActivityCategory = "การแข่งขัน" | "ค่าย" | "ทุนการศึกษา" | "กิจกรรมวิชาการ" | "อื่น ๆ";
export type ActivityDiscipline = "วิทยาศาสตร์และคณิตศาสตร์" | "แพทยศาสตร์และสุขภาพ" | "เทคโนโลยีและวิศวกรรม" | "ภาษาและมนุษยศาสตร์" | "สังคมศาสตร์" | "ธุรกิจและเศรษฐศาสตร์" | "ศิลปะและการออกแบบ" | "สหวิทยาการ";
export interface ApprovedActivity {
  id: string;
  title: string;
  organizer: string;
  description: string;
  category: ActivityCategory;
  discipline: ActivityDiscipline;
  grades: ActivityGrade[];
  deadline?: string;
  officialUrl: string;
  announcementUrl?: string; // Organizer-provided announcement, if separately available
  sourceUrl?: string; // Supporting announcement used to confirm the facts
  sourceNote?: string;
  lastCheckedOn: string; // Bangkok YYYY-MM-DD, date of fact check
  registrationState: "unverified"; // No live seat/registration status claimed
  deadlineNote?: string;
  eventWhen?: string;
  place?: string;
  instagramUrl?: string;
  websiteApprovedAt: string;
  publishedAt: string;
  status: "published";
}
export const approvedActivities: ApprovedActivity[] = [
  {
    "id": "narit-kyc3-2027",
    "title": "ค่ายเยาวชนคนดูดาวเมืองหมอแคน แดนไดโนเสาร์ ปีที่ 3 (KYC#3)",
    "organizer": "หอดูดาวเฉลิมพระเกียรติ 7 รอบ พระชนมพรรษา ขอนแก่น (NARIT)",
    "description": "ค่ายดาราศาสตร์ 3 วัน 2 คืน ฝึกใช้กล้องโทรทรรศน์ สังเกตท้องฟ้า และเรียนรู้การขุดค้นไดโนเสาร์ที่ภูเวียง สำหรับ ม.3–6 รับ 50 คน ค่าร่วมค่าย 300 บาทหลังประกาศผลคัดเลือก",
    "category": "ค่าย",
    "discipline": "วิทยาศาสตร์และคณิตศาสตร์",
    "grades": [
      "ม.3",
      "ม.4",
      "ม.5",
      "ม.6"
    ],
    "deadline": "2026-12-30T23:59:00+07:00",
    "eventWhen": "27–29 มกราคม 2570",
    "place": "หอดูดาวฯ ขอนแก่น และอุทยานแห่งชาติภูเวียง",
    "officialUrl": "https://forms.gle/Ee6BUrz7oikMDNd76",
    "announcementUrl": "https://bit.ly/Schedule_KYC3",
    "sourceUrl": "https://www.camphub.in.th/kyc3-khon-kaen-astronomy-dinosaur-camp/",
    "sourceNote": "กำหนดการอ้างอิงประกาศที่ผู้จัดส่งให้ CAMPHUB และลิงก์เอกสารกำหนดการของค่าย ยังไม่ได้ยืนยันสถานะการรับสมัครแบบสดจากแบบฟอร์ม",
    "lastCheckedOn": "2026-12-24",
    "registrationState": "unverified",
    "status": "published",
    "websiteApprovedAt": "2026-12-24T10:59:08+07:00",
    "publishedAt": "2026-12-24T10:59:08+07:00"
  },
  {
    "id": "kmids-medtech-2027",
    "title": "KMIDS Hackathon 2027: MedTech & Digital Health",
    "organizer": "KMIDS Community Services และ Student Council",
    "description": "แข่งขันออกแบบโครงการเทคโนโลยีด้านการแพทย์และสุขภาพ ทีม 2–4 คน ใช้ภาษาอังกฤษ ส่งผลงานรอบแรกทางออนไลน์ ค่าสมัคร 599 บาทต่อทีม รับสูงสุด 150 ทีม",
    "category": "การแข่งขัน",
    "discipline": "แพทยศาสตร์และสุขภาพ",
    "grades": [
      "ม.3",
      "ม.4",
      "ม.5",
      "ม.6"
    ],
    "deadline": "2027-02-14T17:00:00+07:00",
    "deadlineNote": "อาจปิดก่อนกำหนดเมื่อเต็ม",
    "eventWhen": "รอบชิงชนะเลิศ 20–21 มีนาคม 2570",
    "place": "รอบแรกออนไลน์ · รอบชิง KMIDS ลาดกระบัง กรุงเทพฯ",
    "officialUrl": "https://www.kmidshackportal.com/register/external",
    "announcementUrl": "https://www.kmidshackportal.com/rules",
    "sourceUrl": "https://www.camphub.in.th/kmids-hackathon-2027-medtech-digital-health/",
    "sourceNote": "กำหนดการและคุณสมบัติอ้างอิงประกาศที่ผู้จัดส่งให้ CAMPHUB ยังไม่ได้ยืนยันจำนวนที่ว่างหรือสถานะการเปิดรับจากระบบสมัคร",
    "lastCheckedOn": "2026-12-24",
    "registrationState": "unverified",
    "status": "published",
    "websiteApprovedAt": "2026-12-24T10:59:08+07:00",
    "publishedAt": "2026-12-24T10:59:08+07:00"
  },
  {
    "id": "spip-hack-2027",
    "title": "SPIP Hack 2027: City of Tomorrow",
    "organizer": "SPIP Hack 2027 Organising Committee",
    "description": "แข่งขันออกแบบนวัตกรรมสำหรับเมืองแห่งอนาคต ทีม 2–4 คน ใช้ภาษาอังกฤษ ส่งแนวคิดรอบ Pre-Hack ออนไลน์ ไม่ต้องมีต้นแบบที่เสร็จแล้ว ค่าสมัคร 300 บาทต่อทีม",
    "category": "การแข่งขัน",
    "discipline": "เทคโนโลยีและวิศวกรรม",
    "grades": [
      "ม.2",
      "ม.3",
      "ม.4",
      "ม.5",
      "ม.6"
    ],
    "deadline": "2027-02-14T23:59:00+07:00",
    "eventWhen": "รอบชิงชนะเลิศ 13–14 มีนาคม 2570",
    "place": "รอบแรกออนไลน์ · รอบชิงโรงเรียน SPIP กรุงเทพฯ",
    "officialUrl": "https://hackathon.spip.in.th/timeline.html",
    "announcementUrl": "https://www.spip.in.th/reimagining-the-city-of-tomorrow-spip-hack-2027-is-coming/",
    "sourceUrl": "https://hackathon.spip.in.th/timeline.html",
    "sourceNote": "กำหนดการอ้างอิงเว็บไซต์ทางการของการแข่งขันและประกาศโรงเรียน SPIP ยังไม่ได้ยืนยันสถานะการรับสมัครแบบสด",
    "lastCheckedOn": "2026-12-24",
    "registrationState": "unverified",
    "status": "published",
    "websiteApprovedAt": "2026-12-24T10:59:08+07:00",
    "publishedAt": "2026-12-24T10:59:08+07:00"
  },
  {
    "id": "kku-pre-engineering-2569-term3",
    "title": "KKU Pre-Engineering ภาคการศึกษาพิเศษ 3/2569",
    "organizer": "ศูนย์นวัตกรรมและบริการวิศวกรรม คณะวิศวกรรมศาสตร์ มหาวิทยาลัยขอนแก่น",
    "description": "หลักสูตรเตรียมวิศวกรรมศาสตร์สำหรับนักเรียน ม.4–6 เรียนรู้รายวิชาของคณะและแนวทางการเรียนต่อ รายวิชา ค่าเรียน และเงื่อนไขสะสมหน่วยกิตให้ตรวจจากผู้จัดก่อนลงทะเบียน",
    "category": "กิจกรรมวิชาการ",
    "discipline": "เทคโนโลยีและวิศวกรรม",
    "grades": [
      "ม.4",
      "ม.5",
      "ม.6"
    ],
    "deadline": "2027-03-02",
    "eventWhen": "ปฐมนิเทศ 8 มีนาคม 2570",
    "place": "มหาวิทยาลัยขอนแก่น",
    "officialUrl": "https://kku.world/aqa2y3",
    "sourceUrl": "https://www.camphub.in.th/kku-pre-engineering-2569/",
    "sourceNote": "กำหนดการอ้างอิงประกาศที่ผู้จัดส่งให้ CAMPHUB ไม่ระบุเวลาปิดรับสมัคร ยังไม่ได้ยืนยันสถานะของแบบลงทะเบียนแบบสด",
    "lastCheckedOn": "2026-12-24",
    "registrationState": "unverified",
    "status": "published",
    "websiteApprovedAt": "2026-12-24T10:59:08+07:00",
    "publishedAt": "2026-12-24T10:59:08+07:00"
  }
];
