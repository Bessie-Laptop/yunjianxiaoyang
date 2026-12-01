import {useMemo,useEffect} from 'react';
import * as T from 'three';
import type {LandscapeConfig,PathConfig} from './config';
import {lawnWithOpenings} from './ground';
import PathRailings from './PathRailings';
import {pathCurve} from './pathGeometry';
const rail=(id:string,points:[number,number][]):PathConfig=>({id,points,width:.02,columns:1,stoneLength:.4,gap:0,thickness:.02,bevel:0,seed:0,colors:[],jointColor:'#ccc',vergeColor:'#ccc'});
const borders=[
 rail('rear-curved-border',[[-3.85,-2.4],[-3.0,-2.65],[-2.15,-3.05],[-1.45,-3.85]]),
 rail('left-flower-border',[[-.55,4],[-.95,2.8],[-1.7,2.05],[-4,1.6]]),
 rail('pond-flower-border',[[2.8,4],[2.35,2.6],[1.75,1.4],[.12,.65],[-.65,-.35],[-.55,-1.8],[.05,-3.7]])
];
export default function GardenBorders({config}:{config:LandscapeConfig}){
 const mask=useMemo(()=>{
  const c=document.createElement('canvas');c.width=c.height=2048;const g=c.getContext('2d')!;
  g.fillStyle='black';g.fillRect(0,0,2048,2048);g.fillStyle='white';
  const draw=(points:[number,number][])=>{g.beginPath();points.forEach(([x,z],i)=>{const u=(x/8+.5)*2048,v=(z/8+.5)*2048;i?g.lineTo(u,v):g.moveTo(u,v)});g.closePath();g.fill();};
  const sample=(i:number)=>pathCurve(borders[i]).getPoints(240).map(p=>[p.x,p.z] as [number,number]);
  draw([...sample(0),[-4,-4]]);
  draw([...sample(1),[-4,4]]);
  draw([...sample(2),[4,-4],[4,4]]);
  const t=new T.CanvasTexture(c);t.flipY=false;return t;
 },[]);
 useEffect(()=>()=>mask.dispose(),[mask]);
 const ground=useMemo(()=>lawnWithOpenings(config.base,config.lakes),[config.base,config.lakes]);
 useEffect(()=>()=>ground.dispose(),[ground]);
 return <group>
  <mesh geometry={ground} position={[0,.006,0]} receiveShadow>
   <shaderMaterial uniforms={{grassMask:{value:mask},grassColor:{value:new T.Color(config.base.colors.sod)}}} transparent depthWrite={false} vertexShader={'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'} fragmentShader={`varying vec2 p;
   uniform sampler2D grassMask; uniform vec3 grassColor;
   void main(){float a=texture2D(grassMask,p/8.+.5).r;if(a<.5)discard;
   float grain=fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);vec3 color=grassColor*(.97+.06*grain);gl_FragColor=vec4(color,a);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   }`}/>
  </mesh>
  {borders.map(border=><PathRailings key={border.id} config={border} base={config.base} groundY={config.base.groundY} gold="#d2aa53" single/>)}
 </group>;
}
