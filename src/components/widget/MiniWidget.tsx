import React, { useEffect } from 'react';
import { Pause, Play } from 'lucide-react';
import { PandaMood, PomodoroPhase, SubTask, TimerMode } from '../../types';
import { formatTime } from '../../utils/time';

interface MiniWidgetProps {
  mode: TimerMode;
  phase: PomodoroPhase;
  remainingSeconds: number;
  totalDurationSeconds: number;
  stopwatchElapsedSeconds: number;
  isRunning: boolean;
  activeTask: SubTask | null;
  mood: PandaMood;
  soundEnabled: boolean;
  onTogglePlayPause: () => void;
  onSkipPhase: () => void;
  onExpand: () => void;
  bubbleNotification?: string | null;
}

import { useRef, useState } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { Maximize2, X } from 'lucide-react';
import { isTauri, desktopClose } from '../../services/desktopBridge';

export function PandaFace() {
  return <svg viewBox="0 0 120 94" className="pet-face" aria-hidden="true">
    <g fill="#233732"><circle cx="25" cy="24" r="18"/><circle cx="95" cy="24" r="18"/></g>
    <g fill="#576961"><circle cx="25" cy="24" r="10"/><circle cx="95" cy="24" r="10"/></g>
    <path d="M9 57C9 29 31 13 60 13S111 29 111 57Q111 88 60 88T9 57" fill="#fffdf5" stroke="#233732" strokeWidth="3"/>
    <g fill="#233732">
      {[37,83].map(x=><g key={x}><ellipse cx={x} cy="50" rx="13" ry="17" transform={'rotate('+(x<60?32:-32)+' '+x+' 50)'}/>
      <g className="pet-blink"><circle cx={x} cy="48" r="6" fill="#101b1c"/><circle cx={x-2} cy="46" r="3" fill="white"/></g>
      <ellipse cx={x<60?24:96} cy="65" rx="7" ry="4" fill="#ffb4a1"/></g>)}
      <path d="M54 56Q60 53 66 56Q66 62 60 62Q54 62 54 56"/>
      <path d="M52 64Q56 69 60 63Q64 69 68 64" fill="none" stroke="#233732" strokeWidth="2" strokeLinecap="round"/>
    </g>
    <path d="M60 17Q39 17 41 3Q57 2 60 17M60 17Q61 0 80 1Q79 17 60 17" fill="#73b873" stroke="#386945" strokeWidth="1.5"/>
  </svg>;
}

export function PetDial({time,progress,label}:{time:string;progress:number;label:string}) {
  return <div className="pet-dial" style={{background:'conic-gradient(#65d2a1 '+progress*360+'deg,#39594f 0)'}}>
    <div className="pet-core"><PandaFace/><strong style={{fontSize:time.length>5?21:30}}>{time}</strong><small>{label}</small></div>
  </div>;
}

export function MiniWidget(p:MiniWidgetProps) {
  const native=isTauri();
  const [pos,setPos]=useState({x:Math.max(0,innerWidth-202),y:Math.max(0,innerHeight-202)});
  const start=useRef<{x:number;y:number}|null>(null);
  const clamp=(x:number,y:number)=>setPos({x:Math.max(0,Math.min(innerWidth-184,x)),y:Math.max(0,Math.min(innerHeight-184,y))});
  useEffect(()=>{
    const resize=()=>clamp(pos.x,pos.y);
    window.addEventListener('resize',resize);
    return ()=>window.removeEventListener('resize',resize);
  },[pos]);
  const watch=p.mode==='stopwatch';
  const time=formatTime(watch?p.stopwatchElapsedSeconds:p.remainingSeconds);
  const progress=watch?(p.stopwatchElapsedSeconds%60)/60:Math.min(1,p.remainingSeconds/Math.max(1,p.totalDurationSeconds));
  const label=watch?'Stopwatch':p.mode==='countdown'?'Countdown':p.phase==='work'?'Focus':'Break';
  return <div className={'pet-shell '+(native?'native-pet':'web-pet')} style={native?{}:{left:pos.x,top:pos.y}}>
    <div className="pet-grip" title="Drag panda to move" onPointerDown={e=>{
      if(e.button!==0)return;
      if(native){void invoke('drag_pet').catch(console.error);return;}
      e.currentTarget.setPointerCapture(e.pointerId);
      start.current={x:e.clientX-pos.x,y:e.clientY-pos.y};
    }} onLostPointerCapture={()=>start.current=null} onPointerMove={e=>{
      if(start.current)clamp(e.clientX-start.current.x,e.clientY-start.current.y);
    }}>
      <PetDial time={time} progress={progress} label={label}/>
    </div>
    <button className="pet-play" title={p.isRunning?'Pause':'Start'} onClick={p.onTogglePlayPause}>{p.isRunning?<Pause size={15} fill="currentColor"/>:<Play size={15} fill="currentColor"/>}</button>
    <button className="pet-expand" title="Open full workspace" onClick={p.onExpand}><Maximize2 size={15}/></button>
    {native&&<button className="pet-close" title="Quit goPanda" onClick={desktopClose}><X size={14}/></button>}
  </div>;
}
