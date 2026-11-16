import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import type {PeonyBedConfig} from './config';
import type {PlantPart} from './PlantInstances';
import {random} from './layout.ts';
import {taperedBranch} from './plantGeometry.ts';

export function peonyParts(config:PeonyBedConfig){
  const guards:PlantPart[]=[],middle:PlantPart[]=[],inner:PlantPart[]=[],leaves:PlantPart[]=[],anthers:PlantPart[]=[],filaments:PlantPart[]=[],cores:PlantPart[]=[],calyxes:PlantPart[]=[],branches:T.BufferGeometry[]=[];
  config.plants.forEach(plant=>{
    const rand=(n:number)=>random(n+plant.seed),r=plant.radius,[x,z]=plant.position;
    const head=new T.Vector3(x,plant.height,z),root=new T.Vector3(x,0,z);
    const azimuth=plant.azimuth??Math.PI/4;
    const normal=new T.Vector3(Math.sin(azimuth)*plant.tilt,1,Math.cos(azimuth)*plant.tilt).normalize(),qHead=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),normal);
    branches.push(taperedBranch([root,new T.Vector3(x-.035,plant.height*.52,z+.025),head],.016,.009));
    const rings=[{items:guards,n:7,l:.92,w:.84,y:0,h:.75,root:.08,pitch:.06,pitchRange:.38,roll:.4},{items:middle,n:7,l:.73,w:.67,y:.08,h:.85,root:.09,pitch:-.40,pitchRange:.66,roll:.55}];
    rings.forEach((ring,layer)=>{
      for(let i=0;i<ring.n;i++){
        const a=i/ring.n*Math.PI*2+layer*.53+(rand(layer*19+i)-.5)*.30;
        const rootRadius=ring.root*r;
        const offset=new T.Vector3(Math.sin(a)*rootRadius,(ring.y+rand(i+layer*113)*.045)*r,Math.cos(a)*rootRadius).applyQuaternion(qHead);
        const pitch=ring.pitch+rand(i+layer*51)*ring.pitchRange,roll=(rand(i+layer*73)-.5)*ring.roll;
        const q=qHead.clone().multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),a)).multiply(new T.Quaternion().setFromEuler(new T.Euler(pitch,0,roll)));
        const color=new T.Color(plant.color).lerp(new T.Color('#fff0de'),layer*.025+(rand(i+101)-.5)*.025);
        ring.items.push({position:head.clone().add(offset),quaternion:q,scale:new T.Vector3(r*ring.w*(.90+rand(i+131)*.2),r*ring.h*(.91+rand(i+157)*.18),r*ring.l*(.89+rand(i+181)*.2)),color:'#'+color.getHexString()});
      }
    });
    for(let i=0;i<28;i++){
        const a=i*2.399,rr=r*(.035+Math.sqrt(rand(i+173))*.16),height=r*(.20+rand(i+193)*.09);
      const offset=new T.Vector3(Math.cos(a)*rr,height,Math.sin(a)*rr).applyQuaternion(qHead),position=head.clone().add(offset);
      const stemPosition=head.clone().add(new T.Vector3(Math.cos(a)*rr,height-.045*r,Math.sin(a)*rr).applyQuaternion(qHead));
      anthers.push({position,quaternion:qHead.clone(),scale:new T.Vector3(r*.023,r*.032,r*.023),color:i%3===0?'#e0b653':'#ead080'});
      filaments.push({position:stemPosition,quaternion:qHead.clone(),scale:new T.Vector3(r*.006,r*.09,r*.006),color:'#d5b468'});
    }
    cores.push({position:head.clone().add(new T.Vector3(0,.09*r,0).applyQuaternion(qHead)),quaternion:qHead.clone(),scale:new T.Vector3(r*.23,r*.11,r*.23),color:'#d6b861'});
    calyxes.push({position:head.clone().add(new T.Vector3(0,-.09*r,0).applyQuaternion(qHead)),quaternion:qHead.clone(),scale:new T.Vector3(r*.16,r*.09,r*.16),color:config.leafColor});
    for(let node=0;node<5;node++){
      const a=node*2.399+rand(node+251)*.4,y=.1+node*plant.height*.105;
      const origin=new T.Vector3(x,y,z),tip=origin.clone().add(new T.Vector3(Math.cos(a)*r*.65,.03,Math.sin(a)*r*.65));
      branches.push(taperedBranch([origin,origin.clone().lerp(tip,.5).add(new T.Vector3(0,.025,0)),tip],.007,.003));
      for(let leaflet=-1;leaflet<=1;leaflet++){
        const direction=new T.Vector3(Math.cos(a+leaflet*.65),.25+rand(node+leaflet+281)*.3,Math.sin(a+leaflet*.65)).normalize();
        const position=tip.clone().lerp(origin,leaflet===0?0:.25),length=.28+rand(node*3+leaflet+311)*.18;
        const color=new T.Color(config.leafColor).multiplyScalar(.88+rand(node*3+leaflet+347)*.19);
        leaves.push({position,quaternion:new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),direction),scale:new T.Vector3(length*.92,length*.72,length),color:'#'+color.getHexString()});
      }
    }
    // Five short sepals support the flower; no disconnected flower heads.
    for(let i=0;i<5;i++){
      const a=i/5*Math.PI*2,dir=new T.Vector3(Math.sin(a),.18,Math.cos(a)).normalize();
      leaves.push({position:head.clone().add(new T.Vector3(0,-.12*r,0)),quaternion:new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),dir),scale:new T.Vector3(r*.23,r*.16,r*.25),color:config.leafColor});
    }
  });
  const stems=mergeGeometries(branches,false)!;branches.forEach(g=>g.dispose());return {guards,middle,inner,leaves,anthers,filaments,cores,calyxes,stems};
}
