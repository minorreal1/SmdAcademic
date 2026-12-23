import { mathLinks, physicsLinks, chemistryLinks, biologyLinks, englishLinks } from "./externalLinks";

export type ExamFamily = "NETSAT" | "สอวน. (POSN)" | "A-Level" | "O-NET";
export type ExamArtifact = "paper" | "answer-only" | "answer-unspecified" | "solution" | "blueprint" | "sample";
export type ExamScope = "collection" | "year-set" | "individual";
export type ExamOrigin = "official" | "third-party";
export type ExamRights = "link-only" | "authorized";
export interface ExamLink {
  id: string;
  title: string;
  description: string;
  url: string;
  family: ExamFamily;
  subjects: string[];
  year: number | null;
  scope: ExamScope;
  artifacts: ExamArtifact[];
  origin: ExamOrigin;
  rights: ExamRights;
  publisher: string;
  collectionYears?: string;
}

export const artifactLabels: Record<ExamArtifact,string> = {
  paper:"ข้อสอบ", "answer-only":"เฉลยคำตอบเท่านั้น", "answer-unspecified":"เฉลยไม่ระบุรูปแบบ",
  solution:"เฉลยพร้อมวิธีคิด", blueprint:"โครงสร้างข้อสอบ", sample:"ตัวอย่างข้อสอบ"
};
export const scopeLabels: Record<ExamScope,string> = {
  collection:"คลังรวมหลายชุด", "year-set":"รวมชุดตามปี", individual:"รายวิชา / เอกสารเฉพาะ"
};
export const originLabels: Record<ExamOrigin,string> = {
  official:"แหล่งทางการ", "third-party":"รวบรวมโดยแหล่งอื่น"
};
export const rightsLabels: Record<ExamRights,string> = {
  "link-only":"ลิงก์ต้นทางเท่านั้น", authorized:"ได้รับอนุญาตเผยแพร่"
};

// Inherited entries: retain original IDs, titles, links and bookmarks.
// The stated coverage comes from the prior listing; contents are not audited or reproduced.
const inherited = [
  ...mathLinks.map(l=>({link:l,family:"NETSAT",subject:"คณิตศาสตร์",publisher:"ผู้รวบรวมเดิม (ไม่ระบุชื่อ)",years:"ระบุไว้เดิม 2563–2569",artifacts:["paper","answer-unspecified"]})),
  ...physicsLinks.map(l=>({link:l,family:"สอวน. (POSN)",subject:"ฟิสิกส์",publisher:"Tonson physics",years:"ไม่ระบุปี / ค่าย 1–3",artifacts:["paper","answer-unspecified"]})),
  ...chemistryLinks.map(l=>({link:l,family:"NETSAT",subject:"เคมี",publisher:"ผู้รวบรวมเดิม (ไม่ระบุชื่อ)",years:"ไม่ระบุปี",artifacts:["paper"]})),
  ...biologyLinks.map(l=>({link:l,family:"สอวน. (POSN)",subject:"ชีววิทยา",publisher:"bioloomaa",years:"ไม่ระบุปี",artifacts:["paper","answer-unspecified"]})),
  ...englishLinks.map(l=>({link:l,family:"A-Level",subject:"ภาษาอังกฤษ",publisher:"PMooktutor",years:"ระบุไว้เดิม 2555–2568 (ครอบคลุมช่วงก่อน A-Level)",artifacts:["paper","answer-unspecified"]})),
] as const;
const inheritedCatalog: ExamLink[] = inherited.map(({link,family,subject,publisher,years,artifacts})=>({
  id:link.id,title:link.title,description:link.description,url:link.url,family:family as ExamFamily,
  subjects:[subject],year:null,scope:"collection",artifacts:[...artifacts] as ExamArtifact[],
  origin:"third-party",rights:"link-only",publisher,collectionYears:years
}));

// Metadata and official links only. No copied questions/keys, embedded documents, or claim of redistribution rights.
// Verified against the named first-party pages on 23 Dec 2026. These are distinct catalog records,
// not counts of individual examination papers.
const officialCatalog: ExamLink[] = [
  {
    id:"official-onet-2567",title:"ข้อสอบ O-NET ปีการศึกษา 2567",
    description:"สทศ. เผยแพร่ข้อสอบและเฉลยคำตอบของ ป.6 ม.3 และ ม.6 แยกรายวิชา เป็น O-NET ไม่ใช่ NETSAT",
    url:"https://www.niets.or.th/th/content/view/26522",family:"O-NET",
    subjects:["คณิตศาสตร์","ภาษาอังกฤษ","ภาษาไทย","สังคมศึกษา","วิทยาศาสตร์ทั่วไป"],year:2567,
    scope:"year-set",artifacts:["paper","answer-only"],origin:"official",rights:"link-only",publisher:"สทศ. (NIETS)"
  },
  {
    id:"official-posn-archive",title:"คลังข้อสอบมูลนิธิ สอวน.",
    description:"คลังรวมข้อสอบคัดเลือกค่าย 1 และโอลิมปิกวิชาการระดับชาติหลายวิชาและหลายปี ดูชุดที่ต้นทาง",
    url:"https://www.posn.or.th/examination/",family:"สอวน. (POSN)",
    subjects:["คณิตศาสตร์","ฟิสิกส์","เคมี","ชีววิทยา","เทคโนโลยีและคอมพิวเตอร์","วิทยาศาสตร์ทั่วไป","สังคมศึกษา"],
    year:null,scope:"collection",artifacts:["paper"],origin:"official",rights:"link-only",publisher:"มูลนิธิ สอวน.",collectionYears:"หลายปี"
  },
  {
    id:"official-alevel-2569-answers",title:"เฉลยคำตอบ A-Level ปี 2569",
    description:"ประกาศ MyTCAS 25 มีนาคม 2569 รวมเฉลยคำตอบทุกรายวิชา ไม่มีโจทย์เต็มหรือวิธีคิด",
    url:"https://www.mytcas.com/news/94/",family:"A-Level",
    subjects:["คณิตศาสตร์","วิทยาศาสตร์ทั่วไป","ฟิสิกส์","เคมี","ชีววิทยา","สังคมศึกษา","ภาษาไทย","ภาษาอังกฤษ","ภาษาต่างประเทศอื่น"],
    year:2569,scope:"year-set",artifacts:["answer-only"],origin:"official",rights:"link-only",publisher:"ทปอ. / MyTCAS"
  },
  {
    id:"official-alevel-math1-blueprint",title:"A-Level 61 Math1 โครงสร้างและตัวอย่างข้อสอบ",
    description:"โครงสร้าง จำนวนข้อ รูปแบบคำถาม ตัวอย่าง และแนวคิดเฉลยจาก MyTCAS ตรวจประกาศปีที่จะสอบอีกครั้ง",
    url:"https://www.mytcas.com/blueprint/a-level-61-math1/",family:"A-Level",
    subjects:["คณิตศาสตร์"],year:null,scope:"individual",artifacts:["blueprint","sample","solution"],origin:"official",rights:"link-only",publisher:"ทปอ. / MyTCAS"
  }
];

export const examCatalog: ExamLink[] = [...officialCatalog,...inheritedCatalog];
