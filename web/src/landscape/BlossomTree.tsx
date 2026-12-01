import {roofPoint} from './pavilionGeometry';
import {useEffect,useMemo} from 'react';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import type {BlossomTreeConfig,PavilionConfig} from './config';
import {random} from './layout';
import {blossomGeometry,petalGeometry,taperedBranch,plantShadow} from './plantGeometry';
import PlantInstances,{type PlantPart} from './PlantInstances';

function treeParts(config:BlossomTreeConfig){
  const rand=(n:number)=>random(n+config.seed),h=config.height,s=config.spread;
  const clusters=[[-.05,.78,0],[-.32,.86,.06],[.32,.84,-.08],[-.16,1.02,-.16],[.13,.98,.17],[-.27,.66,.22],[.29,.67,.20],[.05,.75,-.27]];
  const crown=clusters.map(([x,y,z],i)=>new T.Vector3(x*s,(y-(config.id==='right-blossom'?(i===3?.075:i===4?.04:0):0))*h,z*s));
  const trunk=taperedBranch([new T.Vector3(0,0,0),new T.Vector3(-.07,h*.24,.02),new T.Vector3(.06,h*.48,-.02),new T.Vector3(-.04,h*.73,0)],.075,.025);
  const branches:T.BufferGeometry[]=[trunk],flowers:PlantPart[]=[],hearts:PlantPart[]=[],leaves:PlantPart[]=[];
  crown.forEach((point,i)=>{
    const start=new T.Vector3(.02,h*(.34+(i%3)*.09),0),fork=point.clone().multiplyScalar(.62);fork.y=point.y*.75;
    branches.push(taperedBranch([start,fork,point.clone().add(new T.Vector3(0,-.04,0))],.035,.008));
    if(i%2===0)branches.push(taperedBranch([fork,point.clone().add(new T.Vector3(.13,.06,-.13))],.017,.004));
  });
  for(let i=0;i<config.flowers;i++){
    const cluster=i%crown.length,k=Math.floor(i/crown.length),count=Math.ceil(config.flowers/crown.length),a=k*2.399+cluster*.9,y=1-2*(k+.5)/count;
    const r=Math.sqrt(Math.max(0,1-y*y)),normal=new T.Vector3(Math.cos(a)*r,y,Math.sin(a)*r);
    const position=crown[cluster].clone().add(new T.Vector3(normal.x*s*.21,normal.y*h*.105,normal.z*s*.19));
    const radius=.085+rand(i+47)*.04,orientation=normal.clone().add(new T.Vector3(0,.65,0)).normalize(),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),orientation);
    q.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),rand(i+71)*Math.PI*2));
    const scale=new T.Vector3(radius,radius*.95,radius),color=config.colors[cluster%config.colors.length];
    flowers.push({position,quaternion:q,scale,color});hearts.push({position:position.clone(),quaternion:q.clone(),scale:scale.clone(),color:'#d7b45d'});
  }
  for(let i=0;i<88;i++){
    const cluster=i%crown.length,a=rand(i+149)*Math.PI*2,r=.14+rand(i+173)*s*.18;
    const position=crown[cluster].clone().add(new T.Vector3(Math.cos(a)*r,-h*.07-rand(i+197)*.13,Math.sin(a)*r));
    const direction=new T.Vector3(Math.cos(a),.15+rand(i+211)*.5,Math.sin(a)).normalize();
    const size=.17+rand(i+239)*.1;
    leaves.push({position,quaternion:new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),direction),scale:new T.Vector3(size,size,size),color:['#83965c','#71864e','#98a369'][cluster%3]});
  }
  const wood=mergeGeometries(branches,false)!;branches.forEach(g=>g.dispose());if(config.id==="right-blossom"){const lower=(y:number)=>y-.42*Math.max(0,Math.min(1,y/(h*.55))),p=wood.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,lower(p.getY(i)));wood.computeVertexNormals();for(const part of [...flowers,...hearts,...leaves])part.position.y=lower(part.position.y);}return {wood,flowers,hearts,leaves};
}
export default function BlossomTree({config,groundY,crownOnly=false,roofConfig}:{config:BlossomTreeConfig;groundY:number;crownOnly?:boolean;roofConfig?:PavilionConfig}){
  const parts=useMemo(()=>{const data=treeParts(config);if(crownOnly&&roofConfig){const c=Math.cos(roofConfig.rotation),s=Math.sin(roofConfig.rotation),sign=config.id==='left-blossom'?-1:1,half=roofConfig.roofWidth*.5;for(const part of [...data.flowers,...data.hearts]){const x=Math.max(-.93,Math.min(.93,(sign*.68+c*part.position.x-s*part.position.z)/half)),z=Math.max(-.93,Math.min(.93,(-.55+s*part.position.x+c*part.position.z)/half)),v=Math.max(.04,Math.abs(x),Math.abs(z));let side:number,u:number;if(Math.abs(z)>=Math.abs(x)){side=z>=0?0:2;u=z>=0?x/v:-x/v}else{side=x>=0?1:3;u=x>=0?-z/v:z/v}const p=roofPoint(roofConfig,side,u,v,.04),lift=Math.max(.035,(part.position.y-config.height*.60)*.55);part.position.set(roofConfig.position[0]+c*p.x+s*p.z-config.position[0],p.y+lift,roofConfig.position[1]-s*p.x+c*p.z-config.position[1]);}}return data;},[config,crownOnly,roofConfig]),bloom=useMemo(blossomGeometry,[]),leaf=useMemo(()=>petalGeometry(true),[]);
  const heart=useMemo(()=>new T.SphereGeometry(.2,7,4).translate(0,.075,0),[]),shadow=useMemo(plantShadow,[]);
  useEffect(()=>()=>parts.wood.dispose(),[parts]);
  useEffect(()=>()=>{bloom.dispose();leaf.dispose();heart.dispose();shadow.dispose();},[bloom,leaf,heart,shadow]);
  return <group position={[config.position[0],groundY,config.position[1]]}>
    {!crownOnly&&<mesh position={[0,.002,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[config.spread*1.35,config.spread*1.35]}/><meshBasicMaterial map={shadow} transparent depthWrite={false}/></mesh>}
    {!crownOnly&&<mesh geometry={parts.wood} castShadow receiveShadow><meshStandardMaterial color={config.bark} roughness={.94}/></mesh>}
    <PlantInstances geometry={bloom} items={parts.flowers} shadows vertexColors/>
    <PlantInstances geometry={heart} items={parts.hearts}/>
    {!crownOnly&&<PlantInstances geometry={leaf} items={parts.leaves} vertexColors/>}
  </group>;
}


