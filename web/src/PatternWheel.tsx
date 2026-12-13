import {useState} from 'react';
import variants from './patternVariants.json';
import './PatternWheel.css';
import './interaction-marker.css';

import {motifOffsets} from './patternStickers';
import {prefetchOriginal} from './prefetchOriginal';

const outerFretCount=88;
const outerFretInnerRadius=461;
const outerFretOuterRadius=493;
const outerFretRepeat=[
 [40,103],[70,103],[70,139],[52,139],
 [52,127],[58,127],[58,115],[40,115],
];
const outerFretPath=Array.from({length:outerFretCount},(_,index)=>
 outerFretRepeat.map(([x,y],point)=>{
  const angle=(index+(y-103)/47)*2*Math.PI/outerFretCount;
  const radius=477+(x-55)*.60;
  return `${index===0&&point===0?'M':'L'}${(500+Math.cos(angle)*radius).toFixed(2)},${(500+Math.sin(angle)*radius).toFixed(2)}`;
 }).join(' ')
).join(' ')+' Z';

const innerFretCount=28;
// The reference alternates long outer and inner runs through a shared middle track.
const innerFretRepeat=[
 [0,113.4],[.9,113.4],[.9,111],[.5,111],
 [.5,108.6],[1.4,108.6],[1.4,111],[1,111],
];
const innerFretPath=Array.from({length:innerFretCount},(_,index)=>
 innerFretRepeat.map(([offset,radius],point)=>{
  const angle=(index+offset)*2*Math.PI/innerFretCount;
  const previous=innerFretRepeat[point-1];
  const command=previous?.[1]===radius
    ?`A${radius},${radius} 0 0 ${offset>previous[0]?1:0} `
    :index===0&&point===0?'M':'L';
  return `${command}${(120+Math.cos(angle)*radius).toFixed(2)},${(120+Math.sin(angle)*radius).toFixed(2)}`;
 }).join(' ')
).join(' ')+' Z';

export default function PatternWheel({active,onSelect,onOpen}:{active:string|null;onSelect:(id:string)=>void;onOpen:(id:string)=>void}){
 const [turn,setTurn]=useState(()=>Math.max(0,variants.findIndex(v=>v.id===active||v.parent===active)));
 const current=((turn%variants.length)+variants.length)%variants.length;
 function move(direction:number){
  const next=turn+direction;setTurn(next);
  onSelect(variants[((next%variants.length)+variants.length)%variants.length].id);
 }
 function spinRandomly(){
  const offset=1+Math.floor(Math.random()*(variants.length-1));
  choose((current+offset)%variants.length);
 }
 function choose(index:number){
  let delta=index-current;
  if(delta>variants.length/2)delta-=variants.length;
  if(delta< -variants.length/2)delta+=variants.length;
  setTurn(turn+delta);onSelect(variants[index].id);
 }
 return <div className="pattern-wheel-layout">
  <div className="pattern-wheel-stage">
   <div className="pattern-wheel" role="group" aria-label="双环纹样转盘，使用左右方向键旋转" onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}}}>
    <svg className="pattern-wheel-inner-dashes" viewBox="0 0 1000 1000" aria-hidden="true">
     <circle cx="500" cy="500" r="203.5" vectorEffect="non-scaling-stroke"/>
    </svg>
    <svg className="pattern-wheel-fret" viewBox="0 0 1000 1000" aria-hidden="true">
     <circle cx="500" cy="500" r={outerFretInnerRadius}/>
     <circle cx="500" cy="500" r={outerFretOuterRadius}/>
     <path d={outerFretPath}/>
    </svg>
    <span className="pattern-wheel-pointer" aria-hidden="true"><span className="interaction-marker"/></span>
    {variants.map((v,i)=>{
     const angle=(i-turn)*Math.PI*2/variants.length-Math.PI/2;
     const position=(radius:number)=>({left:`${50+Math.cos(angle)*radius}%`,top:`${50+Math.sin(angle)*radius}%`});
     return <div key={v.id}>
      <button className="wheel-motif" data-pattern={v.parent} style={position(39)} aria-label={v.name} aria-pressed={current===i} onClick={()=>choose(i)}><img src={v.image} alt="" style={motifOffsets[v.id]&&{transform:`translate(${motifOffsets[v.id][0]}%, ${motifOffsets[v.id][1]}%)`}}/></button>
      <button className="wheel-name" style={position(25.6)} aria-pressed={current===i} onClick={()=>choose(i)}>{v.name.split('·').map((part,j)=><span key={j}>{part}</span>)}</button>
     </div>;
    })}
    <svg className="pattern-wheel-inner-fret" viewBox="0 0 240 240" aria-hidden="true"><path d={innerFretPath}/></svg>
    <button type="button" className="pattern-wheel-center" onClick={spinRandomly} aria-label="随机旋转纹样转盘"><strong>转一转</strong></button>
   </div>
  </div>
  <div className="pattern-wheel-controls"><p>点击纹样选中，或随机转一转</p></div>
  <div className="pattern-wheel-actions">
   <button type="button" className="wheel-archive-button" aria-haspopup="dialog"
     onPointerEnter={()=>prefetchOriginal(variants[current].image)}
     onFocus={()=>prefetchOriginal(variants[current].image)}
     onClick={()=>onOpen(variants[current].id)}>查看纹样档案 <span aria-hidden="true">↗</span></button>
  </div>
 </div>;
}
