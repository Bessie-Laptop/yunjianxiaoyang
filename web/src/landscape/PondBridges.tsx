import {useEffect,useMemo} from 'react';
import {surfaceMaps} from './StonePath';
import type {BaseConfig,PavilionConfig} from './config';

export default function PondBridges({base,pavilion}:{base:BaseConfig;pavilion:PavilionConfig}){
 const maps=useMemo(surfaceMaps,[]);
 useEffect(()=>()=>{maps.map.dispose();maps.bump.dispose()},[maps]);
 return <group name="FourLowStoneSlabBridges" position={[0,base.groundY,0]}>
 {[0,1,2,3].map(side=>{
   const start=pavilion.platform[side%2===0?1:0]*.5*.78,end=base.size[side%2]*.5;
   const count=8,length=(end-start)/count;
   return <group key={side} rotation={[0,side*Math.PI/2,0]}>
     {Array.from({length:count},(_,i)=><mesh key={i} position={[start+(i+.5)*length,.065,0]} castShadow receiveShadow>
       <boxGeometry args={[length-.012,.13,.78]}/>
       <meshStandardMaterial color={['#d9d2c0','#d2cbb9','#e0d9c8'][i%3]} map={maps.map} bumpMap={maps.bump} bumpScale={.012} roughness={.94}/>
     </mesh>)}
   </group>;
 })}
 </group>;
}
