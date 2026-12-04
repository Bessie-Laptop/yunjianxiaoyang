import {use,useEffect,useMemo,useRef,type ReactNode} from 'react';
import * as T from 'three';
import type {RelicSheepId} from './catalogSheepProfiles';
import {catalogSheepProfiles} from './catalogSheepProfiles';
import type {buildSheepReference} from './sheepReferenceGeometry';
import {loadSheepImage} from '../sceneSheepImages';
import {sheepArt} from '../DiscoverCarousel';
import {useSheepGoldOutline} from './sheepGoldOutline';
import type {SheepReferenceRequest,SheepReferenceResult} from './sheepReference.worker';

type Reference=ReturnType<typeof buildSheepReference>;

// World navigation loads a new document, so each scene's models are shared for its lifetime.
const references=new Map<RelicSheepId,Promise<Reference|null>>();
const readyReferences=new Map<RelicSheepId,Reference|null>();
let worker:Worker|undefined;

async function reconstructOnMainThread(id:RelicSheepId){
  const [{buildSheepReference},image]=await Promise.all([
    import('./sheepReferenceGeometry'),loadSheepImage(id),
  ]);
  return buildSheepReference(id,image);
}

async function reconstructReference(id:RelicSheepId):Promise<Reference>{
  if(typeof Worker==='undefined'||typeof OffscreenCanvas==='undefined'){
    return reconstructOnMainThread(id);
  }
  try {
    const loader=worker??=new Worker(new URL('./sheepReference.worker.ts',import.meta.url),{type:'module'});
    const result=await new Promise<SheepReferenceResult>((resolve,reject)=>{
      function finish(){
        window.clearTimeout(timeout);
        loader.removeEventListener('message',receive);
        loader.removeEventListener('error',fail);
      }
      function fail(){
        finish();
        reject(new Error(`Worker could not reconstruct ${id}`));
      }
      function receive({data}:MessageEvent<SheepReferenceResult|{id:RelicSheepId;error:true}>){
        if(data.id!==id)return;
        if('error' in data)fail();
        else {finish();resolve(data)}
      }
      const timeout=window.setTimeout(fail,20000);
      loader.addEventListener('message',receive);
      loader.addEventListener('error',fail);
      const request:SheepReferenceRequest={id,url:new URL(sheepArt(id),document.baseURI).href};
      loader.postMessage(request);
    });
    const textureFrom=(pixels:ImageData)=>{
      const canvas=document.createElement('canvas');
      canvas.width=pixels.width;
      canvas.height=pixels.height;
      canvas.getContext('2d')!.putImageData(pixels,0,0);
      const texture=new T.CanvasTexture(canvas);
      texture.colorSpace=T.SRGBColorSpace;
      return texture;
    };
    const texture=textureFrom(result.texture);
    texture.anisotropy=4;
    return {geometry:new T.BufferGeometryLoader().parse(result.geometry),texture,
      ends:textureFrom(result.ends),modelHeight:result.modelHeight};
  } catch {
    return reconstructOnMainThread(id);
  }
}

export function loadSheepReference(id:RelicSheepId){
  let request=references.get(id);
  if(!request){
    request=reconstructReference(id).catch(error=>{
      console.error(`Could not reconstruct sheep ${id}`,error);
      return null;
    }).then(reference=>{
      readyReferences.set(id,reference);
      return reference;
    });
    references.set(id,request);
  }
  return request;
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
      surface.customProgramCacheKey=()=>(id==='r16'||id==='r2')&&surface===material
        ?'reference-sheep-'+id
        :resting?'reference-sheep-ends':'reference-sheep-ends-walk';
      surface.onBeforeCompile=shader=>{
        if(surface===material){
;
          shader.uniforms.sheepEnds={value:ends};
          shader.vertexShader='varying vec3 sheepLocalNormal;\nvarying vec3 sheepLocalPosition;\n'+shader.vertexShader;
          shader.vertexShader=shader.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
            sheepLocalNormal=normal;
            sheepLocalPosition=position;`);
          shader.uniforms.sheepFaceHeight={value:modelHeight};
          shader.fragmentShader='uniform sampler2D sheepEnds;\nuniform float sheepFaceHeight;\nvarying vec3 sheepLocalNormal;\nvarying vec3 sheepLocalPosition;\n'+shader.fragmentShader;
          if(id==='r2'){
            shader.vertexShader='attribute float bronzeHornMask;\nvarying float hornBlend;\n'+shader.vertexShader;
            shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nhornBlend=bronzeHornMask;');
            shader.fragmentShader='varying float hornBlend;\n'+shader.fragmentShader;
          }
          shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
            vec3 referenceNormal=normalize(sheepLocalNormal);
            float endDirection=referenceNormal.z;
            float endBlend=1.0-smoothstep(.34,.79,abs(referenceNormal.x));
            float endU=mix(.25,.75,smoothstep(-.25,.25,endDirection));
            vec3 endColor=texture2D(sheepEnds,vec2(endU,vMapUv.y)).rgb;
            ${id==='r16'?`
              float faceY=sheepLocalPosition.y/sheepFaceHeight;
              float faceX=abs(sheepLocalPosition.x);
              float chestPattern=smoothstep(.10,.63,referenceNormal.z)
                *smoothstep(.28,.36,faceY)*(1.0-smoothstep(.58,.65,faceY));
              vec2 chestUv=vec2(.157+min(faceX,.25)*.18,vMapUv.y);
              endColor=mix(endColor,texture2D(map,chestUv).rgb,chestPattern);
              float forwardFace=smoothstep(.18,.73,referenceNormal.z)
                *smoothstep(.27,.41,sheepLocalPosition.z)
                *smoothstep(.627,.668,faceY)*(1.0-smoothstep(.81,.88,faceY))
                *(1.0-smoothstep(.072,.113,faceX));
              float nostril=1.0-smoothstep(.62,1.0,length(vec2((faceX-.035)/.011,(faceY-.695)/.009)));
              float mouth=(1.0-smoothstep(.001,.004,abs(faceY-.671-.010*pow(faceX/.075,2.0))))
                *(1.0-smoothstep(.059,.079,faceX));
              vec3 porcelain=mix(vec3(.74,.70,.58),vec3(.024,.055,.15),max(nostril,mouth)*.88);
              endColor=mix(endColor,porcelain,forwardFace);
              endBlend=max(endBlend,forwardFace);
            `:''}
            diffuseColor.rgb=mix(diffuseColor.rgb,endColor*diffuse,endBlend);
            ${id==='r2'?`
              vec2 hornUv=vec2(
                clamp(.433-sheepLocalPosition.z*.28,.34,.41),
                clamp(.939+(sheepLocalPosition.y/sheepFaceHeight-.90)*.50,.925,.967));
              vec3 hornColor=(texture2D(map,hornUv-vec2(.006,.004)).rgb
                +texture2D(map,hornUv).rgb+texture2D(map,hornUv+vec2(.006,.004)).rgb)/3.0;
              diffuseColor.rgb=mix(diffuseColor.rgb,hornColor*diffuse,hornBlend);
            `:''}
          `);
          shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
            totalEmissiveRadiance=mix(totalEmissiveRadiance,endColor*emissive,endBlend);
            ${id==='r2'?'totalEmissiveRadiance=mix(totalEmissiveRadiance,hornColor*emissive,hornBlend);':''}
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
  const outlineRoot=useRef<T.Group>(null);
  useSheepGoldOutline(outlineRoot,geometry);
  return <group ref={outlineRoot} name={`CardReference_${id}`} dispose={null}>
    <mesh geometry={geometry} material={material} customDepthMaterial={depthMaterial} castShadow receiveShadow/>
  </group>;
}

export default function ReferenceSheep({id,gait,fallback}:{id:RelicSheepId;gait:T.Vector2;fallback:ReactNode}){
  const reference=readyReferences.has(id)?readyReferences.get(id):use(loadSheepReference(id));
  return reference?<ReferenceBody id={id} reference={reference} gait={gait}/>:fallback;
}
