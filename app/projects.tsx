import {useEffect, useState,useRef} from "react";
import {Grid2X2, GalleryHorizontal, Minus, Play, BookOpen, Box, ChevronDown, ChevronRight, ChevronLeft, Camera, Cpu, Paintbrush, Boxes} from "lucide-react";
import useEmblaCarousel from 'embla-carousel-react';
import {Github} from "./icons";
import {Dialog} from "./shared";
import Demo from "./demos";
import {account,projects,poster,cover,ongoing,type Project,type ID} from './catalog';
export type OpenProject=(id:ID,slide?:number)=>void;
const number=(p:Project)=>String(projects.indexOf(p)+1).padStart(2,'0');
function Repo({p,en,full=false}:{p:Project,en:boolean,full?:boolean}){
 if(!p.repo)return null;
 const label=p.id==='so'?(en?'Hand build on GitHub':'손 제작 기록 · GitHub'):(en?'View on GitHub':'GitHub에서 보기');
 return <a className={'repo '+(full?' has-name':'')} href={account+'/'+p.repo} target="_blank" rel="noreferrer" aria-label={p.title+' · '+label} title={label}>
 <Github size={full?18:20}/>{full&&label}</a>
}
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

export function ProjectDialog({id,en,slide,go,show,close}:{id:ID,en:boolean,slide:number,go:(n:number)=>void,show:OpenProject,close:()=>void}){
 const index=projects.findIndex(p=>p.id===id),p=projects[index],item=p.media[slide];
 const n=projects.length;
 const contents=useRef<HTMLDivElement>(null);
 useEffect(()=>{const d=contents.current?.closest('dialog');if(d)d.scrollTop=0},[id]);
 return <Dialog title={p.title} className="gallery project-modal" en={en} onClose={close}>
  <div className="project-layout" ref={contents}>
   <div className="project-show">
    <div key={id+'-'+slide} className={'media-pane '+(item?'':'demo')}>
     {!item?<Demo id={id} en={en}/>:item[0].endsWith('.mp4')?<video autoPlay playsInline muted loop controls src={'./work/'+item[0]} poster={poster(item[0])} aria-label={item[en?2:1]}/>:<img src={poster(item[0])} alt={item[en?2:1]}/>}
    </div>
    <div className="gallery-nav"><div className="thumbs">
     <button className="demo-thumb" onClick={()=>go(-1)} aria-pressed={!item} aria-label={en?'Interactive 3D':'3D 체험'}><Box size={17}/>3D</button>
     {p.media.map(([m,ko,eng],i)=><button key={m} onClick={()=>go(i)} aria-label={en?eng:ko} title={en?eng:ko} aria-pressed={i===slide}>
      <img alt="" src={poster(m)}/>{m.endsWith('.mp4')&&<Play size={13} fill="white"/>}
     </button>)}
    </div></div>
    {item&&<p className="caption" aria-live="polite">{item[en?2:1]}</p>}
   </div>
   <div className="project-overview">
    <div className="project-meta"><span>PROJECT {number(p)}</span><span>{p.year}</span>
     {ongoing.includes(id)&&<span className="project-state">{en?'In progress':'진행 중'}</span>}
    </div>
    <h4>{en?p.en:p.ko}</h4>
    <p>{p.description[en?1:0]}</p>
    <div className="tech-tags">{p.tech.map(x=><span key={x}>{x}</span>)}</div>
    {(p.repo||p.log)&&<div className="project-detail-actions">
     <Repo p={p} en={en} full/>
     {p.log&&<a className="build-log" href={p.log} target="_blank" rel="noreferrer"><BookOpen size={16}/>{en?'Build log':'제작기'}</a>}
    </div>}
    {p.credits.length>0&&<div className="sources"><h5>{en?'Open source & references':'오픈소스 · 참고 자료'}</h5>
      {p.credits.map(([name,link])=><a key={link} href={link} target="_blank" rel="noreferrer">{name}</a>)}
    </div>}
   </div>
  </div>
  <div className="step-project">
   <button onClick={()=>show(projects[(index+n-1)%n].id)} aria-label={en?'Previous project':'이전 프로젝트'}><ChevronLeft size={16}/>{en?'Previous':'이전'}</button>
   <span>{String(index+1).padStart(2,'0')} / {n}</span>
   <button onClick={()=>show(projects[(index+1)%n].id)} aria-label={en?'Next project':'다음 프로젝트'}>{projects[(index+1)%n].title}<ChevronRight size={16}/></button>
  </div>
 </Dialog>
}
function Card({p,en,show}:{p:Project,en:boolean,show:OpenProject}){
 const [swap,setSwap]=useState(false);
 const movie=p.media.findIndex(m=>m[0].endsWith('.mp4'));
 const preview=poster(p.photo);
 const launch=()=>show(p.id);
 return <article className={'project entry-'+p.id+(swap?' swapped':'')} onMouseLeave={()=>setSwap(false)}>
  <div className={'cover cover-'+p.id}>
   <button className="cover-btn" onClick={launch} aria-label={p.title+' · '+(en?'Project overview':'프로젝트 개요')}>
    <img src={cover(p)} alt={p.title} draggable={false} loading="lazy"/>
    <img src={preview} className="alt-cover" alt="" draggable={false} loading="lazy"/>
    <span className="project-no">PROJECT <b>{number(p)}</b></span>
   </button>
   <button className="touch-photo" onClick={()=>setSwap(!swap)} aria-pressed={swap} aria-label={p.id==='fox'?(en?'Show back':'뒷면 보기'):(en?'Show photograph':'실물 사진 보기')}>{swap?<Box size={16}/>:<Camera size={16}/>}</button>
   {movie!==-1&&<button className="watch" aria-label={p.title+(en?' demo video':' 영상 재생')} onClick={()=>show(p.id,movie)}><Play size={13} fill="currentColor"/></button>}
  </div>
  <div className="p-info"><button onClick={launch}><strong>{p.title}{ongoing.includes(p.id)&&<span className="project-state">{en?'In progress':'진행 중'}</span>}</strong><span>{en?p.en:p.ko}</span></button><Repo p={p} en={en}/></div>
 </article>
}
type DeckProps={en:boolean,show:OpenProject};
function Slider({en,show}:{en:boolean,show:OpenProject}){
 const [embla,api]=useEmblaCarousel({loop:true,align:'center',startIndex:1,duration:27,skipSnaps:true,breakpoints:{'(prefers-reduced-motion: reduce)':{duration:0}}});
 const [slide,setSlide]=useState(1);
 useEffect(()=>{
  if(!api)return;
  const selected=()=>setSlide(api.selectedScrollSnap());
  selected();
  api.on('select',selected).on('reInit',selected);
  return ()=>{api.off('select',selected).off('reInit',selected)}
 },[api]);
 return <div className="project-rail" role="region" aria-roledescription={en?'Carousel':'슬라이드'} aria-label={en?'Project photos':'프로젝트 사진'}
  onKeyDown={e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();e.key==='ArrowRight'?api?.scrollNext():api?.scrollPrev()}}}>
  <div className="rail-window" ref={embla}>
   <div className="rail-track">
    {projects.map((p,index)=><div key={p.id} className={'rail-item'+(slide===index?' selected':'')}><Card p={p} en={en} show={show}/></div>)}
   </div>
  </div>
  <div className="rail-bottom">
   <button className="rail-skip" onClick={()=>api?.scrollPrev()} aria-label={en?'Previous slide':'이전 슬라이드'}><ChevronLeft size={19}/></button>
   <div className="rail-index" role="group" aria-label={en?'Choose project':'프로젝트 선택'}>
    {projects.map((p,index)=><button key={p.id} onClick={()=>api?.scrollTo(index)} title={p.title} aria-label={p.title} aria-pressed={index===slide}/>)}
   </div>
   <span aria-live="polite"><b>{String(slide+1).padStart(2,'0')}</b> / {String(projects.length).padStart(2,'0')}</span>
   <button className="rail-skip" onClick={()=>api?.scrollNext()} aria-label={en?'Next slide':'다음 슬라이드'}><ChevronRight size={19}/></button>
  </div>
 </div>
}
function MiniProjects({en}:{en:boolean}){
 return <section className="mini-projects" id="mini-projects" aria-labelledby="mini-title">
   <div className="mini-title"><h3 id="mini-title">Mini Projects</h3>
     <span>{en?'Coming soon':'공개 예정'}</span>
   </div>
   <ul>
    <li><Boxes aria-hidden="true"/>{en?'3D modeling':'3D 모델링'}</li>
    <li><Cpu aria-hidden="true"/>{en?'PCB design':'PCB 설계'}</li>
    <li><Paintbrush aria-hidden="true"/>{en?'Painting':'도색'}</li>
   </ul>
 </section>
}
export default function Projects({en,show}:DeckProps){
 const [all,expand]=useState(false);
 const count=projects.length;
 return <section id="projects" className="projects">
   <div className="heading"><h2>Projects <span className="project-count">{String(count).padStart(2,'0')}</span></h2>
    <button className="project-view" aria-expanded={all} aria-controls="project-set" onClick={()=>expand(!all)}>
      {all?<GalleryHorizontal size={17}/>:<Grid2X2 size={16}/>}
      {all?(en?'Slideshow':'슬라이드 보기'):(en?'View all '+count:'전체 '+count+'개 보기')}
    </button>
   </div>
   <div id="project-set">
    {all?<><div className="project-grid">
      {projects.map(p=><Card key={p.id} p={p} en={en} show={show}/>)}
     </div>
     <button className="fold-list" onClick={()=>{expand(false);document.getElementById('projects')?.scrollIntoView()}}><Minus size={15}/>{en?'Show less':'접기'}</button></>:<Slider en={en} show={show}/>}
   </div>
   <MiniProjects en={en}/>
 </section>
}
