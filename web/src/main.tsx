import EndingLetter from './EndingLetter';
import {WorldFirstFrameContext} from './worldFirstFrameContext';
import {sceneSheepIds} from './sceneSheepImages';
import Portal from './Portal';
import WorldSheepExplorer from './WorldSheepExplorer';
import RelicOpening from './RelicOpening';
import MapLoadBoundary from './MapLoadBoundary';
import {followSiteLink,siteNavigationEvent} from './siteNavigation';
import {lazy,useState,useCallback,useEffect,Suspense} from 'react';
import {createRoot} from 'react-dom/client';
import './style.css';
import './scene-themes.css';
import './viewport-layout.css';

const ClayReference=lazy(()=>import('./ClayReference'));
const LegacyScene=lazy(()=>import('./LegacyScene'));

const worldScenes={
  bronze:()=>import('./bronze/BronzeStudy'),
  jade:()=>import('./jade/JadeStudy'),
  ceramic:()=>import('./ceramic/CeramicStudy'),
  garden:()=>import('./BaseStudy'),
  stone:()=>import('./stone/StoneStudy'),
};
type WorldId=keyof typeof worldScenes;
const worldIds=Object.keys(worldScenes) as WorldId[];
const worldModules=new Map<WorldId,ReturnType<typeof worldScenes[WorldId]>>();
function loadWorldModule(world:WorldId){
  let request=worldModules.get(world);
  if(!request){
    request=worldScenes[world]().catch(error=>{
      worldModules.delete(world);
      throw error;
    });
    worldModules.set(world,request);
  }
  return request;
}
async function loadWorld(world:WorldId){
  const [module]=await Promise.all([
    loadWorldModule(world),
    import('./landscape/ReferenceSheep').then(({loadSheepReference})=>
      Promise.all(sceneSheepIds(world).map(loadSheepReference))),
  ]);
  return module;
}

const worldComponents=Object.fromEntries(worldIds.map(world=>[world,lazy(()=>loadWorld(world))])) as
  Record<WorldId,ReturnType<typeof lazy<Awaited<ReturnType<typeof loadWorld>>['default']>>>;

function WorldEntry({world,relicOpeningRequested}:{world:WorldId;relicOpeningRequested:boolean}){
  const World=worldComponents[world];
  const [ready,setReady]=useState(false);
  const [opening,setOpening]=useState(relicOpeningRequested);
  const [showWorld,setShowWorld]=useState(!relicOpeningRequested);
  const onReady=useCallback(()=>setReady(true),[]);
  const enterWorld=useCallback(()=>setShowWorld(true),[]);
  const finishOpening=useCallback(()=>{
    setShowWorld(true);
    setOpening(false);
  },[]);
  return <WorldFirstFrameContext.Provider value={onReady}>
    {showWorld&&<div className="world-entry" data-ready={ready} inert={!ready||opening} aria-busy={!ready}>
      <WorldSheepExplorer scene={world}><Suspense fallback={null}><World/></Suspense></WorldSheepExplorer>
    </div>}
    {opening&&<RelicOpening worldReady={ready} onCloudCover={enterWorld} onDone={finishOpening}/>}
  </WorldFirstFrameContext.Provider>;
}

function App(){
  const [search,setSearch]=useState(()=>location.search);
  const params=new URLSearchParams(search);
  const scene=params.get('scene');
  const endingPreview=params.get('ending')==='preview';
  const relicOpeningRequested=params.get('intro')==='relic';
  const portalRequested=scene===null&&(!relicOpeningRequested||params.has('tab'));
  const world=scene&&Object.hasOwn(worldScenes,scene)?scene as WorldId:'bronze';

  useEffect(()=>{
    const update=()=>setSearch(location.search);
    document.addEventListener('click',followSiteLink);
    window.addEventListener('popstate',update);
    window.addEventListener(siteNavigationEvent,update);
    return ()=>{
      document.removeEventListener('click',followSiteLink);
      window.removeEventListener('popstate',update);
      window.removeEventListener(siteNavigationEvent,update);
    };
  },[]);

  useEffect(()=>{
    if(endingPreview)return;
    void Promise.allSettled(worldIds.map(loadWorldModule));
    void (async()=>{
      for(const id of worldIds){
        try{await loadWorld(id)}catch(error){console.warn(`Could not preload ${id}`,error)}
      }
    })();
  },[endingPreview]);

  return endingPreview?<EndingLetter preview/>:<>
    <EndingLetter/>
    {portalRequested?<Portal key={search}/>:scene==='clay-reference'?<Suspense><ClayReference/></Suspense>:scene==='legacy'?<Suspense><LegacyScene/></Suspense>:
      <MapLoadBoundary key={search} fallback={<div className="map-load-error">
        <p role="alert">场景加载失败，请返回地图后重试。</p>
        <a href="?tab=worlds">返回世界地图</a>
      </div>}><WorldEntry world={world} relicOpeningRequested={relicOpeningRequested}/></MapLoadBoundary>}
  </>;
}

createRoot(document.getElementById('root')!).render(<App/>);






