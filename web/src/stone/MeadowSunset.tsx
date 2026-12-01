import {useEffect,useMemo} from 'react';
import * as T from 'three';
import {mountainGeometry} from '../ceramic/CeramicBackdrop';
import {toWorld} from '../ceramic/config';

const backdropHalfWidth=11*Math.SQRT1_2;
const ridges=[
  {v:-12.7,width:backdropHalfWidth*.84,depth:2.3,base:-2.2,profile:[0,.55,1.05,1.58,1.35,1.12,1.62,2.12,2.7,3.08,2.4,1.65,.83,0],color:'#b7a0ad'},
  {v:-10.5,width:backdropHalfWidth*.95,depth:3.1,base:-2.4,profile:[0,.8,1.65,2.65,3.6,3.05,2.35,1.8,1.35,2.2,2.7,1.83,.8,0],color:'#687fa9',foothillFadeHeight:.7},
  {v:-8.7,width:backdropHalfWidth,depth:2.3,base:-2.1,profile:[0,.49,.97,1.1,.82,1.49,1.82,1.26,.83,1.35,1.63,1.24,.58,0],color:'#8c8d7d',foothillFadeHeight:.34},
];

const sunU=-4.2;
const lightDirection=new T.Vector3(-.71,.48,-.50).normalize();
const ridgeOffsets=[-.32,.28,0];

function litRidge(ridge:(typeof ridges)[number],index:number){
  const geometry=mountainGeometry(ridge,true,index!==0);
  const offset=ridgeOffsets[index]*Math.SQRT1_2;
  geometry.translate(offset,0,-offset);
  const {position,normal,color}=geometry.attributes;
  const face=new T.Vector3(),shade=new T.Color(),gold=new T.Color('#edb780');
  const distantShadow=new T.Color('#776d89');
  const distantRidge=index===0;
  for(let i=0;i<position.count;i++){
    face.fromBufferAttribute(normal,i);
    if(face.y<0)face.negate();
    const u=(position.getX(i)-position.getZ(i))*Math.SQRT1_2;
    const facing=T.MathUtils.smoothstep(face.dot(lightDirection),-.22,.72);
    const sunlight=Math.exp(-((u-sunU)**2)/76);
    shade.setRGB(color.getX(i),color.getY(i),color.getZ(i));
    if(distantRidge){
      shade.lerp(distantShadow,(1-facing)*.46);
      shade.lerp(gold,sunlight*(.08+facing*.78));
    }else{
      shade.lerp(gold,sunlight*(.14+facing*.48));
    }
    color.setXYZ(i,shade.r,shade.g,shade.b);
    if(index===1){
      const edge=Math.abs(u-ridgeOffsets[index])/ridge.width;
      const cover=1-T.MathUtils.smoothstep(edge,.69,.9);
      color.setW(i,color.getW(i)*cover);
    }
    if(index===2){
      const leftFootFade=T.MathUtils.smoothstep(u/ridge.width,-.96,-.83);
      color.setW(i,color.getW(i)*leftFootFade);
    }
  }
  return geometry;
}

function sunsetTexture(){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  const ctx=canvas.getContext('2d')!;
  const glow=ctx.createRadialGradient(256,256,15,256,256,251);
  glow.addColorStop(0,'rgba(255,235,171,1)');
  glow.addColorStop(.26,'rgba(255,211,137,.73)');
  glow.addColorStop(.61,'rgba(255,180,124,.30)');
  glow.addColorStop(1,'rgba(255,190,155,0)');
  ctx.fillStyle=glow;
  ctx.fillRect(0,0,512,512);
  ctx.beginPath();
  ctx.arc(256,256,42,0,Math.PI*2);
  ctx.fillStyle='#fff4ce';
  ctx.fill();
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;
  return texture;
}

export default function MeadowSunset(){
  const mountains=useMemo(()=>ridges.map(litRidge),[]);
  const sunset=useMemo(sunsetTexture,[]);
  useEffect(()=>()=>{mountains.forEach(geometry=>geometry.dispose());sunset.dispose()},[mountains,sunset]);
  const [x,z]=toWorld(sunU,-14.2);

  return <group name="MeadowSunset">
    <sprite position={[x,-.31,z]} scale={[5.9,5.9,1]} renderOrder={-4}>
      <spriteMaterial map={sunset} transparent depthWrite={false} toneMapped={false}/>
    </sprite>
    {mountains.map((geometry,i)=><mesh key={ridges[i].v} geometry={geometry} renderOrder={-3+i}>
      <meshBasicMaterial vertexColors transparent opacity={i===1?.75:1} depthWrite={false} toneMapped={false}
        side={i===2?T.FrontSide:T.DoubleSide}/>
    </mesh>)}
  </group>;
}
