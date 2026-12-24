/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import {CircleUserRound} from "lucide-react";import Account from "./Account";
import bookArt from "./assets/shelf-book.svg";
const brandLogo = "/smd-mark.svg";
import { Search, ArrowUpRight, Menu, X, CalendarDays, Dna, FlaskConical, Atom,
  Calculator, Library, BookOpen, GraduationCap, Instagram, Mail, Moon, Sun, Cpu, Bookmark,
  Globe, Languages, Palette, HeartPulse, ArrowRight, ChevronRight } from "lucide-react";

import { examCatalog, artifactLabels, scopeLabels, originLabels, rightsLabels, type ExamArtifact, type ExamScope, type ExamOrigin } from "./data/examCatalog";
import { portfolioLinks } from "./data/portfolioLinks";
import { sourceLinks } from "./data/sourceLinks";
import ActivitiesView from "./ActivitiesView";
import { approvedActivities } from "./data/activities";
import { releaseActivities } from "./activityCalendar";


// Only explicitly listed Thai secondary levels; range overlap is intentional.
function matchesGrade(tags:string[],band:string):boolean {
  if(band==="All")return true;
  const years=new Set<number>();
  for(const tag of tags){
    if(!/^ม\./.test(tag))continue;
    if(tag.includes("ม.ต้น"))[1,2,3].forEach(y=>years.add(y));
    if(tag.includes("ม.ปลาย"))[4,5,6].forEach(y=>years.add(y));
    const range=tag.match(/ม\.([1-6])(?:[–-](?:ม\.)?([1-6]))?/);
    if(range){for(let y=Number(range[1]);y<=Number(range[2]||range[1]);y++)years.add(y)}
  }
  return (band==="lower"?[1,2,3]:[4,5,6]).some(y=>years.has(y));
}
export default function App() {
  const [localSourceLinks] = useState<any[]>(sourceLinks);

  function getGoogleDriveDirectLink(url: string | undefined): string | null {
    if (!url) return null;
    const trimmed = url.trim();
    if (!trimmed) return null;
    // Match Google Drive files
    const match = trimmed.match(/(?:id=|\/d\/|folders\/)([a-zA-Z0-9-_]{25,50})/);
    if (match && match[1]) {
      return `https://lh3.googleusercontent.com/d/${match[1]}=w1000`;
    }
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('data:image')) {
      return trimmed;
    }
    return null;
  }

  type View = "search" | "home" | "exams" | "source" | "about" | "portfolio" | "activities";
  const readView = (): View => {
    const name = window.location.hash.slice(1).split("?")[0];
    return ["search", "exams", "source", "about", "portfolio", "activities"].includes(name) ? name as View : "home";
  };
  const accountButton=useRef<HTMLButtonElement>(null);
  const [accountOpen,setAccountOpen]=useState(false);
  const [wide,setWide]=useState(()=>window.matchMedia("(min-width:768px)").matches);
  useEffect(()=>{
    const query=window.matchMedia("(min-width:768px)");
    const update=()=>setWide(query.matches);
    query.addEventListener("change",update);
    return ()=>query.removeEventListener("change",update);
  },[]);
  const [currentView, setCurrentView] = useState<View>(readView);
  const previousView = useRef(currentView);
  const menuButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (previousView.current !== currentView) {
      previousView.current = currentView;
      document.querySelector<HTMLElement>("#main-content h1")?.focus({preventScroll:true});
    }
  }, [currentView]);
  const [bookmarks,setBookmarks] = useState<string[]>(()=>{
    try {
      const data: unknown = JSON.parse(localStorage.getItem("smd-academic-bookmarks-v1") || "[]");
      return Array.isArray(data) ? data.filter((v):v is string=>typeof v==="string" && /^(exam|source|activity):[a-zA-Z0-9_-]+$/.test(v)) : [];
    } catch {return []}
  });
  const [examSavedOnly,setExamSavedOnly] = useState(false);
  const [sourceSavedOnly,setSourceSavedOnly] = useState(false);
  useEffect(()=>{
    try {localStorage.setItem("smd-academic-bookmarks-v1",JSON.stringify(bookmarks));} catch {/* session-only */}
  },[bookmarks]);
  const toggleBookmark=(key:string)=>setBookmarks(prev=>prev.includes(key)?prev.filter(v=>v!==key):[...prev,key]);
  const bookmarkButton=(key:string,title:string)=><button type="button" className="bookmark-button" aria-pressed={bookmarks.includes(key)} aria-label={(bookmarks.includes(key)?"นำออกจากรายการที่บันทึก: ":"บันทึก: ")+title} onClick={()=>toggleBookmark(key)} title={bookmarks.includes(key)?"นำออกจากรายการที่บันทึก":"บันทึกไว้ในเครื่อง"}><Bookmark size={19} fill={bookmarks.includes(key)?"currentColor":"none"}/></button>;

  const [homeQuery, setHomeQuery] = useState(() => new URLSearchParams(window.location.hash.split("?")[1] || "").get("q") || "");
  const [examSearch, setExamSearch] = useState("");
  const [sourceSubject, setSourceSubject] = useState("All");
  const [sourceGrade,setSourceGrade] = useState("All");
  const goTo = (view: View) => {
    setCurrentView(view);
    setIsMobileMenuOpen(false);
    if (window.location.hash !== '#' + view) window.location.hash = view;
    window.scrollTo({top: 0, behavior: "instant"});
  };
  useEffect(() => {
    const handleHash = () => { setCurrentView(readView()); if(readView()==="search") setHomeQuery(new URLSearchParams(window.location.hash.split("?")[1] || "").get("q") || ""); setIsMobileMenuOpen(false); window.scrollTo(0, 0); };
    window.addEventListener("hashchange", handleHash);
    return () => window.removeEventListener("hashchange", handleHash);
  }, []);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedSourceFilter, setSelectedSourceFilter] = useState("ทั้งหมด");
  const [selectedExamType, setSelectedExamType] = useState<string>("All");
  const [examYear,setExamYear] = useState("All");
  const [examScope,setExamScope] = useState("All");
  const [examArtifact,setExamArtifact] = useState("All");
  const [examOrigin,setExamOrigin] = useState("All");
  const clearExamFilters = () => {setExamSearch("");setSelectedCategory("All");setSelectedExamType("All");setExamYear("All");setExamScope("All");setExamArtifact("All");setExamOrigin("All");setExamSavedOnly(false);};
  const [portfolioSearch, setPortfolioSearch] = useState("");
  const [selectedPortfolioTag, setSelectedPortfolioTag] = useState<string>("All");
  const getPortfolioStep = () => {
    if (typeof window !== "undefined") {
      if (window.innerWidth >= 1024) return 6; // lg: 3 cols * 2 rows = 6
      if (window.innerWidth >= 640) return 4;  // sm: 2 cols * 2 rows = 4
      return 2;                                // mobile: 1 col * 2 rows = 2
    }
    return 6;
  };

  const [portfolioLimit, setPortfolioLimit] = useState(getPortfolioStep());

  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window !== "undefined") {
      let savedTheme:string=null;try{savedTheme=localStorage.getItem("theme")}catch{}
      if (savedTheme) {
        return savedTheme === "dark";
      }
      return window.matchMedia("(prefers-color-scheme: dark)").matches;
    }
    return false;
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) {
      root.classList.add("dark");
      try{localStorage.setItem("theme","dark")}catch{}
    } else {
      root.classList.remove("dark");
      try{localStorage.setItem("theme","light")}catch{}
    }
  }, [isDarkMode]);

  useEffect(() => {
    setPortfolioLimit(getPortfolioStep());
  }, [portfolioSearch, selectedPortfolioTag]);

  const allPortfolioTags = ["All", ...Array.from(new Set(portfolioLinks.flatMap(link => link.tags)))];

  const additionalPortfolioSources = [
    {
      id: "1",
      title: "TCAS Portfolio",
      url: "https://www.mytcas.com/",
      description: "รวมตัวอย่างพอร์ตโฟลิโอสำหรับยื่น TCAS",
      tags: ["TCAS", "Official"]
    },
    {
      id: "2",
      title: "Dek-D Portfolio",
      url: "https://www.dek-d.com/portfolio/",
      description: "แหล่งรวมพอร์ตโฟลิโอและบทความแนะนำการทำพอร์ตจากเว็บไซต์ Dek-D",
      tags: ["Guide", "Examples"]
    },
    {
      id: "3",
      title: "Pinterest - Portfolio Design",
      url: "https://www.pinterest.com/search/pins/?q=portfolio%20design%20university",
      description: "รวมไอเดียการออกแบบพอร์ตโฟลิโอให้สวยงามและน่าสนใจ",
      tags: ["Design", "Ideas"]
    }
  ];

  const filteredPortfolioLinks = portfolioLinks.filter((link) => {
    const matchesSearch =
      portfolioSearch === "" ||
      (link.ownerName && link.ownerName.toLowerCase().includes(portfolioSearch.trim().toLowerCase())) ||
      (link.ownerFullName && link.ownerFullName.toLowerCase().includes(portfolioSearch.trim().toLowerCase())) ||
      (link.targetFacultyAndUni && link.targetFacultyAndUni.toLowerCase().includes(portfolioSearch.trim().toLowerCase())) ||
      link.tags.some(tag => tag.toLowerCase().includes(portfolioSearch.trim().toLowerCase()));

    const matchesTag =
      selectedPortfolioTag === "All" ||
      link.tags.includes(selectedPortfolioTag);

    return matchesSearch && matchesTag;
  });

  const examTypes = ["All","NETSAT","สอวน. (POSN)","A-Level","O-NET"];
  const examYears = Array.from(new Set(examCatalog.flatMap(l=>l.year?[l.year.toString()]:[]))).sort((a,b)=>Number(b)-Number(a));
  const activeExamFacets = [selectedCategory,selectedExamType,examYear,examScope,examArtifact,examOrigin].filter(v=>v!=="All").length+(examSavedOnly?1:0);
  const subjects = [
    {name:"คณิตศาสตร์", abbr:"MATH", icon:Calculator, tone:"math", aliases:["คณิต","คณิตศาสตร์","math"]},
    {name:"ฟิสิกส์", abbr:"PHYS", icon:Atom, tone:"physics", aliases:["ฟิสิกส์","physics","phys"]},
    {name:"เคมี", abbr:"CHEM", icon:FlaskConical, tone:"chemistry", aliases:["เคมี","chemistry","chem"]},
    {name:"ชีววิทยา", abbr:"BIO", icon:Dna, tone:"biology", aliases:["ชีวะ","ชีววิทยา","bio","biology"]},
    {name:"ภาษาอังกฤษ", abbr:"ENG", icon:BookOpen, tone:"english", aliases:["อังกฤษ","ภาษาอังกฤษ","eng","english"]},
  ];
  const learningSubjects = [
    ...subjects,
    {name:"ภาษาไทย", abbr:"THAI", icon:Languages, tone:"", aliases:["ไทย","ภาษาไทย","thai"]},
    {name:"สังคมศึกษา", abbr:"SOC", icon:Globe, tone:"", aliases:["สังคม","สังคมศึกษา","social"]},
    {name:"เทคโนโลยีและคอมพิวเตอร์", abbr:"TECH", icon:Cpu, tone:"", aliases:["เทคโนโลยี","คอมพิวเตอร์","วิทยาการคำนวณ","technology","coding","computer science"]},
    {name:"ศิลปะและการออกแบบ", abbr:"ART", icon:Palette, tone:"", aliases:["ศิลปะ","การออกแบบ","art","design"]},
    {name:"สุขศึกษาและสุขภาพ", abbr:"HEALTH", icon:HeartPulse, tone:"", aliases:["สุขศึกษา","สุขภาพ","health"]},
    {name:"วิทยาศาสตร์ทั่วไป", abbr:"SCI", icon:Atom, tone:"", aliases:["วิทยาศาสตร์","วิทยาศาสตร์ทั่วไป","science","sci"]},
    {name:"ภาษาต่างประเทศอื่น", abbr:"LANG",icon:Languages,tone:"", aliases:["ภาษาต่างประเทศ","ภาษาต่างประเทศอื่น","language"]},
  ];
  const normalize = (s: string) => s.normalize("NFKC").toLowerCase().trim().replace(/[\s.\-_]/g,"")
    .replace(/เน็ตแซต|เน็ตแซท/g,"netsat").replace(/โอเน็ต|โอเน็ท/g,"onet").replace(/เอเลเวล|เอเลเวิล/g,"alevel").replace(/\bposn\b/g,"สอวน");
  const match = (q: string, values: (string | undefined)[]) => normalize(q) === "" ||
    normalize(values.filter(Boolean).join(" ")).includes(normalize(q));
  const startSearch=(q:string)=>{setHomeQuery(q);setCurrentView("search");setIsMobileMenuOpen(false);window.location.hash="search?q="+encodeURIComponent(q);window.scrollTo(0,0);};
  const crossSearch = [
    ...localSourceLinks.map(l=>({...l, kind:"source", details:l.tags||[], aliases:learningSubjects.filter(s=>(l.tags||[]).some((t:string)=>s.aliases.some(a=>normalize(a)===normalize(t)))).flatMap(s=>s.aliases)})),
    ...examCatalog.map(l=>({...l, kind:"exam", details:[l.family,originLabels[l.origin],...l.artifacts.map(a=>artifactLabels[a]),...l.subjects], aliases:learningSubjects.filter(s=>l.subjects.includes(s.name)).flatMap(s=>s.aliases)}))
  ].filter(l=>homeQuery.trim().split(/\s+/).every(q=>match(q,[l.title,l.description,...l.details,...l.aliases])));
  const exactExamQuery = ({netsat:"NETSAT",onet:"O-NET",alevel:"A-Level","สอวน":"สอวน. (POSN)"} as Record<string,string>)[normalize(examSearch)];
  const filteredExternalLinks = examCatalog.filter(link => {
    const aliases=learningSubjects.filter(s=>link.subjects.includes(s.name)).flatMap(s=>s.aliases);
    return (!examSavedOnly||bookmarks.includes("exam:"+link.id)) &&
      (selectedCategory==="All"||link.subjects.includes(selectedCategory)) &&
      (selectedExamType==="All"||link.family===selectedExamType) &&
      (examYear==="All"||(examYear==="unknown"?link.year===null:link.year===Number(examYear))) &&
      (examScope==="All"||link.scope===examScope) &&
      (examArtifact==="All"||link.artifacts.includes(examArtifact as ExamArtifact)) &&
      (examOrigin==="All"||link.origin===examOrigin) &&
      (exactExamQuery?link.family===exactExamQuery:match(examSearch,[link.title,link.description,link.family,link.publisher,...link.subjects,...aliases,
        link.year?.toString(),link.collectionYears,...link.artifacts.map(a=>artifactLabels[a]),originLabels[link.origin],scopeLabels[link.scope]]));
  });
  const mediaTypes=["ทั้งหมด","สรุปเนื้อหา","แบบฝึกหัด","บทเรียน / วิดีโอ","สื่อปฏิสัมพันธ์","บทความ","ใบงาน"];
  const filteredSourceLinks = localSourceLinks.filter((link) => {
    const tags: string[] = link.tags || [];
    const matching = learningSubjects.filter(s => tags.some(t => s.aliases.some(alias=>normalize(alias)===normalize(t))));
    const multi=tags.includes("หลายวิชา");
    const typeMatch = selectedSourceFilter === "ทั้งหมด" ||
      (selectedSourceFilter === "สรุปเนื้อหา" && tags.some(t => t.includes("สรุป"))) ||
      (selectedSourceFilter === "แบบฝึกหัด" && tags.some(t => /mock|ข้อสอบ|แบบฝึกหัด|เฉลยโจทย์/i.test(t))) ||
      (selectedSourceFilter === "บทเรียน / วิดีโอ" && (tags.some(t=>/บทเรียน|วิดีโอ|คลิป|ติว/.test(t))||/youtube\.com/.test(link.url))) ||
      (selectedSourceFilter === "สื่อปฏิสัมพันธ์" && tags.some(t=>/สื่อปฏิสัมพันธ์|การทดลองจำลอง/.test(t))) ||
      (selectedSourceFilter === "บทความ"&&tags.includes("บทความ")) ||
      (selectedSourceFilter === "ใบงาน"&&tags.includes("ใบงาน"));
    const gradeMatch=matchesGrade(tags,sourceGrade);
    return gradeMatch && (!sourceSavedOnly || bookmarks.includes("source:"+link.id)) && typeMatch && (sourceSubject === "All" || (sourceSubject==="หลายวิชา"?multi:multi||matching.some(s => s.name === sourceSubject))) &&
      match(searchTerm,[link.title,link.description,...tags,...matching.flatMap(s=>s.aliases)]);
  });
  const navs: {id: View; label:string; en:string}[] = [
    {id:"home",label:"หน้าหลัก",en:"Home"},{id:"exams",label:"ข้อสอบ",en:"Exams"},
    {id:"source",label:"แหล่งเรียนรู้",en:"Sources"},{id:"activities",label:"กิจกรรม",en:"Activities"},{id:"portfolio",label:"พอร์ตตัวอย่าง",en:"Portfolio"},
    {id:"about",label:"เกี่ยวกับเรา",en:"About"},
  ];
  const number = (v:number) => String(v).padStart(2,"0");
  const subjectCounts = (name:string) => examCatalog.filter(l=>l.subjects.includes(name)).length;
  const safeUrl = (value:string) => /^https?:\/\//i.test(value.trim()) ? value.trim() : undefined;
  const domain = (url:string) => { try {return new URL(url.trim()).hostname.replace(/^www\./,"");} catch {return "ลิงก์ภายนอก";} };
  const renderSearch = (value:string, change:(s:string)=>void, label:string) => (
    <div className="search-field"><Search size={20} aria-hidden/><input aria-label={label} type="search" placeholder={label} value={value} onChange={e=>change(e.target.value)}/>{value && <button aria-label="ล้างคำค้นหา" className="icon-button" onClick={()=>change("")}><X size={19}/></button>}</div>
  );
  const filter = (label:string, value:string, items:{value:string;label:string}[], set:(v:string)=>void) => (
    <fieldset className="filter-field"><legend>{label}</legend><div className="filter-options">{items.map(i=><button key={i.value} type="button" className="filter-chip" aria-pressed={value===i.value} onClick={()=>set(i.value)}>{i.label}</button>)}</div></fieldset>
  );
  const selectFacet=(label:string,value:string,items:{value:string;label:string}[],set:(v:string)=>void)=><label className="exam-select"><span>{label}</span><select aria-label={label} value={value} onChange={e=>set(e.target.value)}>{items.map(i=><option key={i.value} value={i.value}>{i.label}</option>)}</select></label>;
  const renderHeading = (kicker:string,title:string,desc:string) => (
    <div className="page-heading"><div className="eyebrow">{kicker}</div><h1 tabIndex={-1}>{title}</h1><p>{desc}</p></div>
  );
  const empty = (reset:()=>void) => <div className="empty-state"><Search size={28}/><h2>ไม่พบรายการที่ตรงกับการค้นหา</h2><p>ลองใช้คำค้นหาอื่นหรือล้างตัวกรอง</p><button className="secondary-button" onClick={reset}>ล้างตัวกรองทั้งหมด</button></div>;
  const subjectChoices = [{value:"All",label:"ทุกวิชา"},...learningSubjects.filter(s=>examCatalog.some(l=>l.subjects.includes(s.name))).map(s=>({value:s.name,label:s.name}))];
  const learningChoices = [{value:"All",label:"ทุกวิชา"},{value:"หลายวิชา",label:"คลังหลายวิชา"},...learningSubjects.map(s=>({value:s.name,label:s.name}))];
  const routeItems = [
    {id:"exams" as View, en:"EXAM ARCHIVE",title:"คลังข้อสอบ",desc:"ข้อสอบและเฉลยจากแหล่งต่าง ๆ สำหรับทบทวนก่อนสอบ",count:examCatalog.length,icon:Library},
    {id:"source" as View,en:"LEARNING RESOURCES",title:"แหล่งเรียนรู้",desc:"สรุปเนื้อหา แบบฝึกหัด และช่องทางเรียนเพิ่มเติม",count:localSourceLinks.length,icon:BookOpen},
    {id:"activities" as View,en:"ACADEMIC ACTIVITIES",title:"กิจกรรมและการแข่งขัน",desc:"โอกาสเข้าร่วมกิจกรรมและการแข่งขันจาก SMD Academic",count:releaseActivities(approvedActivities,Date.now()).length,icon:CalendarDays},
    {id:"portfolio" as View,en:"STUDENT PORTFOLIOS",title:"พอร์ตตัวอย่าง",desc:"ผลงานรุ่นพี่จากหลากหลายสาขาและมหาวิทยาลัย",count:portfolioLinks.length,icon:GraduationCap},
  ];
  return (
    <div className="academic-app">
      <a className="skip-link" href="#main-content" onClick={e=>{e.preventDefault();document.getElementById("main-content")?.focus();}}>ข้ามไปยังเนื้อหา</a>
      <header className="site-header" onKeyDown={e=>{if(e.key==="Escape"&&isMobileMenuOpen){e.preventDefault();setIsMobileMenuOpen(false);menuButton.current?.focus();}}}>
        <div className="header-inner">
          <button className="brand" onClick={()=>goTo("home")} aria-label="SMD Academic หน้าหลัก"><img src={brandLogo} className="brand-logo" alt="" aria-hidden/><span><strong>SMD Academic</strong></span></button>
          <nav aria-label="เมนูหลัก" className="desktop-nav">{navs.map(n=><a href={"#"+n.id} key={n.id} aria-current={currentView===n.id?"page":undefined} onClick={e=>{e.preventDefault();goTo(n.id);}}>{n.label}</a>)}</nav>
          <div className="header-actions"><button ref={accountButton} aria-label="บัญชีของฉัน" title="บัญชีของฉัน" aria-haspopup="dialog" className="icon-button" onClick={()=>{setIsMobileMenuOpen(false);setAccountOpen(true)}}><CircleUserRound size={22}/></button><button className="icon-button theme-button" onClick={()=>setIsDarkMode(!isDarkMode)} aria-label={isDarkMode?"เปิดโหมดสว่าง":"เปิดโหมดมืด"}>{isDarkMode?<Sun size={21}/>:<Moon size={21}/>}</button><button ref={menuButton} className="icon-button mobile-menu" aria-label={isMobileMenuOpen?"ปิดเมนู":"เปิดเมนู"} aria-expanded={isMobileMenuOpen} aria-controls="mobile-navigation" onClick={()=>setIsMobileMenuOpen(!isMobileMenuOpen)}>{isMobileMenuOpen?<X/>:<Menu/>}</button></div>
        </div>
        {isMobileMenuOpen&&<nav id="mobile-navigation" className="mobile-nav" aria-label="เมนูมือถือ">{navs.map(n=><a href={"#"+n.id} key={n.id} aria-current={currentView===n.id?"page":undefined} onClick={e=>{e.preventDefault();goTo(n.id);}}>{n.label}<span>{n.en}</span></a>)}</nav>}
      </header>
      <main id="main-content" tabIndex={-1} className="site-main">
      {currentView==="home" && <div className="page-enter shelf-home">
        <section className="shelf-hero">
          <div className="shelf-stage">
            <div className="shelf-lead">
              <p className="eyebrow"><span className="shelf-line"/> SATIT MODINDANG</p>
              <h1 tabIndex={-1} lang="en">A new era<br/>of <em>learning.</em></h1>
              <p className="shelf-desc">ทบทวนบทเรียน ฝึกทำข้อสอบ<br/>และค้นหากิจกรรมที่ใช่ในที่เดียว</p>
              <form className="shelf-search" onSubmit={e=>{e.preventDefault();startSearch(homeQuery)}}><Search size={22} aria-hidden/><input type="search" aria-label="ค้นแหล่งเรียนและข้อสอบ" placeholder="ค้นวิชา แหล่งเรียน หรือข้อสอบ" value={homeQuery} onChange={e=>setHomeQuery(e.target.value)}/><button type="submit" aria-label="ค้นหา"><ArrowRight size={21}/></button></form>
              <div className="shelf-examples"><span>ลองค้น</span>{["NETSAT","ชีววิทยา","โครงงาน"].map(q=><button key={q} onClick={()=>startSearch(q)}>{q}</button>)}</div>
            </div>
            <div className="shelf-figure" aria-hidden="true"><img src={bookArt} alt=""/></div>
          </div>
        </section>
        <section className="shelf-paths" aria-label="เลือกสิ่งที่อยากทำ">{[routeItems[1],routeItems[0],routeItems[2],routeItems[3]].map((item,i)=><button key={item.id} className="shelf-path" onClick={()=>goTo(item.id)}><span className="shelf-path-icon"><item.icon size={33} strokeWidth={1.4}/></span><span><strong lang="en">{["Resources","Exams","Activities","Portfolio"][i]}</strong><small>{["ค้นแหล่งเรียน","ข้อสอบและเฉลย","ติดตามกิจกรรม","แฟ้มผลงานรุ่นพี่"][i]}</small></span></button>)}</section>
        <section className="shelf-picker"><div className="section-heading"><div><div className="eyebrow">EDITOR’S PICKS</div><h2>วันนี้อยากฝึกอะไร</h2></div><button className="text-button" onClick={()=>{setSearchTerm("");goTo("source")}}>ดูแหล่งเรียนทั้งหมด <ChevronRight size={17}/></button></div>
          <div className="shelf-picks">{[
            ["review-s15","EXPERIMENT","ทดลองวิทย์ผ่านจอ","สื่อจำลองเพื่อทดลองฟิสิกส์ เคมี และคณิตศาสตร์","source"],
            ["official-alevel-math1-blueprint","EXAM PREP","วางแผนอ่าน A-Level คณิต 1","ดูโครงสร้างและตัวอย่างโจทย์คณิตศาสตร์ประยุกต์ 1 จากผู้จัดสอบ","exam"],
            ["review-s14","LANGUAGES","ฝึกอังกฤษทีละทักษะ","เลือกบทอ่าน คลิปฟัง หรือแบบฝึกสั้น ๆ สำหรับวัยมัธยม","source"]
          ].map(([id,kind,title,desc,type])=>{const r=(type==="exam"?examCatalog:localSourceLinks).find(x=>x.id===id);if(!r)return null;return <a key={id} className="shelf-pick" href={safeUrl(r.url)} target="_blank" rel="noopener noreferrer"><span className="eyebrow">{kind}</span><h3>{title}</h3><p>{desc}</p><span className="text-button">{r.title} <ArrowUpRight size={16}/></span></a>})}</div>
        </section>
        <section className="shelf-subjects subject-section"><div className="section-heading"><div><div className="eyebrow">EXAM INDEX</div><h2>ข้อสอบแยกตามวิชา</h2></div><button className="text-button" onClick={()=>{clearExamFilters();goTo("exams")}}>ดูทั้งหมด <ChevronRight size={16}/></button></div><div className="subject-grid">{subjects.map(s=><button key={s.name} className={"subject-card "+s.tone} onClick={()=>{clearExamFilters();setSelectedCategory(s.name);goTo("exams")}}><s.icon size={25} strokeWidth={1.5}/><strong>{s.name}</strong><small>{subjectCounts(s.name)} แหล่งข้อสอบ</small></button>)}</div></section>
      </div>}
      {currentView==="search"&&<div className="page-enter catalog">{renderHeading("SEARCH","ผลการค้นหา","ค้นแหล่งเรียนและเอกสารการสอบได้ในที่เดียว")}<div className="exam-toolbar">{renderSearch(homeQuery,(q)=>{setHomeQuery(q);history.replaceState(null,"","#search?q="+encodeURIComponent(q))},"ค้นวิชา แหล่งเรียน หรือข้อสอบ")}</div><div className="result-bar"><strong aria-live="polite">{crossSearch.length} รายการ</strong><button className="text-button" onClick={()=>{setHomeQuery("");history.replaceState(null,"","#search")}}>ล้างคำค้น</button></div>{!crossSearch.length?empty(()=>{setHomeQuery("");history.replaceState(null,"","#search")}):<div className="result-list">{crossSearch.map(l=><div className="resource-row-with-save" key={l.kind+":"+l.id}><a className="resource-row" href={safeUrl(l.url)} target="_blank" rel="noopener noreferrer"><div className="resource-copy"><div className="resource-meta">{l.kind==="exam"?"EXAM DOCUMENT":"LEARNING RESOURCE"}</div><h2>{l.title}</h2><p>{l.description}</p><div className="resource-tags">{l.details.map((t:string)=><span key={t}>{t}</span>)}</div><div className="resource-domain">{domain(l.url)} · เปิดที่ต้นทาง</div></div><ArrowUpRight className="outbound" size={20}/></a>{bookmarkButton(l.kind+":"+l.id,l.title)}</div>)}</div>}</div>}
      {currentView==="exams"&&<div className="page-enter catalog exam-library">
        {renderHeading("EXAM ARCHIVE","คลังข้อสอบ","เลือกสนามสอบหรือวิชา แล้วเปิดข้อสอบ เฉลย และโครงสร้างข้อสอบจากต้นทาง")}
        <div className="exam-toolbar">{renderSearch(examSearch,setExamSearch,"ค้นหาข้อสอบ วิชา สนามสอบ หรือปี")}</div>
        <div className="catalog-layout exam-layout">
          <details className="exam-facets" open={wide}><summary>ตัวกรอง <span>{activeExamFacets?activeExamFacets+" ตัวกรอง":"เลือกตามต้องการ"} <span aria-hidden="true">⌄</span></span></summary><div className="exam-facet-grid">
            {selectFacet("สนามสอบ",selectedExamType,examTypes.map(v=>({value:v,label:v==="All"?"ทั้งหมด":v})),setSelectedExamType)}
            {selectFacet("วิชา",selectedCategory,subjectChoices,setSelectedCategory)}
            {selectFacet("ปี พ.ศ.",examYear,[{value:"All",label:"ทุกปี"},{value:"unknown",label:"รวมหลายปี / ไม่ระบุปี"},...examYears.map(v=>({value:v,label:v}))],setExamYear)}
            {selectFacet("รูปแบบรายการ",examScope,[{value:"All",label:"ทั้งหมด"},...Object.entries(scopeLabels).map(([value,label])=>({value,label}))],setExamScope)}
            {selectFacet("ประเภทเอกสาร",examArtifact,[{value:"All",label:"ทั้งหมด"},...Object.entries(artifactLabels).map(([value,label])=>({value,label}))],setExamArtifact)}
            {selectFacet("แหล่งที่มา",examOrigin,[{value:"All",label:"ทั้งหมด"},...Object.entries(originLabels).map(([value,label])=>({value,label}))],setExamOrigin)}
            <button className="filter-chip saved-filter" aria-pressed={examSavedOnly} onClick={()=>setExamSavedOnly(v=>!v)}><Bookmark size={17}/> ที่บันทึกไว้ ({bookmarks.filter(k=>k.startsWith("exam:")).length})</button><small className="saved-note">บันทึกไว้เฉพาะเบราว์เซอร์นี้</small>
          </div></details>
          <section className="catalog-results"><div className="result-bar"><strong aria-live="polite">{filteredExternalLinks.length} แหล่ง / รายการ</strong><button className="text-button" onClick={clearExamFilters}>ล้างตัวกรอง</button></div>
          {filteredExternalLinks.length===0?empty(clearExamFilters):<div className="result-list">{filteredExternalLinks.map(l=><div className="resource-row-with-save exam-list-row" key={l.id}><a className="resource-row" href={safeUrl(l.url)} target="_blank" rel="noopener noreferrer"><div className="resource-copy"><div className="exam-meta-line"><span className="exam-family">{l.family}</span><span>{l.year?"พ.ศ. "+l.year:"ไม่ระบุปีเดียว"}</span><span>{scopeLabels[l.scope]}</span></div><h2>{l.title}</h2><p>{l.description}</p>
            <div className="exam-row-meta"><span className={l.origin==="official"?"exam-origin official":"exam-origin"}>{originLabels[l.origin]}</span><span>{l.publisher}</span><span>{rightsLabels[l.rights]}</span></div>
            <div className="resource-tags exam-artifacts">{l.artifacts.map(a=><span key={a}>{artifactLabels[a]}</span>)}</div>
            <div className="resource-domain">{l.subjects.length>2?l.subjects.slice(0,2).join(" · ")+" และอีก "+(l.subjects.length-2)+" วิชา":l.subjects.join(" · ")}{l.collectionYears?" · "+l.collectionYears:""}<br/>{domain(l.url)} · เปิดที่ต้นทาง</div></div><ArrowUpRight className="outbound" size={20}/></a>{bookmarkButton("exam:"+l.id,l.title)}</div>)}</div>}
          <p className="catalog-note">นับตามลิงก์หรือคลัง ไม่ใช่จำนวนชุดข้อสอบจริง รายการรวมจากแหล่งอื่นคงรายละเอียดเดิมไว้และยังไม่ได้ตรวจเอกสารทีละชุด ไม่รับรองว่าเป็นข้อสอบทางการหรือได้รับอนุญาตให้เผยแพร่ซ้ำ</p></section>
        </div>
      </div>}
      {currentView==="source"&&<div className="page-enter catalog">
        {renderHeading("LEARNING RESOURCES","แหล่งเรียนรู้","รวมสรุปเนื้อหา แบบฝึกหัด และช่องทางเรียนเพิ่มเติมตามวิชา")}
        <div className="catalog-layout"><aside className="catalog-filters" aria-label="ตัวกรองแหล่งเรียนรู้">{renderSearch(searchTerm,setSearchTerm,"ค้นหาชื่อแหล่งเรียนรู้หรือวิชา")}{selectFacet("วิชา",sourceSubject,learningChoices,setSourceSubject)}{selectFacet("ระดับชั้น",sourceGrade,[{value:"All",label:"ทุกระดับ"},{value:"lower",label:"ม.ต้น"},{value:"upper",label:"ม.ปลาย"}],setSourceGrade)}{selectFacet("ประเภทสื่อ",selectedSourceFilter,mediaTypes.map(v=>({value:v,label:v})),setSelectedSourceFilter)}<button className="filter-chip saved-filter" aria-pressed={sourceSavedOnly} onClick={()=>setSourceSavedOnly(v=>!v)}><Bookmark size={17}/> ที่บันทึกไว้ ({bookmarks.filter(k=>k.startsWith("source:")).length})</button><small className="saved-note">บันทึกไว้เฉพาะเบราว์เซอร์นี้</small></aside><section className="catalog-results"><div className="result-bar"><strong aria-live="polite">{filteredSourceLinks.length} รายการ</strong><button className="text-button" onClick={()=>{setSearchTerm("");setSourceSubject("All");setSourceGrade("All");setSelectedSourceFilter("ทั้งหมด");setSourceSavedOnly(false)}}>ล้างตัวกรอง</button></div>
        {filteredSourceLinks.length===0?empty(()=>{setSearchTerm("");setSourceSubject("All");setSourceGrade("All");setSelectedSourceFilter("ทั้งหมด");setSourceSavedOnly(false)}):<div className="result-list">{filteredSourceLinks.map(l=><div className="resource-row-with-save" key={l.id}><a className="resource-row" href={safeUrl(l.url)} target="_blank" rel="noopener noreferrer"><div className="resource-symbol"><BookOpen size={25} strokeWidth={1.6}/></div><div className="resource-copy"><h2>{l.title}</h2><p>{l.description}</p><div className="resource-tags">{l.tags?.map((t:string)=><span key={t}>{t}</span>)}</div><div className="resource-domain">{("isOfficialSource" in l && l.isOfficialSource)?"แหล่งผู้เผยแพร่ · ":""}{domain(l.url)}</div></div><ArrowUpRight className="outbound" size={20}/></a>{bookmarkButton("source:"+l.id,l.title)}</div>)}</div>}
        <p className="catalog-note">คลังหลายวิชาแสดงร่วมในตัวกรองวิชาเพื่อไม่ให้พลาดแหล่งใหญ่ กรุณาตรวจวิชาที่มีในคลังต้นทาง เปิดลิงก์ไปยังแหล่งต้นทางภายนอก สิทธิ์และเงื่อนไขเป็นของเจ้าของเนื้อหาแต่ละแหล่ง</p></section></div>
      </div>}
      {currentView==="activities"&&<ActivitiesView bookmarks={bookmarks} toggleBookmark={toggleBookmark}/>}
      {currentView==="portfolio"&&<div className="page-enter catalog">
        {renderHeading("PORTFOLIO","พอร์ตตัวอย่าง","ดูวิธีที่รุ่นพี่แต่ละคณะเลือกผลงานและเล่าเรื่องของตัวเอง")}
        <div className="portfolio-controls">{renderSearch(portfolioSearch,setPortfolioSearch,"ค้นหาสาขาหรือมหาวิทยาลัย")}{filter("สาขาและมหาวิทยาลัย",selectedPortfolioTag,allPortfolioTags.map(v=>({value:v,label:v==="All"?"ทั้งหมด":v})),setSelectedPortfolioTag)}</div>
        <div className="result-bar"><strong aria-live="polite">{filteredPortfolioLinks.length} ผลงาน</strong><button className="text-button" onClick={()=>{setPortfolioSearch("");setSelectedPortfolioTag("All")}}>ล้างตัวกรอง</button></div>
        {filteredPortfolioLinks.length===0?empty(()=>{setPortfolioSearch("");setSelectedPortfolioTag("All")}):<><div className="portfolio-grid">{filteredPortfolioLinks.slice(0,portfolioLimit).map((l,i)=><article className="portfolio-card" key={l.id}><div className="portfolio-cover"><div className="cover-fallback" aria-hidden><GraduationCap size={52} strokeWidth={1.2}/><span>PORTFOLIO</span></div>{l.coverImageUrl&&<img src={getGoogleDriveDirectLink(l.coverImageUrl)||undefined} alt="ปกแฟ้มสะสมผลงาน" loading="lazy" referrerPolicy="no-referrer" onError={e=>{e.currentTarget.style.display="none"}}/>}</div><div className="portfolio-copy"><div className="resource-tags">{l.tags.map(t=><span key={t}>{t}</span>)}</div><h2>{l.ownerName||"เจ้าของผลงาน"}</h2>{l.ownerFullName&&<p>{l.ownerFullName}</p>}<p>{l.targetFacultyAndUni}</p><a className="secondary-button" href={safeUrl(l.url)} target="_blank" rel="noopener noreferrer">ดูพอร์ต <ArrowUpRight size={16}/></a></div></article>)}</div>{filteredPortfolioLinks.length>portfolioLimit&&<button className="secondary-button load-more" onClick={()=>setPortfolioLimit(p=>p+getPortfolioStep())}>โหลดเพิ่มเติม</button>}</>}
        <section className="additional-section"><div className="section-heading"><div><div className="eyebrow">FURTHER READING</div><h2>แหล่งเพิ่มเติม</h2></div></div><div className="result-list">{additionalPortfolioSources.map(l=><a key={l.id} className="resource-row" href={l.url} target="_blank" rel="noopener noreferrer"><div className="resource-copy"><h2>{l.title}</h2><p>{l.description}</p><div className="resource-domain">{("isOfficialSource" in l && l.isOfficialSource)?"แหล่งผู้เผยแพร่ · ":""}{domain(l.url)}</div></div><ArrowUpRight className="outbound" size={20}/></a>)}</div></section>
      </div>}
      {currentView==="about"&&<div className="page-enter about-page">
        {renderHeading("SMD LEADERSHIP 44","เกี่ยวกับ SMD Academic","พื้นที่แบ่งปันความรู้สำหรับทุกคนที่กำลังเตรียมพร้อมสู่การศึกษาต่อ")}
        <section className="about-letter"><p>เราเป็นทีมฝ่ายวิชาการของสาธิตมอดินแดง เรารวบรวมข้อสอบ แหล่งเรียนรู้ และพอร์ตของรุ่นพี่ไว้ให้เพื่อน ๆ เลือกใช้ตามวิชาที่กำลังอ่านและคณะที่สนใจ</p><p>ถ้าเจอลิงก์ที่เปิดไม่ได้ หรือมีแหล่งเรียนดี ๆ ที่อยากแบ่งปัน ส่งมาให้ทีมได้เลย</p></section>
        <section className="additional-section"><div className="section-heading"><h2>ติดต่อเรา</h2></div><div className="result-list"><a className="resource-row" href="https://forms.gle/hTcHcqe53K5iifR68" target="_blank" rel="noopener noreferrer"><div className="resource-copy"><h2>ส่งความคิดเห็น</h2><p>แจ้งปัญหา ข้อเสนอ หรือสิ่งที่อยากให้พวกเราทำ</p></div><ArrowUpRight className="outbound" size={20}/></a><a className="resource-row" href="https://instagram.com/smdacademic" target="_blank" rel="noopener noreferrer"><Instagram/><div className="resource-copy"><h2>Instagram</h2><p>@smdacademic</p></div><ArrowUpRight className="outbound" size={20}/></a><a className="resource-row" href="mailto:smdacademic44@gmail.com"><Mail/><div className="resource-copy"><h2>อีเมล</h2><p>smdacademic44@gmail.com</p></div><ArrowUpRight className="outbound" size={20}/></a></div></section>
      </div>}
      </main>
      {accountOpen && <Account onClose={()=>{setAccountOpen(false);requestAnimationFrame(()=>accountButton.current?.focus())}} saved={bookmarks} onSaved={setBookmarks}/>}
      <footer className="site-footer"><div className="footer-inner"><span>© SMD Academic <small>เว็บไซต์ฝ่ายวิชาการของ SMD</small></span><div><a href="https://forms.gle/hTcHcqe53K5iifR68" target="_blank" rel="noopener noreferrer">Feedback</a><a href="https://instagram.com/smdacademic" target="_blank" rel="noopener noreferrer" aria-label="Instagram SMD Academic"><Instagram size={21}/></a></div></div></footer>
    </div>
  );
}
