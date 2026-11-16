import {useMemo,useEffect} from 'react';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import type {PavilionConfig} from './config';
import {roofPoint} from './pavilionGeometry';
import {taperedBranch,blossomGeometry,petalGeometry} from './plantGeometry';
import {random} from './layout';
import PlantInstances,{type PlantPart} from './PlantInstances';
/** Pink-flowering climbers wrap the rear columns only; no branches cross the roof. */
export default function PavilionVines({config,groundY}:{config:PavilionConfig;groundY:number}){
 const parts=useMemo(()=>{const branches:T.BufferGeometry[]=[],flowers:PlantPart[]=[],leaves:PlantPart[]=[],hearts:PlantPart[]=[];const w=config.platform[0]*.4,d=config.platform[1]*.4,top=.23+config.columnHeight;


 const paths:T.CatmullRomCurve3[]=[];
 for(const sign of [-1,1]){const p:T.Vector3[]=[];for(let i=0;i<=84;i++){const t=i/84,a=t*Math.PI*5+sign*.5;p.push(new T.Vector3(sign*w+Math.cos(a)*.101,.18+t*(top-.18),(sign===1?d:-d)+Math.sin(a)*.101))}branches.push(taperedBranch(p,.025,.009));paths.push(new T.CatmullRomCurve3(p,false,'centripetal'));}
 paths.forEach((path,k)=>{const count=110;for(let i=0;i<count;i++){const t=(i+.5)/count,p=path.getPoint(t),tangent=path.getTangent(t);const seed=k*719+i,angle=i*2.399;const normal=new T.Vector3(Math.cos(angle),.8+random(seed+11),Math.sin(angle)).normalize(),span=.060;const root=p.clone().addScaledVector(normal,span*(.3+random(seed+21)*.7));
 if(i%9===0){const twigEnd=p.clone().addScaledVector(normal,.15);branches.push(taperedBranch([p,p.clone().lerp(twigEnd,.6).add(new T.Vector3(0,.02,0)),twigEnd],.006,.002));}
 const flowerSize=(k===0?.063:.055)+random(seed+47)*.038,orientation=normal.clone().add(new T.Vector3(0,1.0,0)).normalize(),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),orientation);q.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),random(seed+71)*6.28));
 if(i%2===0){flowers.push({position:root,quaternion:q,scale:new T.Vector3(flowerSize,flowerSize,flowerSize),color:['#e6a6bd','#efbed0','#d894b1','#f0bfd0'][i%4]});hearts.push({position:root.clone(),quaternion:q.clone(),scale:new T.Vector3(flowerSize,flowerSize,flowerSize),color:'#e3c58a'});}
 for(let j=0;j<2;j++){const a=angle+j*2.1,dir=new T.Vector3(Math.cos(a)*.7,.35+random(seed+j)*.5,Math.sin(a)*.7).normalize(),len=.10+random(seed+j+81)*.075;leaves.push({position:p.clone().addScaledVector(dir,.04),quaternion:new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),dir),scale:new T.Vector3(len*.8,len*.7,len),color:['#92ac68','#a7bc79','#7f9e5a'][i%3]});}
 }});const wood=mergeGeometries(branches,false)!;branches.forEach(g=>g.dispose());return {wood,flowers,hearts,leaves};},[config]);
 const flower=useMemo(blossomGeometry,[]),leaf=useMemo(()=>petalGeometry(true),[]),heart=useMemo(()=>new T.SphereGeometry(.18,7,5).translate(0,.075,0),[]);useEffect(()=>()=>{parts.wood.dispose();flower.dispose();leaf.dispose();heart.dispose()},[parts,flower,leaf,heart]);return <group name="PavilionPinkClimbingVines" position={[config.position[0],groundY,config.position[1]]} rotation={[0,config.rotation,0]}><mesh geometry={parts.wood}><meshStandardMaterial color="#738052" roughness={.90}/></mesh><PlantInstances geometry={leaf} items={parts.leaves}/><PlantInstances geometry={flower} items={parts.flowers} vertexColors/><PlantInstances geometry={heart} items={parts.hearts}/></group>
}

