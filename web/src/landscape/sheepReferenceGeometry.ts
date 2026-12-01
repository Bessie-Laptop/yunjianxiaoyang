import * as T from 'three';
import {catalogSheepProfiles,type RelicSheepId} from './catalogSheepProfiles';

const facesRight=new Set<RelicSheepId>(['r5','r6','r13','r27','r28']);
const stoneMeadowSheep=new Set<RelicSheepId>(['r21','r22','r23','r24','r25','r26','r27','r28']);
const turnedHeads:Partial<Record<RelicSheepId,{pivot:number;left:number;right:number;collar:number}>>={
  r11:{pivot:.295,left:0,right:.59,collar:.43},
  r16:{pivot:.243,left:0,right:.486,collar:.40},
  r13:{pivot:.735,left:.47,right:1,collar:.51},
};
const eyeLevels=[
  .77,.82,.89,.81,.85,.89,.87,.84,.83,.74,.73,.86,.82,.76,.84,
  .83,.81,.83,.85,.87,.83,.89,.80,.81,.87,.88,.84,.91,.79,
];
type HornProfile={center:number;height:number;length:number;rise:number;spread:number;curve?:readonly (readonly [along:number,up:number,lateral:number,radius:number])[]};
// Horn silhouettes sit behind the muzzle. Locations are measured in the
// forward-facing profile after correcting the head orientation.
const hornProfiles:Partial<Record<RelicSheepId,HornProfile>>={
  r0:{center:.72,height:.82,length:.19,rise:.20,spread:.25,curve:[
    [.79,.79,.055,.071],[.77,.87,.126,.080],[.705,.925,.185,.079],
    [.626,.90,.213,.074],[.587,.821,.228,.065],[.607,.739,.223,.057],
    [.677,.706,.208,.048],[.724,.752,.190,.039],[.707,.801,.178,.028],
  ]},
  r1:{center:.76,height:.83,length:.15,rise:.17,spread:.21,curve:[
    [.81,.835,.058,.060],[.785,.91,.113,.071],[.73,.94,.158,.068],
    [.666,.909,.186,.062],[.625,.846,.194,.053],[.653,.784,.182,.044],
    [.706,.769,.163,.036],[.730,.813,.150,.025],
  ]},
  r2:{center:.80,height:.86,length:.095,rise:.075,spread:.16,curve:[
    [.855,.89,.050,.044],[.821,.947,.103,.051],[.765,.958,.139,.048],
    [.716,.924,.165,.041],[.698,.874,.177,.033],[.731,.860,.171,.025],
  ]},
  r3:{center:.73,height:.85,length:.13,rise:.15,spread:.17},
  r4:{center:.77,height:.86,length:.16,rise:.15,spread:.22},
  r5:{center:.72,height:.83,length:.15,rise:.16,spread:.20},
  r6:{center:.75,height:.84,length:.14,rise:.17,spread:.20},
  r7:{center:.72,height:.82,length:.16,rise:.18,spread:.22},
  r8:{center:.65,height:.85,length:.16,rise:.15,spread:.17},
  r9:{center:.83,height:.79,length:.13,rise:.20,spread:.19},
  r10:{center:.74,height:.82,length:.16,rise:.16,spread:.18},
  r11:{center:.72,height:.78,length:.16,rise:.19,spread:.19},
  r12:{center:.72,height:.79,length:.16,rise:.20,spread:.18},
  r13:{center:.75,height:.81,length:.16,rise:.19,spread:.18},
  r14:{center:.74,height:.82,length:.17,rise:.20,spread:.22},
  r15:{center:.74,height:.85,length:.15,rise:.16,spread:.18},
  r16:{center:.75,height:.86,length:.22,rise:.19,spread:.24},
  r17:{center:.77,height:.85,length:.14,rise:.16,spread:.19},
  r18:{center:.77,height:.86,length:.13,rise:.16,spread:.19},
  r19:{center:.75,height:.75,length:.17,rise:.24,spread:.22},
  r20:{center:.72,height:.83,length:.16,rise:.18,spread:.22},
  r21:{center:.77,height:.86,length:.13,rise:.15,spread:.16},
  r22:{center:.77,height:.82,length:.16,rise:.20,spread:.18},
  r23:{center:.75,height:.84,length:.14,rise:.17,spread:.16},
  r26:{center:.77,height:.85,length:.12,rise:.13,spread:.16},
  r28:{center:.77,height:.81,length:.16,rise:.21,spread:.18},
};
const corners=[[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]];
const edges=[[0,1],[0,2],[0,4],[1,3],[1,5],[2,3],[2,6],[3,7],[4,5],[4,6],[5,7],[6,7]];

function contourDistances(mask:Uint8Array,width:number,height:number){
  const distance=new Float32Array(mask.length);
  distance.fill(width+height);
  for(let y=1;y<height-1;y++)for(let x=1;x<width-1;x++){
    const i=y*width+x;
    if(mask[i]!==mask[i-1]||mask[i]!==mask[i+1]||mask[i]!==mask[i-width]||mask[i]!==mask[i+width])distance[i]=.5;
  }
  for(let y=1;y<height;y++)for(let x=1;x<width-1;x++){
    const i=y*width+x;
    distance[i]=Math.min(distance[i],distance[i-1]+1,distance[i-width]+1,
      distance[i-width-1]+Math.SQRT2,distance[i-width+1]+Math.SQRT2);
  }
  for(let y=height-2;y>=0;y--)for(let x=width-2;x>0;x--){
    const i=y*width+x;
    distance[i]=Math.min(distance[i],distance[i+1]+1,distance[i+width]+1,
      distance[i+width-1]+Math.SQRT2,distance[i+width+1]+Math.SQRT2);
  }
  return distance;
}

function alphaBounds(canvas:HTMLCanvasElement){
  const ctx=canvas.getContext('2d',{willReadFrequently:true})!;
  const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;
  let x0=canvas.width,y0=canvas.height,x1=0,y1=0;
  for(let y=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++){
    if(pixels[(y*canvas.width+x)*4+3]<128)continue;
    x0=Math.min(x0,x);x1=Math.max(x1,x);
    y0=Math.min(y0,y);y1=Math.max(y1,y);
  }
  if(x1<=x0||y1<=y0)throw new Error('Empty sheep reference');
  return {canvas,x:x0,y:y0,width:x1-x0+1,height:y1-y0+1};
}

function cropReference(id:RelicSheepId,image:HTMLImageElement){
  const canvas=document.createElement('canvas');
  const scale=Math.min(1,640/Math.max(image.naturalWidth,image.naturalHeight));
  canvas.width=Math.round(image.naturalWidth*scale);
  canvas.height=Math.round(image.naturalHeight*scale);
  canvas.getContext('2d',{willReadFrequently:true})!.drawImage(image,0,0,canvas.width,canvas.height);
  const crop=alphaBounds(canvas);
  const head=turnedHeads[id];
  if(!head)return crop;

  // Reverse only the turned head. Feather the join at the collar before extracting the mesh.
  const padding=12;
  const corrected=document.createElement('canvas');
  corrected.width=crop.width+padding*2;
  corrected.height=crop.height;
  const context=corrected.getContext('2d',{willReadFrequently:true})!;
  context.drawImage(canvas,crop.x,crop.y,crop.width,crop.height,padding,0,crop.width,crop.height);
  const pixels=context.getImageData(0,0,corrected.width,corrected.height);
  const source=pixels.data.slice();
  for(let y=0;y<Math.ceil(head.collar*corrected.height);y++){
    const collarWeight=1-T.MathUtils.smoothstep(y/corrected.height,head.collar-.10,head.collar);
    for(let x=0;x<corrected.width;x++){
      const u=(x-padding)/crop.width;
      if(u<head.left||u>head.right)continue;
      const mirrored=Math.round(padding+(2*head.pivot-u)*crop.width);
      if(mirrored<0||mirrored>=corrected.width)continue;
      const to=(y*corrected.width+x)*4,from=(y*corrected.width+mirrored)*4;
      const oldAlpha=source[to+3]*(1-collarWeight),newAlpha=source[from+3]*collarWeight;
      const alpha=oldAlpha+newAlpha;
      for(let channel=0;channel<3;channel++){
        pixels.data[to+channel]=alpha?(source[to+channel]*oldAlpha+source[from+channel]*newAlpha)/alpha:0;
      }
      pixels.data[to+3]=alpha;
    }
  }
  context.putImageData(pixels,0,0);
  return alphaBounds(corrected);
}

function endColors(crop:ReturnType<typeof alphaBounds>,flip:boolean,baseColor:string){
  const source=crop.canvas.getContext('2d')!.getImageData(crop.x,crop.y,crop.width,crop.height).data;
  const atlas=document.createElement('canvas');
  atlas.width=2;atlas.height=crop.height;
  const context=atlas.getContext('2d')!;
  context.fillStyle=baseColor;
  context.fillRect(0,0,atlas.width,atlas.height);
  const output=context.getImageData(0,0,atlas.width,atlas.height);
  for(let end=0;end<2;end++){
    const fromLeft=flip?end===1:end===0;
    const direction=fromLeft?1:-1;
    for(let y=0;y<crop.height;y++){
      let edge=fromLeft?0:crop.width-1;
      while(edge>=0&&edge<crop.width&&source[(y*crop.width+edge)*4+3]<160)edge+=direction;
      if(edge<0||edge>=crop.width)continue;
      const color=[0,0,0];
      let samples=0;
      for(let i=2;i<Math.max(6,Math.round(crop.width*.07));i++){
        const x=edge+i*direction;
        if(x<0||x>=crop.width)break;
        const offset=(y*crop.width+x)*4;
        if(source[offset+3]<160)continue;
        for(let channel=0;channel<3;channel++)color[channel]+=source[offset+channel];
        samples++;
      }
      if(samples)for(let channel=0;channel<3;channel++)output.data[(y*2+end)*4+channel]=color[channel]/samples;
    }
  }
  const raw=output.data.slice();
  const blur=Math.max(2,Math.round(crop.height*.11));
  for(let y=0;y<crop.height;y++)for(let end=0;end<2;end++){
    for(let channel=0;channel<3;channel++){
      let sum=0,weight=0;
      for(let i=-blur;i<=blur;i++){
        const offset=T.MathUtils.clamp(y+i,0,crop.height-1);
        const w=blur+1-Math.abs(i);
        sum+=raw[(offset*2+end)*4+channel]*w;
        weight+=w;
      }
      output.data[(y*2+end)*4+channel]=sum/weight;
    }
  }
  context.putImageData(output,0,0);
  const texture=new T.CanvasTexture(atlas);
  texture.colorSpace=T.SRGBColorSpace;
  return texture;
}

function maskReference(crop:ReturnType<typeof cropReference>,columns:number,rows:number,flip:boolean){
  const staging=document.createElement('canvas');
  const width=columns+4,height=rows+4;
  staging.width=width;staging.height=height;
  const ctx=staging.getContext('2d',{willReadFrequently:true})!;
  if(flip){ctx.translate(width,0);ctx.scale(-1,1)}
  ctx.drawImage(crop.canvas,crop.x,crop.y,crop.width,crop.height,2,2,columns,rows);
  const data=ctx.getImageData(0,0,width,height).data;
  const mask=new Uint8Array(width*height);
  for(let y=0;y<height;y++)for(let z=0;z<width;z++){
    mask[y*width+z]=data[((height-1-y)*width+z)*4+3]>=112?1:0;
  }
  return {mask,width,height};
}

function toeSpans(mask:Uint8Array,width:number,rows:number){
  const heights=new Uint8Array(width);
  const limit=Math.max(4,Math.round(rows*.15));
  for(let z=0;z<width;z++)for(let y=2;y<limit;y++)heights[z]|=mask[y*width+z];
  const spans:number[]=[];
  let start=-1;
  for(let z=0;z<=width;z++){
    if(heights[z]&&start<0)start=z;
    if(!heights[z]&&start>=0){
      if(z-start>=2)spans.push((start+z-1)/2);
      start=-1;
    }
  }
  return spans;
}

function volumeGeometry(field:Float32Array,nx:number,ny:number,nz:number,spacing:number,flip:boolean){
  const index=(x:number,y:number,z:number)=>x+nx*(y+ny*z);
  const cells=new Int32Array(field.length).fill(-1);
  const vertices:number[]=[],uvs:number[]=[],indices:number[]=[];
  const offsets=corners.map(([x,y,z])=>index(x,y,z));
  const values=new Float32Array(8);
  const midX=(nx-1)/2,midZ=(nz-1)/2;

  for(let z=0;z<nz-1;z++)for(let y=0;y<ny-1;y++)for(let x=0;x<nx-1;x++){
    const origin=index(x,y,z);
    let inside=0;
    for(let i=0;i<8;i++){
      values[i]=field[origin+offsets[i]];
      if(values[i]>0)inside++;
    }
    if(inside===0||inside===8)continue;
    let sx=0,sy=0,sz=0,crossings=0;
    for(const [a,b] of edges){
      if((values[a]>0)===(values[b]>0))continue;
      const t=values[a]/(values[a]-values[b]),p=corners[a],q=corners[b];
      sx+=T.MathUtils.lerp(p[0],q[0],t);
      sy+=T.MathUtils.lerp(p[1],q[1],t);
      sz+=T.MathUtils.lerp(p[2],q[2],t);
      crossings++;
    }
    const py=y+sy/crossings,pz=z+sz/crossings;
    cells[origin]=vertices.length/3;
    // Narrow the whole surface about the centerline so the skull, horns and body stay joined.
    vertices.push((x+sx/crossings-midX)*spacing*.7614*.85,(py-1.5)*spacing,(pz-midZ)*spacing);
    const u=T.MathUtils.clamp((pz-1.5)/(nz-4),0,1);
    uvs.push(flip?1-u:u,T.MathUtils.clamp((py-1.5)/(ny-4),0,1));
  }

  const strides=[1,nx,nx*ny];
  for(let z=1;z<nz-1;z++)for(let y=1;y<ny-1;y++)for(let x=1;x<nx-1;x++){
    const i=index(x,y,z),positive=field[i]>0;
    for(let axis=0;axis<3;axis++){
      if(positive===(field[i+strides[axis]]>0))continue;
      const a=strides[(axis+1)%3],b=strides[(axis+2)%3];
      const p=cells[i],q=cells[i-a],r=cells[i-a-b],s=cells[i-b];
      if(Math.min(p,q,r,s)<0)continue;
      if(positive)indices.push(p,q,r,p,r,s);
      else indices.push(p,r,q,p,s,r);
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

type Volume={field:Float32Array;nx:number;ny:number;nz:number;spacing:number};
type Point=readonly [x:number,y:number,z:number];

function addHornSegment(volume:Volume,from:Point,to:Point,startRadius:number,endRadius:number){
  const {field,nx,ny,nz,spacing}=volume;
  const midX=(nx-1)/2;
  const radius=Math.max(startRadius,endRadius);
  const [dx,dy,dz]=to.map((value,axis)=>value-from[axis]);
  const lengthSquared=dx*dx+dy*dy+dz*dz;
  const minX=Math.max(1,Math.floor((Math.min(from[0],to[0])-radius)/spacing+midX));
  const maxX=Math.min(nx-2,Math.ceil((Math.max(from[0],to[0])+radius)/spacing+midX));
  const minY=Math.max(1,Math.floor((Math.min(from[1],to[1])-radius)/spacing));
  const maxY=Math.min(ny-2,Math.ceil((Math.max(from[1],to[1])+radius)/spacing));
  const minZ=Math.max(1,Math.floor((Math.min(from[2],to[2])-radius)/spacing));
  const maxZ=Math.min(nz-2,Math.ceil((Math.max(from[2],to[2])+radius)/spacing));
  for(let z=minZ;z<=maxZ;z++)for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){
    const px=(x-midX)*spacing-from[0],py=y*spacing-from[1],pz=z*spacing-from[2];
    const t=T.MathUtils.clamp((px*dx+py*dy+pz*dz)/lengthSquared,0,1);
    const distance=Math.hypot(px-t*dx,py-t*dy,pz-t*dz);
    const i=x+nx*(y+ny*z);
    field[i]=Math.max(field[i],T.MathUtils.lerp(startRadius,endRadius,t)-distance);
  }
}

function addHornPair(volume:Volume,horns:HornProfile,columns:number,rows:number,skullWidth:number,deepCurl:boolean){
  const {spacing}=volume;
  if(horns.curve){
    const controlPoints=horns.curve;
    const curve=new T.CatmullRomCurve3(controlPoints.map(([along,up,lateral])=>
      new T.Vector3(lateral,(up*rows+1.5)*spacing,(along*columns+1.5)*spacing)));
    for(const side of [-1,1]){
      let p=curve.getPoint(0),radius=controlPoints[0][3];
      for(let i=1;i<=36;i++){
        const t=i/36,segment=t*(controlPoints.length-1);
        const before=Math.min(controlPoints.length-2,Math.floor(segment));
        const nextRadius=T.MathUtils.lerp(controlPoints[before][3],controlPoints[before+1][3],segment-before);
        const next=curve.getPoint(t);
        addHornSegment(volume,[side*p.x,p.y,p.z],[side*next.x,next.y,next.z],radius,nextRadius);
        p=next;
        radius=nextRadius;
      }
    }
    return;
  }
  const span=columns*spacing,height=rows*spacing;
  const length=horns.length*span*(deepCurl?1.11:1);
  const rise=horns.rise*height;
  const rootRadius=Math.max(2.35*spacing,Math.min(.066,horns.spread*.34,rise*.39));
  const centerZ=(horns.center*columns+1.5)*spacing;
  const centerY=Math.min((horns.height*rows+1.5)*spacing,height-rise*.49-rootRadius*.68);
  const root:Point=[skullWidth*.43,centerY-rise*.26,centerZ+length*.46];
  const path=[new T.Vector3(...root)];
  for(let i=0;i<=14;i++){
    const t=i/14, angle=T.MathUtils.lerp(.72,5.63,t);
    const curl=T.MathUtils.lerp(1,deepCurl?.40:.52,t);
    path.push(new T.Vector3(
      T.MathUtils.lerp(horns.spread*.66,horns.spread*.94,Math.sin(t*Math.PI*.66)),
      centerY+Math.sin(angle)*rise*.72*curl,
      centerZ+Math.cos(angle)*length*.82*curl,
    ));
  }
  const curve=new T.CatmullRomCurve3(path);
  for(const side of [-1,1]){
    let previous:Point=[root[0]*side,root[1],root[2]];
    let radius=rootRadius;
    for(let i=1;i<=24;i++){
      const t=i/24,p=curve.getPoint(t);
      const point:Point=[p.x*side,p.y,p.z];
      const nextRadius=T.MathUtils.lerp(rootRadius,spacing*1.08,t);
      addHornSegment(volume,previous,point,radius,nextRadius);
      previous=point;
      radius=nextRadius;
    }
  }
}

function removeDetachedVolumes({field,nx,ny,nz}:Volume){
  const component=new Int32Array(field.length);
  const queue=new Int32Array(field.length);
  let label=0,largest=0,largestSize=0;
  const visit=(index:number,tail:number)=>{
    if(field[index]<=0||component[index])return tail;
    component[index]=label;
    queue[tail]=index;
    return tail+1;
  };
  for(let first=0;first<field.length;first++){
    if(field[first]<=0||component[first])continue;
    label++;
    let tail=visit(first,0);
    for(let head=0;head<tail;head++){
      const i=queue[head],x=i%nx,y=Math.floor(i/nx)%ny,z=Math.floor(i/(nx*ny));
      if(x>0)tail=visit(i-1,tail);
      if(x<nx-1)tail=visit(i+1,tail);
      if(y>0)tail=visit(i-nx,tail);
      if(y<ny-1)tail=visit(i+nx,tail);
      if(z>0)tail=visit(i-nx*ny,tail);
      if(z<nz-1)tail=visit(i+nx*ny,tail);
    }
    if(tail>largestSize){largest=label;largestSize=tail;}
  }
  for(let i=0;i<field.length;i++){
    if(component[i]&&component[i]!==largest)field[i]=-field[i];
  }
}

export function buildSheepReference(id:RelicSheepId,image:HTMLImageElement){
  const profile=catalogSheepProfiles[id],resting='resting' in profile;
  const bronzeHead=profile.finish==='bronze';
  const crop=cropReference(id,image),flip=!facesRight.has(id);
  const longest=Math.max(crop.width,crop.height);
  const columns=Math.round(crop.width/longest*92),rows=Math.round(crop.height/longest*92);
  const {mask,width:nz,height:ny}=maskReference(crop,columns,rows,flip);
  const distance=contourDistances(mask,nz,ny);
  const modelHeight=resting?Math.max(.67,profile.headHeight-.08):profile.headHeight+.27;
  const spacing=modelHeight/rows;
  // Keep the volume boundary outside the fullest torso and both horns.
  const bodyWidth=profile.width*.94;
  const maxTorsoDepth=.054+bodyWidth*1.09;
  const halfExtent=Math.max(.49,maxTorsoDepth,hornProfiles[id]?.spread??0)+spacing*3;
  const restoreOriginal=Number(id.slice(1))<=18;
  const nx=Math.ceil((restoreOriginal?.49:halfExtent)/spacing)*2+1;
  const field=new Float32Array(nx*ny*nz);
  const spans=resting?[]:toeSpans(mask,nz,rows);
  // A side-view card may show its hooves staggered. Build two aligned pairs for the standing pose.
  let pairedHooves:number[]=[];
  if(!restoreOriginal&&id!=='r24'&&spans.length>=3){
    let split=1;
    for(let i=2;i<spans.length;i++){
      if(spans[i]-spans[i-1]>spans[split]-spans[split-1])split=i;
    }
    pairedHooves=[spans.slice(0,split),spans.slice(split)].map(pair=>
      pair.reduce((sum,position)=>sum+position,0)/pair.length);
  }
  const eyeLevel=eyeLevels[Number(id.slice(1))];
  const horns=hornProfiles[id];
  const deepCurl=id==='r5'||id==='r7';
  const skullTop=Math.min(.991,horns?Math.max(eyeLevel+.075,horns.height+.055):eyeLevel+.105);
  const skullRise=resting?.175:.19;
  const skullCenter=horns?horns.center+horns.length*.36:.85;
  const skullLength=horns?Math.max(.112,horns.length*.85):.125;
  const skullWidth=horns?Math.max(.121,Math.min(.155,horns.spread*.69)):.116;
  const smoothNeck=stoneMeadowSheep.has(id);
  const thickerStoneNeck=id==='r22'||id==='r28';

  for(let z=0;z<nz;z++)for(let y=0;y<ny;y++){
    const i=y*nz+z,edge=(mask[i]?1:-1)*distance[i]*spacing;
    const across=(z-1.5)/columns,up=(y-1.5)/rows;
    const headZone=T.MathUtils.smoothstep(up,eyeLevel-.23,eyeLevel-.045)
      *T.MathUtils.smoothstep(across,.43,.74);
    const body=Math.exp(-(Math.abs((across-.40)/.43)**3)-(Math.abs((up-(resting?.42:.50))/.37)**3));
    const rounding=Math.sqrt(T.MathUtils.clamp(distance[i]/T.MathUtils.lerp(7.5,3.5,headZone),0,1));
    const muzzle=.105+.025*T.MathUtils.smoothstep(up,eyeLevel-.15,eyeLevel);
    const torsoFullness=.18
      *T.MathUtils.smoothstep(across,.12,.39)
      *(1-T.MathUtils.smoothstep(across,.48,.72))
      *T.MathUtils.smoothstep(up,resting?.12:.28,resting?.30:.44)
      *(1-T.MathUtils.smoothstep(up,resting?.55:.64,resting?.74:.80));
    const shoulderDepth=.054+body*bodyWidth*(.91+torsoFullness);
    const neckBlend=restoreOriginal?headZone:T.MathUtils.smoothstep(across,.47,.80)
      *T.MathUtils.smoothstep(up,.39,eyeLevel-.10);
    const neckFullness=id==='r22'
      ?T.MathUtils.smoothstep(across,.50,.70)
        *(1-T.MathUtils.smoothstep(across,.82,.96))
        *T.MathUtils.smoothstep(up,.33,.52)
        *(1-T.MathUtils.smoothstep(up,eyeLevel-.17,eyeLevel-.04))
      :0;
    const neckScale=1+.26*neckFullness;
    const half=T.MathUtils.lerp(shoulderDepth,muzzle,neckBlend)*rounding*neckScale;
    // Replace the rear horn silhouette with swept geometry instead of
    // extruding it through the center of the head.
    const behindHead=horns?1-T.MathUtils.smoothstep(across,skullCenter-skullLength*.8,skullCenter-skullLength*.25):0;
    const aboveNeck=horns?T.MathUtils.smoothstep(up,horns.height-horns.rise*.92,horns.height-horns.rise*.42):0;
    const napeBlend=smoothNeck||restoreOriginal?0:T.MathUtils.smoothstep(across,.49,.64)
      *(1-T.MathUtils.smoothstep(across,.70,.80))
      *T.MathUtils.smoothstep(up,eyeLevel-.26,eyeLevel-.13)
      *(1-T.MathUtils.smoothstep(up,eyeLevel-.07,eyeLevel+.01));
    const lampThroat=id==='r2'
      ?T.MathUtils.smoothstep(across,.76,.93)*T.MathUtils.smoothstep(up,.53,.66)
        *(1-T.MathUtils.smoothstep(up,.70,.79))
      :0;
    const silhouetteDepth=T.MathUtils.lerp(half*(1-.18*napeBlend),-spacing,behindHead*aboveNeck);
    const joins=resting?1:T.MathUtils.smoothstep(up,.22,.36);
    const hoofDistance=Math.min(...pairedHooves.map(hoof=>Math.abs(hoof-z)))*spacing;
    const legBlend=T.MathUtils.smoothstep(up,.22,smoothNeck?.39:.32);
    const originalFoot=(!smoothNeck||id==='r24')&&spans.length>=3?spans.reduce((best,at,j)=>
      Math.abs(at-z)<Math.abs(spans[best]-z)?j:best,0):-1;
    for(let x=0;x<nx;x++){
      const cross=(x-(nx-1)/2)*spacing;
      const lateral=Math.abs(cross);
      const shell=silhouetteDepth-lateral;
      const legCenter=(.135+bodyWidth*.08)*(1-.32*joins);
      const offset=originalFoot<0?lateral-legCenter:cross-(originalFoot%2===0?legCenter:-legCenter);
      const limbs=.022+.075*rounding-Math.abs(offset);
      const hip=limbs-.13*T.MathUtils.smoothstep(up,.28,.47);
      const bodyAndLegs=resting?shell:Math.max(T.MathUtils.lerp(limbs,shell,joins),hip);
      const headCeiling=bronzeHead&&across>.57
        ?(Math.min(.92,eyeLevel+(id==='r0'?.043:.115))-up)*modelHeight
          -.30*((across-.84)**2+cross*cross)
          -(id==='r0'?.12*T.MathUtils.smoothstep(across,.86,1):0)
        :Infinity;
      const silhouette=Math.min(edge-.035*lampThroat,bodyAndLegs,headCeiling);
      if(pairedHooves.length&&legBlend<1){
        const hoofRadius=.058+.036*T.MathUtils.smoothstep(up,.04,.26);
        const pairedLegs=Math.min(hoofRadius-Math.hypot(lateral-legCenter,hoofDistance), (y-1.5)*spacing);
        field[x+nx*(y+ny*z)]=T.MathUtils.lerp(pairedLegs,silhouette,legBlend);
      }else{
        field[x+nx*(y+ny*z)]=silhouette;
      }
    }
  }

  if(id==='r28'){
    // Extend the neck in the side profile, in the space between the nape and shoulder.
    for(let z=1;z<nz-1;z++)for(let y=1;y<ny-1;y++){
      const along=((z-1.5)/columns-.735)/.158;
      const up=((y-1.5)/rows-.645)/.22;
      const section=1-along*along-up*up;
      if(section<=0)continue;
      for(let x=1;x<nx-1;x++){
        const lateral=(x-(nx-1)/2)*spacing/.105;
        const neck=.105*(1-Math.sqrt(1-section+lateral*lateral));
        const index=x+nx*(y+ny*z);
        field[index]=Math.max(field[index],neck);
      }
    }
  }

  // Seal the crown and back of the head with a solid that overlaps the neck.
  // A gap in the source side silhouette must not punch through this volume.
  for(let z=1;z<nz-1;z++)for(let y=1;y<ny-1;y++){
    const along=((z-1.5)/columns-skullCenter)/skullLength;
    const vertical=((y-1.5)/rows-skullTop+skullRise)/skullRise;
    const section=1-along**2-vertical**2;
    if(section<=0)continue;
    for(let x=1;x<nx-1;x++){
      const lateral=(x-(nx-1)/2)*spacing/skullWidth;
      const skull=skullWidth*(1-Math.sqrt(1-section+lateral*lateral));
      const index=x+nx*(y+ny*z);
      // Keep the crown fill inside the neck surface where it meets the throat.
      const crownWeight=restoreOriginal?1:T.MathUtils.smoothstep((y-1.5)/rows,eyeLevel-.13,eyeLevel+.03);
      field[index]=T.MathUtils.lerp(field[index],Math.max(field[index],skull),crownWeight);
    }
  }
  if(id==='r0'||id==='r1'||id==='r2'){
    const nape=id==='r0'?[.27,.62,.635,.77]:id==='r1'?[.49,.68,.66,.81]:[.53,.74,.64,.83];
    const [start,end,low,high]=nape;
    for(let z=1;z<nz-1;z++){
      const along=(z-1.5)/columns;
      const weight=T.MathUtils.smoothstep(along,start-.05,start)
        *(1-T.MathUtils.smoothstep(along,end-.015,end+.035));
      if(weight===0)continue;
      const t=T.MathUtils.clamp((along-start)/(end-start),0,1);
      const ceiling=T.MathUtils.lerp(1,T.MathUtils.lerp(low,high,t*t),weight)*modelHeight;
      for(let y=1;y<ny-1;y++)for(let x=1;x<nx-1;x++){
        const i=x+nx*(y+ny*z);
        field[i]=Math.min(field[i],ceiling-(y-1.5)*spacing);
      }
    }
  }

  if(bronzeHead){
    // Rebuild the cranium behind the eyes after trimming the horn silhouette.
    const centerZ=id==='r0'?.79:id==='r1'?.83:.86;
    const centerY=eyeLevel-.025;
    const craniumRise=id==='r0'?.147:.125;
    for(let z=1;z<nz-1;z++)for(let y=1;y<ny-1;y++){
      const along=((z-1.5)/columns-centerZ)/.145;
      const up=((y-1.5)/rows-centerY)/craniumRise;
      const section=1-along*along-up*up;
      if(section<=0)continue;
      for(let x=1;x<nx-1;x++){
        const lateral=(x-(nx-1)/2)*spacing/.158;
        const i=x+nx*(y+ny*z);
        const skull=.158*(1-Math.sqrt(1-section+lateral*lateral));
        field[i]=Math.max(field[i],skull);
      }
    }
  }

  if(horns){
    // The water dropper's actual horns hug the cheeks; its lid is absent
    // from the character silhouette and should contribute no back volume.
    const hornShape=id==='r4'?{center:.74,height:.82,length:.095,rise:.105,spread:.135}:horns;
    const volume={field,nx,ny,nz,spacing};
    if(id==='r22'||id==='r28'){
      // The stone original has a broad, shallow spiral carved against each cheek.
      const center=id==='r28'?.625:.65;
      const height=id==='r28'?.815:.79;
      for(const side of [-1,1]){
        let previous:Point=[side*.055,(height+.095)*modelHeight,((center+.09)*columns+1.5)*spacing];
        let radius=.052;
        for(let i=0;i<=28;i++){
          const t=i/28,angle=.75+t*Math.PI*2.02;
          const curl=1-.78*t;
          const point:Point=[
            side*T.MathUtils.lerp(.105,.145,Math.sin(t*Math.PI)),
            (height+Math.sin(angle)*.145*curl)*modelHeight,
            ((center+Math.cos(angle)*.142*curl)*columns+1.5)*spacing,
          ];
          const nextRadius=T.MathUtils.lerp(.058,.024,t);
          addHornSegment(volume,previous,point,radius,nextRadius);
          previous=point;
          radius=nextRadius;
        }
      }
    }else{
      addHornPair(volume,hornShape,columns,rows,skullWidth,deepCurl);
    }
  }

  if(id==='r2'){
    const volume={field,nx,ny,nz,spacing};
    const earZ=(.84*columns+1.5)*spacing;
    for(const side of [-1,1]){
      const root:Point=[side*.083,.805*modelHeight,earZ];
      const middle:Point=[side*.164,.798*modelHeight,earZ-.023];
      const tip:Point=[side*.218,.815*modelHeight,earZ-.052];
      addHornSegment(volume,root,middle,.047,.038);
      addHornSegment(volume,middle,tip,.038,.017);
    }
  }

  // Smooth the single volume before extracting its surface so the profile wraps
  // continuously over the back and muzzle, including where the silhouette bends.
  let surface=field;
  let filtered=new Float32Array(field.length);
  for(const stride of [1,nx,nx*ny,1,nx,nx*ny]){
    filtered.set(surface);
    for(let z=1;z<nz-1;z++)for(let y=1;y<ny-1;y++)for(let x=1;x<nx-1;x++){
      const i=x+nx*(y+ny*z);
      filtered[i]=surface[i]*.64+(surface[i-stride]+surface[i+stride])*.18;
    }
    [surface,filtered]=[filtered,surface];
  }
  removeDetachedVolumes({field:surface,nx,ny,nz,spacing});
  const geometry=volumeGeometry(surface,nx,ny,nz,spacing,flip);
  if(thickerStoneNeck||(!smoothNeck&&!restoreOriginal)){
    const positions=geometry.attributes.position;
    const headY=modelHeight*(eyeLevel-.05);
    const headZ=(skullCenter-.5)*columns*spacing;
    const headGrowth=thickerStoneNeck?.18:.13;
    for(let i=0;i<positions.count;i++){
      const y=positions.getY(i),z=positions.getZ(i);
      const along=z/(columns*spacing)+.5;
      const weight=T.MathUtils.smoothstep(along,.55,.77)
        *T.MathUtils.smoothstep(y/modelHeight,eyeLevel-.32,eyeLevel-.13);
      const scale=1+headGrowth*weight;
      positions.setXYZ(i,positions.getX(i)*scale,headY+(y-headY)*scale,headZ+(z-headZ)*scale);
    }
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
  }
  if(!geometry.index?.count){
    geometry.dispose();
    throw new Error('Empty reconstructed sheep geometry');
  }
  const canvas=document.createElement('canvas');
  canvas.width=crop.width;canvas.height=crop.height;
  const ctx=canvas.getContext('2d')!;
  ctx.fillStyle=profile.body;
  ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(crop.canvas,crop.x,crop.y,crop.width,crop.height,0,0,canvas.width,canvas.height);
  if(id==='r0'){
    // The side reference still contains a painted horn above the exposed forehead.
    const texturePixels=ctx.getImageData(0,0,canvas.width,canvas.height);
    const source=texturePixels.data.slice();
    for(let y=0;y<canvas.height*.31;y++)for(let x=0;x<canvas.width*.46;x++){
      const weight=(1-T.MathUtils.smoothstep(y/canvas.height,.19,.31))
        *(1-T.MathUtils.smoothstep(x/canvas.width,.32,.46));
      const fromY=Math.round(canvas.height*.28+y*.25);
      const to=(y*canvas.width+x)*4,from=(fromY*canvas.width+x)*4;
      for(let channel=0;channel<3;channel++){
        texturePixels.data[to+channel]=T.MathUtils.lerp(source[to+channel],source[from+channel],weight);
      }
    }
    ctx.putImageData(texturePixels,0,0);
  }
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;
  texture.anisotropy=4;
  return {geometry,texture,ends:endColors(crop,flip,profile.body),modelHeight};
}
