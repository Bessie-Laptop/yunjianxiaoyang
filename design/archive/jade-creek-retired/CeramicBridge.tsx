import {useMemo,useEffect} from 'react';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {creekBridge,creekCenter,toWorld,waterHeight} from './config';
import {bridgePlanks,bridgeSurface} from './bridgeGeometry';

export default function CeramicBridge(){
  const deck=useMemo(bridgePlanks,[]);
  const wood=useMemo(()=>{
    const geometries:T.BufferGeometry[]=[],b=creekBridge,center=creekCenter(b.v);
    for(const side of [-1,1]){
      const v=b.v+side*(b.width/2-.045);
      for(const rel of [-b.length*.49,-b.length*.25,0,b.length*.25,b.length*.49]){
        const [x,z]=toWorld(center+rel,v),top=bridgeSurface(center+rel,v)!;
        const post=new T.CylinderGeometry(.030,.038,.55,7);post.translate(x,top+.225,z);geometries.push(post);
        if(Math.abs(rel)>b.length*.20&&Math.abs(rel)<b.length*.35){const bottom=waterHeight(b.v)-.12,h=top-bottom;const support=new T.CylinderGeometry(.043,.055,h,7);support.translate(x,bottom+h/2,z);geometries.push(support)}
      }
      for(const y of [.18,.45]){
        const points=Array.from({length:32},(_,i)=>{const u=center+(i/31*2-1)*(b.length*.49),[x,z]=toWorld(u,v);return new T.Vector3(x,bridgeSurface(u,v)!+y,z)});
        geometries.push(new T.TubeGeometry(new T.CatmullRomCurve3(points),40,.026,6,false));
      }
    }
    const g=mergeGeometries(geometries,false)!;geometries.forEach(g=>g.dispose());return g;
  },[]);
  useEffect(()=>()=>{deck.dispose();wood.dispose()},[deck,wood]);
  return <group name="CreekFootbridge"><mesh geometry={deck} castShadow receiveShadow><meshStandardMaterial vertexColors roughness={.9}/></mesh><mesh geometry={wood} castShadow receiveShadow><meshStandardMaterial color="#8a6b49" roughness={.94}/></mesh></group>;
}
