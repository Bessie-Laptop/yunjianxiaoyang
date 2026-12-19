/// <reference types="vite/client" />

import * as T from 'three';
import type {RelicSheepId} from './catalogSheepProfiles';

export const sheepViewNames=['front','top','bottom'] as const;
type ViewName=(typeof sheepViewNames)[number];
type ViewImage=ImageBitmap|HTMLImageElement;
export type SheepViews=Record<ViewName,ViewImage>;

const assets=import.meta.glob<string>('../sheep-views/*.webp',{eager:true,query:'?url',import:'default'});

export function sheepViewUrls(id:RelicSheepId):[string,string,string]|undefined{
  const [front,top,bottom]=sheepViewNames.map(view=>assets[`../sheep-views/${id}-${view}.webp`]);
  if(front&&top&&bottom)return [front,top,bottom];
}

function canvas(size:number,height=size){
  const surface=typeof document==='undefined'?new OffscreenCanvas(size,height):document.createElement('canvas');
  surface.width=size;
  surface.height=height;
  return surface;
}

function readView(image:ViewImage,size:number){
  const scale=size/Math.max(image.width,image.height);
  const w=Math.max(1,Math.round(image.width*scale)),h=Math.max(1,Math.round(image.height*scale));
  const surface=canvas(w,h);
  const context=surface.getContext('2d') as CanvasRenderingContext2D|OffscreenCanvasRenderingContext2D;
  context.drawImage(image,0,0,w,h);
  const {data}=context.getImageData(0,0,w,h);
  let x0=w,x1=-1,y0=h,y1=-1;
  const rows=new Uint16Array(h);
  const centers=new Float32Array(h);
  for(let y=0;y<h;y++){
    let left=w,right=-1;
    for(let x=0;x<w;x++){
      if(data[(y*w+x)*4+3]<128)continue;
      left=Math.min(left,x);
      right=x;
    }
    if(right<left)continue;
    rows[y]=right-left+1;
    centers[y]=(left+right)/2;
    x0=Math.min(x0,left); x1=Math.max(x1,right);
    y0=Math.min(y0,y); y1=y;
  }
  if(x1<=x0||y1<=y0)throw new Error('Invalid transparent sheep view');
  const width=x1-x0+1,height=y1-y0+1;
  return {surface,x0,y0,width,height,rows:rows.slice(y0,y1+1),centers:centers.slice(y0,y1+1)};
}

export function fitSheepOrthographicViews(geometry:T.BufferGeometry,images:SheepViews,resting:boolean,refine:boolean,shapeBlend=1,bodyOnly=false){
  const size=512;
  const [front,top,bottom]=sheepViewNames.map(view=>readView(images[view],size));
  geometry.computeBoundingBox();
  const bounds=geometry.boundingBox!;
  const span=bounds.getSize(new T.Vector3());
  const midX=(bounds.min.x+bounds.max.x)/2;
  const positions=geometry.getAttribute('position');
  const bodyWeight=(up:number,forward:number)=>bodyOnly
    ?1-T.MathUtils.smoothstep(up,.45,.58)*T.MathUtils.smoothstep(forward,.56,.66)
    :1;
  function sample(values:Float32Array|Uint16Array,v:number){
    const row=T.MathUtils.clamp(v,0,1)*(values.length-1);
    const i=Math.floor(row);
    return T.MathUtils.lerp(values[i],values[Math.ceil(row)],row-i);
  }
  function smoothed(values:Float32Array|Uint16Array,v:number){
    return .5*sample(values,v)+.25*(sample(values,v-.016)+sample(values,v+.016));
  }
  function center(view:typeof front,v:number,extent:number){
    return (smoothed(view.centers,v)-view.x0-(view.width-1)/2)*extent/view.height;
  }
  const slices=64;
  const sectionsY=new Float32Array(slices),sectionsZ=new Float32Array(slices);
  const section=(v:number)=>Math.round(T.MathUtils.clamp(v,0,1)*(slices-1));
  for(let i=0;i<positions.count;i++){
    const x=Math.abs(positions.getX(i)-midX)*2;
    const y=section((bounds.max.y-positions.getY(i))/span.y);
    const z=section((bounds.max.z-positions.getZ(i))/span.z);
    sectionsY[y]=Math.max(sectionsY[y],x);
    sectionsZ[z]=Math.max(sectionsZ[z],x);
  }
  function localWidth(widths:Float32Array,v:number){
    const row=T.MathUtils.clamp(v,0,1)*(slices-1);
    const i=Math.floor(row);
    const nearby=(k:number)=>Math.max(widths[Math.max(0,k-1)],widths[k],widths[Math.min(slices-1,k+1)],span.x*.22);
    return T.MathUtils.lerp(nearby(i),nearby(Math.ceil(row)),row-i);
  }
  for(let i=0;i<positions.count;i++){
    const y=1-(positions.getY(i)-bounds.min.y)/span.y;
    const z=1-(positions.getZ(i)-bounds.min.z)/span.z;
    const frontal=smoothed(front.rows,y)/front.height*span.y;
    const dorsal=smoothed(top.rows,z)/top.height*span.z;
    const ventral=smoothed(bottom.rows,z)/bottom.height*span.z;
    const up=1-y;
    const hoofWeight=resting?0:1-T.MathUtils.smoothstep(up,.12,.31);
    const overhead=T.MathUtils.lerp(dorsal,ventral,.34+.32*hoofWeight);
    const confidence=1-T.MathUtils.smoothstep(Math.abs(dorsal-ventral)/span.x,.10,.48);
    const frontWeight=.60+.12*hoofWeight-.12*confidence;
    const fromFront=T.MathUtils.clamp(frontal/localWidth(sectionsY,y),.64,1.38);
    const fromPlan=T.MathUtils.clamp(overhead/localWidth(sectionsZ,z),.64,1.38);
    // Refit widths and the centerline without separating the joints of the side-derived mesh.
    const ratio=T.MathUtils.clamp(T.MathUtils.lerp(fromPlan,fromFront,frontWeight),.72,1.29);
    const fromAbove=-center(top,z,span.z);
    const fromBelow=center(bottom,z,span.z);
    const alongCenter=T.MathUtils.lerp(fromAbove,fromBelow,.5);
    const shift=T.MathUtils.clamp(T.MathUtils.lerp(alongCenter,center(front,y,span.y),frontWeight),
      -span.x*.12,span.x*.12)*.72;
    const x=positions.getX(i);
    positions.setX(i,T.MathUtils.lerp(x,midX+(x-midX)*ratio+shift,shapeBlend*bodyWeight(up,1-z)));
  }
  if(refine){
    // Reproject the first fit and correct its remaining silhouette error. This
    // matters where a single cross-section contains both a horn and the head.
    for(let pass=0;pass<2;pass++){
      sectionsY.fill(0);
      sectionsZ.fill(0);
      for(let i=0;i<positions.count;i++){
        const spread=Math.abs(positions.getX(i)-midX)*2;
        const y=section((bounds.max.y-positions.getY(i))/span.y);
        const z=section((bounds.max.z-positions.getZ(i))/span.z);
        sectionsY[y]=Math.max(sectionsY[y],spread);
        sectionsZ[z]=Math.max(sectionsZ[z],spread);
      }
      for(let i=0;i<positions.count;i++){
        const y=(bounds.max.y-positions.getY(i))/span.y;
        const z=(bounds.max.z-positions.getZ(i))/span.z;
        const frontal=smoothed(front.rows,y)*span.y/front.height;
        const dorsal=smoothed(top.rows,z)*span.z/top.height;
        const ventral=smoothed(bottom.rows,z)*span.z/bottom.height;
        const plan=(dorsal+ventral)/2;
        const frontError=(frontal-localWidth(sectionsY,y))/span.x;
        const planError=(plan-localWidth(sectionsZ,z))/span.x;
        const agreement=1-T.MathUtils.smoothstep(Math.abs(dorsal-ventral)/span.x,.12,.45);
        const extremity=T.MathUtils.smoothstep(y,.025,.11)*(1-T.MathUtils.smoothstep(y,.88,.985));
        const correction=T.MathUtils.clamp(.28*frontError+.24*planError*agreement,-.065,.065)*extremity;
        positions.setX(i,midX+(positions.getX(i)-midX)*(1+correction*bodyWeight(1-y,1-z)));
      }
    }
  }
  positions.needsUpdate=true;
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  geometry.computeVertexNormals();

  if(bodyOnly)return undefined;
  const atlas=canvas(size,size*3);
  const context=atlas.getContext('2d') as CanvasRenderingContext2D|OffscreenCanvasRenderingContext2D;
  [front,top,bottom].forEach(({surface,x0,y0,width,height},i)=>{
    context.drawImage(surface,x0,y0,width,height,2,i*size+2,size-4,size-4);
  });
  const texture=new T.CanvasTexture(atlas);
  texture.colorSpace=T.SRGBColorSpace;
  texture.anisotropy=4;
  return texture;
}
