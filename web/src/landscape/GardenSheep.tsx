import {useSheepGoldOutline} from './sheepGoldOutline';
import {useEffect,useMemo,useRef,type RefObject} from 'react';
import * as T from 'three';
import {taperedBranch} from './plantGeometry';
import {gardenSheepRig} from './gardenSheepLeg';
type V=[number,number,number];

function Bead({p,s,color,gold=false}:{p:V;s:V;color:string;gold?:boolean}){
  return <mesh position={p} scale={s} castShadow><sphereGeometry args={[1,24,16]}/><meshPhysicalMaterial color={color} roughness={gold?.32:.3} metalness={gold?.65:.12} clearcoat={.7} clearcoatRoughness={.22}/></mesh>;
}
function Curl({side,white,color,ceramic=false}:{side:number;white:boolean;color?:string;ceramic?:boolean}){
  const geometry=useMemo(()=>taperedBranch(Array.from({length:36},(_,i)=>{
    const t=i/35,a=-.6+t*Math.PI*1.8,r=.16*(1-t*.76);
    return new T.Vector3(side*(.255+t*.025),1.23+Math.cos(a)*r,.38+Math.sin(a)*r);
  }),.052,.014),[side]);
  useEffect(()=>()=>geometry.dispose(),[geometry]);
  return <mesh geometry={geometry}><meshStandardMaterial color={color??(white?'#c6a363':'#d5b66c')} metalness={ceramic?0:.62} roughness={ceramic?.25:.34}/></mesh>;
}
function Scroll({side,y,z,r,color='#c5a263',ceramic=false}:{side:number;y:number;z:number;r:number;color?:string;ceramic?:boolean}){
  const geometry=useMemo(()=>{
    const points=Array.from({length:32},(_,i)=>{const t=i/31,a=t*Math.PI*3.2,rr=r*(1-t*.85);const py=y+Math.sin(a)*rr,pz=z+Math.cos(a)*rr;const px=.35*Math.sqrt(Math.max(.05,1-((py-.69)/.34)**2-((pz+.075)/.48)**2))+.007;return new T.Vector3(side*px,py,pz)});
    return new T.TubeGeometry(new T.CatmullRomCurve3(points),32,.006,5,false);
  },[side,y,z,r]);
  useEffect(()=>()=>geometry.dispose(),[geometry]);
  return <mesh geometry={geometry}><meshStandardMaterial color={color} metalness={ceramic?0:.55} roughness={ceramic?.28:.36}/></mesh>;
}

/** New garden sample. Historical sheep components and their GLB remain intact. */
export default function GardenSheep({white,legs,finish='enamel'}:{white:boolean;legs:RefObject<T.Group|null>;finish?:'enamel'|'celadon'|'porcelain'}){
  const outlineRoot=useRef<T.Group>(null);
  useSheepGoldOutline(outlineRoot);
  const ceramic=finish!=='enamel';
  const enamel=finish==='celadon'?'#8eae97':finish==='porcelain'?'#eeeade':white?'#eee5d0':'#388f9c';
  const face=finish==='celadon'?'#acc3ac':finish==='porcelain'?'#f3f0e5':white?'#f5eddc':'#65b2b5';
  const gold=ceramic?(white?'#b2aa94':'#7a8d74'):'#c6a363';
  const pattern=ceramic?(white?'#37628d':'#6b947d'):'#c5a263';
  return <group ref={outlineRoot}><group position={[0,-gardenSheepRig.bodyDrop,0]}>
    <Bead p={[0,.69,-.075]} s={[.35,.34,.48]} color={enamel}/>
    <Bead p={[0,.88,.26]} s={[.235,.29,.23]} color={enamel}/>
    <group rotation={[-.08,0,0]} position={[0,1.10,.43]}>
      <Bead p={[0,0,0]} s={[.29,.27,.285]} color={face}/>
      <Bead p={[0,-.105,.24]} s={[.175,.115,.13]} color={white?'#e7d8be':'#73b4b0'}/>
      <Bead p={[0,-.09,.358]} s={[.045,.027,.014]} color={white?'#9f8064':'#456b68'}/>
      {[-1,1].map(side=><group key={side}>
        <group position={[side*.26,.015,-.025]} rotation={[0,0,side*-.35]}>
          <Bead p={[side*.075,0,0]} s={[.15,.063,.085]} color={face}/>
          <Bead p={[side*.085,.035,.024]} s={[.085,.022,.047]} color={white?'#d6b3a1':'#a0c6b9'}/>
        </group>
        <Bead p={[side*.177,.012,.224]} s={[.045,.052,.028]} color="#293c37"/>
        <Bead p={[side*.167,.032,.248]} s={[.013,.015,.006]} color="#fff9e9"/>
        <Bead p={[side*.205,-.073,.213]} s={[.048,.021,.01]} color={white?'#dbb4a4':'#97c8bd'}/>
      </group>)}
      {[0,1,2].map(i=><Bead key={i} p={[(i-1)*.09,.221+((i===1)?.02:0),.095]} s={[.075,.052,.065]} color={enamel}/>)}
    </group>
    {[-1,1].map(side=><group key={side}><Curl side={side} white={white} color={ceramic?(white?'#dedaca':'#8ca58d'):undefined} ceramic={ceramic}/>
      <Scroll side={side} y={.76} z={-.08} r={.13} color={pattern} ceramic={ceramic}/>
      <Scroll side={side} y={.72} z={-.29} r={.075} color={pattern} ceramic={ceramic}/>
      <Scroll side={side} y={.76} z={.12} r={.065} color={pattern} ceramic={ceramic}/>
    </group>)}
    <Bead p={[0,.80,-.53]} s={[.09,.11,.085]} color={face}/>
    {!ceramic&&<><mesh position={[0,.94,.35]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.205,.014,6,36]}/><meshStandardMaterial color={gold} roughness={.4} metalness={.55}/></mesh>
    <Bead p={[0,.77,.48]} s={[.044,.058,.027]} color={gold} gold/></>}
    </group>
    <group ref={legs}>{gardenSheepRig.hips.map(([x,z],i)=>{
      const reach=gardenSheepRig.hipY-gardenSheepRig.hoofRadii[1],overlap=gardenSheepRig.rootOverlap;
      return <group key={i} position={[x,gardenSheepRig.hipY,z]}>
        <mesh position={[0,(overlap-reach)/2,0]} scale={[1,reach+overlap,1]}><cylinderGeometry args={[.061,.072,1,12]}/><meshPhysicalMaterial color={enamel} roughness={.3} clearcoat={.65}/></mesh>
        <Bead p={[0,-reach,gardenSheepRig.hoofZ]} s={[...gardenSheepRig.hoofRadii]} color={gold} gold={!ceramic}/>
      </group>;
    })}</group>
  </group>;
}
