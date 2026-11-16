import {useRef, useState, type CSSProperties, type PointerEvent} from 'react';
import type catalog from './catalog.json';
import photoEdges from './photoEdges.json';
import './discover.css';

type Relic = typeof catalog[number];
export const sheepArt = (id:string) => `/cards/${id}-sheep.png?v=20261106-2`;

function Corner(){return <svg viewBox="0 0 45 45" aria-hidden="true"><path d="M3 42V16Q3 3 16 3h26M10 34V18q0-8 8-8h16M15 23q12 1 8-9q-3-5-6 0q-2 5 6 6"/></svg>}

export default function DiscoverCarousel({items,found,onDiscover,onDetails}:{items:Relic[];found:string[];onDiscover:(r:Relic)=>void;onDetails:(r:Relic)=>void}){
  const [active,setActive]=useState(0),[photo,setPhoto]=useState(false);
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
        if(Math.abs(offset)>2)return null;
        const central=offset===0,known=found.includes(r.id),back=central&&photo&&known;
        const edge=photoEdges[r.id as keyof typeof photoEdges];
        return <div className={'discover-slot '+(central?'is-active':'')} style={{'--offset':offset,'--distance':Math.abs(offset),zIndex:10-Math.abs(offset)} as CSSProperties} key={r.id}>
          <button className={'discover-card '+(back?'is-photo':'')+(known?' is-known':'')} data-relic={r.id} data-face={back?'photo':known?'sheep':'silhouette'} aria-label={central?(known?`${r.name}，${back?'文物原图，点击返回羊羊':'羊羊卡面，点击或上滑查看文物原图'}`:'点击揭晓这只羊羊'):'切换到相邻卡牌'} aria-current={central?'true':undefined} tabIndex={central?0:-1}
            onPointerDown={central?e=>{swiped.current=false;start.current={x:e.clientX,y:e.clientY,id:e.pointerId};e.currentTarget.setPointerCapture(e.pointerId)}:undefined}
            onPointerUp={central?finish:undefined} onPointerCancel={()=>{start.current=null;swiped.current=true}}
            onClick={()=>{if(swiped.current){swiped.current=false;return}if(!central){setActive(i);setPhoto(false)}else flip()}}>
            <div className="discover-flipper">
              <div className="discover-face discover-sheep" aria-hidden={back}>
                <span className={'discover-animal '+(!known?'is-silhouette':'')}><img src={sheepArt(r.id)} alt={known?r.name+'的创意羊羊形象':''} draggable={false}/></span>
                <span className="discover-ornaments">{[0,1,2,3].map(n=><i key={n}><Corner/></i>)}</span>
              </div>
              <div className="discover-face discover-photo" aria-hidden={!back} style={{'--photo-gap':edge.gap+'%','--edge-top':edge.top,'--edge-bottom':edge.bottom} as CSSProperties}>
                <img className="discover-photo-extension" src={`/cards/${r.id}-photo.png?v=20261106-2`} alt="" draggable={false}/>
                <i className="discover-photo-edge edge-top"/><i className="discover-photo-edge edge-bottom"/>
                {/* The original stays intact above the AI background extension. */}
                <img className="discover-photo-original" src={r.image} alt={r.name+'文物原图'} draggable={false}/>
              </div>
            </div>
          </button>
        </div>
      })}
      <button className="discover-arrow discover-prev" aria-label="上一张卡牌" onClick={()=>move(-1)}>‹</button>
      <button className="discover-arrow discover-next" aria-label="下一张卡牌" onClick={()=>move(1)}>›</button>
    </div>
    <div className="discover-controls">
      <div className="discover-pagination"><span>{String(active+1).padStart(2,'0')}</span><i/><span>{String(items.length).padStart(2,'0')}</span></div>
      <p role="status" aria-live="polite">{revealed?current.name:'尚未揭晓的吉羊'}<small>{revealed?(photo?'文物原图':'创意羊羊'):'对应羊羊轮廓'}</small></p>
      <div className="discover-actions"><button onClick={flip}>{!revealed?'揭晓羊羊':photo?'↓ 返回羊羊':'↑ 查看文物'}</button><button disabled={!revealed} onClick={()=>onDetails(current)}>文物档案 ↗</button></div>
    </div>
    <p className="discover-help">左右滑动或点击两侧切换 · 点击轮廓揭晓 · 上滑查看文物原图</p>
  </div>
}
