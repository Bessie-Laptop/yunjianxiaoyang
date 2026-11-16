import {useMemo,useEffect} from 'react';
import * as T from 'three';
import {islandShape,meadowGeometry,creekRibbon,sodRimGeometry,creekBankWalls} from './terrainGeometry';
import {creekStart,creekEnd} from './config';

export default function CeramicTerrain(){
  const meadow=useMemo(meadowGeometry,[]),bed=useMemo(()=>creekRibbon(creekStart,creekEnd,0,true),[]),rim=useMemo(sodRimGeometry,[]),banks=useMemo(creekBankWalls,[]);
  const layers=useMemo(()=>{
    const shape=islandShape();
    return [{y:-1.63,h:.45,color:'#ac8b60'},{y:-1.18,h:.45,color:'#c9a26a'},{y:-.73,h:.47,color:'#dfbd7f'}].map(layer=>{
      const geometry=new T.ExtrudeGeometry(shape,{depth:layer.h,bevelEnabled:false,steps:1,curveSegments:1});geometry.rotateX(-Math.PI/2);geometry.translate(0,layer.y,0);return {...layer,geometry};
    });
  },[]);
  useEffect(()=>()=>{meadow.dispose();bed.dispose();rim.dispose();banks.dispose();layers.forEach(l=>l.geometry.dispose())},[meadow,bed,rim,banks,layers]);
  return <group>
    {layers.map((layer,i)=><mesh key={i} geometry={layer.geometry} receiveShadow><meshStandardMaterial color={layer.color} roughness={.95}/></mesh>)}
    <mesh geometry={rim} receiveShadow><meshStandardMaterial color="#759955" roughness={.95}/></mesh>
    <mesh geometry={meadow} receiveShadow><meshStandardMaterial vertexColors roughness={.94}/></mesh>
    <mesh geometry={bed} receiveShadow><meshStandardMaterial vertexColors roughness={.85}/></mesh>
    <mesh geometry={banks} receiveShadow><meshStandardMaterial vertexColors roughness={.94} side={T.DoubleSide}/></mesh>
    <mesh rotation={[-Math.PI/2,0,0]} position={[.25,-1.66,.25]}><planeGeometry args={[16,16]}/><shadowMaterial transparent opacity={.11}/></mesh>
  </group>;
}
