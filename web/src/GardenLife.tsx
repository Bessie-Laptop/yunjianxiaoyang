import {useMemo,useRef,useEffect,useState} from 'react';
import {useFrame} from '@react-three/fiber';
import {Html} from '@react-three/drei';
import * as T from 'three';
export const pads=[[1.65,1.7],[2.5,1.8],[2.75,.95],[1.9,.65]];
export function GroundTexture(){
  const texture=useMemo(()=>{
    const size=1024,c=document.createElement('canvas');c.width=c.height=size;
    const g=c.getContext('2d')!;
    g.fillStyle='#93b169';g.fillRect(0,0,size,size);
    let seed=7;const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647;};
    for(let i=0;i<54;i++){
      const x=rand()*size,y=rand()*size,r=55+rand()*165;
      const grad=g.createRadialGradient(x,y,0,x,y,r);
      const tone=i%3===0?'#6d8a46':'#a9c176';
      grad.addColorStop(0,tone+'5a');grad.addColorStop(1,tone+'00');
      g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2);
    }
    for(let i=0;i<26000;i++){
      g.fillStyle=['#5c7a3c40','#c3d88e45','#7c9a5238'][i%3];
      g.fillRect(rand()*size,rand()*size,1+i%2,1+i%3);
    }
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
    t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2.5,2.5);t.anisotropy=8;
    return t;
  },[]);
  useEffect(()=>()=>texture.dispose(),[texture]);
  return <mesh rotation={[-Math.PI/2,0,0]} position={[0,.003,0]} receiveShadow><planeGeometry args={[8.2,8.2]}/><meshStandardMaterial map={texture} bumpMap={texture} bumpScale={.012} roughness={1}/></mesh>
}
// 浮岛台基：沉积岩层理 + 砌缝 + 裂纹的程序化贴图（同时用作颜色与凹凸）
function useStoneTexture(){
  const texture=useMemo(()=>{
    const w=1024,h=512,c=document.createElement('canvas');c.width=w;c.height=h;
    const g=c.getContext('2d')!;
    let seed=19;const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647;};
    g.fillStyle='#f2efe3';g.fillRect(0,0,w,h);
    // 水平岩层
    for(let y=0;y<h;){
      const band=6+rand()*22;
      g.fillStyle=['#efece0','#e6e2d2','#f7f4e8','#ddd8c6','#eae6d8'][Math.floor(rand()*5)];
      g.fillRect(0,y,w,band);
      g.fillStyle='rgba(96,88,68,.14)';g.fillRect(0,y+band-1.2,w,1.2);
      y+=band;
    }
    // 竖向砌缝
    g.strokeStyle='rgba(92,84,64,.18)';g.lineWidth=1.3;
    for(let row=0;row<9;row++){
      const ry=row*(h/9);
      g.beginPath();g.moveTo(0,ry);g.lineTo(w,ry);g.stroke();
      for(let i=0;i<7;i++){
        const x=rand()*w;
        g.beginPath();g.moveTo(x,ry);g.lineTo(x+(rand()-.5)*12,ry+h/9);g.stroke();
      }
    }
    // 颗粒噪点
    for(let i=0;i<9000;i++){
      g.fillStyle=rand()>.5?'rgba(255,255,255,.14)':'rgba(72,64,48,.11)';
      const s=1+rand()*2.2;
      g.fillRect(rand()*w,rand()*h,s,s);
    }
    // 裂纹
    for(let k=0;k<16;k++){
      let x=rand()*w,y=rand()*h;
      g.strokeStyle='rgba(78,70,54,.26)';g.lineWidth=.7+rand();
      g.beginPath();g.moveTo(x,y);
      for(let s=0;s<8;s++){x+=(rand()-.5)*44;y+=(rand()-.35)*20;g.lineTo(x,y);}
      g.stroke();
    }
    const t=new T.CanvasTexture(c);
    t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;
    t.repeat.set(2,1);t.anisotropy=8;
    return t;
  },[]);
  useEffect(()=>()=>texture.dispose(),[texture]);
  return texture;
}
// 浮岛底部投射在背景上的柔和阴影，制造"整块悬浮"的接地感
function IslandShadow(){
  const texture=useMemo(()=>{
    const s=256,c=document.createElement('canvas');c.width=c.height=s;
    const g=c.getContext('2d')!;
    g.filter='blur(22px)';
    g.fillStyle='rgba(62,56,40,.42)';
    g.fillRect(46,46,166,166);
    g.filter='blur(9px)';
    g.fillStyle='rgba(52,46,32,.30)';
    g.fillRect(72,72,116,116);
    g.filter='none';
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
    return t;
  },[]);
  useEffect(()=>()=>texture.dispose(),[texture]);
  return <mesh rotation={[-Math.PI/2,0,0]} position={[.55,-2.36,-.5]} raycast={()=>null}>
    <planeGeometry args={[14,14]}/>
    <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false}/>
  </mesh>;
}
// 分层岩石台基：草沿 → 切石台沿 → 表土 → 砂岩层（带凹缝）→ 收口，配苔藓与碎石过渡
export function IslandBase(){
  const stone=useStoneTexture();
  // [中心Y, 高度, 边长, 颜色, 是否使用石纹]
  const layers:[number,number,number,string,boolean][]=[
    [-.075,.15,8.44,'#7a8f53',false], // 草皮压边
    [-.19,.08,8.60,'#cfc7ad',true],   // 切石台沿
    [-.30,.14,8.46,'#8a7856',false],  // 表土
    [-.58,.42,8.36,'#c9c1a7',true],   // 砂岩（暖）
    [-1.02,.46,8.16,'#b6ae94',true],  // 砂岩（冷）
    [-1.46,.42,7.94,'#a29a80',true],
    [-1.84,.34,7.68,'#8f8871',true],
    [-2.06,.10,7.40,'#736d5b',true],  // 底沿收口
  ];
  return <group>
    <IslandShadow/>
    {layers.map(([y,h,s,c,tex],i)=><mesh key={i} position={[0,y,0]} receiveShadow>
      <boxGeometry args={[s,h,s]}/>
      {tex
        ? <meshStandardMaterial color={c} map={stone} bumpMap={stone} bumpScale={.03} roughness={.96}/>
        : <meshStandardMaterial color={c} roughness={1}/>}
    </mesh>)}
    {/* 层间凹缝：暗色内缩薄条，形成真实的沉积层阴影线 */}
    {[[-.37,8.30],[-.795,8.10],[-1.245,7.88],[-1.67,7.62]].map(([y,s],i)=><mesh key={'seam'+i} position={[0,y,0]}>
      <boxGeometry args={[s,.035,s]}/>
      <meshStandardMaterial color="#6d6753" roughness={1}/>
    </mesh>)}
    {/* 侧壁碎石，打破平直轮廓 */}
    {Array.from({length:22},(_,i)=>{
      const side=i%4,u=((i*.37)%1)*2-1,half=4.12;
      const x=side<2?u*half:(side===2?half:-half);
      const z=side<2?(side===0?half:-half):u*half;
      return <mesh key={'rock'+i} position={[x,-.95-(i%3)*.26,z]} rotation={[i*.7,i*1.3,i*.4]} scale={[.2+(i%3)*.05,.14+(i%4)*.04,.12]} receiveShadow>
        <dodecahedronGeometry args={[1,0]}/>
        <meshStandardMaterial color={['#b9b19a','#a59d86','#c4bca4'][i%3]} roughness={1} flatShading/>
      </mesh>;
    })}
    {/* 草沿苔藓 + 落石过渡，掩盖草地与石台的硬接缝 */}
    {Array.from({length:44},(_,i)=>{
      const side=i%4,u=((i*.29)%1)*2-1,half=i%3===0?4.26:4.19;
      const x=side<2?u*half:(side===2?half:-half);
      const z=side<2?(side===0?half:-half):u*half;
      const moss=i%3!==0;
      return <mesh key={'edge'+i} position={[x,moss?-.13-(i%3)*.03:-.29-(i%2)*.05,z]}
        rotation={[i*.9,i*1.7,i*.5]} scale={moss?[.18,.1,.14]:[.055,.04,.05]}>
        <dodecahedronGeometry args={[1,0]}/>
        <meshStandardMaterial color={moss?['#5f7d3f','#77964c','#516c36'][i%3]:['#a9a291','#948d7c'][i%2]} roughness={1} flatShading/>
      </mesh>;
    })}
  </group>;
}
const hash=(n:number)=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s);};
export function Meadow(){
  const mesh=useRef<T.InstancedMesh>(null);const shader=useRef<any>(null);
  const geo=useMemo(()=>{
    const g=new T.BufferGeometry(),w=.017,h=.112;
    g.setAttribute('position',new T.Float32BufferAttribute([-w,0,0,w,0,0,-w*.72,h*.55,.003,w*.72,h*.55,.003,0,h,.012],3));
    g.setIndex([0,1,3,0,3,2,2,3,4]);g.computeVertexNormals();return g;
  },[]);
  useEffect(()=>{
    if(!mesh.current)return;let count=0;const o=new T.Object3D(),color=new T.Color();
    for(let i=0;i<9000;i++){
      const x=(hash(i*1.377+.31)*2-1)*3.86,z=(hash(i*2.713+.77)*2-1)*3.86;
      if(Math.hypot(x-2.1,z-1.25)<1.46)continue;
      if(x<-.25&&z<-.05)continue;
      if(z<-1.65&&x<3.05)continue;
      const pathX=z>2?-.2:z>1?-.7:-1.5;
      if(z>0&&Math.abs(x-pathX)<.6)continue;
      if(hash(i*3.91)<.1)continue;
      const s=.5+hash(i*4.37)*.62;
      o.position.set(x,.004,z);
      o.rotation.set(0,hash(i*5.1)*Math.PI,(hash(i*6.7)-.5)*.42);
      o.scale.set(.85+hash(i*7.3)*.45,s,s);o.updateMatrix();
      mesh.current.setMatrixAt(count,o.matrix);
      mesh.current.setColorAt(count,color.setHSL(.19+hash(i*8.1)*.045,.4+hash(i*9.3)*.18,.4+hash(i*10.7)*.17));
      count++;
    }
    mesh.current.count=count;mesh.current.instanceMatrix.needsUpdate=true;
    if(mesh.current.instanceColor)mesh.current.instanceColor.needsUpdate=true;
  },[]);
  useFrame(({clock})=>{if(shader.current)shader.current.uniforms.time.value=clock.elapsedTime});
  return <instancedMesh ref={mesh} args={[geo,undefined,9000]} receiveShadow frustumCulled={false}><meshStandardMaterial color="#ffffff" side={T.DoubleSide} roughness={1} onBeforeCompile={s=>{s.uniforms.time={value:0};s.vertexShader='uniform float time;\n'+s.vertexShader;s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.x += sin(time*1.1+instanceMatrix[3].x*1.9+instanceMatrix[3].z*1.4)*position.y*.42;');shader.current=s;}}/></instancedMesh>
}
function Cloud({phase}:{phase:number}){const ref=useRef<T.Group>(null);useFrame(({clock})=>{if(ref.current)ref.current.position.set(Math.sin(clock.elapsedTime*.025+phase)*4.6,4.3+phase*.12,-3.2+Math.cos(phase)*.7)});return <group ref={ref} raycast={()=>null}>{Array.from({length:6},(_,i)=><mesh key={i} position={[(i-2.5)*.27,Math.sin(i*.8)*.12,Math.cos(i)*.1]} scale={[.5,.2,.28]}><sphereGeometry args={[1,12,8]}/><meshStandardMaterial color="#fffaf1" transparent opacity={.68} depthWrite={false} roughness={1}/></mesh>)}</group>}
function Bird({phase}:{phase:number}){const ref=useRef<T.Group>(null),wings=useRef<T.Group>(null);useFrame(({clock})=>{const t=clock.elapsedTime*.12+phase;if(ref.current){ref.current.position.set(Math.sin(t)*3.7,3.6+Math.sin(t*2)*.17,Math.cos(t)*2.7);ref.current.rotation.y=-t;}wings.current?.children.forEach((w,i)=>w.rotation.z=(i?1:-1)*(.25+Math.sin(clock.elapsedTime*4+phase)*.5));});return <group ref={ref} scale={.7}><mesh scale={[.07,.055,.22]}><sphereGeometry args={[1,8,6]}/><meshStandardMaterial color="#777d70"/></mesh><group ref={wings}>{[-1,1].map(s=><group key={s}><mesh position={[s*.18,0,0]} scale={[.25,.024,.1]} rotation={[0,s*.3,0]}><sphereGeometry args={[1,7,4]}/><meshStandardMaterial color="#7d8579"/></mesh></group>)}</group></group>}
export function SkyLife(){return <group><Cloud phase={0}/><Cloud phase={2}/><Bird phase={0}/><Bird phase={1.7}/></group>}
function Frog({signal,onHop}:{signal:number,onHop:()=>void}){const ref=useRef<T.Group>(null);const current=useRef(0),elapsed=useRef(1),from=useRef(pads[0]),to=useRef(pads[0]),first=useRef(true);const [hover,setHover]=useState(false);useEffect(()=>{if(first.current){first.current=false;return;}if(elapsed.current<.85)return;from.current=pads[current.current];current.current=(current.current+1)%pads.length;to.current=pads[current.current];elapsed.current=0;},[signal]);useFrame((_,dt)=>{if(!ref.current)return;elapsed.current=Math.min(.85,elapsed.current+dt);const t=elapsed.current/.85,e=t*t*(3-2*t);ref.current.position.set(T.MathUtils.lerp(from.current[0],to.current[0],e),.09+Math.sin(t*Math.PI)*.6,T.MathUtils.lerp(from.current[1],to.current[1],e));ref.current.rotation.y=Math.atan2(to.current[0]-from.current[0],to.current[1]-from.current[1]);ref.current.scale.set(1,1+Math.sin(t*Math.PI)*.15,1);});return <group ref={ref} onPointerDown={e=>e.stopPropagation()} onPointerUp={e=>{e.stopPropagation();onHop();}} onPointerOver={e=>{e.stopPropagation();setHover(true)}} onPointerOut={()=>setHover(false)}><mesh><sphereGeometry args={[.26,12,8]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/></mesh><mesh position={[0,.075,0]} scale={[.14,.09,.17]} castShadow><sphereGeometry args={[1,12,8]}/><meshStandardMaterial color="#6c9a45" roughness={.5}/></mesh><mesh position={[0,.08,.07]} scale={[.11,.055,.12]}><sphereGeometry args={[1,12,8]}/><meshStandardMaterial color="#d0d592"/></mesh>{[-1,1].map(s=><group key={s}><mesh position={[s*.075,.15,.095]}><sphereGeometry args={[.045,10,8]}/><meshStandardMaterial color="#88ac50"/></mesh><mesh position={[s*.075,.155,.132]}><sphereGeometry args={[.019,8,6]}/><meshStandardMaterial color="#263c29"/></mesh><mesh position={[s*.13,.035,-.055]} scale={[.07,.035,.1]}><sphereGeometry args={[1,8,6]}/><meshStandardMaterial color="#618d3d"/></mesh><mesh position={[s*.10,.018,.13]} scale={[.05,.015,.06]}><sphereGeometry args={[1,8,6]}/><meshStandardMaterial color="#8aab52"/></mesh></group>)}{hover&&<Html center position={[0,.5,0]} style={{pointerEvents:'none'}}><span className="frog-tip">点我跳荷叶</span></Html>}</group>}
export function PondFrog({signal,onHop}:{signal:number,onHop:()=>void}){return <Frog signal={signal} onHop={onHop}/>}
export function PondLife({signal,onHop,showFrog=true}:{signal:number,onHop:()=>void,showFrog?:boolean}){const ring=useRef<T.Mesh>(null);useFrame(({clock})=>{if(ring.current){ring.current.scale.setScalar(.5+(clock.elapsedTime%2)*.3);(ring.current.material as T.MeshBasicMaterial).opacity=.17*(1-clock.elapsedTime%2/2)}});return <group>{pads.map(([x,z],i)=><group key={i} position={[x,.065,z]}><mesh rotation={[-Math.PI/2,0,i]} receiveShadow><circleGeometry args={[.24,28,.15,Math.PI*1.88]}/><meshStandardMaterial color={i%2?'#8eae59':'#a5bd6c'} roughness={.55}/></mesh>{[0,1,2,3,4].map(j=><mesh key={j} rotation={[-Math.PI/2,0,j*1.2]} position={[0,.002,0]}><planeGeometry args={[.006,.39]}/><meshBasicMaterial color="#c0d18d" transparent opacity={.4}/></mesh>)}</group>)}<mesh ref={ring} rotation={[-Math.PI/2,0,0]} position={[2.1,.055,1.25]}><ringGeometry args={[.48,.492,48]}/><meshBasicMaterial color="#d8edce" transparent opacity={.15} depthWrite={false}/></mesh>{showFrog&&<Frog signal={signal} onHop={onHop}/>}</group>}
