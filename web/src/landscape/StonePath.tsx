import {useEffect,useMemo} from 'react';
import * as T from 'three';
import type {BaseConfig,PathConfig} from './config';
import {random} from './layout';
import {pathGeometry} from './pathGeometry';

export function surfaceMaps(){
  const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d')!;
  g.fillStyle='#d9d5c7';g.fillRect(0,0,512,512);
  for(let i=0;i<90;i++){
    const x=random(i+31)*512,y=random(i+87)*512,r=12+random(i+127)*60,gr=g.createRadialGradient(x,y,0,x,y,r);
    gr.addColorStop(0,i%2?'#fff8e740':'#857c6522');gr.addColorStop(1,'#d9d5c700');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2);
  }
  for(let i=0;i<18000;i++){g.fillStyle=i%2?'#fff9e85a':'#79746430';const r=.4+random(i+173)*1.3;g.fillRect(random(i+211)*512,random(i+347)*512,r,r);}
  for(let i=0;i<7;i++){
    g.beginPath();const y=random(i+491)*512;g.moveTo(0,y);
    for(let x=0;x<=512;x+=8)g.lineTo(x,y+Math.sin(x*.013+i)*7+Math.sin(x*.04)*1.2);
    g.strokeStyle='#8b826528';g.lineWidth=.6;g.stroke();
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(.9,.9);map.anisotropy=4;
  const bump=map.clone();bump.colorSpace=T.NoColorSpace;bump.needsUpdate=true;return {map,bump};
}
export default function StonePath({config,groundY,base}:{config:PathConfig;groundY:number;base?:BaseConfig}){
  const geometry=useMemo(()=>pathGeometry(config,groundY,base),[config,groundY,base]),maps=useMemo(surfaceMaps,[]);
  const vergeUniforms=useMemo(()=>({tint:{value:new T.Color(config.vergeColor)}}),[config.vergeColor]);
  useEffect(()=>()=>{geometry.stones.dispose();geometry.bed.dispose();geometry.verge.dispose();},[geometry]);
  useEffect(()=>()=>{maps.map.dispose();maps.bump.dispose();},[maps]);
  return <group>
    <mesh geometry={geometry.verge}><shaderMaterial transparent depthWrite={false} uniforms={vergeUniforms}
      vertexShader={'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'}
      fragmentShader={'uniform vec3 tint;varying vec2 vUv;void main(){float edge=abs(vUv.y*2.-1.);float fleck=.78+.22*sin(vUv.x*321.+sin(vUv.y*83.));float alpha=(1.-smoothstep(.65,1.,edge))*fleck*.8;gl_FragColor=vec4(tint,alpha);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}/></mesh>
    <mesh geometry={geometry.bed} receiveShadow><meshStandardMaterial color={config.jointColor} roughness={1}/></mesh>
    <mesh geometry={geometry.stones} receiveShadow><meshStandardMaterial vertexColors map={maps.map} bumpMap={maps.bump} bumpScale={.009} roughness={.94}/></mesh>
  </group>;
}
