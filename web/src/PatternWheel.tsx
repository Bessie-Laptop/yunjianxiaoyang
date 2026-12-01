import {useState} from 'react';
import variants from './patternVariants.json';
import './PatternWheel.css';
import NavigationChevron from './NavigationChevron';

import {motifOffsets} from './patternStickers';

export default function PatternWheel({active,onSelect,onOpen}:{active:string|null;onSelect:(id:string)=>void;onOpen:(id:string)=>void}){
 const [turn,setTurn]=useState(0);
 function move(direction:number){
  const next=turn+direction;setTurn(next);
  onSelect(variants[((next%variants.length)+variants.length)%variants.length].id);
 }
 function choose(index:number){
  const current=((turn%variants.length)+variants.length)%variants.length;
  let delta=index-current;
  if(delta>variants.length/2)delta-=variants.length;
  if(delta< -variants.length/2)delta+=variants.length;
  setTurn(turn+delta);onOpen(variants[index].id);
 }
 return <div className="pattern-wheel-layout">
  <div className="pattern-wheel" role="group" aria-label="双环纹样转盘，使用左右方向键旋转" onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}}}>
   <div className="pattern-wheel-ring outer"/><div className="pattern-wheel-ring inner"/>
   <span className="pattern-wheel-pointer" aria-hidden="true">◆</span>
   {variants.map((v,i)=>{
    const angle=(i-turn)*Math.PI*2/variants.length-Math.PI/2;
    const position=(radius:number)=>({left:`${50+Math.cos(angle)*radius}%`,top:`${50+Math.sin(angle)*radius}%`});
    return <div key={v.id}>
     <button className="wheel-motif" data-pattern={v.parent} style={position(40.5)} aria-label={v.name} aria-haspopup="dialog" aria-pressed={active===v.id} onClick={()=>choose(i)}><img src={v.image} alt="" style={motifOffsets[v.id]&&{transform:`translate(${motifOffsets[v.id][0]}%, ${motifOffsets[v.id][1]}%)`}}/></button>
     <button className="wheel-name" style={position(29.5)} aria-haspopup="dialog" aria-pressed={active===v.id} onClick={()=>choose(i)}>{v.name.split('·').map((part,j)=><span key={j}>{part}</span>)}</button>
    </div>;
   })}
   <div className="pattern-wheel-center"><strong>转一转</strong></div>
  </div>
  <div className="pattern-wheel-controls"><button onClick={()=>move(-1)} aria-label="上一个纹样"><NavigationChevron direction="left"/></button><p>点击纹样或名称，转到眼前细看</p><button onClick={()=>move(1)} aria-label="下一个纹样"><NavigationChevron direction="right"/></button></div>
 </div>;
}
