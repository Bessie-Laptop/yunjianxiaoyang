import * as T from 'three';
import {creekBridge,creekCenter,toCreek,toWorld,terrainHeight,smooth} from './config.ts';

export function bridgeSurface(u:number,v:number){
  const bridge=creekBridge,rel=u-creekCenter(bridge.v),a=Math.abs(rel),half=bridge.length/2;
  if(a>half+bridge.ramp||Math.abs(v-bridge.v)>bridge.width/2+.025)return null;
  if(a<=half)return bridge.deckY+bridge.arch*(1-(rel/half)**2);
  const sign=Math.sign(rel),[x,z]=toWorld(creekCenter(bridge.v)+sign*(half+bridge.ramp),v);
  return bridge.deckY*(1-smooth(half,half+bridge.ramp,a))+terrainHeight(x,z)*smooth(half,half+bridge.ramp,a);
}
export function ceramicSurfaceHeight(x:number,z:number){
  const [u,v]=toCreek(x,z);return bridgeSurface(u,v)??terrainHeight(x,z);
}
export function bridgePlanks(){
  const p:number[]=[],colors:number[]=[],ix:number[]=[],b=creekBridge,half=b.length/2+b.ramp,n=Math.ceil(half*2/.15),center=creekCenter(b.v);
  for(let j=0;j<n;j++){
    const from=center-half+j/n*half*2+.005,to=center-half+(j+1)/n*half*2-.005,k=p.length/3;
    for(const layer of [0,1])for(const [u,v] of [[from,b.v-b.width/2],[to,b.v-b.width/2],[from,b.v+b.width/2],[to,b.v+b.width/2]]){
      const [x,z]=toWorld(u,v),y=bridgeSurface(u,v)!;p.push(x,y-layer*.065,z);
      const c=new T.Color(['#a58a60','#b19669','#9e8058','#b9a074'][j%4]);if(layer)c.multiplyScalar(.82);colors.push(c.r,c.g,c.b);
    }
    for(const [a,c,d] of [[0,2,1],[1,2,3],[4,5,6],[5,7,6],[0,1,4],[1,5,4],[2,6,3],[3,6,7],[0,4,2],[2,4,6],[1,3,5],[3,7,5]])ix.push(k+a,k+c,k+d);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(ix);g.computeVertexNormals();return g;
}
