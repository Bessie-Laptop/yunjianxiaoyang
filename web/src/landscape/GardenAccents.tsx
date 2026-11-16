import {pondPads} from './pondLayout';
import PondFrog from './PondFrog';
import {useEffect,useMemo} from 'react';
import * as T from 'three';
import type {LandscapeConfig,LanternConfig} from './config';
import {random} from './layout';
import {petalGeometry} from './plantGeometry';
import PlantInstances,{type PlantPart} from './PlantInstances';

function StoneLantern({lamp}:{lamp:LanternConfig}){
  const stone='#d3ceb6',shade='#8a9b82';
  return <group position={[lamp.position[0],0,lamp.position[1]]} scale={lamp.scale}>
    <mesh position={[0,.05,0]}><cylinderGeometry args={[.23,.27,.10,6]}/><meshStandardMaterial color={stone} roughness={.95}/></mesh>
    <mesh position={[0,.25,0]}><cylinderGeometry args={[.075,.105,.34,8]}/><meshStandardMaterial color={stone} roughness={.95}/></mesh>
    <mesh position={[0,.43,0]}><cylinderGeometry args={[.20,.23,.075,6]}/><meshStandardMaterial color={stone}/></mesh>
    <mesh position={[0,.56,0]}><cylinderGeometry args={[.13,.13,.23,6]}/><meshStandardMaterial color="#d3b772" emissive="#ddad59" emissiveIntensity={.22}/></mesh>
    {Array.from({length:6},(_,i)=>{const a=i*Math.PI/3;return <mesh key={i} position={[Math.sin(a)*.15,.56,Math.cos(a)*.15]}><cylinderGeometry args={[.023,.027,.25,6]}/><meshStandardMaterial color={stone}/></mesh>})}
    <mesh position={[0,.74,0]}><coneGeometry args={[.31,.19,6]}/><meshStandardMaterial color={shade} roughness={.9}/></mesh>
    <mesh position={[0,.86,0]}><sphereGeometry args={[.045,10,8]}/><meshStandardMaterial color={stone}/></mesh>
  </group>;
}

function Lotus({position,scale=1}:{position:[number,number,number];scale?:number}){
  const petal=useMemo(()=>petalGeometry(false),[]);
  useEffect(()=>()=>petal.dispose(),[petal]);
  return <group position={position} scale={scale}>
    {[0,1,2].flatMap(r=>Array.from({length:8-r},(_,i)=>{
      const a=i/(8-r)*Math.PI*2+r*.5;
      return <mesh key={`${r}-${i}`} geometry={petal} position={[Math.sin(a)*(.05-r*.01),.025+r*.03,Math.cos(a)*(.05-r*.01)]} quaternion={new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),a).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-.10-r*.28))} scale={[.20-r*.025,.20-r*.025,.24-r*.025]}><meshStandardMaterial color={['#e9b4b8','#f0c8c4','#f5ddd1'][r]} side={T.DoubleSide} roughness={.68}/></mesh>;
    }))}
    <mesh position={[0,.085,0]} scale={[1,.45,1]}><sphereGeometry args={[.055,12,8]}/><meshStandardMaterial color="#d8b260"/></mesh>
  </group>;
}

function PondAccents({config}:{config:LandscapeConfig}){
  const leaf=useMemo(()=>{
    const shape=new T.Shape(),r=.17;
    shape.moveTo(0,0);
    for(let i=0;i<=40;i++){const a=.16+i/40*(Math.PI*2-.32);shape.lineTo(Math.sin(a)*r,Math.cos(a)*r);}
    shape.closePath();const g=new T.ShapeGeometry(shape);g.rotateX(-Math.PI/2);return g;
  },[]);
  useEffect(()=>()=>leaf.dispose(),[leaf]);
  return <>{config.lakes.map(lake=>{
    const y=config.base.groundY-.07;
    return <group key={lake.id} position={[lake.position[0],y,lake.position[1]]} rotation={[0,lake.rotation,0]}>
      {pondPads(lake).map(p=><mesh key={p.id} geometry={leaf} position={[p.x,p.y,p.z]} rotation={[0,p.angle,.025]} scale={p.scale}><meshStandardMaterial color={['#799d71','#96b185','#6b926d'][p.id%3]} side={T.DoubleSide} roughness={.64}/></mesh>)}<Lotus position={[-.37,.02,.22]} scale={1.05}/><Lotus position={[.47,.02,-.17]} scale={.7}/>
    </group>;
  })}</>;
}

function GroundFlowers({config}:{config:LandscapeConfig}){
  const sphere=useMemo(()=>new T.SphereGeometry(1,7,5),[]),petal=useMemo(()=>petalGeometry(true),[]);
  const {flowers,petals}=useMemo(()=>{
    const flowers:PlantPart[]=[],petals:PlantPart[]=[];
    const clusters=[[-.2,-3.5,.3],[3.36,-2.5,.2]];
    clusters.forEach(([x,z,r],k)=>{for(let i=0;i<24;i++){
      const a=i*2.399,rr=Math.sqrt(random(k*173+i))*r;
      flowers.push({position:new T.Vector3(x+Math.cos(a)*rr,.10+random(i+19)*.12,z+Math.sin(a)*rr),quaternion:new T.Quaternion(),scale:new T.Vector3(.027,.020,.027),color:['#eee5b5','#e4bac5','#d4d9a4'][k%3]});
    }});
    for(const tree of config.blossomTrees??[])for(let i=0;i<28;i++){
      const a=i*2.399,r=(.15+random(tree.seed+i)*.6)*tree.spread;
      const x=tree.position[0]+Math.cos(a)*r,z=tree.position[1]+Math.sin(a)*r;
      if(Math.abs(x)>3.72||Math.abs(z)>3.72)continue;
      petals.push({position:new T.Vector3(x,.008,z),quaternion:new T.Quaternion().setFromEuler(new T.Euler(0,a,0)),scale:new T.Vector3(.045,.035,.055),color:tree.colors[i%tree.colors.length]});
    }
    return {flowers,petals};
  },[config]);
  useEffect(()=>()=>{sphere.dispose();petal.dispose()},[sphere,petal]);
  return <group position={[0,config.base.groundY,0]}><PlantInstances geometry={sphere} items={flowers}/><PlantInstances geometry={petal} items={petals}/></group>;
}

export default function GardenAccents({config,motion=true}:{config:LandscapeConfig;motion?:boolean}){
  return <group><PondAccents config={config}/><PondFrog config={config} motion={motion}/><GroundFlowers config={config}/><group position={[0,config.base.groundY,0]}>{config.lanterns?.map(lamp=><StoneLantern key={lamp.id} lamp={lamp}/>)}</group></group>;
}

