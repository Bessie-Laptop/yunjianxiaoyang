import {useMemo,useEffect,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {random} from '../landscape/layout';
import {taperedBranch,blossomGeometry} from '../landscape/plantGeometry';
import PlantInstances,{type PlantPart} from '../landscape/PlantInstances';
import {bambooGroves,fernBeds,toWorld,toCreek,terrainHeight,creekCenter,creekWidth,mainRocks,ceramicSheep,type BambooGrove} from './config';
import {creekLeaf} from './plantGeometry';
import {foliageMass} from '../landscape/greenTreeGeometry';

const Z=new T.Vector3(0,0,1);
function part(position:T.Vector3,direction:T.Vector3,length:number,width:number,color:string):PlantPart{
  return {position,quaternion:new T.Quaternion().setFromUnitVectors(Z,direction.normalize()),scale:new T.Vector3(length*width,length,length),color};
}
function merged(geometries:T.BufferGeometry[]){const g=mergeGeometries(geometries,false)!;geometries.forEach(g=>g.dispose());return g}

function bambooParts(config:BambooGrove){
  const rand=(n:number)=>random(config.seed+n),[ax,az]=toWorld(...config.uv),baseY=terrainHeight(ax,az);
  const wood:T.BufferGeometry[]=[],nodes:T.BufferGeometry[]=[],branches:T.BufferGeometry[]=[],leaves:PlantPart[]=[];
  for(let stem=0;stem<config.stems;stem++){
    const a=stem*2.399,r=config.spread*Math.sqrt(rand(stem+9)),x=Math.cos(a)*r,z=Math.sin(a)*r,y=terrainHeight(ax+x,az+z)-baseY-.025;
    const h=config.height*(.76+rand(stem+31)*.26),leanX=(rand(stem+59)-.5)*.95,leanZ=(rand(stem+71)-.5)*.95,rad=.053+rand(stem+83)*.018;
    const at=(t:number)=>new T.Vector3(x+leanX*t*t,y+h*t,z+leanZ*t*t);
    wood.push(taperedBranch([at(0),at(.33),at(.67),at(1)],rad,rad*.48));
    const segments=Math.round(h/.36);
    for(let j=1;j<segments;j++){
      const t=j/segments,ring=new T.TorusGeometry(rad*(1-t*.5)+.004,.007,4,10);ring.rotateX(Math.PI/2);ring.translate(...at(t).toArray());nodes.push(ring);
    }
    for(let tier=0;tier<4;tier++){
      const t=.44+tier*.17,start=at(t),angle=a+tier*2.1,reach=.30+rand(stem*17+tier+103)*.38;
      const tip=start.clone().add(new T.Vector3(Math.cos(angle)*reach,.12+rand(stem+tier+151)*.13,Math.sin(angle)*reach));
      branches.push(taperedBranch([start,start.clone().lerp(tip,.6).add(new T.Vector3(0,.06,0)),tip],.013,.003));
      for(let k=0;k<7;k++){
        const fan=(k-3)*.25,dir=new T.Vector3(Math.cos(angle+fan),-.11+rand(stem*37+tier*11+k)*.31,Math.sin(angle+fan));
        const root=start.clone().lerp(tip,.42+rand(k+stem*19+tier)*.58),length=.42+rand(k+stem*37+tier*13+211)*.33;
        leaves.push(part(root,dir,length,.95,['#7f9c40','#94ad4b','#b1bc58','#678b3b'][Math.floor(rand(k+stem*7+tier+301)*4)]));
      }
    }
  }
  return {wood:merged(wood),nodes:merged(nodes),branches:merged(branches),leaves,anchor:[ax,baseY,az] as [number,number,number]};
}
function Bamboo({config,motion}:{config:BambooGrove;motion:boolean}){
  const parts=useMemo(()=>bambooParts(config),[config]),leaf=useMemo(()=>creekLeaf(),[]),wind=useRef<T.Group>(null);
  useFrame(({clock})=>{if(wind.current)wind.current.rotation.z=motion?Math.sin(clock.elapsedTime*.6+config.seed)*.003:0});
  useEffect(()=>()=>{parts.wood.dispose();parts.nodes.dispose();parts.branches.dispose();leaf.dispose()},[parts,leaf]);
  return <group ref={wind} position={parts.anchor}>
    <mesh geometry={parts.wood} castShadow receiveShadow><meshStandardMaterial color="#7e9a3c" roughness={.78}/></mesh>
    <mesh geometry={parts.nodes} castShadow><meshStandardMaterial color="#b6be67" roughness={.85}/></mesh>
    <mesh geometry={parts.branches} castShadow><meshStandardMaterial color="#6f8d3b" roughness={.9}/></mesh>
    <PlantInstances geometry={leaf} items={parts.leaves} vertexColors roughness={.79} shadows/>
  </group>;
}

function fernParts(beds:number[][]){
  const leaves:PlantPart[]=[],stems:T.BufferGeometry[]=[];
  beds.forEach(([u,v,size],index)=>{
    const [x,z]=toWorld(u,v),y=terrainHeight(x,z)-.015;
    for(let j=0;j<8;j++){
      const angle=j/8*Math.PI*2+index*.73,length=size*(.72+random(index*17+j)*.28);
      const at=(t:number)=>new T.Vector3(x+Math.cos(angle)*length*t,y+.02+Math.sin(t*Math.PI*.83)*length*.55,z+Math.sin(angle)*length*t);
      stems.push(taperedBranch([at(0),at(.35),at(.7),at(1)],.012,.003));
      for(let node=1;node<9;node++)for(const side of [-1,1]){
        const t=node/10,root=at(t),a=angle+side*(1.05-t*.3),l=(.11+.17*Math.sin(t*Math.PI))*size;
        leaves.push(part(root,new T.Vector3(Math.cos(a),.12+Math.cos(t*Math.PI)*.14,Math.sin(a)),l,1.1,['#b3bc4e','#98ae43','#c4ca5f','#8fa542'][(index+j%2)%4]));
      }
      leaves.push(part(at(.88),new T.Vector3(Math.cos(angle),-.25,Math.sin(angle)),.20*size,.8,'#b6c358'));
    }
  });return {stems:merged(stems),leaves};
}
function Ferns({sample=false}:{sample?:boolean}){
  const parts=useMemo(()=>fernParts(sample?[fernBeds[0]]:fernBeds),[sample]),leaf=useMemo(()=>creekLeaf(true),[]);
  useEffect(()=>()=>{parts.stems.dispose();leaf.dispose()},[parts,leaf]);
  return <group><mesh geometry={parts.stems} castShadow><meshStandardMaterial color="#8b9d40" roughness={.9}/></mesh><PlantInstances geometry={leaf} items={parts.leaves} vertexColors roughness={.87} shadows/></group>;
}

function groundParts(){
  const leaves:PlantPart[]=[],blooms:PlantPart[]=[],hearts:PlantPart[]=[],stems:PlantPart[]=[];
  for(let i=0;i<850;i++){
    const u=random(i+421)*8-4,v=random(i+443)*8.3-4.1,[x,z]=toWorld(u,v);
    if(Math.max(Math.abs(x),Math.abs(z))>4.0||Math.abs(u-creekCenter(v))<creekWidth(v)+.30)continue;
    if(ceramicSheep.some(s=>Math.hypot(x-s.position[0],z-s.position[1])<.82))continue;
    if(mainRocks.some(r=>Math.hypot(u-r.uv[0],v-r.uv[1])<r.size[0]*.42))continue;
    const y=terrainHeight(x,z);
    for(let k=0;k<3;k++){
      const a=i*2.399+k*2.1,l=.18+random(i*7+k+471)*.17;
      leaves.push(part(new T.Vector3(x,y,z),new T.Vector3(Math.cos(a),.2+random(i+k+499)*.5,Math.sin(a)),l,1.1,['#7f9a4d','#95ad58','#a8b66b','#75944e'][i%4]));
    }
    if(i%3===0){
      const h=.10+random(i+551)*.16,r=.038+random(i+571)*.025;
      const normal=new T.Vector3((random(i+593)-.5)*.6,1,(random(i+613)-.5)*.6).normalize(),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),normal);
      blooms.push({position:new T.Vector3(x,y+h,z),quaternion:q,scale:new T.Vector3(r,r,r),color:i%11===0?'#d39a7a':['#e4c967','#e9d485','#cfd17b'][i%3]});
      hearts.push({position:new T.Vector3(x,y+h+.006,z),quaternion:q,scale:new T.Vector3(r*.18,r*.13,r*.18),color:'#b7983e'});
      stems.push({position:new T.Vector3(x,y,z),quaternion:new T.Quaternion(),scale:new T.Vector3(1,h,1),color:'#7d9651'});
    }
  }
  return {leaves,blooms,hearts,stems};
}
function LowPlants(){
  const parts=useMemo(groundParts,[]),leaf=useMemo(()=>creekLeaf(),[]),bloom=useMemo(blossomGeometry,[]),heart=useMemo(()=>new T.SphereGeometry(1,6,4),[]),stem=useMemo(()=>new T.CylinderGeometry(.004,.006,1,4).translate(0,.5,0),[]);
  useEffect(()=>()=>{leaf.dispose();bloom.dispose();heart.dispose();stem.dispose()},[leaf,bloom,heart,stem]);
  return <group><PlantInstances geometry={leaf} items={parts.leaves} vertexColors roughness={.9} shadows/><PlantInstances geometry={bloom} items={parts.blooms} vertexColors roughness={.8}/><PlantInstances geometry={heart} items={parts.hearts}/><PlantInstances geometry={stem} items={parts.stems}/></group>;
}

function Thickets(){
  const geometry=useMemo(foliageMass,[]),leaf=useMemo(()=>creekLeaf(),[]);
  const parts=useMemo(()=>{
    const masses:PlantPart[]=[],leaves:PlantPart[]=[];
    const beds=[[-2.45,-2.25,1.1],[-3.2,-1.6,.85],[2.25,-2.5,1.15],[3.05,-1.9,.9],[-1.8,-3.5,.6],[1.9,-3.65,.6]];
    beds.forEach(([u,v,h],k)=>{
      const [x,z]=toWorld(u,v),y=terrainHeight(x,z);
      for(let j=0;j<4;j++){
        const a=j*2.399,c=new T.Vector3(x+Math.cos(a)*h*.24,y+h*(j===0?.6:.40),z+Math.sin(a)*h*.22);
        masses.push({position:c,quaternion:new T.Quaternion(),scale:new T.Vector3(h*.35,h*.31,h*.31),color:['#61894f','#799650','#8aa65b'][k%3]});
        for(let i=0;i<28;i++){
          const a=i*2.399,ny=1-2*(i+.5)/28,r=Math.sqrt(1-ny*ny),normal=new T.Vector3(Math.cos(a)*r,ny,Math.sin(a)*r);
          const root=c.clone().add(new T.Vector3(normal.x*h*.31,normal.y*h*.28,normal.z*h*.29));
          leaves.push(part(root,normal.clone().add(new T.Vector3(0,.6,0)),.19+random(i+k*31)*.14,1.5,['#71934d','#8da751','#9cb65c'][i%3]));
        }
      }
    });return {masses,leaves};
  },[]);
  useEffect(()=>()=>{geometry.dispose();leaf.dispose()},[geometry,leaf]);
  return <group><PlantInstances geometry={geometry} items={parts.masses} vertexColors shadows/><PlantInstances geometry={leaf} items={parts.leaves} vertexColors shadows/></group>;
}

export default function CeramicPlants({motion,sample}:{motion:boolean;sample?:'bamboo'|'fern'}){
  return <group>{sample!=='fern'&&(sample==='bamboo'?[bambooGroves[0]]:bambooGroves).map(g=><Bamboo key={g.id} config={g} motion={motion}/>)}{sample!=='bamboo'&&<Ferns sample={sample==='fern'}/>} {!sample&&<><Thickets/><LowPlants/></>}</group>;
}
