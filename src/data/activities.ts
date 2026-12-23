/** Only records approved for public release may be added here.
 * Future sync must validate approval, origin, identifiers, rights and deadline
 * before updating this dataset. Never ingest draft or pending IG posts.
 * Dates include the source timezone, e.g. 2027-02-14T17:00:00+07:00.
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
  instagramUrl?: string;
  publishedAt: string;
  status: "published";
}
export const approvedActivities: ApprovedActivity[] = [];
