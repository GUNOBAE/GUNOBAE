import {useRef,useEffect, type ReactNode} from 'react';
import {X} from 'lucide-react';
export function Dialog({title,children,onClose,en,className=''}:{title:string,children:ReactNode,onClose:()=>void,en:boolean,className?:string}){
 const ref=useRef<HTMLDialogElement>(null);
 useEffect(()=>{
  const modal=ref.current!;modal.showModal();
  const prev=document.documentElement.style.overflow;
  document.documentElement.style.overflow='hidden';
  return ()=>{modal.close();document.documentElement.style.overflow=prev}
 },[]);
 return <dialog ref={ref} onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===ref.current)onClose()}} className={className} aria-labelledby="dialog-title">
   <div className="sheet"><div className="dialog-top"><h3 id="dialog-title">{title}</h3>
    <button type="button" className="close" aria-label={en?'Close':'닫기'} onClick={onClose}><X size={21}/></button>
   </div>{children}</div>
 </dialog>
}
