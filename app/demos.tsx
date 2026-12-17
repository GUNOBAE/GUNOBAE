import {useState,useRef} from "react";
import {Play, Pause, Box, Smile} from "lucide-react";

import {Model} from './viewer';

import type {ID} from './catalog';

const moods=[
 ['neutral','기본','Neutral'],['happy','기쁨','Joy'],['surprised','놀람','Surprise'],
 ['angry','분노','Anger'],['sad','슬픔','Sadness'],['crying','눈물','Tears']
];
type FaceAPI={setEmotion:(x:string)=>void,setActivity:(x:string)=>void,demo:()=>void,stop:()=>void,blink:()=>void,look:(x:number,y:number)=>void};
function Expressions({en}:{en:boolean}){
 const [selected,choose]=useState(0),[activity,act]=useState('idle'),[talk,speaking]=useState(false),[ready,setReady]=useState(false);
 const frame=useRef<HTMLIFrameElement>(null);
 const api=()=> (frame.current?.contentWindow as (Window & {BMOFace?:FaceAPI})|null)?.BMOFace;
 return <div className="approved-face">
  <div className="face-hardware">
   <div className="face-monitor"><iframe ref={frame} tabIndex={-1} src="./bmo-face.html" title="BMO v13.2 / R10 approved expression preview" onLoad={()=>{setReady(!!api());api()?.setEmotion(moods[selected][0]);api()?.setActivity(activity)}}/></div>
   <span className="face-led"><i/>BMO · R10</span>
  </div>
  <div className="face-panel">
   <div className="face-options">
    {moods.map(([id,ko,eng],i)=><button key={id} disabled={!ready} aria-pressed={i===selected} onClick={()=>{choose(i);api()?.setEmotion(id)}}>{en?eng:ko}</button>)}
   </div>
   <div className="face-activity">
    {[['idle','대기','Idle'],['listening','듣기','Listen'],['thinking','생각','Think']].map(([id,ko,eng])=><button key={id} disabled={!ready} aria-pressed={activity===id} onClick={()=>{act(id);speaking(false);api()?.stop();api()?.setActivity(id)}}>{en?eng:ko}</button>)}
    <button disabled={!ready} aria-pressed={talk} onClick={()=>{talk?api()?.stop():api()?.demo();speaking(!talk)}}>{talk?<Pause size={13}/>:<Play size={13}/>} {en?'Speak (silent)':'말하기(무음)'}</button>
    <button disabled={!ready} onClick={()=>api()?.blink()}>{en?'Blink':'깜빡임'}</button>
   </div>
  </div>
 </div>
}
export default function Demo({id,en}:{id:ID,en:boolean}){
 const [faces,set]=useState(false);
 if(id!=='bmo')return <Model id={id} en={en} demo/>;
 return <div className="robot-explore">
  <div className="robot-tabs" role="group" aria-label={en?'Interactive mode':'체험 모드'}>
   <button aria-pressed={!faces} onClick={()=>set(false)}><Box size={15}/>{en?'3D model':'3D 모델'}</button>
   <button aria-pressed={faces} onClick={()=>set(true)}><Smile size={15}/>{en?'Expressions':'표정·동작'}</button>
  </div>
  <div className="robot-content">{faces?<Expressions en={en}/>:<Model id={id} en={en} demo/>}</div>
 </div>
}
