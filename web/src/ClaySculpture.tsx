import {clayHornGeometry} from './clayHornGeometry';
import {sheepBodyGeometry} from './sheepBodyGeometry';
import {useMemo,useRef,useEffect} from 'react';
import {useFrame} from '@react-three/fiber';
import * as T from 'three';
export type ClayGesture={x:number;y:number;active:boolean};
export function StandardClaySheep({color,glazed}:{color:string;glazed:boolean}){
  const body=useMemo(()=>sheepBodyGeometry(1,1,0,[
    {center:[-.68,.55,.06],radii:[.45,.46,.43],yaw:-.98},
    {center:[-.68+.275*Math.sin(-.98),.41,.06+.275*Math.cos(-.98)],radii:[.29,.23,.24],yaw:-.98},
  ]),[]);
  const horns=useMemo(()=>[-1,1].map(clayHornGeometry),[]);
  const material=useMemo(()=>new T.MeshStandardMaterial({
    color:glazed?color:'#bf9e82',
    roughness:glazed?.34:.88,
  }),[color,glazed]);
  useEffect(()=>()=>{body.dispose();horns.forEach(geometry=>geometry.dispose())},[body,horns]);
  useEffect(()=>()=>material.dispose(),[material]);
  return <group position={[0,.975,0]} rotation-y={.72}>
    <mesh geometry={body} material={material} castShadow receiveShadow/>
    <ClayPart position={[1,.20,0]} size={[.19,.17,.15]} f={1} roughness={0} material={material}/>
    <group position={[-.68,.55,.06]} rotation={[0,-.98,0]}>
      {[-1,1].map((side,i)=><group key={side}>
        <ClayPart position={[side*.41,-.10,-.01]} size={[.26,.115,.12]} f={1} roughness={0}
          material={material} rotation={-side*.40}/>
        <mesh position={[side*.36,.30,-.045]} scale={.53} geometry={horns[i]} material={material} castShadow/>
        <mesh position={[side*.205,.033,.384]} scale={[.036,.042,.021]}>
          <sphereGeometry args={[1,16,12]}/>
          <meshStandardMaterial color="#826550" roughness={.88}/>
        </mesh>
      </group>)}
    </group>
  </group>;
}
export const pinchInstructions=['向右慢慢拉，捏出圆滚滚的身体 →','向上轻轻提，长出小羊脑袋 ↑','向左绕一绕，捏出弯弯羊角 ←','向下轻轻拉，捏出四只小短腿 ↓','向右轻轻展，捏出两片小耳朵 →','向上提一点，捏出翘翘小尾巴 ↑'];
export function SoftClay({gesture}:{gesture:ClayGesture}){const mesh=useRef<T.Mesh>(null);const geometry=useMemo(()=>{const g=new T.SphereGeometry(1,64,48),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=1+.06*Math.sin(x*5+z*3)*Math.cos(y*4);p.setXYZ(i,x*f,Math.max(-.59,y*.64*f),z*f)}g.computeVertexNormals();return g},[]);useFrame((_,dt)=>{if(!mesh.current)return;const m=mesh.current,x=gesture.active?gesture.x:0,y=gesture.active?gesture.y:0;m.scale.x=T.MathUtils.damp(m.scale.x,1+Math.abs(x)*.65+(gesture.active?.12:0),8,dt);m.scale.y=T.MathUtils.damp(m.scale.y,Math.max(.55,1-y*.55-Math.abs(x)*.23),8,dt);m.scale.z=T.MathUtils.damp(m.scale.z,1+Math.abs(y)*.3,8,dt);m.position.x=T.MathUtils.damp(m.position.x,x*.65,9,dt);m.position.z=T.MathUtils.damp(m.position.z,y*.45,9,dt);m.position.y=.25+.59*m.scale.y;m.rotation.z=T.MathUtils.damp(m.rotation.z,-x*.28,8,dt)});return <mesh ref={mesh} geometry={geometry} position={[0,.84,0]} castShadow receiveShadow><meshStandardMaterial color="#bca38d" roughness={.87}/></mesh>}
function ClayLeg({position,f,material,roughness}:{position:[number,number,number];f:number;material:T.Material;roughness:number}){const geometry=useMemo(()=>{const g=new T.CapsuleGeometry(.17,.25,10,24),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),t=1+roughness*.045*Math.sin(x*25+y*14+z*19);p.setXYZ(i,x*t,Math.max(-.27,y),z*t)}g.computeVertexNormals();return g},[roughness]);return f>.001?<mesh position={position} scale={f} geometry={geometry} material={material} castShadow receiveShadow/>:null}
function potteryTexture(){const canvas=document.createElement('canvas');canvas.width=256;canvas.height=256;const ctx=canvas.getContext('2d')!,data=ctx.createImageData(256,256);let seed=32;for(let i=0;i<data.data.length;i+=4){seed=(seed*1664525+1013904223)>>>0;const v=118+seed%38;data.data[i]=v;data.data[i+1]=v;data.data[i+2]=v;data.data[i+3]=255}ctx.putImageData(data,0,0);const t=new T.CanvasTexture(canvas);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(3,3);return t}
function ClayPart({position,size,f,roughness,material,rotation=0}:{position:[number,number,number];size:[number,number,number];f:number;roughness:number;material:T.Material;rotation?:number}){const geometry=useMemo(()=>{const g=new T.SphereGeometry(1,48,36),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const ripple=1+roughness*(.055*Math.sin(x*7+z*4)*Math.cos(y*6)+.035*Math.sin(y*11-z*3));p.setXYZ(i,x*ripple,y*ripple,z*ripple)}g.computeVertexNormals();return g},[roughness]);if(f<.001)return null;return <mesh position={position} rotation={[0,0,rotation]} scale={size.map(v=>v*Math.max(.02,f)) as [number,number,number]} geometry={geometry} material={material} castShadow receiveShadow/>}
function DroopingEar({side,f,material,unfinished}:{side:number;f:number;material:T.Material;unfinished:number}){
 const geometry=useMemo(()=>{const g=new T.SphereGeometry(1,40,32),p=g.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const width=.17*(1-.40*y),bend=.045*(1-y*y);const ripple=1+unfinished*.045*Math.sin(y*9+x*6);p.setXYZ(i,x*width*ripple,y*.32,(z*.095-bend)*ripple)}g.computeVertexNormals();return g},[unfinished]);
 useEffect(()=>()=>geometry.dispose(),[geometry]);
 return f>.001?<mesh position={[-.43+side*.53,.56,.49]} rotation={[.1,side*.12,side*.58]} scale={f} geometry={geometry} material={material} castShadow receiveShadow/>:null;
}
export function PinchedSheep({progress,step,color,angle=0}:{progress:number;step:number;color:string;angle?:number}){const fraction=(i:number)=>step===1?T.MathUtils.clamp(progress/100*6-i,0,1):1;const unfinished=step===1?1:step===2?1-progress/100:0;const bodyProgress=Math.round(fraction(0)*20)/20,legProgress=Math.round(fraction(3)*20)/20,surfaceProgress=Math.round(unfinished*15)/15;const headProgress=Math.round(fraction(1)*20)/20;const bodyGeometry=useMemo(()=>sheepBodyGeometry(bodyProgress,legProgress,surfaceProgress,headProgress>0?[{center:[-.43,.64,.43],radii:[.55*headProgress,.53*headProgress,.495*headProgress]}]:[]),[bodyProgress,legProgress,surfaceProgress,headProgress]);useEffect(()=>()=>bodyGeometry.dispose(),[bodyGeometry]);const texture=useMemo(potteryTexture,[]);const material=useMemo(()=>new T.MeshStandardMaterial({color:step<4?'#dfb995':color,roughness:step<4?.91:.32,bumpMap:texture,bumpScale:step<4?.010:.004}),[step,color,texture]);const horns=useMemo(()=>[-1,1].map(clayHornGeometry),[]);useEffect(()=>()=>horns.forEach(g=>g.dispose()),[horns]);const part=(key:string,position:[number,number,number],size:[number,number,number],f:number,rotation=0)=><ClayPart key={key} position={position} size={size} f={f} roughness={unfinished} material={material} rotation={rotation}/>;const mouth=useMemo(()=>{const points=[[-.10,.015],[-.07,-.035],[-.025,-.035],[0,0],[.025,-.035],[.07,-.035],[.10,.015]].map(([x,y])=>new T.Vector3(x,y,0));return new T.TubeGeometry(new T.CatmullRomCurve3(points),32,.009,6,false)},[]);return <group position={[0,.98,0]} rotation={[0,angle*Math.PI/180-.22,0]}><mesh geometry={bodyGeometry} material={material} castShadow receiveShadow/>{[-1,1].map((side,i)=>fraction(2)>.001&&<mesh key={'horn'+side} position={[-.43+side*.52,1.18,.40]} scale={fraction(2)*.78} geometry={horns[i]} material={material} castShadow/>)}{[-1,1].map(side=><DroopingEar key={side} side={side} f={fraction(4)} material={material} unfinished={unfinished}/>)}{part('tail',[1.01,.23,-.05],[.17,.21,.17],fraction(5),-.3)}{fraction(1)>.95&&<group position={[-.43,.667,.903]}>{[-1,1].map(side=><mesh key={side} position={[side*.2115,.0225,-.018]} scale={[.047,.057,.029]}><sphereGeometry args={[1,16,12]}/><meshStandardMaterial color="#614c3d" roughness={.7}/></mesh>)}<mesh position={[0,-.07,.012]} scale={[.069,.038,.031]}><sphereGeometry args={[1,16,12]}/><meshStandardMaterial color="#a98161" roughness={.9}/></mesh><mesh geometry={mouth} position={[0,-.12,.01]}><meshStandardMaterial color="#a98161" roughness={.9}/></mesh></group>}</group>}











