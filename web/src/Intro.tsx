import AnimatedScene from './AnimatedScene';
import {useEffect,useRef,useState,type CSSProperties} from 'react';
import './Intro.css';
const scenes=[
 {image:'01-cloud-island-2d.png',title:'拨云初见',duration:5000,line:'在软软的云间小世界里，藏着来自千百年前的吉羊纹样。'},
 {image:'02-pattern-cards-2d.png',title:'翻开羊羊',duration:6000,line:'你可以先在【寻羊揭谜】里翻开纹样卡片，揭开古羊的秘密档案；'},
 {image:'03-stream-wander-2d.png',title:'溪水流长',duration:6000,line:'再踏入【羊羊世界】，跟着流云溪水，和慢悠悠游荡的文物小羊碰面；'},
 {image:'04-pottery-workshop-2d.png',title:'窑火生暖',duration:8500,line:'最后走进【陶艺羊羊工坊】，亲手捏一只属于自己的祥瑞小羊，把古老纹样变成独属于你的小宝藏。'}
];
export default function Intro({onDone}:{onDone:()=>void}){
 const [step,setStep]=useState(0);
 const done=useRef(onDone);done.current=onDone;

 useEffect(()=>{const timer=setTimeout(()=>{if(step===scenes.length)done.current();else setStep(v=>v+1)},step===scenes.length?6000:scenes[step].duration);return()=>clearTimeout(timer)},[step]);
 useEffect(()=>{const previous=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.body.style.overflow=previous}},[]);
 return <div className="cloud-intro" role="dialog" aria-modal="true" aria-label="云间寻小羊开场" onKeyDown={e=>{if(e.key==='Escape')setStep(scenes.length)}}><div className="intro-brand">云间寻小羊<span>序 · 云里遇吉祥</span></div>{step<scenes.length&&<button autoFocus className="intro-skip" onClick={()=>setStep(scenes.length)}>跳过动画 →</button>}{<><div className="intro-stage">{scenes.map((s,i)=><div key={s.image} className={'intro-scene '+(step===i?'is-active is-started':step>i?'is-started':'')} aria-hidden={step!==i} style={{'--scene-duration':s.duration+'ms'} as CSSProperties}><AnimatedScene index={i}/><div className="intro-caption"><span className="intro-chapter">0{i+1} / {s.title}</span><p>{s.line}</p>{i===3&&<span className="intro-closing">在云间，慢慢遇见吉祥。</span>}</div></div>)}</div>{step===scenes.length&&<div className="sheep-transition" aria-label="二十九只吉羊，云间相逢"><div className="sheep-parade">{Array.from({length:29},(_,i)=><img key={i} src={`/outlines/r${i}-outline.png`} alt="" style={{left:`${Math.floor(i/3)*59+[0,38,17][i%3]+(Math.floor(i/3)*7%3)}px`,top:`${i%3*34+((Math.floor(i/3)*3+i%3*2)%3)}px`,width:56,height:32} as CSSProperties}/>)}</div><p>二十九只吉羊，云间相逢。</p></div>}<div className="intro-timeline" aria-label={`第 ${step+1} 幕，共四幕`}>{scenes.map((s,i)=><span key={s.image} className={step===i?'active':i<step?'done':''} style={{'--scene-duration':s.duration+'ms'} as CSSProperties}><i/></span>)}</div></>}</div>
}














