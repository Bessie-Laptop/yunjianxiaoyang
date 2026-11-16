import {useMemo} from 'react';
import * as T from 'three';
import {toWorld,toCreek,terrainHeight,creekCenter,creekWidth} from './config';
import {random} from '../landscape/layout';
import PlantInstances,{type PlantPart} from '../landscape/PlantInstances';
import GreenTree from '../landscape/GreenTree';
import {roundedLeaf} from '../landscape/greenTreeGeometry';
export const trees=[[-3.1,-2.1,2.8,1],[-4,-1.1,1.9,2],[-2.3,-3.1,1.3,3]];
export default function JadePlants(){
 const data=useMemo(()=>{const leaves:PlantPart[]=[],flowers:PlantPart[]=[];for(let i=0;i<12000;i++){
 const x=(random(i*7+1)-.5)*8.4,z=(random(i*11+4)-.5)*8.4,[u,v]=toCreek(x,z);if(Math.abs(u-creekCenter(v))<creekWidth(v)+.12||Math.abs(u+1.8-.65*Math.sin(v))<.32)continue;
 const y=terrainHeight(x,z),edge=Math.max(Math.abs(x),Math.abs(z));if(edge<3&&random(i+400)>.55)continue;
 const h=.07+random(i+7)*.14,q=new T.Quaternion().setFromEuler(new T.Euler(-1.1+random(i)*.5,random(i+32)*6.28,random(i+50)-.5));leaves.push({position:new T.Vector3(x,y+.025,z),quaternion:q,scale:new T.Vector3(.09,.09,h),color:['#85ad40','#9fc54e','#bdd36b'][i%3]});
 if(i%7===0)flowers.push({position:new T.Vector3(x,y+.07,z),quaternion:new T.Quaternion(),scale:new T.Vector3(.018,.018,.018),color:i%21?'#f5f1cf':'#edda62'});
 if(i%100===0&&edge>2.4)for(let j=0;j<4;j++)flowers.push({position:new T.Vector3(x+j*.035,y+.17+j*.05,z),quaternion:q,scale:new T.Vector3(.025,.08,.025),color:'#f4efda'});
 }return {leaves,flowers};},[]);
 const leaf=useMemo(roundedLeaf,[]),sphere=useMemo(()=>new T.IcosahedronGeometry(1,1),[]);
 return <group>{[[-3.6,.6],[-3.4,-2.8],[-2.4,-2.7],[3.6,-1.3],[3.8,.5],[2.7,-2.5],[-2.5,3.1],[3,2.6]].map(([u,v],i)=>{const p=toWorld(u,v);return <GreenTree key={'b'+i} groundY={terrainHeight(...p)} config={{id:'b'+i,position:p,height:.4,spread:.8,leaves:220,seed:90+i,colors:['#7eaa45','#9fbe50','#bfd366'],bark:'#89934d'}}/>})}{trees.map(([u,v,h,seed],i)=>{const p=toWorld(u,v);return <GreenTree key={i} config={{id:'jade-tree-'+i,position:p,height:h,spread:h*.65,leaves:950,seed,colors:['#75a34a','#98bb50','#bbd46a'],bark:'#8c7950'}} groundY={terrainHeight(...p)}/>})}<PlantInstances geometry={leaf} items={data.leaves}/><PlantInstances geometry={sphere} items={data.flowers}/></group>;
}

