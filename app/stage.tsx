import {useEffect,useRef,useState} from 'react';
import {Layers,Box,RotateCcw,Pause,Play,SlidersHorizontal,Hand,Rotate3d,Plus,Scan} from 'lucide-react';
import type {ID} from './catalog';

export type Rig=Exclude<ID,'fox'>;
export type Joint={ko:string,en:string,min:number,max:number,initial:number};
export type StageState={
 playing:boolean,explode:number,focus:boolean,program:'pose'|'wave'|'cube',joints:number[],
 grip:number,reset:number,rotateX:number,rotateY:number
};
const parts=[
 ['얼굴 디스플레이','Face display'],['상부 커버','Top shell'],['후면 PCB','Rear PCB'],
 ['Raspberry Pi 5','Raspberry Pi 5'],['앞다리 링크','Front linkage'],['LiPo 배터리','LiPo battery'],['OLED 측면 커버','OLED side cover']
];
export default function Stage({id,en,demo}:{id:Rig,en:boolean,demo:boolean}){
 const [axes,define]=useState<readonly Joint[]>([]),[status,setStatus]=useState('loading'),[retry,attempt]=useState(0);
 const [running,run]=useState(id!=='so'),[spread,toggle]=useState(false),[mode,setMode]=useState<StageState['program']>('pose');
 const [focus,viewHand]=useState(false),[separation,split]=useState(100),[chosen,choose]=useState(-1);
 const [greeting,greet]=useState(false);
 const pins=useRef<(HTMLButtonElement|null)[]>([]);
 const stage=useRef<HTMLDivElement>(null),grip=useRef<HTMLInputElement>(null);
 const sliders=useRef<(HTMLInputElement|null)[]>([]),values=useRef<(HTMLOutputElement|null)[]>([]);
 const state=useRef<StageState>({playing:id!=='so',program:'pose',grip:0,joints:[],reset:0,explode:0,focus:false,rotateX:0,rotateY:0});
 const start=useRef<{x:number,y:number,sx:number,sy:number}|null>(null);
 function play(on:boolean){state.current.playing=on;run(on)}
 const label=(ko:string,eng:string)=>en?eng:ko;
 const arm=id==='so',hand=id==='tendon'||(arm&&focus);
 function readout(j:number[],curl:number){
  if(grip.current)grip.current.value=String(Math.round(curl));
  j.forEach((n,i)=>{
   const input=sliders.current[i],out=values.current[i];
   if(input)input.value=String(Math.round(n));
   if(out)out.value=Math.round(n)+(i===5?'%':'°');
  })
 }
 function mark(i:number,x:number,y:number,visible:boolean){
  const pin=pins.current[i];
  if(!pin)return;
  pin.hidden=!visible;
  if(!visible)return;
  pin.style.left=x+'%';pin.style.top=y+'%';
  pin.style.setProperty('--tip-x',x<25?'0%':x>75?'-100%':'-50%');
  pin.style.setProperty('--tip-y',y<20?'30px':'-100%')
 }
 useEffect(()=>{
  let done=false,release:(()=>void)|undefined;
  const holder=stage.current!;
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)play(false);
  setStatus('loading');greet(false);
  void import('./render').then(async({mount})=>{
   if(done)return;
   const scene=await mount(id,holder,state.current,readout,()=>done,mark,greet);
   if(!scene)return;
   if(done){scene.dispose();return}
   release=scene.dispose;
   define(scene.axes);setStatus('ready')
  }).catch(e=>{if(!done){console.error(e);setStatus('error')}});
  return ()=>{done=true;release?.()}
 },[id,retry]);
 useEffect(()=>{readout(state.current.joints,state.current.grip)},[axes,spread,mode,focus]);
 function select(next:StageState['program']){
  const c=state.current;
  if(next==='pose'){play(false);c.joints=[...c.joints]}
  else play(true);
  c.program=next;setMode(next)
 }
 function explode(to:boolean){
  if(id==='wall'){state.current.focus=false;viewHand(false)}
  state.current.explode=to?1:0;split(100);choose(-1);toggle(to)
 }
 function reset(){
  const c=state.current;
  c.rotateX=c.rotateY=0;
  if(spread){c.explode=1;split(100);choose(-1);return}
  if(id==='wall'){c.focus=false;viewHand(false)}
  c.reset++;
  if(arm){select('pose');c.joints=axes.map(a=>a.initial);readout(c.joints,0)}
  if(hand){play(false);c.grip=0;readout([],0)}
 }
 function focusToggle(){
  const c=state.current;
  c.rotateX=c.rotateY=0;
  if(id==='wall'){c.focus=!focus;viewHand(!focus);return}
  if(!focus){
   c.grip=c.joints[5]||0;
   select('pose');play(!matchMedia('(prefers-reduced-motion:reduce)').matches)
  }else{
   select('pose');c.joints[5]=c.grip
  }
  c.focus=!focus;viewHand(!focus)
 }
 const ready=status==='ready';
 const pause=<button className="play-3d" disabled={!ready} onClick={()=>play(!running)}
  aria-label={running?label('동작 일시정지','Pause motion'):label('동작 재생','Play motion')} title={running?label('동작 일시정지','Pause motion'):label('동작 재생','Play motion')}>
   {running?<Pause size={13} fill="currentColor"/>:<Play size={13} fill="currentColor"/>}
  </button>;
 const restore=<button onClick={reset} title={label('초기화','Reset')} aria-label={label('초기화','Reset')}><RotateCcw size={15}/></button>;
 return <div className={'cad-stage'+(demo?' in-dialog':'')+(spread?' separated':'')}>
   <div className="cad-bar">
    {arm?<button disabled={!ready} onClick={focusToggle} aria-pressed={focus}><Scan size={15}/>{focus?label('팔 전체','Full arm'):label('손 확대','Hand detail')}</button>:
     !hand&&!spread?<div className="cad-transport">{pause}{restore}{id==='wall'&&
      <button className="eye-detail" disabled={!ready} onClick={focusToggle} aria-pressed={focus}>
       <Scan size={15}/>{focus?label('전체 보기','Full view'):label('눈 확대','Eye detail')}
      </button>}</div>:<span/>}
    <button className="cad-explode" disabled={!ready} aria-pressed={spread} onClick={()=>explode(!spread)}>
     {spread?<Box size={15}/>:<Layers size={15}/>}{spread?label('조립 보기','Assemble'):label('분해 보기','Explode')}</button>
   </div>
   <div className="model-box">
    <div className="model-window" ref={stage} role="img" tabIndex={0}
     aria-label={label('3D 모델, 드래그 또는 방향키로 회전','3D model, rotate by dragging or using the arrow keys')}
     onPointerDown={e=>{
      if(!e.isPrimary||e.button!==0)return;
      e.currentTarget.setPointerCapture(e.pointerId);
      start.current={x:e.clientX,y:e.clientY,sx:state.current.rotateX,sy:state.current.rotateY};
     }}
     onPointerMove={e=>{
      const a=start.current;if(!a||!e.isPrimary)return;
      state.current.rotateX=a.sx-(e.clientX-a.x)*.012;
      state.current.rotateY=Math.min(1.12,Math.max(-1.27,a.sy+(e.clientY-a.y)*.009));
     }}
     onLostPointerCapture={()=>{start.current=null}}
     onKeyDown={e=>{
      if(e.key==='Home'){e.preventDefault();reset()}
      if(!e.key.startsWith('Arrow'))return;
      e.preventDefault();
      const c=state.current;
      if(['ArrowLeft','ArrowRight'].includes(e.key))c.rotateX+=e.key==='ArrowLeft'?.18:-.18;
      else c.rotateY=Math.min(1.12,Math.max(-1.27,c.rotateY+(e.key==='ArrowUp'?.14:-.14)));
     }}/>
    {id==='bmo'&&<span lang="en" role="status" className="bmo-hello" aria-hidden={!ready||spread||!greeting} data-show={ready&&!spread&&greeting}>Hi~ I'm BMO!</span>}
    {!ready&&<div className="rig-loading" role="status">{status==='error'?<button onClick={()=>attempt(retry+1)}><RotateCcw size={14}/>{label('3D 다시 불러오기','Retry 3D model')}</button>:<><Rotate3d size={21}/>{label('3D 모델 불러오는 중','Loading 3D model')}</>}</div>}
    {id==='r3'&&spread&&parts.map(([ko,eng],i)=><button key={eng} hidden ref={el=>{pins.current[i]=el}} className="pin" aria-label={en?eng:ko}
      aria-pressed={chosen===i} onClick={()=>choose(chosen===i?-1:i)}><Plus size={11} strokeWidth={2.5}/><span>{en?eng:ko}</span></button>)}
   </div>
   {spread?<div className="cad-control cad-separation">
    <button onClick={()=>{split(0);state.current.explode=0}}>{label('조립','Closed')}</button>
    <input aria-label={label('분해 단계','Separation')} type="range" min={0} max={100} step={1} value={separation}
     onChange={e=>{split(+e.target.value);state.current.explode=+e.target.value/100}}/>
    <button onClick={()=>{split(100);state.current.explode=1}}>{label('분해','Open')}</button>{restore}
   </div>:hand?<div className="cad-control">{pause}
    <span>{label('펴기','Open')}</span>
    <input type="range" aria-label={label('손가락 굽힘','Grip')} min={0} max={100} step={1} defaultValue={0} ref={grip}
     onPointerDown={()=>play(false)} onChange={e=>{play(false);state.current.grip=+e.target.value}}/>
    <span>{label('쥐기','Grip')}</span>{restore}
   </div>:arm&&<>
    <div className="cad-programs">
     <button aria-pressed={mode==='pose'} onClick={()=>select('pose')}><SlidersHorizontal size={14}/>{label('수동','Manual')}</button>
     <button aria-pressed={mode==='wave'} onClick={()=>select('wave')}><Hand size={14}/>{label('자동 동작','Auto demo')}</button>
     <button aria-pressed={mode==='cube'} onClick={()=>select('cube')}><Box size={14}/>{label('큐브 이동','Transfer')}</button>
     {mode!=='pose'?pause:restore}
    </div>
    {mode==='pose'&&<div className="joint-bank">
     {axes.map((a,i)=><label key={a.ko}><span>{en?a.en:a.ko}</span>
      <output ref={n=>{values.current[i]=n}}>{Math.round(a.initial)}{i===5?'%':'°'}</output>
      <input ref={n=>{sliders.current[i]=n}} type="range" min={a.min} max={a.max} step={1} defaultValue={a.initial}
       aria-label={en?a.en:a.ko} onChange={e=>{state.current.joints[i]=Number(e.target.value);readout(state.current.joints,0)}}/>
      </label>)}
    </div>}
   </>}
 </div>
}
