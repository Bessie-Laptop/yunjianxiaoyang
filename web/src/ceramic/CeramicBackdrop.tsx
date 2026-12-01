import {useMemo,useEffect,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import * as T from 'three';
import {toWorld} from './config';

type Ridge={v:number;width:number;depth:number;base:number;profile:number[];color:string;foothillFadeHeight?:number};
const ridges:Ridge[]=[
  {v:-10.1,width:5.4,depth:2.4,base:-2.2,profile:[0,.9,1.6,1.8,2.6,2.3,3.5,4.2,4.6,4.3,3.8,3.1,2.4,2.7,1.9,1.3,.8,0],color:'#b2cbd0'},
  {v:-8.4,width:4.9,depth:2.5,base:-1.2,profile:[0,.6,1.1,1.9,2.1,2.7,3.2,3.4,4.1,4.2,3.9,3.2,2.5,2.8,1.9,1.6,.8,0],color:'#7faeb8'},
  {v:-6.9,width:4.6,depth:1.6,base:-.65,profile:[0,.2,.6,.7,.9,.6,.9,1.45,1.2,.7,.85,1.2,1.05,.6,.7,.5,.2,0],color:'#b1bda0'},
];
export function mountainGeometry(config:Ridge,smooth=false,taperShoulders=smooth){
  const curve=new T.CatmullRomCurve3(config.profile.map((h,i)=>new T.Vector3((i/(config.profile.length-1)*2-1)*config.width,config.base+h,0)));
  const p:number[]=[],colors:number[]=[],ix:number[]=[],n=smooth?180:110,rows=smooth?24:8;
  for(let j=0;j<=rows;j++)for(let i=0;i<=n;i++){
    const crest=curve.getPoint(i/n),t=j/rows,weight=Math.pow(Math.sin(t*Math.PI),.7);
    const relief=smooth?0:.02*Math.sin(crest.x*11)*weight;
    const v=config.v+(t-.5)*config.depth,y=config.base+(crest.y-config.base)*weight+relief;
    const shoulder=Math.abs(crest.x)/config.width;
    const taper=taperShoulders?.18*T.MathUtils.smoothstep(shoulder,.58,1)*(1-T.MathUtils.smoothstep(t,0,1)):0;
    const [x,z]=toWorld(crest.x*(1-taper),v);
    p.push(x,y,z);
    const shade=.88+.12*Math.sin(t*Math.PI)+(smooth?0:.045*Math.sin(crest.x*3+t*5));
    const c=new T.Color(config.color).multiplyScalar(shade);c.lerp(new T.Color('#e8ebdc'),(1-weight)*.36);
    const edgePosition=Math.abs(crest.x)/config.width;
    const foothillFade=T.MathUtils.smoothstep(crest.y-config.base,0,config.foothillFadeHeight??(taperShoulders?.48:.8));
    const edgeFade=smooth
      ?T.MathUtils.lerp(1,foothillFade,T.MathUtils.smoothstep(edgePosition,.62,.9))
      :T.MathUtils.clamp((1-edgePosition)*5,0,1);
    const a=Math.min(1,weight*2.0)*edgeFade;colors.push(c.r,c.g,c.b,a);
    if(j<rows&&i<n){const a=j*(n+1)+i;ix.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,4));g.setIndex(ix);g.computeVertexNormals();return g;
}
function fogTexture(){
  const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d')!;
  for(let i=0;i<7;i++){
    const x=45+i*70,y=62+Math.sin(i*2)*7,r=80+Math.sin(i)*25;
    ctx.save();ctx.translate(x,y);ctx.scale(1,.35);
    const g=ctx.createRadialGradient(0,0,3,0,0,r);g.addColorStop(0,'#fffdf3a8');g.addColorStop(.4,'#fffdf37a');g.addColorStop(1,'#fffdf300');ctx.fillStyle=g;ctx.fillRect(-r,-r,r*2,r*2);ctx.restore();
  }
  const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;return texture;
}
function smokeTexture(){
  const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d')!,g=ctx.createRadialGradient(64,64,5,64,64,61);
  g.addColorStop(0,'#fffdf0dc');g.addColorStop(.48,'#fffdf0ad');g.addColorStop(1,'#fffdf000');ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;
}
function DistantKiln({motion}:{motion:boolean}){
  const texture=useMemo(smokeTexture,[]),smoke=useRef<T.Group>(null),time=useRef(0),[x,z]=toWorld(.7,-7.5);
  useFrame((_,dt)=>{
    if(motion)time.current+=Math.min(dt,.08);
    smoke.current?.children.forEach((child,i)=>{
      const t=(time.current*.12+i/7)%1;
      child.position.set(.05+Math.sin(t*4)*.20+t*.35,.63+t*1.42,.02-t*.12);
      child.scale.setScalar(.18+t*.46);((child as T.Sprite).material as T.SpriteMaterial).opacity=Math.sin(t*Math.PI)*.64;
    });
  });
  useEffect(()=>()=>texture.dispose(),[texture]);
  const ridge=ridges[2],t=(.7/ridge.width+1)*.5,profile=new T.CatmullRomCurve3(ridge.profile.map((h,i)=>new T.Vector3((i/(ridge.profile.length-1)*2-1)*ridge.width,ridge.base+h,0)));
  const weight=Math.pow(Math.sin(((-7.5-ridge.v)/ridge.depth+.5)*Math.PI),.7);
  const ground=ridge.base+(profile.getPoint(t).y-ridge.base)*weight+.02*Math.sin(.7*11)*weight;
  return <group position={[x,ground+.012,z]}><mesh position={[0,-.09,0]} scale={[.65,.12,.4]}><sphereGeometry args={[1,12,6]}/><meshBasicMaterial color="#b2bea1"/></mesh>
    <mesh><sphereGeometry args={[.30,12,8,0,Math.PI*2,0,Math.PI/2]}/><meshStandardMaterial color="#a39d88" roughness={1}/></mesh>
    <mesh position={[0,.35,0]}><cylinderGeometry args={[.060,.076,.5,8]}/><meshStandardMaterial color="#929b8b" roughness={1}/></mesh>
    <mesh position={[0,.05,.25]} scale={[1,1.2,1]}><sphereGeometry args={[.09,10,6]}/><meshStandardMaterial color="#626e63" roughness={1}/></mesh>
    <group ref={smoke}>{Array.from({length:7},(_,i)=><sprite key={i}><spriteMaterial map={texture} transparent depthWrite={false} color="#fffdf0"/></sprite>)}</group>
  </group>;
}

export default function CeramicBackdrop({motion}:{motion:boolean}){
  const mountains=useMemo(()=>ridges.map(ridge=>mountainGeometry(ridge)),[]),fog=useMemo(fogTexture,[]);
  useEffect(()=>()=>{mountains.forEach(g=>g.dispose());fog.dispose()},[mountains,fog]);
  return <group name="DistantMountains">
    {mountains.map((g,i)=><mesh key={i} geometry={g}><meshBasicMaterial vertexColors transparent depthWrite={false} side={T.DoubleSide}/></mesh>)}
    {[[-1,-7.2,-.15,10,1.1],[1,-8.3,.35,8,.9],[-.5,-6.3,-.35,8,.9]].map(([u,v,y,w,h],i)=>{const [x,z]=toWorld(u,v);return <sprite key={i} position={[x,y,z]} scale={[w,h,1]}><spriteMaterial map={fog} transparent depthWrite={false} opacity={.78}/></sprite>})}
    <DistantKiln motion={motion}/>
  </group>;
}
