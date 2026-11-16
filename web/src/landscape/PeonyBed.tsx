import {useEffect,useMemo} from 'react';
import * as T from 'three';
import type {PeonyBedConfig} from './config';
import {petalGeometry,peonyPetalGeometry,plantShadow} from './plantGeometry';
import PlantInstances from './PlantInstances';
import {peonyParts} from './peonyGeometry';

export default function PeonyBed({config,groundY}:{config:PeonyBedConfig;groundY:number}){
  const spaced=useMemo(()=>({...config,plants:config.plants.map(p=>({...p,position:[p.position[0]*1.55,p.position[1]*1.55] as [number,number]}))}),[config]);
  const parts=useMemo(()=>peonyParts(spaced),[spaced]),guard=useMemo(()=>peonyPetalGeometry('guard'),[]),middle=useMemo(()=>peonyPetalGeometry('middle'),[]),inner=useMemo(()=>peonyPetalGeometry('inner'),[]),leaf=useMemo(()=>petalGeometry(true),[]);
  const anther=useMemo(()=>new T.SphereGeometry(1,7,4),[]),filament=useMemo(()=>new T.CylinderGeometry(1,1,1,5),[]),shadow=useMemo(plantShadow,[]);
  useEffect(()=>()=>parts.stems.dispose(),[parts]);
  useEffect(()=>()=>{guard.dispose();middle.dispose();inner.dispose();leaf.dispose();anther.dispose();filament.dispose();shadow.dispose();},[guard,middle,inner,leaf,anther,filament,shadow]);
  return <group position={[config.position[0],groundY,config.position[1]]} scale={.8}>
    {spaced.plants.map((plant,i)=><mesh key={i} position={[plant.position[0],.002,plant.position[1]]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[plant.radius*3.3,plant.radius*3.3]}/><meshBasicMaterial map={shadow} transparent depthWrite={false}/></mesh>)}
    <mesh geometry={parts.stems}><meshStandardMaterial color={config.leafColor} roughness={.95}/></mesh>
    <PlantInstances geometry={guard} items={parts.guards} vertexColors roughness={.82}/>
    <PlantInstances geometry={middle} items={parts.middle} vertexColors roughness={.82}/>
    <PlantInstances geometry={inner} items={parts.inner} vertexColors roughness={.82}/>
    <PlantInstances geometry={leaf} items={parts.leaves} vertexColors/>
    <PlantInstances geometry={anther} items={parts.anthers} roughness={.78}/>
    <PlantInstances geometry={filament} items={parts.filaments}/>
    <PlantInstances geometry={anther} items={parts.cores}/>
    <PlantInstances geometry={anther} items={parts.calyxes}/>
  </group>;
}
