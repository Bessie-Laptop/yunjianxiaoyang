import {useEffect,useMemo} from 'react';
import * as T from 'three';
import type {LakeRockConfig} from './config';
import {lakeRockGeometry} from './lakeRockGeometry';
import {plantShadow} from './plantGeometry';

export default function LakeRock({config,groundY}:{config:LakeRockConfig;groundY:number}){
  const geometry=useMemo(()=>lakeRockGeometry(config),[config]),shadow=useMemo(plantShadow,[]);
  const material=useMemo(()=>{
    const m=new T.MeshStandardMaterial({color:config.color,vertexColors:true,roughness:.96});
    m.onBeforeCompile=shader=>{
      shader.vertexShader='varying vec3 stonePosition;\n'+shader.vertexShader;
      shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nstonePosition=position;');
      shader.fragmentShader=`varying vec3 stonePosition;
float stoneHash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float stoneNoise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(stoneHash(i),stoneHash(i+vec3(1,0,0)),f.x),mix(stoneHash(i+vec3(0,1,0)),stoneHash(i+vec3(1,1,0)),f.x),f.y),mix(mix(stoneHash(i+vec3(0,0,1)),stoneHash(i+vec3(1,0,1)),f.x),mix(stoneHash(i+vec3(0,1,1)),stoneHash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float stoneVein(vec3 p){return pow(abs(sin(p.x*17.+p.z*11.+stoneNoise(vec3(p.x*4.,p.y*1.1,p.z*4.))*2.)),12.);}
`+shader.fragmentShader;
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
float mineral=stoneNoise(stonePosition*28.);
float vein=stoneVein(stonePosition);
diffuseColor.rgb*=.99-vein*.075+(mineral-.5)*.045;
diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.84,.88,.92),vein*.28);`);
      shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
float relief=.003*stoneNoise(stonePosition*22.)+.004*stoneVein(stonePosition);
vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);
vec3 r1=cross(sy,normal),r2=cross(normal,sx);
float determinant=dot(sx,r1);
normal=normalize(abs(determinant)*normal-sign(determinant)*(dFdx(relief)*r1+dFdy(relief)*r2));`);
    };m.customProgramCacheKey=()=> 'sculpted-limestone-v3';return m;
  },[config.color]);
  useEffect(()=>()=>material.dispose(),[material]);
  useEffect(()=>()=>geometry.dispose(),[geometry]);useEffect(()=>()=>shadow.dispose(),[shadow]);
  return <group position={[config.position[0],groundY,config.position[1]]} rotation={[0,config.rotation,0]}>
    <mesh position={[.06,.002,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[config.size[0]*1.55,config.size[2]*1.8]}/><meshBasicMaterial map={shadow} transparent depthWrite={false}/></mesh>
    <mesh geometry={geometry} material={material}/>
  </group>;
}
