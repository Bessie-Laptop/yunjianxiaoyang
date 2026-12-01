import {useEffect,useMemo} from 'react';
import * as T from 'three';
import type {GreenTreeConfig} from './config';
import {plantShadow} from './plantGeometry';
import {treeParts,foliageMass,roundedLeaf} from './greenTreeGeometry';
import PlantInstances from './PlantInstances';

export default function GreenTree({config,groundY,leavesOnly=false}:{config:GreenTreeConfig;groundY:number;leavesOnly?:boolean}){
  const parts=useMemo(()=>treeParts(leavesOnly?{...config,leaves:config.leaves*7}:config,leavesOnly),[config,leavesOnly]),leaf=useMemo(roundedLeaf,[]),mass=useMemo(foliageMass,[]),shadow=useMemo(plantShadow,[]);
  useEffect(()=>()=>parts.wood.dispose(),[parts]);useEffect(()=>()=>{leaf.dispose();mass.dispose();shadow.dispose();},[leaf,mass,shadow]);
  return <group position={[config.position[0],groundY,config.position[1]]}>
    <mesh position={[0,.002,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[config.spread*1.4,config.spread*1.4]}/><meshBasicMaterial map={shadow} transparent depthWrite={false}/></mesh>
    <mesh geometry={parts.wood} castShadow receiveShadow><meshStandardMaterial color={config.bark} roughness={.94}/></mesh>
    {!leavesOnly&&<PlantInstances geometry={mass} items={parts.masses} vertexColors roughness={.95}/>}
    <PlantInstances geometry={leaf} items={parts.leaves} shadows vertexColors roughness={.88}/>
  </group>;
}


