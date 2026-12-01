export const GOLD_TRIM_RADIUS=.028*1.30;
export const GOLD_TRIM_WIDTH=GOLD_TRIM_RADIUS*2;
export const GOLD_TILE_COLORS=['#cba448','#b88f36','#dbb85f'] as const;
export const GOLD_TILE_ROUGHNESS=.54;
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {random} from './layout';

export function architectureMaps(){
  const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d')!;
  g.fillStyle='#c6cbd0';g.fillRect(0,0,512,512);
  for(let row=0;row<8;row++)for(let col=0;col<4;col++){
    const x=col*128,y=row*64;
    const gr=g.createLinearGradient(x,y,x+128,y);gr.addColorStop(0,'#77838c38');gr.addColorStop(.38,'#f4efe238');gr.addColorStop(.72,'#8d9ca810');gr.addColorStop(1,'#53606c38');g.fillStyle=gr;g.fillRect(x,y,128,64);
    g.fillStyle='#52606a45';g.fillRect(x,y+61,128,3);g.fillStyle='#f6f3dc70';g.fillRect(x,y+58,128,1);
  }
  for(let i=0;i<13000;i++){g.fillStyle=i%2?'#fffde02a':'#4d5d4620';g.fillRect(random(i+7)*512,random(i+61)*512,1,1);}
  const roof=new T.CanvasTexture(c);roof.colorSpace=T.SRGBColorSpace;roof.wrapS=roof.wrapT=T.RepeatWrapping;roof.anisotropy=4;
  const bump=roof.clone();bump.colorSpace=T.NoColorSpace;bump.needsUpdate=true;
  const w=document.createElement('canvas');w.width=128;w.height=512;const h=w.getContext('2d')!;h.fillStyle='#d8c5ae';h.fillRect(0,0,128,512);
  for(let i=0;i<95;i++){h.strokeStyle=i%2?'#f9e4c025':'#734c3425';h.lineWidth=.5+random(i+63);h.beginPath();const x=random(i+19)*128;h.moveTo(x,0);for(let y=0;y<=512;y+=16)h.lineTo(x+Math.sin(y*.02+i)*1.8,y);h.stroke();}
  const wood=new T.CanvasTexture(w);wood.colorSpace=T.SRGBColorSpace;wood.wrapS=wood.wrapT=T.RepeatWrapping;
  const sh=document.createElement('canvas');sh.width=sh.height=256;const d=sh.getContext('2d')!;d.filter='blur(20px)';d.fillStyle='#46513d50';d.fillRect(37,37,182,182);const shadow=new T.CanvasTexture(sh);shadow.colorSpace=T.SRGBColorSpace;
  return {roof,bump,wood,shadow};
}
export type Piece={geometry:T.BufferGeometry;color:string;position?:[number,number,number];rotation?:[number,number,number]};
export function combined(pieces:Piece[]){
  const geometries=pieces.map(({geometry,color,position,rotation})=>{
    const geo=geometry.index?geometry.toNonIndexed():geometry;
    if(geo!==geometry)geometry.dispose();if(rotation)geo.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...rotation)));if(position)geo.translate(...position);
    const c=new T.Color(color),values:number[]=[];for(let i=0;i<geo.attributes.position.count;i++)values.push(c.r,c.g,c.b);geo.setAttribute('color',new T.Float32BufferAttribute(values,3));return geo;
  });
  const g=mergeGeometries(geometries,false)!;geometries.forEach(x=>x.dispose());return g;
}

