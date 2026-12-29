import {useEffect, useState,useRef} from "react";
import {Grid2X2, GalleryHorizontal, Minus, Play, BookOpen, Box, ChevronDown, ChevronRight, ChevronLeft, Camera, ArrowUpRight, ExternalLink, ZoomIn, Rotate3d} from "lucide-react";
import {Reactions} from './community';
import {Github} from "./icons";
import {Dialog} from "./shared";
import Demo from "./demos";
import {account,projects,brief,poster,cover,ongoing,type Project,type ID} from './catalog';
export type OpenProject=(id:ID,slide?:number)=>void;
export function Directory({en,show}:{en:boolean,show:OpenProject}){
 const [open,expand]=useState(false);
 const menu=useRef<HTMLDivElement>(null);
 const trigger=useRef<HTMLButtonElement>(null);
 useEffect(()=>{
  const outside=(e:Event)=>{if(!menu.current?.contains(e.target as Node))expand(false)};
  const close=(e:KeyboardEvent)=>{if(e.key==='Escape'&&open){expand(false);trigger.current?.focus()}};
  document.addEventListener('pointerdown',outside);document.addEventListener('focusin',outside);
  document.addEventListener('keydown',close);
  return ()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('focusin',outside);document.removeEventListener('keydown',close)};
 },[open]);
 return <div ref={menu} className="directory">
  <button ref={trigger} className="open-list" aria-label={en?'Project menu':'프로젝트 메뉴'} aria-expanded={open} onClick={()=>expand(!open)}><ChevronDown size={16}/></button>
  {open&&<div className="directory-panel">{projects.map(p=>
   <button key={p.id} onClick={()=>{expand(false);trigger.current?.focus();show(p.id)}}><img alt="" src={cover(p)}/>{p.title}{ongoing.includes(p.id)&&<span className="mini-progress" title={en?'In progress':'진행 중'}/>}</button>)}
  </div>}
 </div>
}


const fmt=(n:number)=>String(n).padStart(2,'0');
function Status({p,en}:{p:Project,en:boolean}){
 return ongoing.includes(p.id)?<span className="project-state">{en?'In progress':'진행 중'}</span>:null;
}

type GalleryProps={p:Project,en:boolean,slide:number,go:(n:number)=>void};
function Gallery({p,en,slide,go}:GalleryProps){
 const [expanded,expand]=useState(false),[zoomed,zoom]=useState(false);
 const root=useRef<HTMLDivElement>(null);
 const scroll=useRef<HTMLDivElement>(null);
 const lastSwipe=useRef(-Infinity);
 const start=useRef<{x:number,y:number}|null>(null);
 const t=(ko:string,english:string)=>en?english:ko;
 const media=p.media,photo=media[slide],movie=!!photo&&photo[0].endsWith('.mp4');
 const caption=photo?photo[en?2:1]:t('3D 모델','3D model');
 const valid=media.map((_,i)=>i).filter(i=>!media[i][0].endsWith('.mp4'));
 const order=expanded?valid:[-1,...media.map((_,i)=>i)];
 const at=order.indexOf(slide);
 const select=(n:number)=>{zoom(false);go(n)};
 const advance=(step:number)=>select(order[(at+step+order.length)%order.length]);
 const enlarged=expanded&&photo&&!movie;
 useEffect(()=>{
  const el=scroll.current;
  if(el)el.scrollTo((el.scrollWidth-el.clientWidth)/2,(el.scrollHeight-el.clientHeight)/2);
 },[zoomed,slide]);
 useEffect(()=>{
  if(expanded)return;
  const active=root.current?.querySelector<HTMLElement>('[data-cv-image][aria-pressed=true]');
  if(active&&active.parentElement){
   const strip=active.parentElement;
   strip.scrollLeft=active.offsetLeft+(active.offsetWidth-strip.clientWidth)/2;
  }
 },[expanded,slide]);
 function browser(large=false){
  return <div className="p6-browser">
    <button aria-label={t('이전 자료','Previous media')} onClick={()=>advance(-1)} disabled={order.length===1}><ChevronLeft size={18}/></button>
    <div>{(large?valid:[-1,...media.map((_,i)=>i)]).map(i=>{
     const item=media[i],label=item?item[en?2:1]:t('3D 체험','Interactive 3D');
     return <button key={i} data-cv-image={i} onClick={()=>select(i)} aria-pressed={slide===i} title={label} aria-label={label}>
      {item?<><img alt="" src={poster(item[0])}/>{item[0].endsWith('.mp4')&&<Play size={15} fill="white"/>}</>:<span><Box size={18}/>3D</span>}
     </button>
    })}</div>
    <button aria-label={t('다음 자료','Next media')} onClick={()=>advance(1)} disabled={order.length===1}><ChevronRight size={18}/></button>
  </div>
 }
 function nav(large=false){
  const items=large?valid:[-1,...media.map((_,i)=>i)];
  return <>
   <div className="p6-caption" aria-live="polite"><span>{caption}</span><b>{fmt(items.indexOf(slide)+1)} / {fmt(items.length)}</b>
     {large&&<button aria-pressed={zoomed} onClick={()=>zoom(!zoomed)}>{zoomed?<><Minus size={16}/>{t('축소','Zoom out')}</>:<><ZoomIn size={16}/>{t('확대','Zoom')}</>}</button>}
   </div>
   {browser(large)}
  </>
 }
 const swipe={
  onTouchStart:(e:React.TouchEvent)=>{start.current=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null},
  onTouchEnd:(e:React.TouchEvent)=>{
   if(!start.current||e.touches.length||zoomed)return;
   const dx=e.changedTouches[0].clientX-start.current.x,dy=e.changedTouches[0].clientY-start.current.y;
   start.current=null;
   if(Math.abs(dx)>45&&Math.abs(dx)>1.5*Math.abs(dy)){lastSwipe.current=performance.now();advance(dx<0?1:-1)}
  }
 };
 return <div ref={root} className={'p6-gallery p6-'+p.id} onKeyDown={e=>{
   if(zoomed||!['ArrowLeft','ArrowRight'].includes(e.key)||(e.target as HTMLElement).closest('.media-pane'))return;
   e.preventDefault();advance(e.key==='ArrowLeft'?-1:1);
 }}>
  {!photo?<div className="media-pane demo"><Demo id={p.id} en={en}/></div>
    :movie?<div className="media-pane p6-video"><video key={photo[0]} playsInline autoPlay muted loop controls src={'./work/'+photo[0]} poster={poster(photo[0])} aria-label={caption}/></div>
    :<button className={'p6-large'+(p.id==='fox'?' p6-render':'')} onClick={e=>{if(!e.detail||performance.now()-lastSwipe.current>340)expand(true)}} aria-haspopup="dialog" aria-label={t('이미지 크게 보기','Enlarge image')} {...swipe}>
      <img alt={caption} src={poster(photo[0])}/><span><ZoomIn size={17}/>{t('크게 보기','Enlarge')}</span>
    </button>}
  {nav()}
  {enlarged&&<Dialog title={p.title} en={en} className="p6-zoom" onClose={()=>{expand(false);zoom(false)}}>
    <div className={'p6-gallery p6-'+p.id}>
      <div ref={scroll} className={'p6-scroll'+(zoomed?' p6-zoomed':'')} {...swipe}>
        <div className="p6-large"><img src={poster(photo[0])} alt={caption}/></div>
      </div>
      {nav(true)}
    </div>
  </Dialog>}
 </div>
}

export function ProjectDialog({id,en,slide,go,show,close}:{id:ID,en:boolean,slide:number,go:(n:number)=>void,show:OpenProject,close:()=>void}){
 const index=projects.findIndex(p=>p.id===id),p=projects[index],count=projects.length;
 const contents=useRef<HTMLDivElement>(null);
 const [ko,english,...facts]=brief[id];
 const t=(k:string,e:string)=>en?e:k;
 useEffect(()=>{const d=contents.current?.closest('dialog');if(d)d.scrollTop=0},[id]);
 const prev=projects[(index+count-1)%count],next=projects[(index+1)%count];
 return <Dialog title={p.title} className="gallery project-modal p6-modal" en={en} onClose={close}>
  <div className="p6-layout" ref={contents}>
   <Gallery key={id} p={p} en={en} slide={slide} go={go}/>
   <div className="p6-copy" key={'intro-'+id}>
    <div className="project-meta"><span>PROJECT {fmt(index+1)}</span><span>{p.year}</span><Status p={p} en={en}/></div>
    <h4>{t(p.ko,p.en)}</h4>
    <p>{t(ko,english)}</p>
    <dl>{facts.map(([key,ek,value,ev])=><div key={key}><dt>{t(key,ek)}</dt><dd>{t(value,ev)}</dd></div>)}</dl>
    <div className="p6-links">
     {p.repo&&<a className="p6-action" href={account+'/'+p.repo} target="_blank" rel="noreferrer"><Github size={17}/>{id==='so'?t('로봇 손 GitHub','Hand on GitHub'):'GitHub'}<ArrowUpRight size={14}/></a>}
     {p.log&&<a className="p6-action" href={p.log} target="_blank" rel="noreferrer"><BookOpen size={16}/>{t('제작기','Build log')}<ArrowUpRight size={14}/></a>}
     {id==='fox'&&<button className="p6-action" onClick={()=>{go(-1);contents.current?.closest('dialog')?.scrollTo(0,0)}}><Rotate3d size={18}/>{t('3D 명함 보기','View 3D card')}</button>}
    </div>
    <details className="p6-sources p6-notes"><summary>{t('제작 과정과 사용 기술','Build details and tools')}<ChevronDown size={15}/></summary>
      <p>{p.description[en?1:0]}</p>
      <div className="tech-tags">{p.tech.map(tag=><span key={tag}>{tag}</span>)}</div>
    </details>
    {p.credits.length>0&&<details className="p6-sources"><summary>{t('오픈소스 및 참고 자료','Open source & references')}<ChevronDown size={15}/></summary>
      {p.credits.map(([name,link])=><a key={link} href={link} target="_blank" rel="noreferrer">{name}<ExternalLink size={13}/></a>)}
    </details>}
    <Reactions subject={'p-'+p.id} en={en}/>
   </div>
  </div>
  <div className="p6-next">
   <button onClick={()=>show(prev.id)} aria-label={t('이전 프로젝트','Previous project')+' · '+prev.title}><ChevronLeft size={16}/><span>{prev.title}</span></button>
   <span>{fmt(index+1)} / {fmt(count)}</span>
   <button onClick={()=>show(next.id)} aria-label={t('다음 프로젝트','Next project')+' · '+next.title}><span>{next.title}</span><ChevronRight size={16}/></button>
  </div>
 </Dialog>
}

type DeckProps={en:boolean,show:OpenProject};
export default function Projects({en,show}:DeckProps){
 const [all,expand]=useState(false),[photo,picture]=useState(false);
 const [view,update]=useState({first:0,n:3});
 const rail=useRef<HTMLDivElement>(null);
 const count=projects.length;
 const t=(k:string,e:string)=>en?e:k;
 useEffect(()=>{
  const el=rail.current;
  if(!el||all)return;
  function measure(){
    const track=rail.current;if(!track)return;
    const n=Number(getComputedStyle(track).getPropertyValue('--cols'))||1;
    const stride=(track.children[1] as HTMLElement).offsetLeft-(track.children[0] as HTMLElement).offsetLeft;
    const first=Math.max(0,Math.min(count-n,Math.round(track.scrollLeft/(stride||1))));
    update(v=>v.n===n&&v.first===first?v:{first,n});
  }
  const observer=new ResizeObserver(measure);
  observer.observe(el);measure();
  el.addEventListener('scroll',measure,{passive:true});
  return ()=>{observer.disconnect();el.removeEventListener('scroll',measure)}
 },[all,count]);
 function move(index:number,focus=false){
  const track=rail.current;
  if(!track)return;
  const last=count-view.n;
  const target=focus?Math.min(index,last):index>last?0:index<0?last:index;
  const card=track.children[target] as HTMLElement;
  if(focus)(track.children[index] as HTMLElement)?.focus({preventScroll:true});
  const left=card.offsetLeft-(view.n===1?(track.clientWidth-card.offsetWidth)/2:0);
  track.scrollTo({left,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 }
 const toggle=all?t('슬라이드','Slides'):t('전체 보기','View all');
 return <section id="projects" className="projects">
   <div className="heading"><h2>Projects <span className="project-count">{fmt(count)}</span></h2>
    <div className="p6-switch">
     <div role="group" aria-label={t('대표 이미지','Project covers')}>
      <button data-p6mode="0" aria-pressed={!photo} onClick={()=>picture(false)}><Box size={16}/>{t('모델','Models')}</button>
      <button data-p6mode="1" aria-pressed={photo} onClick={()=>picture(true)}><Camera size={16}/>{t('사진','Photos')}</button>
     </div>
     <button className="project-view" aria-label={toggle} aria-expanded={all} aria-controls="project-set" onClick={()=>expand(!all)}>
      {all?<GalleryHorizontal size={17}/>:<Grid2X2 size={16}/>}{toggle}
     </button>
    </div>
   </div>
   <div id="project-set">
    <div ref={rail} className={'p6-track'+(all?' all':'')+(photo?' photo':'')} role="group" aria-label={t('프로젝트 목록','Project list')}>
    {projects.map((p,index)=><button className={'p6-card p6-'+p.id} key={p.id} aria-haspopup="dialog" aria-label={p.title+' · '+t('프로젝트 보기','View project')}
      onClick={()=>show(p.id,photo?p.media.findIndex(m=>m[0]===p.photo):-1)}
      onKeyDown={e=>{
        if(all||!['ArrowLeft','ArrowRight'].includes(e.key))return;
        e.preventDefault();move((index+count+(e.key==='ArrowRight'?1:-1))%count,true);
      }}>
      <span className="p6-art">
       <img src={cover(p)} alt="" draggable={false} loading="lazy"/>
       <img src={poster(p.photo)} className="p6-real" alt="" draggable={false} loading="lazy"/>
       <span className="p6-num">{fmt(index+1)}</span>
       <span className="p6-open"><ArrowUpRight size={19}/></span>
      </span>
      <span className="p6-title"><strong>{p.title}</strong><Status p={p} en={en}/></span>
      <span className="p6-line">{t(p.ko,p.en)}</span>
     </button>)}
    </div>
    {!all&&<div className="p6-control">
      <button onClick={()=>move(view.first-1)} aria-label={t('이전 프로젝트 보기','Previous projects')}><ChevronLeft size={19}/></button>
      <div className="p6-trackline"><span style={{width:100*view.n/count+'%',transform:'translateX('+100*view.first/view.n+'%)'}}/></div>
      <span aria-live="polite">{fmt(view.first+1)}{view.n>1?'–'+fmt(view.first+view.n):''} / {fmt(count)}</span>
      <button onClick={()=>move(view.first+1)} aria-label={t('다음 프로젝트 보기','More projects')}><ChevronRight size={19}/></button>
    </div>}
   </div>
 </section>
}
