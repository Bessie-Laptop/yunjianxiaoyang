import NavigationChevron from './NavigationChevron';
import {useRef, useState, type CSSProperties, type PointerEvent} from 'react';
import type catalog from './catalog.json';

import './discover.css';

type Relic = typeof catalog[number];
export const sheepArt = (id:string) => `/cards/${id}-sheep.png?v=${id==='r4'?'r4-back-clean':'20261115-5'}`;
export const relicPhotoExtension = (id:string) => `/cards/${id}-photo.png?v=20261106-2`;

function Corner(){return <svg viewBox="0 0 45 45" aria-hidden="true"><path d="M3 42V16Q3 3 16 3h26M8 38V17q0-9 9-9h21M14 31V19h12v7h-6v-4M15 36q11-3 14-13q3-10 10-8M28 12q-6 4-1 7q5 2 7-3M10 41h6m25-31v6"/><path d="m34 28 3-3 3 3-3 3Z"/></svg>}

function FramePattern(){return <svg className="discover-frame-pattern" viewBox="0 0 300 400" preserveAspectRatio="none" aria-hidden="true"><rect x="6" y="6" width="288" height="388" rx="17"/><path d="M56 22h60m68 0h60M56 378h60m68 0h60M22 57v109m0 68v109M278 57v109m0 68v109M125 22h8l5-5h24l5 5h8m-50 356h8l5 5h24l5-5h8M22 177v9l-5 5v18l5 5v9m256-46v9l5 5v18l-5 5v9"/><path d="m145 22 5-5 5 5-5 5Zm0 356 5-5 5 5-5 5ZM22 195l5 5-5 5-5-5Zm256 0 5 5-5 5-5-5Z"/><path d="M64 28h39m94 0h39M64 372h39m94 0h39M28 72v66m244-66v66M28 262v66m244-66v66"/></svg>}

export default function DiscoverCarousel({items,initialRelicId,found,onDiscover,onDetails}:{items:Relic[];initialRelicId?:string;found:string[];onDiscover:(r:Relic)=>void;onDetails:(r:Relic)=>void}){
  const [active,setActive]=useState(()=>Math.max(0,items.findIndex(item=>item.id===initialRelicId)));
  const [photo,setPhoto]=useState(false);
  const start=useRef<{x:number;y:number;id:number}|null>(null),swiped=useRef(false);
  const current=items[active],revealed=found.includes(current.id);
  const move=(step:number)=>{setActive(i=>(i+step+items.length)%items.length);setPhoto(false)};
  const flip=()=>{if(!revealed)onDiscover(current);else setPhoto(p=>!p)};
  const finish=(e:PointerEvent<HTMLButtonElement>)=>{
    const p=start.current;start.current=null;if(!p)return;
    const dx=e.clientX-p.x,dy=e.clientY-p.y;
    if(Math.max(Math.abs(dx),Math.abs(dy))<28)return;
    swiped.current=true;
    if(Math.abs(dx)>Math.abs(dy)*1.15)move(dx<0?1:-1);
    else if(Math.abs(dy)>Math.abs(dx)*1.15){if(!revealed)onDiscover(current);else setPhoto(dy<0)}
  };
  return <div className="discover" role="region" aria-label="文物羊羊卡牌轮播" aria-roledescription="轮播" onKeyDown={e=>{if(e.key==='ArrowRight'){e.preventDefault();move(1)}if(e.key==='ArrowLeft'){e.preventDefault();move(-1)}if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();if(!revealed)onDiscover(current);else setPhoto(e.key==='ArrowUp')}}}>
    <div className="discover-topline"><span>纹里寻羊 · {current.group}</span><span>点一下，唤醒一只古小羊</span></div>
    <div className="discover-stage">
      {items.map((r,i)=>{
        let offset=(i-active+items.length)%items.length;if(offset>items.length/2)offset-=items.length;
        if(Math.abs(offset)>3)return null;
        const central=offset===0,known=found.includes(r.id),back=central&&photo&&known;

        return <div className={'discover-slot '+(central?'is-active':'')} style={{'--offset':offset,'--distance':Math.abs(offset),zIndex:10-Math.abs(offset)} as CSSProperties} key={r.id}>
          <button className={'discover-card '+(back?'is-photo':'')+(known?' is-known':'')} data-relic={r.id} data-face={back?'photo':known?'sheep':'silhouette'} aria-label={central?(known?`${r.name}，${back?'文物原图，点击返回羊羊':'羊羊卡面，点击或上滑查看文物原图'}`:'点击揭晓这只羊羊'):'切换到相邻卡牌'} aria-current={central?'true':undefined} tabIndex={central?0:-1}
            onPointerDown={central?e=>{swiped.current=false;start.current={x:e.clientX,y:e.clientY,id:e.pointerId};e.currentTarget.setPointerCapture(e.pointerId)}:undefined}
            onPointerUp={central?finish:undefined} onPointerCancel={()=>{start.current=null;swiped.current=true}}
            onClick={()=>{if(swiped.current){swiped.current=false;return}if(!central){setActive(i);setPhoto(false)}else flip()}}>
            <div className="discover-flipper">
              <div className="discover-face discover-sheep" aria-hidden={back}>
                <span className={'discover-animal '+(!known?'is-silhouette':'')}><img src={sheepArt(r.id)} alt={known?r.name+'的创意羊羊形象':''} draggable={false}/></span>
                <FramePattern/>
                <span className="discover-ornaments">{[0,1,2,3].map(n=><i key={n}><Corner/></i>)}</span>
              </div>
              <div className="discover-face discover-photo" aria-hidden={!back}>
                <img className="discover-photo-extension" src={relicPhotoExtension(r.id)} alt="" draggable={false}/>
                
                {/* The original stays intact above the AI background extension. */}
                <img className="discover-photo-original" src={r.image} alt={r.name+'文物原图'} draggable={false}/>
              </div>
            </div>
          </button>
        </div>
      })}
      <button className="discover-arrow discover-prev" aria-label="上一张卡牌" onClick={()=>move(-1)}><NavigationChevron direction="left"/></button>
      <button className="discover-arrow discover-next" aria-label="下一张卡牌" onClick={()=>move(1)}><NavigationChevron direction="right"/></button>
    </div>
    <div className="discover-controls">
      <div className="discover-pagination"><span>{String(active+1).padStart(2,'0')}</span><i/><span>{String(items.length).padStart(2,'0')}</span></div>
      <p role="status" aria-live="polite">{revealed?current.name:'尚未揭晓的吉羊'}</p>
      <div className="discover-actions"><button onClick={flip}>{!revealed?'揭晓羊羊':photo?'↓ 返回羊羊':'↑ 查看文物'}</button><button disabled={!revealed} onClick={()=>onDetails(current)}>文物档案 ↗</button></div>
    </div>
    <p className="discover-help">左右滑动或点击两侧切换 · 点击轮廓揭晓 · 上滑查看文物原图</p>
  </div>
}



