import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import type {GreenTreeConfig} from './config';
import {random} from './layout.ts';
import {petalGeometry,taperedBranch} from './plantGeometry.ts';
import type {PlantPart} from './PlantInstances';

export function treeParts(config:GreenTreeConfig,loose=false){
  const h=config.height,s=config.spread,rand=(n:number)=>random(n+config.seed);
  const groups=[[-.30,.68,.12],[.31,.77,.06],[-.21,.88,-.18],[.17,.98,-.12],[-.07,1.08,.05],[.13,.81,.30],[-.39,.80,-.03]];
  const centers=groups.map(([x,y,z])=>new T.Vector3(x*s,y*h,z*s)),branches:T.BufferGeometry[]=[];
  branches.push(taperedBranch([new T.Vector3(0,0,0),new T.Vector3(-.10,h*.24,.05),new T.Vector3(.01,h*.42,-.03),new T.Vector3(-.16,h*.61,.04)],.095,.028));
  const forks=[new T.Vector3(-.20*s,h*.50,.02),new T.Vector3(.18*s,h*.60,-.06),new T.Vector3(-.08*s,h*.76,-.15*s)];
  branches.push(taperedBranch([new T.Vector3(-.05,h*.34,.01),forks[0],new T.Vector3(-.4*s,h*.70,.05*s)],.057,.016));
  branches.push(taperedBranch([new T.Vector3(-.02,h*.43,0),forks[1],new T.Vector3(.35*s,h*.84,-.03*s)],.053,.014));
  branches.push(taperedBranch([new T.Vector3(-.10,h*.5,.03),forks[2],new T.Vector3(.08*s,h*1.01,-.15*s)],.042,.011));
  const anchors=[0,1,2,1,2,1,0];
  centers.forEach((center,i)=>{
    const start=forks[anchors[i]],fork=start.clone().lerp(center,.6).add(new T.Vector3(0,.04,0));
    branches.push(taperedBranch([start,fork,center],.025,.006));
    branches.push(taperedBranch([fork,center.clone().add(new T.Vector3((i%2?1:-1)*s*.12,.03,s*.08))],.012,.004));
  });
  const leaves:PlantPart[]=[],masses:PlantPart[]=[];
  centers.forEach((center,i)=>{
    masses.push({position:center.clone(),quaternion:new T.Quaternion().setFromEuler(new T.Euler(.05,i*.7,.08*(i%3-1))),scale:new T.Vector3(s*.29,h*.155,s*.26),color:config.colors[i%config.colors.length]});
    masses.push({position:center.clone().add(new T.Vector3((i%2?1:-1)*s*.13,h*.025,s*.07)),quaternion:new T.Quaternion(),scale:new T.Vector3(s*.21,h*.115,s*.19),color:config.colors[(i+1)%config.colors.length]});
    // Small overlapping growths break the smooth balloon silhouette.
    for(let j=0;j<11;j++){
      const y=1-2*(j+.5)/11,a=j*2.399+i*.7,r=Math.sqrt(1-y*y);
      masses.push({position:center.clone().add(new T.Vector3(Math.cos(a)*r*s*.23,y*h*.105,Math.sin(a)*r*s*.21)),quaternion:new T.Quaternion().setFromEuler(new T.Euler(j*.3,i*.7,0)),scale:new T.Vector3(s*.10,h*.066,s*.095),color:config.colors[(i+j%2)%config.colors.length]});
    }
  });
  for(let i=0;i<config.leaves;i++){
    const group=i%centers.length,k=Math.floor(i/centers.length),n=Math.ceil(config.leaves/centers.length);
    const y=1-2*(k+.5)/n,a=k*2.399+group*.7,r=Math.sqrt(Math.max(0,1-y*y));
    const outward=new T.Vector3(Math.cos(a)*r,y,Math.sin(a)*r);
    const volume=loose?.55+.45*Math.cbrt(rand(i+391)):1,position=centers[group].clone().add(new T.Vector3(outward.x*s*.29*volume,outward.y*h*.15*volume,outward.z*s*.26*volume));
    const dir=loose?new T.Vector3(rand(i+611)*2-1,.15+rand(i+19)*1.1,rand(i+711)*2-1).normalize():new T.Vector3(Math.cos(a)*.45,.16+rand(i+19)*.4,Math.sin(a)*.45).normalize();
    const length=.085+rand(i+31)*.055;
    const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),dir).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),(rand(i+47)-.5)*(loose?Math.PI*2:.5)));
    leaves.push({position,quaternion:q,scale:new T.Vector3(length*.9,length*.8,length),color:config.colors[group%config.colors.length]});
  }
  const wood=mergeGeometries(branches,false)!;branches.forEach(g=>g.dispose());if(loose&&config.id==="back-green-tree"){const lower=(y:number)=>y-.22*Math.max(0,Math.min(1,y/(h*.60))),p=wood.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,lower(p.getY(i)));wood.computeVertexNormals();for(const leaf of leaves)leaf.position.y=lower(leaf.position.y);const lowerLeaves=leaves.filter(l=>l.position.y<h*.78);for(let i=0;i<320;i++){const source=lowerLeaves[Math.floor(rand(i+901)*lowerLeaves.length)],position=source.position.clone();position.y=Math.max(h*.45,position.y-.16-rand(i+933)*.09);leaves.push({...source,position,quaternion:source.quaternion.clone(),scale:source.scale.clone()});}}return {wood,leaves,masses};
}
export function foliageMass(){
  const g=new T.SphereGeometry(1,16,10),p=g.attributes.position,colors:number[]=[];
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=1+.065*Math.sin(x*9+y*5)*Math.sin(z*8-x*3);
    p.setXYZ(i,x*r,y*r,z*r);const shade=.78+.22*(y+1)*.5;colors.push(shade,shade,shade*.98);
  }g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();return g;
}
export function roundedLeaf(){
  const g=petalGeometry(true),p=g.attributes.position,uv=g.attributes.uv,half=p.count/2;
  for(let i=0;i<p.count;i++){
    const t=uv.getY(i),u=uv.getX(i)*2-1,w=.35*Math.sqrt(Math.max(0,Math.sin(t*Math.PI)))*(1+.07*Math.sin(t*3*Math.PI));
    p.setXYZ(i,u*w,.055*Math.sin(Math.PI*t)+.03*(1-Math.abs(u))*Math.sin(Math.PI*t)-(i>=half?.025:0),t);
  }g.computeVertexNormals();return g;
}



