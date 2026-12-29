'use client';
import {useEffect} from 'react';

// R10 modules own only the children of their slots and these two dialogs.
export function Community({en}:{en:boolean}){
 useEffect(()=>{
  if(!document.getElementById('community-module')){
   const s=document.createElement('script');
   s.src='./cv-community.js';s.id='community-module';s.async=true;
   document.body.appendChild(s);
  }
  document.documentElement.lang=en?'en':'ko';
  window.dispatchEvent(new Event('cv-mount'));
 },[en]);
 return <>
  <dialog id="detail" aria-labelledby="detailTitle" />
  <dialog id="pane" aria-labelledby="paneTitle" />
  <div role="status" id="flash" hidden />
 </>
}
export function Reactions({subject,en}:{subject:string,en:boolean}){
 useEffect(()=>{window.dispatchEvent(new Event('cv-mount'))},[subject,en]);
 return <div data-cv-slot="reaction" data-subject={subject} />
}

