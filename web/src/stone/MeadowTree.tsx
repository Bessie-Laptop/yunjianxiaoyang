import {useEffect,useMemo} from 'react';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {taperedBranch} from '../landscape/plantGeometry';
import {roundedLeaf} from '../landscape/greenTreeGeometry';
import PlantInstances,{type PlantPart} from '../landscape/PlantInstances';
import {random} from '../landscape/layout';

/** Same branch/individual-leaf pipeline as GreenTree and MapleTree, with a broad meadow silhouette. */
export default function MeadowTree({position,scale=1,small=false,variant=0}:{variant?:number;position:[number,number,number];scale?:number;small?:boolean}){
  const data=useMemo(()=>{
    const wood:T.BufferGeometry[]=[],leaves:PlantPart[]=[];
    const v=(x:number,y:number,z:number)=>new T.Vector3(x,y,z);
    const lean=variant===1?-.45:variant===2?.38:0;const trunk=[v(0,0,0),v(.14+lean*.2,.55,.02),v(-.15+lean*.5,1.12,.03),v(.08+lean,1.75,-.05),v(.02+lean,2.48,-.12)];
    wood.push(taperedBranch(trunk,.23,.065));
    for(let i=0;i<5;i++){
      const a=i*2.399;
      wood.push(taperedBranch([v(Math.cos(a)*.48,.012,Math.sin(a)*.45),v(Math.cos(a)*.22,.11,Math.sin(a)*.2),trunk[1]],.075,.12));
    }
    const crowns=variant===1?[v(-1.1,1.95,.32),v(.5,2.45,-.28),v(-.45,3.2,.15),v(-.9,2.65,-.5)]:variant===2?[v(-.65,1.65,.45),v(1.0,2.15,.1),v(.4,2.9,-.35),v(1.05,2.65,.2)]:small?[v(-.85,1.85,.1),v(.8,2,.08),v(0,2.6,-.12)]:[v(-1.65,1.95,.15),v(1.45,2.2,.1),v(-.8,2.65,-.32),v(.15,3.1,-.2),v(.9,2.7,-.45)];
    crowns.forEach((center,k)=>{
      const start=trunk[k%2?2:3],fork=start.clone().lerp(center,.58).add(v(0,-.08,0));
      wood.push(taperedBranch([start,fork,center],.115,.025));
      for(let j=0;j<5;j++){
        const a=j*2.399+k,tip=center.clone().add(v(Math.cos(a)*.7,.14+Math.sin(j)*.1,Math.sin(a)*.48));
        wood.push(taperedBranch([fork,center,tip],.028,.005));
      }
      for(let i=0;i<1250;i++){
        const seed=variant*941+k*2371+i,a=random(seed+91)*Math.PI*2,r=Math.cbrt(random(seed+311)),vertical=random(seed+117)*2-1,radial=Math.sqrt(1-vertical*vertical),width=variant===1?.76:variant===2?.65:.97,x=Math.cos(a)*r*radial*width,z=Math.sin(a)*r*radial*(variant===2?.78:.75);
        const y=vertical*r*(variant===1?.65:variant===2?.58:.49)+.14*(1-r*r);
        const length=.10+random(seed+17)*.075;
        leaves.push({position:center.clone().add(v(x,y,z)),quaternion:new T.Quaternion().setFromEuler(new T.Euler((random(seed+23)-.5)*2.4,a,(random(seed+71)-.5)*1.8)),scale:v(length*.85,length,length),color:['#7b963a','#91a744','#acba57','#bcc96b','#6e8736'][Math.floor(random(seed+51)*5)]});
      }
    });
    const merged=mergeGeometries(wood,false)!;wood.forEach(g=>g.dispose());
    return {wood:merged,leaves};
  },[small,variant]);
  const leaf=useMemo(()=>{const g=roundedLeaf(),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,p.getY(i)+.19*Math.sin(z*Math.PI)-.3*Math.abs(x)+.05*Math.sin(z*5)*x);p.setX(i,x*(.8+.2*Math.sin(z*Math.PI)))}g.computeVertexNormals();return g},[]);
  useEffect(()=>()=>{data.wood.dispose()},[data]);
  useEffect(()=>()=>leaf.dispose(),[leaf]);
  return <group position={position} scale={scale} name="MeadowUmbrellaTree"><mesh geometry={data.wood} castShadow receiveShadow><meshStandardMaterial color="#96734d" roughness={.96}/></mesh><PlantInstances geometry={leaf} items={data.leaves} vertexColors shadows roughness={.94}/></group>;
}
