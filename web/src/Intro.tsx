import AnimatedScene from './AnimatedScene';
import {useEffect,useRef,useState,type CSSProperties} from 'react';
import './Intro.css';
const scenes=[
 {image:'01-cloud-island-2d.png',title:'拨云初见',duration:5000,line:'在软软的云间小世界里，藏着来自千百年前的吉羊纹样。'},
 {image:'02-pattern-cards-2d.png',title:'寻羊揭谜',duration:6000,line:'先到【寻羊揭谜】翻开文物卡片，看看古人把小羊藏在了哪些器物上。'},
 {image:'03-stream-wander-2d.png',title:'羊羊世界',duration:6000,line:'再踏入【羊羊世界】，跟着流云溪水，和慢悠悠游荡的文物小羊碰面。'},
 {image:'pattern-library',title:'纹样图鉴',duration:6500,line:'最后翻开【纹样图鉴】，认识古人在器物上留下的巧思。'},
];
export default function Intro({onDone}:{onDone:()=>void}){
 const [step,setStep]=useState(0);
 const done=useRef(onDone);done.current=onDone;

 useEffect(()=>{const timer=setTimeout(()=>{if(step===scenes.length-1)done.current();else setStep(v=>v+1)},scenes[step].duration);return()=>clearTimeout(timer)},[step]);
 useEffect(()=>{const previous=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.body.style.overflow=previous}},[]);
 return <div className="cloud-intro" role="dialog" aria-modal="true" aria-label="云间寻小羊开场" onKeyDown={e=>{if(e.key==='Escape')done.current()}}><div className="intro-brand">云间寻小羊<span>序 · 云里遇吉祥</span></div>{step<scenes.length&&<button autoFocus className="intro-skip" onClick={()=>done.current()}>跳过动画 →</button>}{<><div className="intro-stage">{scenes.map((s,i)=><div key={s.image} className={'intro-scene '+(step===i?'is-active is-started':step>i?'is-started':'')} aria-hidden={step!==i} style={{'--scene-duration':s.duration+'ms'} as CSSProperties}><AnimatedScene index={i}/><div className="intro-caption"><span className="intro-chapter">0{i+1} / {s.title}</span><p>{s.line}</p>{i===scenes.length-1&&<span className="intro-closing">在云间，慢慢遇见吉祥。</span>}</div></div>)}</div><div className="intro-timeline" aria-label={`第 ${step+1} 幕，共 ${scenes.length} 幕`}>{scenes.map((s,i)=><span key={s.image} className={step===i?'active':i<step?'done':''} style={{'--scene-duration':s.duration+'ms'} as CSSProperties}><i/></span>)}</div></>}</div>
}
