import {useMemo,useEffect,useRef} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import * as T from 'three';
import {creekRibbon} from './terrainGeometry';
import {creekStart,creekEnd,falls,waterHeight,creekCenter,creekWidth,toWorld} from './config';
import {random} from '../landscape/layout';
import PlantInstances,{type PlantPart} from '../landscape/PlantInstances';

const vertex=`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const fragment=`uniform float time;uniform vec3 deep;uniform vec3 shallow;uniform float falling;varying vec2 vUv;
void main(){
 float edge=abs(vUv.x*2.-1.);vec3 col=mix(deep,shallow,smoothstep(.28,1.,edge)*.66);
 float line=sin(vUv.y*160.-time*1.6+sin(vUv.x*21.+vUv.y*15.)*.9);
 float breakLine=smoothstep(.1,.8,sin(vUv.x*39.+vUv.y*23.));
 float gleam=pow(max(0.,line),20.)*breakLine;
 col=mix(col,vec3(.79,.92,.81),gleam*.24+pow(edge,12.)*.26);
 // Cascade UV.y runs from the lip (0) to the foot (1).
 // Travelling bands therefore move downwards as time increases.
 float lane=sin(vUv.x*69.+sin(vUv.x*23.)*2.);
 float phase=fract(vUv.y*2.6-time*1.35+sin(vUv.x*31.)*.16);
 float streak=smoothstep(.08,.22,phase)*(1.-smoothstep(.43,.77,phase));
 float fine=pow(max(0.,sin(vUv.x*103.+sin(vUv.y*11.-time*8.)*.35)),9.);
 float stream=(.32+.68*smoothstep(-.5,.8,lane))*streak;
 vec3 cascade=mix(deep*.84,vec3(.88,.97,.93),.15+stream*.72+fine*.12);
 float impact=pow(vUv.y,9.)*(.12+.12*sin(time*9.+vUv.x*35.));
 cascade=mix(cascade,vec3(.91,.98,.94),impact);
 col=mix(col,cascade,falling);
 gl_FragColor=vec4(col,.94);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;

function cascadeGeometry(v:number){
  const p:number[]=[],uv:number[]=[],ix:number[]=[],high=waterHeight(v-.01),low=waterHeight(v+.01),n=32,rows=12;
  for(let j=0;j<=rows;j++)for(let i=0;i<=n;i++){
    const t=j/rows,u=i/n*2-1,depth=v-.012+.16*t+.04*Math.sin(t*Math.PI);
    const [x,z]=toWorld(creekCenter(v)+u*creekWidth(v)*.985,depth);
    p.push(x,high*(1-t)+low*t+.015*Math.sin(t*Math.PI),z);uv.push(i/n,t);
    if(j<rows&&i<n){const a=j*(n+1)+i;ix.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g;
}

export default function CeramicWater({motion}:{motion:boolean}){
  const materials=useRef<T.ShaderMaterial[]>([]),{invalidate}=useThree();
  const geometries=useMemo(()=>{
    const edges=[creekStart,...falls,creekEnd];
    return {pools:edges.slice(0,-1).map((from,i)=>creekRibbon(from,edges[i+1]+(i<2?.02:0),waterHeight(from+.01))),falls:falls.map(cascadeGeometry)};
  },[]);
  const uniforms=useMemo(()=>[0,0,0,1,1].map(falling=>({time:{value:0},falling:{value:falling},deep:{value:new T.Color('#6ec4be')},shallow:{value:new T.Color('#c3d9b0')}})),[]);
  const foam=useMemo(()=>{
    const items:PlantPart[]=[];
    falls.forEach((v,k)=>{for(let i=0;i<22;i++){
      const u=(random(k*91+i)*2-1)*creekWidth(v)*.86,depth=v+.14+random(i+79)*.19,[x,z]=toWorld(creekCenter(v)+u,depth);
      items.push({position:new T.Vector3(x,waterHeight(v+.01)+.008,z),quaternion:new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI/4),scale:new T.Vector3(.035+random(i+17)*.07,.008,.018+random(i+47)*.045),color:'#e0eee0'});
    }});return items;
  },[]),bubble=useMemo(()=>new T.SphereGeometry(1,10,5),[]);
  useEffect(()=>{if(!motion)return;const timer=setInterval(invalidate,1000/24);return()=>clearInterval(timer)},[motion,invalidate]);
  useFrame((_,dt)=>{if(motion)materials.current.forEach(m=>{if(m)m.uniforms.time.value+=Math.min(dt,.08)})});
  useEffect(()=>()=>{[...geometries.pools,...geometries.falls].forEach(g=>g.dispose());bubble.dispose()},[geometries,bubble]);
  return <group>
    {[...geometries.pools,...geometries.falls].map((g,i)=><mesh key={i} geometry={g}><shaderMaterial ref={m=>{if(m)materials.current[i]=m}} uniforms={uniforms[i]} vertexShader={vertex} fragmentShader={fragment} transparent side={T.DoubleSide}/></mesh>)}
    <PlantInstances geometry={bubble} items={foam} roughness={.62}/>
  </group>;
}
