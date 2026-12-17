import {useRef,useState} from 'react';
import {ChevronLeft, ChevronRight, Layers, RotateCcw, Box, Rotate3d, Plus} from 'lucide-react';
import Stage from './stage';
import {projects} from './catalog';
import type {ID} from './catalog';

const available:ID[]=['fox','r3','so','bmo','wall','tendon'];


export default function Showcase({en}:{en:boolean}){
 const [index,setIndex]=useState(0);
 const id=available[index];
 return <div className="showcase">
  <div className="blueprint" aria-hidden><i/><i/><i/><i/></div>
  <Model id={id} key={id} en={en}/>
  <div className="switch" aria-label={en?'Featured projects':'대표 프로젝트'} role="group">
   <button aria-label={en?'Previous model':'이전 모델'} onClick={()=>setIndex((index+available.length-1)%available.length)}><ChevronLeft size={19}/></button>
   <div><strong aria-live="polite">{projects.find(p=>p.id===id)?.title}</strong>
    <div className="ticks">{available.map((key,i)=><button key={key} aria-label={projects.find(p=>p.id===key)?.title} aria-pressed={index===i} onClick={()=>setIndex(i)}/>)}</div>
   </div>
   <button aria-label={en?'Next model':'다음 모델'} onClick={()=>setIndex((index+1)%available.length)}><ChevronRight size={19}/></button>
  </div>
 </div>
}

export function Model({id,en,demo=false}:{id:ID,en:boolean,demo?:boolean}){
 return <div className={'viewer viewer-'+id}>
  {id==='fox'?<Fox en={en}/>:<Stage id={id} en={en} demo={demo}/>}
 </div>
}
const layers=['base','panels','fox','type','qr','mint'];
function Fox({en}:{en:boolean}){
 const [angle,rotate]=useState(-14),[pitch,setPitch]=useState(12),[explode,spread]=useState(false),[zoom,scale]=useState(1);
 const [drag,setDrag]=useState(false);
 const start=useRef<{x:number,y:number,a:number,p:number}|null>(null);
 const reset=()=>{rotate(-14);setPitch(12);scale(1);spread(false)};
 const flip=()=>{spread(false);rotate(a=>Math.round(a/180)*180+180);setPitch(8)};
 const move=(a:number)=>{spread(false);rotate(a);setPitch(0)};
 const back=Math.cos(angle*Math.PI/180)<0;
 return <>
  <div className={'fox-stage '+(explode?'spread':'')+(drag?' dragging':'')+(angle===-14&&pitch===12&&!explode&&zoom===1?' idle':'')} role="slider" aria-label={en?'Rotate business card':'명함 회전'} aria-valuemin={0} aria-valuemax={360} aria-valuenow={Math.round((angle%360+360)%360)} tabIndex={0}
   onPointerDown={e=>{if(!e.isPrimary||e.button!==0)return;e.currentTarget.setPointerCapture(e.pointerId);start.current={x:e.clientX,y:e.clientY,a:angle,p:pitch};setDrag(true)}}
   onPointerMove={e=>{const a=start.current;if(!a)return;rotate(a.a+(e.clientX-a.x)*.8);setPitch(Math.max(-65,Math.min(65,a.p-(e.clientY-a.y)*.45)))}}
   onPointerUp={e=>{setDrag(false);if(start.current&&Math.abs(e.clientX-start.current.x)<4&&Math.abs(e.clientY-start.current.y)<4)flip();start.current=null}}
   onPointerCancel={()=>{setDrag(false);start.current=null}}
   onKeyDown={e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','Enter',' '].includes(e.key)){e.preventDefault();if(e.key==='ArrowLeft')rotate(a=>a-15);else if(e.key==='ArrowRight')rotate(a=>a+15);else if(e.key==='ArrowUp')setPitch(p=>Math.min(65,p+10));else if(e.key==='ArrowDown')setPitch(p=>Math.max(-65,p-10));else if(e.key==='Home')reset();else flip()}}}>
   <span className="cardbody" style={{transition:drag?'none':undefined,transform:'rotateX('+pitch+'deg) rotateY('+angle+'deg) rotateZ('+(explode?-9:0)+'deg) scale('+(explode?.76:zoom)+')'}}>
    {layers.map((part,i)=><img key={part} draggable={false} src={'./fox/'+part+'.svg'} style={{transform:'translateZ('+(explode?(i-2.5)*9:i*.015)+'cqh)'}} alt=""/>)}
    <img className="card-back" src="./fox/back.svg" alt="" draggable={false}/>
   </span>
   <span className="orbit-label"><Rotate3d size={14}/>{en?'Drag to orbit':'드래그하여 회전'} · {back?(en?'Back':'뒷면'):(en?'Front':'앞면')}</span>
  </div>
  <button className={'action-toggle '+(explode?'active':'')} onClick={()=>{rotate(explode?-14:-24);setPitch(explode?12:45);spread(!explode)}}>{explode?<Box size={16}/>:<Layers size={16}/>}{explode?(en?'Assemble':'조립 보기'):(en?'Exploded view':'분해 보기')}</button>
  <div className="card-controls" role="group" aria-label={en?'Card view':'명함 보기'}>
    <button aria-pressed={!back&&!explode} onClick={()=>move(0)}>{en?'Front':'앞면'}</button><button aria-pressed={back&&!explode} onClick={()=>move(180)}>{en?'Back':'뒷면'}</button>
    <button onClick={()=>scale(z=>z>=1.23?1:z+.12)} aria-label={en?'Zoom':'확대'}><Plus size={16}/></button><button onClick={reset} aria-label={en?'Reset':'초기화'}><RotateCcw size={16}/></button>
  </div>
 </>
}
