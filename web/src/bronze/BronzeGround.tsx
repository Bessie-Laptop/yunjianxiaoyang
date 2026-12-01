import {useEffect,useMemo} from 'react';
import * as T from 'three';
import {random} from '../landscape/layout';

function stoneTextures(){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=768;
  const ctx=canvas.getContext('2d')!;
  ctx.fillStyle='#85918a';
  ctx.fillRect(0,0,768,768);

  const patina=['#58776c','#6c8a7c','#81988a','#a39a85','#6d766e'];
  for(let i=0;i<150;i++){
    const x=random(i*17+11)*768,y=random(i*19+43)*768;
    const isVerdigris=i%patina.length<3;
    const radius=(25+random(i*23+7)*103)*(isVerdigris?1.20:1);
    const stain=ctx.createRadialGradient(x,y,0,x,y,radius);
    stain.addColorStop(0,patina[i%patina.length]+'8c');
    stain.addColorStop(.35,patina[i%patina.length]+'69');
    stain.addColorStop(.72,patina[i%patina.length]+'25');
    stain.addColorStop(1,patina[i%patina.length]+'00');
    ctx.fillStyle=stain;
    ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
  }

  const bumpCanvas=document.createElement('canvas');
  bumpCanvas.width=bumpCanvas.height=768;
  const bumpCtx=bumpCanvas.getContext('2d')!;
  bumpCtx.fillStyle='#808080';
  bumpCtx.fillRect(0,0,768,768);
  for(let i=0;i<28000;i++){
    const x=random(i*29+39)*768,y=random(i*31+13)*768;
    const size=.65+random(i*37+5)*3.2;
    ctx.fillStyle=i%2?'#d7ddcb34':'#344c432e';
    ctx.fillRect(x,y,size,size*.76);
    bumpCtx.fillStyle=i%2?'#dedede70':'#21212180';
    bumpCtx.fillRect(x,y,size,size*.76);
  }

  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=4;
  const bump=new T.CanvasTexture(bumpCanvas);
  bump.anisotropy=4;
  return {map,bump};
}

export default function BronzeGround(){
  const {map,bump}=useMemo(stoneTextures,[]);
  useEffect(()=>()=>{map.dispose();bump.dispose()},[map,bump]);

  return <mesh name="WeatheredStoneGround" position={[0,0,0]} receiveShadow>
    <boxGeometry args={[11,.07,11]}/>
    <meshStandardMaterial map={map} bumpMap={bump} bumpScale={.09} roughness={.98}/>
  </mesh>;
}
