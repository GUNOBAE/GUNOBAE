import {useState,useEffect} from 'react';
import {Phone,Mail,Download,Copy,Check, X, Menu, BookOpen, Box, GraduationCap, ExternalLink} from 'lucide-react';
import Showcase from './viewer';
import Toolkit from './toolkit';
import Projects,{Directory,ProjectDialog} from './projects';
import {account,type ID} from './catalog';
import News from './news';
import {Github,Insta,Youtube} from './icons';
const email='zmmm777@naver.com';
const social=[
 [account,'GitHub','Code & projects',Github],['https://blog.naver.com/zmmm777','Blog','Build logs',BookOpen],['https://www.instagram.com/project_hoyyy/','Instagram','Robot photography',Insta],['https://youtube.com/@project_hoyyy','YouTube','Videos',Youtube],['https://www.thingiverse.com/BGH_Hongik/designs','Thingiverse','3D models',Box]
] as const;
function Social({footer=false,en=false}:{footer?:boolean,en?:boolean}){return <div className={footer?'contact-links':'social social-labels'}>{social.map(([link,label,desc,Icon])=><a key={link} href={link} aria-label={label} title={label} target="_blank" rel="noreferrer"><Icon size={21}/><span>{label}{footer&&<small>{desc}</small>}</span>{footer&&<ExternalLink size={14}/>}</a>)}</div>}
function Current({en}:{en:boolean}){
 const t=(ko:string,eng:string)=>en?eng:ko;
 return <div className="current-status">
  <h2>{t('현재 소속','Current affiliation')}</h2>
  <div className="affiliation-line"><div className="affiliation-symbol"><GraduationCap size={23} strokeWidth={1.7}/></div><div><strong>{t('홍익대학교','Hongik University')} <span className="leave">{t('휴학 중','On leave')}</span></strong><small>{t('기계·시스템디자인공학과 · 지능로봇 융합전공','Mechanical & System Design Engineering · Intelligent Robotics')}</small></div></div>
  <a className="affiliation-line lab-affiliation" href="https://mekateka.com" target="_blank" rel="noreferrer"><div className="affiliation-symbol lab-mark"><img src="./work/mekateka.png" alt="MEKATEKA"/></div><div><strong>{t('고려대학교 MEKATEKA Lab','MEKATEKA Lab · Korea University')} <ExternalLink size={13}/></strong><small>{t('학부연구생 · 로봇 시스템 통합','Undergraduate researcher · Robotics systems integration')}</small></div></a>
 </div>
}
function currentAge(){
 const local=new Date(Date.now()+9*60*60*1000);
 const after=(local.getUTCMonth()+1)*100+local.getUTCDate()>=526;
 return local.getUTCFullYear()-2002-(after?0:1)
}
function Documents({en,footer=false}:{en:boolean,footer?:boolean}){
 const transcript=en?'Geonho-Bae-Transcript-EN.pdf':'Geonho-Bae-Transcript-KO.pdf';
 const detail=en?'Unofficial transcript through Summer 2025 (PDF)':'비공식 성적표 · 2025년 여름 계절학기까지 (PDF)';
 return <div className="document-links">
  <a className={footer?'contact-cv':'profile-file'} href="./Geonho-Bae-CV.pdf" download>
   <Download aria-hidden="true" size={16}/>{en?'Download CV':footer?'이력서 다운로드':'CV 다운로드'}
  </a>
  <a className={footer?'contact-cv':'profile-file'} href={'./'+transcript} download={transcript} title={detail} aria-label={(en?'Download ':'다운로드 · ')+detail}>
   <Download aria-hidden="true" size={16}/>{en?'Transcript':'성적표 다운로드'}
  </a>
 </div>
}
function About({en}:{en:boolean}){
 const t=(ko:string,english:string)=>en?english:ko;
 const [age,setAge]=useState<number|null>(null);
 useEffect(()=>{setAge(currentAge())},[]);
 return <section id="about" className="about-me" aria-labelledby="profile-title">
  <h2 id="profile-title">About</h2>
  <div className="profile">
   <img className="profile-picture" src="./work/geonho.webp" loading="lazy" alt={t('배건호','Geonho Bae')} width={750} height={1000}/>
   <div className="profile-intro">
    <div className="profile-heading">
    <h3>{t('배건호','Geonho Bae')} <span>{t('Geonho Bae','배건호')}</span></h3>
    <div className="profile-age">{age!==null&&<>{t('만 '+age+'세','Age '+age)}<i/></>}{t('홍익대학교 21학번 · 휴학 중','Hongik University · On leave')}</div>
    </div>
    <p>{t('기구와 회로, 제어 소프트웨어를 함께 설계하는 ','I aim to become a ')}<strong>{t('풀스택 로보틱스 엔지니어','full-stack robotics engineer')}</strong>{t('를 지향합니다.',' who designs mechanisms, electronics and control software.')}</p>
    <Documents en={en}/>
   </div>
   <dl className="profile-facts">
    <div><dt>{t('연구','Research')}</dt><dd><a href="https://mekateka.com" target="_blank" rel="noreferrer">{t('고려대학교 MEKATEKA Lab','MEKATEKA Lab · Korea University')}</a><small>{t('학부연구생 · 로봇 시스템 통합 및 PCB 설계','Undergraduate researcher · Systems integration and PCB design')}</small></dd></div>
    <div><dt>{t('전공','Major')}</dt><dd>{t('홍익대학교 기계·시스템디자인공학과','Mechanical & System Design Engineering')}<small>{t('지능로봇 융합전공','Intelligent Robotics · Hongik University')}</small></dd></div>
    <div><dt>{t('고교','School')}</dt><dd>{t('성일고등학교','Seongil High School')}<small>{t('경기 성남 · 2020년 졸업','Seongnam · Class of 2020')}</small></dd></div>
   </dl>
  </div>
 </section>
}
export default function Portfolio(){
 const [en,language]=useState(false),[menu,open]=useState(false),[copied,copy]=useState(false);
 const [current,inspect]=useState<ID|null>(null), [slide,go]=useState(-1);
 function show(id:ID,index=-1){go(index);inspect(id);open(false)}
 const [active,set]=useState('home');
 const t=(ko:string,english:string)=>en?english:ko;
 useEffect(()=>{
   try {language(localStorage.getItem('gb-lang')==='en')} catch{}
   function hash(){set(location.hash.slice(1)||'home');open(false)}
   const key=(e:KeyboardEvent)=>{if(e.key==='Escape')open(false)};
   hash();window.addEventListener('hashchange',hash);window.addEventListener('keydown',key);
   return ()=>{window.removeEventListener('hashchange',hash);window.removeEventListener('keydown',key)}
 },[]);
 useEffect(()=>{document.documentElement.lang=en?'en':'ko'},[en]);
 useEffect(()=>{if(!copied)return;const id=setTimeout(()=>copy(false),2000);return ()=>clearTimeout(id)},[copied]);
 function change(value:boolean){language(value);try{localStorage.setItem('gb-lang',value?'en':'ko')}catch{}}
 return <div id="home">
 <a className="skip" href="#projects">{t('프로젝트로 이동','Skip to projects')}</a>
 <header>
   <div className="wrap navbar">
    <a className="logo" href="#home" onClick={()=>open(false)} aria-label="Geonho Bae"><img alt="" src="./favicon.svg" width="52" height="44"/></a>
    <nav aria-label={t('메인 메뉴','Main menu')} className={menu?'expanded':''}>
      {['Home','Projects','About','News','Contact'].map(link=><div key={link} className="nav-unit"><a href={'#'+link.toLowerCase()} onClick={()=>open(false)} aria-current={active===link.toLowerCase()?'location':undefined}>{link}</a>{link==='Projects'&&<Directory en={en} show={show}/>}</div>)}
    </nav>
    <div className="options">
      <div className="lang"><button onClick={()=>change(false)} lang="ko" aria-label="한국어" aria-pressed={!en}>KO</button><span>/</span><button onClick={()=>change(true)} lang="en" aria-label="English" aria-pressed={en}>EN</button></div>
      <a className="cv" download="Geonho-Bae-CV.pdf" href="./Geonho-Bae-CV.pdf"><Download size={16} strokeWidth={1.9}/>{t('CV 다운로드','Download CV')}</a>
      <button className="menu" onClick={()=>open(!menu)} aria-expanded={menu} aria-label={t('메뉴','Menu')}>{menu?<X/>:<Menu/>}</button>
    </div>
   </div>
 </header>
 <main>
   <section className="hero" aria-label={t('소개','About')} onClick={()=>open(false)}>
     <div className="wrap hero-inner">
      <div className="intro">
       <div className="eyebrow"><span aria-hidden="true"><i/><i/><i/></span>Robotics &amp; Mechatronics</div>
       <h1>Geonho Bae<span>.</span></h1>
       <blockquote lang="en" className="motto">“Driven by curiosity, <span>sustained by persistence.”</span></blockquote>
       <Current en={en}/>
       <Social en={en}/>
      </div>
      <Showcase en={en}/>
     </div>
   </section>
   <Toolkit en={en}/>
   <div className="wrap content"><Projects en={en} show={show}/><About en={en}/><News en={en} show={show}/></div>
   {current&&<ProjectDialog en={en} id={current} slide={slide} go={go} show={show} close={()=>inspect(null)}/>}
 </main>
 <footer id="contact"><div className="wrap contact-main">
 <div className="footer-left"><p className="contact-kicker">{t('프로젝트 · 연구 · 협업','Projects · Research · Collaboration')}</p><h2>{t('Contact','Contact')}<span>.</span></h2>
 <p>{t('로봇 개발과 연구에 대한 이야기, 새로운 협업을 환영합니다.','Let’s talk about robotics research, engineering and collaboration.')}</p>
 <div className="email"><a href={'mailto:'+email}><Mail size={20}/>{email}</a><button onClick={async()=>{
  try{await navigator.clipboard.writeText(email);copy(true)}catch{window.prompt(t('메일 주소 복사','Copy email address'),email)}
 }} aria-label={t('이메일 주소 복사','Copy email address')} title={t('이메일 주소 복사','Copy email address')}>{copied?<Check size={18}/>:<Copy size={17}/>}</button>
 <span role="status">{copied?t('복사됨','Copied'):''}</span></div>
 <a className="contact-phone" href="tel:+821065568259"><Phone size={18}/>010-6556-8259</a>
 <Documents en={en} footer/>
 </div>
 <Social footer en={en}/>
 </div><div className="wrap credit"><span>© 2026 Geonho Bae</span><a href="#home">{t('맨 위로','Back to top')} ↑</a></div>
 </footer>
 </div>
}
