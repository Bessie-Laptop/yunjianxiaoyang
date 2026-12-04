import EndingLetter from './EndingLetter';
import {WorldFirstFrameContext} from './worldFirstFrameContext';
import {sceneSheepIds} from './sceneSheepImages';
import {worlds} from './worldProgress';
import Portal from './Portal';
import {lazy,useState,useCallback,Suspense} from 'react';
import {createRoot} from 'react-dom/client';
import './style.css';
import './scene-themes.css';
import './viewport-layout.css';

const ClayReference=lazy(()=>import('./ClayReference'));
const LegacyScene=lazy(()=>import('./LegacyScene'));

const params=new URLSearchParams(location.search);
const scene=params.get('scene');
const endingPreview=params.get('ending')==='preview';
const worldScenes={
  bronze:()=>import('./bronze/BronzeStudy'),
  jade:()=>import('./jade/JadeStudy'),
  ceramic:()=>import('./ceramic/CeramicStudy'),
  garden:()=>import('./BaseStudy'),
  stone:()=>import('./stone/StoneStudy'),
};
const world=scene&&Object.hasOwn(worldScenes,scene)?scene as keyof typeof worldScenes:'ceramic';
const worldName=worlds.find(([id])=>id===world)?.[1];
const World=lazy(async()=>{
  const [module]=await Promise.all([
    worldScenes[world](),
    import('./landscape/ReferenceSheep').then(({loadSheepReference})=>
      Promise.all(sceneSheepIds(world).map(loadSheepReference))),
  ]);
  return module;
});

function WorldEntry(){
  const [ready,setReady]=useState(false);
  const onReady=useCallback(()=>setReady(true),[]);
  return <WorldFirstFrameContext.Provider value={onReady}>
    <p className={ready?'world-loading is-ready':'world-loading'} role={ready?undefined:'status'} aria-hidden={ready}>
      {!ready&&<>「{worldName}」加载中...</>}
    </p>
    <Suspense fallback={null}><World/></Suspense>
  </WorldFirstFrameContext.Provider>;
}

createRoot(document.getElementById('root')!).render(endingPreview?<EndingLetter preview/>:<>
  <EndingLetter/>
  {scene===null?<Portal/>:scene==='clay-reference'?<Suspense><ClayReference/></Suspense>:scene==='legacy'?<Suspense><LegacyScene/></Suspense>:
    <WorldEntry/>}
</>);






