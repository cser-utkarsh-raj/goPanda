import { ArrowUpRight, Download, Monitor, Apple, Terminal } from 'lucide-react';
import { PetDial, PandaFace } from '../widget/MiniWidget';

const repo='https://github.com/cser-utkarsh-raj/goPanda';
const base=repo+'/releases/latest/download/';
const platforms=[
  {name:'Windows',icon:Monitor,file:'goPanda-Setup.exe',type:'x64 · EXE'},
  {name:'macOS',icon:Apple,file:'goPanda.dmg',type:'Apple Silicon · DMG'},
  {name:'Linux',icon:Terminal,file:'goPanda.AppImage',type:'AppImage'},
];

export function LandingPage({onLaunchApp}:{onLaunchApp:()=>void}) {
  const current=platforms[/Mac/.test(navigator.platform)?1:/Linux/.test(navigator.platform)&&!/Android/.test(navigator.userAgent)?2:0];
  return <div className="grove">
    <header><div className="wordmark"><PandaFace/>goPanda</div>
      <a href={repo}>GitHub <ArrowUpRight size={16}/></a></header>
    <main>
      <section className="grove-hero">
        <div><h1>Find your focus.<br/><em>Keep your calm.</em></h1>
          <p>A tiny panda that keeps time above your windows. Drag it anywhere, start a focus session, or open your tasks and notes.</p>
          <div className="grove-actions">
            <a className="get" href={base+current.file}><Download size={17}/>Download for {current.name}</a>
            <button onClick={onLaunchApp}>Open web app <ArrowUpRight size={16}/></button>
          </div>
        </div>
        <div className="grove-scene"><div className="grove-sun"/><div className="grove-hills"/><PetDial time="18:45" progress={.75} label="Focus"/></div>
      </section>
      <section><h2>Get goPanda for desktop</h2>
        <div className="grove-downloads">{platforms.map(({name,icon:Icon,file,type})=>
          <div key={name}><Icon size={23}/><div><strong>{name}</strong><small>{type}{name==='Linux'&&<> · <a href={base+'goPanda.deb'}>DEB</a></>}</small></div>
          <a aria-label={'Download '+name} href={base+file}><Download size={19}/></a></div>)}</div>
      </section>
    </main>
    <footer><span>goPanda by <b>.dot</b></span><a href={repo+'/releases'}>All releases <ArrowUpRight size={15}/></a></footer>
  </div>;
}
