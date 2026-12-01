import {useEffect,useMemo,useRef} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import * as T from 'three';

import type {LakeConfig} from './landscape/config';
import {lakePoint,lakeUV,random} from './landscape/layout';
import {SHORE_SEGMENTS as SEG} from './landscape/ground';
import Grass,{type GrassBlade} from './landscape/Grass';

function basinGeometry(config:LakeConfig,groundY:number){
  const slope=(config.openingScale-1)/.15;
  const rings:[number,number,string][]=[[config.openingScale,groundY,config.bankColors[0]],[1+.105*slope,groundY-config.depth*.124,config.bankColors[1]],[1+.06*slope,groundY-config.depth*.38,config.bankColors[2]],[1+.015*slope,groundY-config.depth*.82,config.bankColors[3]],[.96,groundY-config.depth*1.5,config.bankColors[4]],[.7,groundY-config.depth*2.36,config.bankColors[5]],[0,groundY-config.depth*2.67,config.bankColors[6]]];
  const p:number[]=[],uv:number[]=[],colors:number[]=[],idx:number[]=[];
  rings.forEach(([r,y,color],j)=>{for(let i=0;i<=SEG;i++){
    const [x,z]=lakePoint(config,i/SEG,r),c=new T.Color(color).multiplyScalar(.95+random(i*3+j+config.seed)*.1);p.push(x,y,z);uv.push(x*.8,z*.8);colors.push(c.r,c.g,c.b);
    if(j<rings.length-1&&i<SEG){const k=j*(SEG+1)+i;idx.push(k,k+SEG+1,k+1,k+1,k+SEG+1,k+SEG+2);}
  }});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
function waterGeometry(config:LakeConfig,groundY:number){
  const p:number[]=[config.position[0],groundY-config.depth,config.position[1]],uv:number[]=[.5,.5],idx:number[]=[];
  for(let i=0;i<=SEG;i++){const [x,z]=lakePoint(config,i/SEG);p.push(x,groundY-config.depth,z);uv.push(...lakeUV(config,x,z));if(i<SEG)idx.push(0,i+2,i+1);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
}
function textures(){
  const rand=random;
  const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d')!;g.fillStyle='#b3ad98';g.fillRect(0,0,512,512);
  for(let i=0;i<95;i++){const x=rand(i+2)*512,y=rand(i+203)*512,r=8+rand(i+591)*65,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,i%2?'#f3e8c940':'#6e756338');gr.addColorStop(1,'#b3ad9800');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2);}
  for(let i=0;i<11000;i++){g.fillStyle=i%2?'#f5edce35':'#504e3b25';const s=.5+rand(i+193)*1.5;g.fillRect(rand(i+3)*512,rand(i+99)*512,s,s);}
  for(let j=0;j<8;j++){g.beginPath();g.moveTo(0,rand(j+119)*512);for(let x=0;x<=512;x+=16)g.lineTo(x,j*65+Math.sin(x*.018+j)*13);g.strokeStyle='#565e4930';g.lineWidth=.7;g.stroke();}
  const stone=new T.CanvasTexture(c);stone.colorSpace=T.SRGBColorSpace;stone.wrapS=stone.wrapT=T.RepeatWrapping;stone.anisotropy=4;
  const bump=new T.CanvasTexture(c);bump.wrapS=bump.wrapT=T.RepeatWrapping;
  const s=document.createElement('canvas');s.width=s.height=128;const h=s.getContext('2d')!,gr=h.createRadialGradient(64,64,4,64,64,61);gr.addColorStop(0,'#384b3290');gr.addColorStop(.4,'#384b3250');gr.addColorStop(1,'#384b3200');h.fillStyle=gr;h.fillRect(0,0,128,128);const shadow=new T.CanvasTexture(s);shadow.colorSpace=T.SRGBColorSpace;
  return {stone,bump,shadow};
}
function shoreStone(){
  const g=new T.SphereGeometry(1,22,14),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=1+.09*Math.sin(x*7+z*4)*Math.cos(y*6-z*3);p.setXYZ(i,x*n,Math.max(-.65,y*n),z*n);}
  g.computeVertexNormals();return g;
}
export const waterFragment=/*glsl*/`
uniform float time;
uniform vec3 shoreShape;
uniform vec3 deepColor;
uniform vec3 middleColor;
uniform vec3 shallowColor;
varying vec2 vUv;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),f.x),f.y);}
void main(){
  vec2 p=(vUv-.5)*2.3;float a=atan(p.y,p.x);
  float outline=1.+shoreShape.x*sin(a*3.+.5)+shoreShape.y*cos(a*5.-1.)+shoreShape.z*sin(a*9.);
  float r=length(p)/outline;
  vec3 col=mix(deepColor,middleColor,smoothstep(.08,.77,r));
  col=mix(col,shallowColor,smoothstep(.68,1.,r)*.9);
  float n=noise(p*4.);col+=vec3(.025,.045,.027)*(n-.5);
  vec2 q=p*17.;q+=vec2(sin(q.y*.4+time*.35),cos(q.x*.35-time*.28))*.9;
  float caustic=pow(1.-abs(sin(q.x+sin(q.y*.8))*cos(q.y+cos(q.x*.6))),18.);
  col+=vec3(.22,.28,.17)*caustic*.28*smoothstep(.18,.85,r);
  float ripple=pow(.5+.5*sin(p.y*78.+sin(p.x*19.+time*.3)*1.2-time*.65),20.);
  col+=vec3(.23,.29,.22)*ripple*.14;
  float glint=pow(max(0.,sin(p.x*67.+time*.3)*sin(p.y*91.-time*.4)),36.);
  col+=vec3(.65,.64,.43)*glint*.35;
  // Thin wet edge, without a bright opaque foam ring.
  col=mix(col,vec3(.24,.40,.30),smoothstep(.965,1.04,r)*.35);
  gl_FragColor=vec4(col,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;


function shoreGrass(config:LakeConfig,groundY:number,bounds?:[number,number]):GrassBlade[]{
  const style=config.grass,blades:GrassBlade[]=[],rand=(n:number)=>random(n+style.seed);
  for(let clump=0;clump<style.clumps;clump++){
    const t=rand(clump+1001),a=t*Math.PI*2,back=Math.sin(a)<-.1;
    const [cx,cz]=lakePoint(config,t,config.openingScale+.04+rand(clump+1051)*(back?.27:.16));
    if(!back&&rand(clump+1067)>.63)continue;
    const [minHeight,maxHeight]=back?style.height:style.frontHeight;
    for(let j=0;j<style.bladesPerClump;j++){
      const n=clump*style.bladesPerClump+j,height=minHeight+rand(n+1201)*(maxHeight-minHeight),spread=rand(n+1231)*style.spread,theta=rand(n+1249)*Math.PI*2;
      const x=cx+Math.cos(theta)*spread,z=cz+Math.sin(theta)*spread;
      if(bounds&&(Math.abs(x)>bounds[0]||Math.abs(z)>bounds[1]))continue;
      blades.push({position:[x,groundY+.001,z],
        yaw:rand(n+1281)*Math.PI*2,height,width:style.width[0]+rand(n+1321)*(style.width[1]-style.width[0]),
        lean:(rand(n+1301)-.5)*.3,color:style.colors[clump%style.colors.length]});
    }
  }return blades;
}

export default function Lakeside({config,groundY,motion=false,bounds}:{config:LakeConfig;groundY:number;motion?:boolean;bounds?:[number,number]}){
  const rand=(n:number)=>random(n+config.seed);
  const maps=useMemo(textures,[]),basin=useMemo(()=>basinGeometry(config,groundY),[config,groundY]),water=useMemo(()=>waterGeometry(config,groundY),[config,groundY]),stoneGeo=useMemo(shoreStone,[]);
  const stoneCount=config.stones.groups.reduce((n,g)=>n+g.count,0);
  const stones=useRef<T.InstancedMesh>(null),pebbles=useRef<T.InstancedMesh>(null),shadows=useRef<T.InstancedMesh>(null),moss=useRef<T.InstancedMesh>(null),mat=useRef<T.ShaderMaterial>(null);
  const uniforms=useMemo(()=>({time:{value:0},shoreShape:{value:new T.Vector3(...config.shoreline)},deepColor:{value:new T.Vector3(...config.water.deep)},middleColor:{value:new T.Vector3(...config.water.middle)},shallowColor:{value:new T.Vector3(...config.water.shallow)}}),[config]),{invalidate}=useThree();
  useEffect(()=>{if(!motion)return;const timer=window.setInterval(invalidate,1000/24);return()=>clearInterval(timer);},[motion,invalidate]);
  useFrame((_,dt)=>{if(motion&&mat.current)mat.current.uniforms.time.value+=Math.min(dt,.08)*config.water.speed;});
  useEffect(()=>{
    const o=new T.Object3D(),color=new T.Color();
    // Asymmetrical groups, with deliberate openings along the sandy foreground.
    const groups=config.stones.groups;let k=0;
    groups.forEach(({t,count:n,size})=>{for(let j=0;j<n;j++){
      const a=t+(j-(n-1)/2)*.027,[x,z]=lakePoint(config,a,1+(config.openingScale-1)*(.5+rand(k+7)*.2)),r=size*(.65+rand(k+31)*1.1),height=r*(.55+rand(k+47)*.6);
      o.position.set(x,groundY+height*.45-.029,z);o.rotation.set((rand(k+83)-.5)*.35,k*1.79,(rand(k+97)-.5)*.28);o.scale.set(r,height,r*(.65+rand(k+53)*.4));o.updateMatrix();stones.current!.setMatrixAt(k,o.matrix);stones.current!.setColorAt(k,color.set(config.stones.colors[k%config.stones.colors.length]));
      o.position.set(x,groundY+.004,z);o.rotation.set(-Math.PI/2,0,0);o.scale.set(r*3,r*2.5,1);o.updateMatrix();shadows.current!.setMatrixAt(k,o.matrix);k++;
    }});stones.current!.count=k;shadows.current!.count=k;
    for(let i=0;i<config.stones.pebbles;i++){
      const t=rand(i+391),[x,z]=lakePoint(config,t,1+(config.openingScale-1)*(.17+rand(i+411)*.6)),r=.012+rand(i+431)*.035;
      o.position.set(x,groundY-.03+rand(i+451)*.025,z);o.rotation.set(i*.7,i*1.9,i*.9);o.scale.set(r,r*.48,r*.8);o.updateMatrix();pebbles.current!.setMatrixAt(i,o.matrix);pebbles.current!.setColorAt(i,color.set(['#c6be9a','#a5a886','#d4caab','#858c70'][i%4]));
    }
    for(let i=0;i<config.stones.moss;i++){
      const t=.48+rand(i+1601)*.46,[x,z]=lakePoint(config,t,config.openingScale-.06+rand(i+1619)*.1),r=.035+rand(i+1631)*.065;
      o.position.set(x,groundY-.004+rand(i+1651)*.04,z);o.rotation.set(i*.7,i*.3,i*.5);o.scale.set(r,.018+rand(i+1671)*.03,r*.7);o.updateMatrix();moss.current!.setMatrixAt(i,o.matrix);moss.current!.setColorAt(i,color.set(['#7b8c4f','#5f7948','#96a164'][i%3]));
    }
    for(const m of [stones.current,pebbles.current,shadows.current,moss.current]){m!.instanceMatrix.needsUpdate=true;if(m!.instanceColor)m!.instanceColor.needsUpdate=true;m!.computeBoundingSphere();}
  },[config,groundY,stoneCount]);
  const blades=useMemo(()=>shoreGrass(config,groundY,bounds),[config,groundY,bounds]);
  useEffect(()=>()=>Object.values(maps).forEach(t=>t.dispose()),[maps]);
  useEffect(()=>()=>{basin.dispose();water.dispose();},[basin,water]);
  useEffect(()=>()=>stoneGeo.dispose(),[stoneGeo]);
  return <group>
    <mesh geometry={basin}><meshStandardMaterial vertexColors map={maps.stone} bumpMap={maps.bump} bumpScale={.009} roughness={.95}/></mesh>
    <mesh geometry={water} position={[0,.002,0]} receiveShadow><shadowMaterial transparent opacity={.24} depthWrite={false}/></mesh><mesh geometry={water}><shaderMaterial ref={mat} uniforms={uniforms} vertexShader={'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'} fragmentShader={waterFragment}/></mesh>
    <instancedMesh key={`shadows-${stoneCount}`} ref={shadows} args={[undefined,undefined,stoneCount]} renderOrder={1}><planeGeometry args={[1,1]}/><meshBasicMaterial map={maps.shadow} transparent depthWrite={false} polygonOffset polygonOffsetFactor={-1}/></instancedMesh>
    <instancedMesh key={`stones-${stoneCount}`} ref={stones} args={[stoneGeo,undefined,stoneCount]}><meshStandardMaterial map={maps.stone} bumpMap={maps.bump} bumpScale={.018} roughness={.91}/></instancedMesh>
    <instancedMesh key={`pebbles-${config.stones.pebbles}`} ref={pebbles} args={[stoneGeo,undefined,config.stones.pebbles]}><meshStandardMaterial roughness={.9}/></instancedMesh>
    <Grass blades={blades}/>
    <instancedMesh key={`moss-${config.stones.moss}`} ref={moss} args={[undefined,undefined,config.stones.moss]}><icosahedronGeometry args={[1,1]}/><meshStandardMaterial roughness={1}/></instancedMesh>
  </group>;
}

