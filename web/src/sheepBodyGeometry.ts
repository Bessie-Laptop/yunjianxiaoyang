import * as T from 'three';
import {MarchingCubes} from 'three/addons/objects/MarchingCubes.js';
type ClayHead = { center: [number,number,number]; radii: [number,number,number]; yaw?: number };

// Blend the head, muzzle and legs into the body before extracting the surface.
export function sheepBodyGeometry(body:number,legs:number,unfinished:number,heads:ClayHead[]=[]){
 const size=64,extent=1.6,temp=new T.MeshBasicMaterial(),mc=new MarchingCubes(size,temp,true,false,40000);mc.isolation=0;
 const headFields=heads.map(({center,radii,yaw=0})=>({center,radii,cos:Math.cos(yaw),sin:Math.sin(yaw)}));
 const ellipsoid=(x:number,y:number,z:number,rx:number,ry:number,rz:number)=>(Math.sqrt((x/rx)**2+(y/ry)**2+(z/rz)**2)-1)*Math.min(rx,ry,rz);
 const union=(a:number,b:number,k:number)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
 for(let z=0;z<size;z++)for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const px=(x/size*2-1)*extent,py=(y/size*2-1)*extent,pz=(z/size*2-1)*extent;
  let d=ellipsoid(px-.12,py-.04,pz,.65+body*.30,.68,.64);
  for(const {center:[cx,cy,cz],radii,cos,sin} of headFields){
   const dx=px-cx,dz=pz-cz;
   const head=ellipsoid(dx*cos-dz*sin,py-cy,dx*sin+dz*cos,...radii);
   d=union(d,head,.13);
  }
  if(legs>.01)for(const lx of [-.46,.66])for(const lz of [-.36,.36]){
   const bottom=-.34-.38*legs,cy=T.MathUtils.clamp(py,bottom+.15,-.23),radius=.18*legs;
   const leg=Math.sqrt((px-lx)**2+(py-cy)**2+(pz-lz)**2)-radius;
   d=union(d,leg,.16*legs);
  }
  d=Math.max(d,-.74-py);d+=unfinished*.022*Math.sin(px*12+pz*5)*Math.cos(py*10);
  mc.field[x+y*size+z*size*size]=-d;
 }
 mc.update();const g=new T.BufferGeometry(),count=mc.geometry.drawRange.count;
 for(const name of ['position','normal','uv']){const a=mc.geometry.getAttribute(name);if(a)g.setAttribute(name,new T.BufferAttribute(new Float32Array(a.array.slice(0,count*a.itemSize)),a.itemSize))}
 g.scale(extent,extent,extent);g.computeBoundingBox();g.computeBoundingSphere();mc.geometry.dispose();temp.dispose();return g;
}
