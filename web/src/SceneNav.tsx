import {useEffect,useRef,useState} from 'react';
import {prefetchSceneSheep} from './sceneSheepImages';
import {discoveriesKey,discoveriesToUnlock,discoveryCount,readDiscoveries,worlds} from './worldProgress';
import './scene-nav.css';

type World=(typeof worlds)[number];

export default function SceneNav({current}: {current: string}) {
  const [found,setFound]=useState(readDiscoveries);
  const [locked,setLocked]=useState<World|null>(null);
  const dialog=useRef<HTMLDialogElement>(null);

  useEffect(()=>{
    const refresh=()=>setFound(readDiscoveries());
    const sync=(event:StorageEvent)=>{if(event.key===discoveriesKey||event.key===null)refresh()};
    window.addEventListener('storage',sync);
    window.addEventListener('pageshow',refresh);
    return ()=>{
      window.removeEventListener('storage',sync);
      window.removeEventListener('pageshow',refresh);
    };
  },[]);

  useEffect(()=>{
    if(locked&&!dialog.current?.open)dialog.current?.showModal();
  },[locked]);

  return <>
    <nav className="scene-nav" aria-label="场景切换">
      {worlds.map(scene=>{
        const [id,title,group]=scene;
        const active=current===id;
        const href=`?scene=${id}`;
        if(!active&&discoveryCount(found,group)<discoveriesToUnlock){
          return <button key={id} type="button" aria-haspopup="dialog" onClick={()=>setLocked(scene)}>{title}</button>;
        }
        const prefetch=()=>prefetchSceneSheep(id);
        return <a key={id} href={href} className={active?'active':undefined} aria-current={active?'page':undefined}
          onPointerEnter={prefetch} onPointerDown={prefetch} onFocus={prefetch}>{title}</a>;
      })}
    </nav>
    <dialog className="scene-locked-dialog" ref={dialog} aria-labelledby="scene-locked-title"
      onClose={()=>setLocked(null)} onClick={event=>{if(event.target===event.currentTarget)event.currentTarget.close()}}>
      {locked&&<div>
        <h2 id="scene-locked-title">{locked[1]}还未解锁</h2>
        <p>
          在「寻羊揭谜」中发现 {discoveriesToUnlock} 件{locked[2]}文物后即可进入。<br/>
          当前已发现 {discoveryCount(found,locked[2])} 件。
        </p>
        <button type="button" autoFocus onClick={()=>dialog.current?.close()}>知道了</button>
      </div>}
    </dialog>
  </>;
}
