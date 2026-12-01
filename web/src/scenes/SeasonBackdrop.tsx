import {useMemo,useEffect} from 'react';
import * as T from 'three';
import {mountainGeometry} from '../ceramic/CeramicBackdrop';

const islandHalfDiagonal=11*Math.SQRT1_2;
const snowRidges=[
  {width:.92,profile:[0,.23,.55,.97,1.50,2.13,2.87,3.63,3.05,2.29,1.58,.94,.43,0]},
  {width:.97,profile:[0,.32,1.14,2.40,3.62,3.12,2.28,1.8,2.23,2.60,1.66,.93,.38,0]},
  {width:1,profile:[0,.23,.71,1.26,1.12,1.42,2.38,2.77,2.13,1.32,1.47,1.06,.36,0]},
];

const winterColors=['#d8e3ee','#bfcedd','#a7becd'];
export default function SeasonBackdrop(){
  const ridges=useMemo(()=>snowRidges.map(({width,profile},i)=>{
    const base=-1.5+i*.2-(i===0?.30:0);
    const geometry=mountainGeometry({
      v:-12+i*1.35,
      width:islandHalfDiagonal*width*1.08,
      depth:3,
      base,
      profile,
      color:winterColors[i],
    },true);
    if(i===0){
      const {position:positions,color}=geometry.attributes;
      for(let j=0;j<positions.count;j++){
        const x=positions.getX(j),z=positions.getZ(j);
        const horizontal=(x-z)*Math.SQRT1_2;
        const inset=.92*1.08*T.MathUtils.smoothstep(horizontal/1.08,.9,7)*Math.SQRT1_2;
        positions.setX(j,x-inset);
        positions.setZ(j,z+inset);
        const rightCover=1-T.MathUtils.smoothstep(horizontal,2.15,3.65);
        color.setW(j,color.getW(j)*rightCover);
      }
      geometry.computeVertexNormals();
    }
    return geometry;
  }),[]);
  useEffect(()=>()=>ridges.forEach(g=>g.dispose()),[ridges]);
  return <group>{ridges.map((geometry,i)=><mesh key={i} geometry={geometry} renderOrder={i-3}>
    <meshBasicMaterial vertexColors transparent depthWrite={false} side={T.DoubleSide}/>
  </mesh>)}</group>;
}
