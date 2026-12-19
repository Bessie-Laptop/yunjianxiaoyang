import {use,useEffect,useMemo,useRef,type ReactNode} from 'react';
import * as T from 'three';
import type {RelicSheepId} from './catalogSheepProfiles';
import {catalogSheepProfiles} from './catalogSheepProfiles';
import type {buildSheepReference} from './sheepReferenceGeometry';
import {loadSheepImage} from '../sceneSheepImages';
import {sheepArt} from '../DiscoverCarousel';
import {useSheepGoldOutline} from './sheepGoldOutline';
import {sheepViewUrls} from './sheepOrthographicViews';
import type {SheepReferenceRequest,SheepReferenceResult} from './sheepReference.worker';

type Reference=ReturnType<typeof buildSheepReference>;
const materialFinishes={
  bronze:{roughness:.63,metalness:.24,clearcoat:0},
  jade:{roughness:.43,metalness:0,clearcoat:.30},
  glaze:{roughness:.36,metalness:0,clearcoat:.38},
  enamel:{roughness:.40,metalness:.12,clearcoat:.32},
  stone:{roughness:.89,metalness:0,clearcoat:0},
  clay:{roughness:.83,metalness:0,clearcoat:0},
  wood:{roughness:.81,metalness:0,clearcoat:0},
  ivory:{roughness:.54,metalness:0,clearcoat:.12},
} satisfies Record<(typeof catalogSheepProfiles)[RelicSheepId]['finish'],T.MeshPhysicalMaterialParameters>;

// World navigation loads a new document, so each scene's models are shared for its lifetime.
const references=new Map<RelicSheepId,Promise<Reference|null>>();
const readyReferences=new Map<RelicSheepId,Reference|null>();
let worker:Worker|undefined;

async function reconstructOnMainThread(id:RelicSheepId){
  const [{buildSheepReference},image]=await Promise.all([
    import('./sheepReferenceGeometry'),loadSheepImage(id),
  ]);
  const views=sheepViewUrls(id);
  if(views){
    try{
      const [front,top,bottom]=await Promise.all(views.map(async url=>{
        const view=new Image();
        view.src=url;
        await view.decode();
        return view;
      }));
      return buildSheepReference(id,image,{front,top,bottom});
    }catch(error){
      console.warn(`Could not use the additional views for ${id}`,error);
    }
  }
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
      const views=sheepViewUrls(id);
      if(views)request.viewUrls=views.map(url=>new URL(url,document.baseURI).href) as [string,string,string];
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
      ends:textureFrom(result.ends),modelHeight:result.modelHeight,
      orthographic:result.orthographic?textureFrom(result.orthographic):undefined};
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

function ReferenceBody({id,reference,gait,sceneFill}:{id:RelicSheepId;reference:Reference;gait:T.Vector2;sceneFill:boolean}){
  const {geometry,texture,ends,modelHeight,orthographic}=reference;
  const {material,depthMaterial}=useMemo(()=>{
    const profile=catalogSheepProfiles[id],resting='resting' in profile;
    const material=new T.MeshPhysicalMaterial({
      color:'#bcbcbc',map:texture,emissive:'#ffffff',emissiveMap:texture,emissiveIntensity:.34,
      ...materialFinishes[profile.finish],
    });
    const depthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});
    for(const surface of [material,depthMaterial]){
      surface.customProgramCacheKey=()=>{
        const variant=(id==='r16'||id==='r2'||id==='r28')&&surface===material
          ?'reference-sheep-'+id
          :resting?'reference-sheep-ends':'reference-sheep-ends-walk';
        return surface===material?variant+(sceneFill?':scene-fill':'')+(orthographic?':orthographic':''):variant;
      };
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
            ${id==='r16'&&!orthographic?`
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
              vec2 eyeShape=vec2((faceX-.067)/.021,(faceY-.801+.20*(faceX-.067))/.011);
              float eyeRadius=length(eyeShape);
              float eyeOutline=(1.0-smoothstep(.83,1.12,eyeRadius))*smoothstep(.39,.70,eyeRadius);
              float pupil=1.0-smoothstep(.57,.96,length(vec2((faceX-.065)/.008,(faceY-.802)/.009)));
              float cobalt=max(max(nostril,mouth),max(eyeOutline*.69,pupil));
              vec3 porcelain=mix(vec3(.74,.70,.58),vec3(.024,.055,.15),cobalt*.88);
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
            ${sceneFill?`
              float sheepLuminance=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
              float sheepShadowFill=1.0-smoothstep(.035,.32,sheepLuminance);
              totalEmissiveRadiance*=mix(1.04,2.15,sheepShadowFill);
            `:''}
          `);
        }
        if(surface===material&&orthographic){
          geometry.computeBoundingBox();
          const bounds=geometry.boundingBox!;
          shader.uniforms.sheepOrthographic={value:orthographic};
          shader.uniforms.sheepViewMin={value:bounds.min};
          shader.uniforms.sheepViewSpan={value:bounds.getSize(new T.Vector3())};
          shader.vertexShader='varying vec3 sheepViewNormal;\n'+shader.vertexShader;
          shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',
            '#include <begin_vertex>\nsheepViewNormal = normal;');
          shader.fragmentShader=`
            uniform sampler2D sheepOrthographic;
            uniform vec3 sheepViewMin;
            uniform vec3 sheepViewSpan;
            varying vec3 sheepViewNormal;
            vec4 sheepViewSample(vec2 coord,float row){
              vec2 uv=mix(vec2(.004),vec2(.996),clamp(coord,0.0,1.0));
              return texture2D(sheepOrthographic,vec2(uv.x,(row+uv.y)/3.0));
            }
          `+shader.fragmentShader;
          shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
            #include <color_fragment>
            vec3 viewPoint=(sheepLocalPosition-sheepViewMin)/sheepViewSpan;
            vec3 viewNormal=normalize(sheepViewNormal);
            vec4 fromFront=sheepViewSample(viewPoint.xy,2.0);
            vec4 fromTop=sheepViewSample(vec2(1.0-viewPoint.x,viewPoint.z),1.0);
            vec4 fromBottom=sheepViewSample(viewPoint.xz,0.0);
            vec3 viewWeights=pow(max(vec3(viewNormal.z,viewNormal.y,-viewNormal.y),vec3(0.0)),vec3(2.5))
              *smoothstep(vec3(.35),vec3(.95),vec3(fromFront.a,fromTop.a,fromBottom.a));
              ${id==='r28'?'viewWeights *= 1.0-smoothstep(.45,.75,abs(viewNormal.x));':''}
            float viewBlend=dot(viewWeights,vec3(1.0));
            vec3 viewColor=(fromFront.rgb*viewWeights.x+fromTop.rgb*viewWeights.y+fromBottom.rgb*viewWeights.z)
              /max(viewBlend,.0001);
            diffuseColor.rgb=mix(diffuseColor.rgb,viewColor*diffuse,viewBlend);
          `);
          shader.fragmentShader=shader.fragmentShader.replace('#include <lights_physical_fragment>',`
            totalEmissiveRadiance=mix(totalEmissiveRadiance,viewColor*emissive,viewBlend);
            #include <lights_physical_fragment>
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
  },[id,texture,ends,gait,modelHeight,sceneFill,geometry,orthographic]);
  useEffect(()=>()=>{material.dispose();depthMaterial.dispose()},[material,depthMaterial]);
  const outlineRoot=useRef<T.Group>(null);
  useSheepGoldOutline(outlineRoot,geometry);
  return <group ref={outlineRoot} name={`CardReference_${id}`} dispose={null}>
    <mesh geometry={geometry} material={material} customDepthMaterial={depthMaterial} castShadow receiveShadow/>
  </group>;
}

export default function ReferenceSheep({id,gait,fallback,sceneFill=false}:{
  id:RelicSheepId;gait:T.Vector2;fallback:ReactNode;sceneFill?:boolean;
}){
  const reference=readyReferences.has(id)?readyReferences.get(id):use(loadSheepReference(id));
  return reference?<ReferenceBody id={id} reference={reference} gait={gait} sceneFill={sceneFill}/>:fallback;
}
