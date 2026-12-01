import {useEffect,useMemo,useState} from 'react';
import * as T from 'three';
import type {RelicSheepId} from './catalogSheepProfiles';
import {catalogSheepProfiles} from './catalogSheepProfiles';
import {buildSheepReference} from './sheepReferenceGeometry';
import {sheepArt} from '../DiscoverCarousel';

type Reference=ReturnType<typeof buildSheepReference>;

function useReference(id:RelicSheepId){
  const [loaded,setLoaded]=useState<{id:RelicSheepId;data:Reference}|null>(null);
  useEffect(()=>{
    const image=new Image();
    let reference:Reference|undefined;
    image.onload=()=>{
      try{
        reference=buildSheepReference(id,image);
        setLoaded({id,data:reference});
      }catch(error){
        console.error(`Could not reconstruct sheep ${id}`,error);
      }
    };
    image.onerror=()=>console.error(`Could not load sheep card ${id}`);
    image.src=sheepArt(id);
    return ()=>{
      image.onload=null;
      image.onerror=null;
      reference?.geometry.dispose();
      reference?.texture.dispose();
      reference?.ends.dispose();
    };
  },[id]);
  return loaded?.id===id?loaded.data:null;
}

function ReferenceBody({id,reference,gait}:{id:RelicSheepId;reference:Reference;gait:T.Vector2}){
  const {geometry,texture,ends,modelHeight}=reference;
  const {material,depthMaterial}=useMemo(()=>{
    const profile=catalogSheepProfiles[id],resting='resting' in profile;
    const material=new T.MeshPhysicalMaterial({
      color:'#bcbcbc',map:texture,emissive:'#ffffff',emissiveMap:texture,emissiveIntensity:.34,
      roughness:profile.finish==='jade'||profile.finish==='glaze'?.44:.75,
      metalness:profile.finish==='bronze'?.17:0,
      clearcoat:profile.finish==='jade'||profile.finish==='glaze'?.30:0,
    });
    const depthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});
    for(const surface of [material,depthMaterial]){
      surface.customProgramCacheKey=()=>resting?'reference-sheep-ends':'reference-sheep-ends-walk';
      surface.onBeforeCompile=shader=>{
        if(surface===material){
          shader.uniforms.sheepEnds={value:ends};
          shader.vertexShader='varying vec3 sheepLocalNormal;\n'+shader.vertexShader;
          shader.vertexShader=shader.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
            sheepLocalNormal=normal;`);
          shader.fragmentShader='uniform sampler2D sheepEnds;\nvarying vec3 sheepLocalNormal;\n'+shader.fragmentShader;
          shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
            vec3 referenceNormal=normalize(sheepLocalNormal);
            float endDirection=referenceNormal.z;
            float endBlend=1.0-smoothstep(.34,.79,abs(referenceNormal.x));
            float endU=mix(.25,.75,smoothstep(-.25,.25,endDirection));
            vec3 endColor=texture2D(sheepEnds,vec2(endU,vMapUv.y)).rgb;
            diffuseColor.rgb=mix(diffuseColor.rgb,endColor*diffuse,endBlend);
          `);
          shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
            totalEmissiveRadiance=mix(totalEmissiveRadiance,endColor*emissive,endBlend);
          `);
        }
        if(!resting){
          shader.uniforms.sheepGait={value:gait};
          shader.uniforms.sheepHeight={value:modelHeight};
          shader.vertexShader='uniform vec2 sheepGait;\nuniform float sheepHeight;\n'+shader.vertexShader;
          shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
            float lower=1.0-smoothstep(.04,.37,position.y/sheepHeight);
            float side=smoothstep(-.035,.035,position.x);
            float front=smoothstep(-.035,.035,position.z);
            float cycle=fract(sheepGait.x/6.2831853+side*.5+(1.0-front)*.25);
            float swing=clamp((cycle-.76)/.24,0.0,1.0);
            float travel=.205-min(cycle,.76)*.54+.41*smoothstep(0.0,1.0,swing);
            float lift=sin(3.14159265*swing)*.088;
            transformed.z+=travel*lower*sheepGait.y;
            transformed.y+=lift*lower*sheepGait.y;
          `);
        }
      };
    }
    return {material,depthMaterial};
  },[id,texture,ends,gait,modelHeight]);
  useEffect(()=>()=>{material.dispose();depthMaterial.dispose()},[material,depthMaterial]);
  return <group name={`CardReference_${id}`} dispose={null}>
    <mesh geometry={geometry} material={material} customDepthMaterial={depthMaterial} castShadow receiveShadow/>
  </group>;
}

export default function ReferenceSheep({id,gait}:{id:RelicSheepId;gait:T.Vector2}){
  const reference=useReference(id);
  return reference?<ReferenceBody id={id} reference={reference} gait={gait}/>:null;
}
