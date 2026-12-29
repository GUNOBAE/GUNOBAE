'use client';
import {useState} from 'react';
import {Box, CircuitBoard, Cpu, Code2, Terminal, GitBranch, Layers, Wrench, ScanLine, Bot, Camera, Network, Monitor, Activity, Pause, Play} from 'lucide-react';
const tools=[
 ['ROS 2','로봇 제어 · 노드 통신','Robot control and messaging',Network,'#253d5d'],
 ['Fusion 360','기구 설계 · 조립','Mechanical CAD and assembly',Box,'#ef7028'],
 ['NX CAD','3D 기구 설계','Mechanical design',Layers,'#008b80'],
 ['KiCad','회로도 · PCB 레이아웃','Schematics and PCB layout',CircuitBoard,'#245ba1'],
 ['MuJoCo','동역학 및 파지 시뮬레이션','Dynamics and grasp simulation',Activity,'#2165ad'],
 ['Arduino','서보 및 임베디드 제어','Servo and embedded control',Cpu,'#01979e'],
 ['Raspberry Pi','온보드 컴퓨팅','Onboard computing',Cpu,'#bf285c'],
 ['Blender','메시 가공 및 모델링','Mesh processing and modeling',Box,'#dd742d'],
 ['Python','로봇 소프트웨어 · 실험','Robotics software and experiments',Code2,'#3679a8'],
 ['C / C++','MCU 펌웨어 및 Arduino','MCU firmware and Arduino',Code2,'#315774'],
 ['STM32','임베디드 펌웨어 실습','Embedded firmware practice',Cpu,'#146bc2'],
 ['RP2040','마이크로컨트롤러 제어','Microcontroller control',Cpu,'#b62b53'],
 ['Ubuntu / Linux','개발 · 로봇 운영 환경','Robotics development environment',Terminal,'#d45427'],
 ['Git / GitHub','버전 관리 · 협업','Version control and collaboration',GitBranch,'#232c33'],
 ['VS Code','개발 환경','Development environment',Code2,'#2383ba'],
 ['Bambu Studio','FDM 슬라이싱 · 다색 출력','FDM slicing and multicolor printing',Layers,'#049970'],
 ['3D Printing','시제품 제작 · 조립','Prototyping and assembly',Wrench,'#556b79'],
 ['RealSense','RGB-D 센싱','RGB-D sensing',Camera,'#016ea7'],
 ['PPO / RL','강화학습 보행·파지 실험','Reinforcement-learning experiments',Bot,'#8258b2'],
 ['PCB Assembly','납땜 · 하네스 · 시스템 통합','Soldering, wiring and integration',CircuitBoard,'#447c4d'],
 ['ezHMI','디스플레이 및 HMI 설계 실습','Touch-display and HMI practice',Monitor,'#a96b37']
] as const;
export default function Toolkit({en}:{en:boolean}){
 const [paused,pause]=useState(false),[selected,pick]=useState(-1);
 const t=(ko:string,eng:string)=>en?eng:ko;
 return <section className="toolkit" aria-label={t('사용 도구','Tools I use')}>
  <div className="wrap toolkit-wrap">
   <div className="toolkit-title"><h2>Toolkit</h2><button onClick={()=>pause(!paused)} aria-label={paused?t('자동 스크롤 재생','Resume automatic scroll'):t('자동 스크롤 멈춤','Pause automatic scroll')} title={paused?'Play':'Pause'}>{paused?<Play size={15}/>:<Pause size={15}/>}</button></div>
   <div className={'tool-viewport '+(paused||selected!==-1?'paused':'')} onMouseLeave={()=>pick(-1)}>
    <div className="tool-marquee">{[0,1].map(copy=><div className="tool-track" key={copy} aria-hidden={copy===1||undefined}>
     {tools.map(([name,ko,eng,Icon,color],i)=><button className="tool-chip" tabIndex={copy===1?-1:0} key={name} onFocus={()=>pick(i)} onBlur={()=>pick(-1)} onClick={()=>{pick(i);pause(true)}} onMouseEnter={()=>pick(i)} title={t(ko,eng)}><Icon size={24} color={color} strokeWidth={1.9}/>{name}</button>)}
    </div>)}</div>
   </div>
   <a href="#skills" className="skills-link4">Skills <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M3 6l5 5 5-5"/></svg></a>
  </div>
  {selected!==-1&&<div className="tool-explain" role="status"><b>{tools[selected][0]}</b> · {t(tools[selected][1],tools[selected][2])}</div>}
 </section>
}
