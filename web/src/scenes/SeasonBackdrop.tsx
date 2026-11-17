import {useMemo,useEffect} from 'react';
import * as T from 'three';
import {mountainGeometry} from '../ceramic/CeramicBackdrop';

export default function SeasonBackdrop({winter}:{winter:boolean}){
  const ridges=useMemo(()=>[0,1,2].map(i=>mountainGeometry({v:-12+i*1.35,width:11-i*.6,depth:3,base:-1.5+i*.2,profile:winter?[0,.6,1.3,2.3,1.8,3.1,4.6,3.5,2.7,3.8,2.2,1.5,.5,0]:[0,.4,1.2,1.9,1.4,.8,1.2,1.7,1,.6,1.1,.8,.3,0],color:(winter?['#d8e3ee','#bfcedd','#a7becd']:['#cbd9ce','#b7c7a8','#b5bd87'])[i]})),[winter]);
  useEffect(()=>()=>ridges.forEach(g=>g.dispose()),[ridges]);
  return <group>{ridges.map((g,i)=><mesh key={i} geometry={g}><meshBasicMaterial vertexColors transparent depthWrite={false} side={T.DoubleSide}/></mesh>)}{[-5,1,6].map((u,i)=><group key={i} position={[(u-10)*Math.SQRT1_2,3.4+i*.35,(-10-u)*Math.SQRT1_2]}>{[0,1,2,3].map(j=><mesh key={j} position={[j*.65,Math.sin(j*2)*.2,0]} scale={[1.2,.35+j%2*.15,.7]}><sphereGeometry args={[.7,16,10]}/><meshBasicMaterial color={winter?'#eff5fa':'#fffdf3'} transparent opacity={.66}/></mesh>)}</group>)}</group>;
}
