import {lazy,Suspense,useEffect} from 'react';
import MapLoadBoundary from './MapLoadBoundary';
import {worlds} from './worldProgress';
import './sheep-world-map.css';
import type {MapArrival} from './mapArrival';

const SheepWorldMap=lazy(()=>import('./SheepWorldMap'));

function MapError({onReady}:{onReady?:()=>void}){
  useEffect(()=>{onReady?.()},[onReady]);
  return <div className="map-load-error">
    <p role="alert">世界地图加载失败，可以直接选择地区。</p>
    <nav aria-label="选择地区">
      {worlds.map(([id,name])=><a key={id} href={`?scene=${id}`}>{name}</a>)}
    </nav>
  </div>;
}

export default function WorldMapEntry({showProgress,onReady,arrival}:{
  showProgress:boolean;onReady?:()=>void;arrival?:MapArrival;
}){
  return <MapLoadBoundary fallback={<MapError onReady={onReady}/>}>
    <Suspense fallback={null}>
      <SheepWorldMap showProgress={showProgress} onReady={onReady} arrival={arrival}/>
    </Suspense>
  </MapLoadBoundary>;
}
