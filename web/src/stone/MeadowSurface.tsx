import {useEffect,useMemo} from 'react';
import * as T from 'three';
import PlantInstances,{type PlantPart} from '../landscape/PlantInstances';
import {random} from '../landscape/layout';

function blades(moss=false){
  const p:number[]=[],colors:number[]=[];
  for(let j=0;j<(moss?5:3);j++){
    const angle=j*2.399,h=moss?.65+j%3*.14:.65+j*.19,w=moss?.12:.045;
    const point=(side:number,y:number)=>{const lean=y*y*.28,x=Math.cos(angle)*lean-Math.sin(angle)*side*w*(1-y*.8),z=Math.sin(angle)*lean+Math.cos(angle)*side*w*(1-y*.8);return [x,y*h,z]};
    for(const [side,y] of [[-1,0],[1,0],[-1,.55],[1,0],[1,.55],[-1,.55],[-1,.55],[1,.55],[0,1]]){p.push(...point(side,y));const shade=.6+y*.4;colors.push(shade,shade,shade*.9)}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();return g;
}

export function MeadowGrass(){
  const geometry=useMemo(()=>blades(),[]);
  const items=useMemo(()=>{
    const out:PlantPart[]=[],rocks=[[2.6,-2.6,1.75,1.35],[3.6,-1.9,1,.95],[-3.1,2.6,1.25,1],[3.6,2.8,.9,.75],[.8,1,.5,.45]];
    for(let i=0;i<29000;i++){
      const x=(random(i*11+13)-.5)*10.7,z=(random(i*17+91)-.5)*10.7;
      if(rocks.some(([a,b,rx,rz])=>((x-a)/rx)**2+((z-b)/rz)**2<1))continue;
      const h=.045+random(i+77)*.095,patch=.5+.5*Math.sin(x*1.3+Math.sin(z)*.8);
      out.push({position:new T.Vector3(x,.018,z),quaternion:new T.Quaternion().setFromEuler(new T.Euler(0,random(i+3)*6.283,0)),scale:new T.Vector3(.65+random(i+5)*.65,h,.65+random(i+8)*.65),color:(patch>.55?['#c6b455','#d6bf66','#b4ad4e']:['#a7a14a','#b9ae52','#c6b65e'])[i%3]});
    }return out;
  },[]);
  useEffect(()=>()=>geometry.dispose(),[geometry]);
  return <group name="FineMeadowGrass"><PlantInstances geometry={geometry} items={items} vertexColors roughness={1}/></group>;
}

/** Sample the finished rock triangles, so moss roots follow fissures and weathered relief exactly. */
export function RockMoss({surface}:{surface:T.BufferGeometry}){
  const geometry=useMemo(()=>{const g=new T.SphereGeometry(1,9,6),p=g.attributes.position,colors:number[]=[];for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=1+.15*Math.sin(x*11+z*7)*Math.cos(y*9);p.setXYZ(i,x*r,Math.max(0,y)*.25,z*r);const shade=.72+.28*Math.max(0,y);colors.push(shade,shade,shade*.88)}g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();return g},[]);
  const items=useMemo(()=>{
    const p=surface.attributes.position,n=surface.attributes.normal,c=surface.attributes.color,idx=surface.index!;
    const areas:number[]=[],a=new T.Vector3(),b=new T.Vector3(),d=new T.Vector3();let total=0;
    for(let i=0;i<idx.count;i+=3){a.fromBufferAttribute(p,idx.getX(i));b.fromBufferAttribute(p,idx.getX(i+1));d.fromBufferAttribute(p,idx.getX(i+2));total+=b.sub(a).cross(d.sub(a)).length()*.5;areas.push(total)}
    const out:PlantPart[]=[];
    for(let i=0;i<18000;i++){
      const sample=random(i*31+19)*total;let lo=0,hi=areas.length-1;
      while(lo<hi){const mid=(lo+hi)>>1;if(areas[mid]<sample)lo=mid+1;else hi=mid}
      const ids=[idx.getX(lo*3),idx.getX(lo*3+1),idx.getX(lo*3+2)],u=Math.sqrt(random(i*7+3)),v=random(i*13+7),weights=[1-u,u*(1-v),u*v],pos=new T.Vector3(),normal=new T.Vector3();let red=0,green=0;
      ids.forEach((id,k)=>{pos.addScaledVector(a.fromBufferAttribute(p,id),weights[k]);normal.addScaledVector(b.fromBufferAttribute(n,id),weights[k]);red+=c.getX(id)*weights[k];green+=c.getY(id)*weights[k]});normal.normalize();
      if(normal.y<-.05||green<red*1.055)continue;
      const size=.025+random(i+53)*.065;
      out.push({position:pos.addScaledVector(normal,-.005),quaternion:new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),normal).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),random(i+61)*6.283)),scale:new T.Vector3(size,size*(.4+random(i+71)*.4),size),color:['#5f702d','#78893b','#8e9b48','#a1a955'][i%4]});
    }return out;
  },[surface]);
  useEffect(()=>()=>geometry.dispose(),[geometry]);
  return <PlantInstances geometry={geometry} items={items} vertexColors roughness={1}/>;
}
