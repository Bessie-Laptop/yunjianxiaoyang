import {useEffect,useMemo} from 'react';
import * as T from 'three';
import PlantInstances,{type PlantPart} from '../landscape/PlantInstances';
import {random} from '../landscape/layout';
import {insideOutline} from '../landscape/footprint';
import {wetlandBank} from './meadowWetlandLayout';

export function meadowDryness(x:number,z:number){
  const variation=Math.sin(x*.88+z*.38)+.63*Math.sin(z*1.28-x*.29)+.27*Math.sin(x*2.7+z*2.1);
  return T.MathUtils.smoothstep(variation,.15,1.32);
}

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
    const out:PlantPart[]=[],rocks=[[2.6,-2.6,1.75,1.35],[3.6,-1.9,1,.95],[-3.1,2.6,1.25,1],[3.6,2.8,.9,.75]];
    for(let i=0;i<29000;i++){
      const x=(random(i*11+13)-.5)*10.7,z=(random(i*17+91)-.5)*10.7;
      if(rocks.some(([a,b,rx,rz])=>((x-a)/rx)**2+((z-b)/rz)**2<1))continue;
      if(insideOutline([x,z],wetlandBank))continue;
      const h=.045+random(i+77)*.095,patch=.5+.5*Math.sin(x*1.3+Math.sin(z)*.8);
      const dry=random(i*23+103)<meadowDryness(x,z)*.89;
      const palette=dry?['#c1a261','#d6ba81','#ba9c68']:patch>.55?['#c6b455','#d6bf66','#b4ad4e']:['#a7a14a','#b9ae52','#c6b65e'];
      out.push({position:new T.Vector3(x,.018,z),quaternion:new T.Quaternion().setFromEuler(new T.Euler(0,random(i+3)*6.283,0)),scale:new T.Vector3(.65+random(i+5)*.65,h*(dry?.86:1),.65+random(i+8)*.65),color:palette[i%3]});
    }return out;
  },[]);
  useEffect(()=>()=>geometry.dispose(),[geometry]);
  return <group name="FineMeadowGrass"><PlantInstances geometry={geometry} items={items} vertexColors roughness={1}/></group>;
}
