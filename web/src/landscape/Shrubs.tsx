import GrassWhiteFlowers from './GrassWhiteFlowers';
import {useMemo,useEffect} from 'react';
import * as T from 'three';
import type {ShrubConfig} from './config';
import {random} from './layout';
import PlantInstances,{type PlantPart} from './PlantInstances';
export default function Shrubs({config,groundY}:{config:ShrubConfig[];groundY:number}){const blade=useMemo(()=>{const p:number[]=[],ix:number[]=[];for(let j=0;j<=6;j++){const t=j/6,w=.035*(1-t);p.push(-w,t,.42*t*t,w,t,.42*t*t);if(j<6){const a=j*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g},[]);const parts=useMemo(()=>{const a:PlantPart[]=[];config.forEach(s=>{for(let k=0;k<3;k++){const ca=k*2.399,cx=s.position[0]+Math.cos(ca)*s.radius*.42,cz=s.position[1]+Math.sin(ca)*s.radius*.38;for(let i=0;i<30;i++){const angle=i*2.399,r=Math.sqrt(random(i+s.seed+k*73))*s.radius*.25,h=s.height*(.70+random(i+k*41+s.seed)*.62)*(k===0?1:.82);a.push({position:new T.Vector3(cx+Math.cos(angle)*r,groundY+.002,cz+Math.sin(angle)*r),quaternion:new T.Quaternion().setFromEuler(new T.Euler(.25+random(i+13)*.50,angle,(random(i+s.seed)-.5)*.4)),scale:new T.Vector3(.65+random(i)*.35,h,h),color:['#779649','#88a554','#a3b665','#6d9146'][(i+k)%4]})}}});return a},[config,groundY]);useEffect(()=>()=>blade.dispose(),[blade]);return <group name="GardenGrassClumps"><PlantInstances geometry={blade} items={parts} shadows/><GrassWhiteFlowers config={config} groundY={groundY}/></group>}


