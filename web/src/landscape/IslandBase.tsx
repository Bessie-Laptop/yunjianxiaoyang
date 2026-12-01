import {surfaceMaps} from './StonePath';
import PondSurface from './PondSurface';
import {useEffect,useMemo,useRef} from 'react';
import * as T from 'three';
import type {BaseConfig,LakeConfig,PathConfig} from './config';
import {basePoint} from './layout';
import {lawnWithOpenings} from './ground';
import Grass,{type GrassBlade} from './Grass';
import {pathOccupancy} from './pathOccupancy';
import GoldDustCurtains from './GoldDustCurtains';

const N=192;
const noise=(n:number)=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
function bodyGeometry(config:BaseConfig,rings:[number,number][],cap=false,smooth=false){
  const p:number[]=[],uv:number[]=[],idx:number[]=[];
  rings.forEach(([y,scale],j)=>{
    for(let i=0;i<=N;i++){
      const t=i/N,[x,z]=basePoint(config,t,scale),a=t*Math.PI*2;
      const depth=Math.sin(Math.min(1,j/(rings.length-1))*Math.PI);
      const chip=Math.pow(Math.max(0,Math.cos(a*5+.8)),18)*.105*depth;
      const rock=cap||smooth?0:Math.sin(a*17+j*.85)*.018+Math.sin(a*7-j*.5)*.022-chip;
      p.push(x+rock*Math.cos(a),y+(cap||smooth?0:Math.sin(a*11+j*.35)*.016)+config.groundY-.024,z+rock*Math.sin(a));
      uv.push(t*4,(y+1.8)/1.8);
      if(j<rings.length-1&&i<N){const k=j*(N+1)+i;idx.push(k,k+1,k+N+1,k+1,k+N+2,k+N+1);}
    }
  });
  if(cap){const center=p.length/3;p.push(0,rings[0][0],0);uv.push(.5,.5);for(let i=0;i<N;i++)idx.push(center,i+1,i);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  return g;
}
function rockFoundation(config:BaseConfig){
  const positions:number[]=[],indices:number[]=[],uv:number[]=[];
  const segments=48,rings=10;
  for(let row=0;row<rings;row++){
    const t=row/rings,relief=Math.sin(t*Math.PI);
    for(let col=0;col<=segments;col++){
      const u=col/segments,angle=u*Math.PI*2;
      const jagged=(noise((col%segments)*19+row*7)-.5)*.10;
      const shape=1-Math.pow(t,1.23)+relief*(.08*Math.sin(angle*3+row*.58)+.054*Math.cos(angle*7-row*.55)+jagged);
      const [x,z]=basePoint(config,u,shape);
      positions.push(x+.46*t*t,config.groundY-t*(config.depth+config.groundY)+relief*jagged*.9,z-.28*t*t);
      uv.push(u*2,1-t);
      if(row<rings-1&&col<segments){
        const a=row*(segments+1)+col,b=a+segments+1;
        indices.push(a,a+1,b,a+1,b+1,b);
      }
    }
  }
  const tip=positions.length/3,last=(rings-1)*(segments+1);
  positions.push(.46,-config.depth,-.28);
  uv.push(1,0);
  for(let col=0;col<segments;col++)indices.push(last+col,last+col+1,tip);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function makeMaps(){
  let seed=519;const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647;};
  const canvas=(w:number,h:number)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
  const rock=canvas(1536,768),g=rock.getContext('2d')!;
  const grad=g.createLinearGradient(0,0,0,768);grad.addColorStop(0,'#ddc5a0');grad.addColorStop(.25,'#cfb58e');grad.addColorStop(.6,'#b89b76');grad.addColorStop(1,'#87745c');g.fillStyle=grad;g.fillRect(0,0,1536,768);
  for(let i=0;i<75;i++){const x=rand()*1536,y=rand()*768,r=25+rand()*120,patch=g.createRadialGradient(x,y,0,x,y,r);patch.addColorStop(0,i%3===0?'#fff1ce35':'#6b554b24');patch.addColorStop(1,'#b89b7600');g.fillStyle=patch;g.fillRect(x-r,y-r,r*2,r*2);}
  // Undulating mineral bands: one continuous rock face, rather than stacked boxes.
  for(let row=0;row<64;row++){
    const y=row*12+rand()*9,amp=2+rand()*7;
    g.beginPath();for(let x=0;x<=1536;x+=6){const py=y+Math.sin(x/1536*Math.PI*4+row*.37)*amp+Math.sin(x/1536*Math.PI*12)*2;x?g.lineTo(x,py):g.moveTo(x,py);}
    g.strokeStyle=row%5===0?'rgba(77,59,39,.29)':'rgba(95,73,45,.12)';g.lineWidth=row%5===0?2.8:.6+rand()*1.4;g.stroke();
    g.strokeStyle='rgba(255,240,207,.23)';g.lineWidth=.8;g.translate(0,2);g.stroke();g.translate(0,-2);
  }
  for(let i=0;i<32000;i++){
    const v=rand(),s=.4+rand()*1.8;g.fillStyle=v>.5?`rgba(255,242,215,${.05+rand()*.13})`:`rgba(64,49,32,${.04+rand()*.12})`;g.fillRect(rand()*1536,rand()*768,s,s*.7);
  }
  // A few discontinuous vertical fractures, with a pale chipped lip.
  for(let i=0;i<13;i++){
    let x=40+rand()*1456,y=50+rand()*450;g.beginPath();g.moveTo(x,y);
    for(let j=0;j<6;j++){x+=(rand()-.5)*25;y+=14+rand()*19;g.lineTo(x,y);}
    g.strokeStyle='rgba(66,49,33,.38)';g.lineWidth=1+rand()*2;g.stroke();g.translate(2,0);g.strokeStyle='rgba(247,223,184,.4)';g.lineWidth=1;g.stroke();g.translate(-2,0);
  }
  const soil=canvas(1024,256),s=soil.getContext('2d')!;s.fillStyle='#65583c';s.fillRect(0,0,1024,256);
  for(let i=0;i<11000;i++){s.fillStyle=['#968257','#b29c6a','#453f2b','#788047'][i%4];const r=.5+rand()*2;s.fillRect(rand()*1024,rand()*256,r,r);}
  const grass=canvas(1024,1024),h=grass.getContext('2d')!;h.fillStyle='#899b58';h.fillRect(0,0,1024,1024);
  for(let i=0;i<180;i++){
    const x=rand()*1024,y=rand()*1024,r=30+rand()*120,gr=h.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,i%3===0?'#c0c48055':'#4e704b30');gr.addColorStop(1,'#899b5800');h.fillStyle=gr;h.fillRect(x-r,y-r,2*r,2*r);
  }
  for(let i=0;i<68000;i++){const x=rand()*1024,y=rand()*1024;h.strokeStyle=['#d3cf9140','#435e3a35','#adb57265','#6f874940'][i%4];h.lineWidth=.5+rand()*.7;h.beginPath();h.moveTo(x,y);h.lineTo(x+(rand()-.5)*2,y-1-rand()*3);h.stroke();}
  const shadow=canvas(512,512),sh=shadow.getContext('2d')!;sh.filter='blur(29px)';sh.fillStyle='#51463250';sh.beginPath();sh.roundRect(91,91,330,330,48);sh.fill();
  const tex=(c:HTMLCanvasElement,color=true)=>{const t=new T.CanvasTexture(c);if(color)t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;};
  const stone=tex(rock),bump=tex(rock,false),earth=tex(soil),lawn=tex(grass),lawnBump=tex(grass,false),shade=tex(shadow);stone.wrapS=bump.wrapS=earth.wrapS=T.RepeatWrapping;
  return {stone,bump,earth,lawn,lawnBump,shade};
}
function EdgeDetails({config,paths}:{config:BaseConfig;paths:PathConfig[]}){
  const moss=useRef<T.InstancedMesh>(null),grit=useRef<T.InstancedMesh>(null);
  const onPath=useMemo(()=>pathOccupancy(paths),[paths]);
  useEffect(()=>{
    const o=new T.Object3D(),c=new T.Color();
    for(let i=0;i<config.edge.moss;i++){
      const t=noise(i+4),[x,z]=basePoint(config,t,.995),a=t*Math.PI*2;
      o.position.set(x,config.groundY-.094-noise(i+8)*.12,z);o.rotation.set(noise(i+3)*.7,-a,noise(i+12)*.6);o.scale.set(.035+noise(i+15)*.11,.025+noise(i+21)*.065,.035+noise(i+27)*.09);o.updateMatrix();moss.current!.setMatrixAt(i,o.matrix);moss.current!.setColorAt(i,c.set(['#647547','#7b8b4e','#919d5c','#536b45'][i%4]));
    }
    let gritCount=0;
    for(let i=0;i<config.edge.grit;i++){
      const t=noise(i+193),[x,z]=basePoint(config,t,.977);if(onPath(x,z))continue;o.position.set(x,config.groundY+.001,z);o.rotation.set(i*1.7,i*.8,i*.3);o.scale.setScalar(.012+noise(i+231)*.035);o.scale.y*=.55;o.updateMatrix();grit.current!.setMatrixAt(gritCount,o.matrix);grit.current!.setColorAt(gritCount,c.set(['#c5b98f','#b0ad7e','#e0cfaa'][i%3]));gritCount++;
    }
    grit.current!.count=gritCount;
    for(const m of [moss.current,grit.current]){m!.instanceMatrix.needsUpdate=true;if(m!.instanceColor)m!.instanceColor.needsUpdate=true;m!.computeBoundingSphere();}
  },[config,onPath]);
  const blades=useMemo(()=>Array.from({length:config.edge.grass},(_,i):GrassBlade=>{
    const t=noise(i+709),[x,z]=basePoint(config,t,.94+noise(i+731)*.052);
    return {position:[x,config.groundY+.001,z],yaw:i*2.399,height:.025+noise(i+797)*.065,width:.009+noise(i+883)*.012,depth:.008,lean:(noise(i+853)-.5)*.65,color:['#849553','#a5af6a','#6b8449','#b5b975'][i%4]};
  }).filter(b=>!onPath(b.position[0],b.position[2])),[config,onPath]);
  return <><instancedMesh key={`moss-${config.edge.moss}`} ref={moss} args={[undefined,undefined,config.edge.moss]}><icosahedronGeometry args={[1,1]}/><meshStandardMaterial roughness={1}/></instancedMesh><instancedMesh key={`grit-${config.edge.grit}`} ref={grit} args={[undefined,undefined,config.edge.grit]}><dodecahedronGeometry args={[1,0]}/><meshStandardMaterial roughness={1}/></instancedMesh><Grass blades={blades} shape="edge"/></>;
}
const NO_PATHS:PathConfig[]=[];
export default function IslandBase({config,openings=[],paths=NO_PATHS,motion=false}:{config:BaseConfig;openings?:LakeConfig[];paths?:PathConfig[];motion?:boolean}){
  const maps=useMemo(makeMaps,[]);
  const groundStone=useMemo(surfaceMaps,[]);
  useEffect(()=>()=>{groundStone.map.dispose();groundStone.bump.dispose();},[groundStone]);
  const cut1=-.16-(config.depth-.16)/3,cut2=-.16-2*(config.depth-.16)/3;
  const rocky=config.foundation==='rock';
  const rock=useMemo(()=>rocky?rockFoundation(config):bodyGeometry(config,[[-.16,1],[cut1,1]],false,true),[config,cut1,rocky]);
  const soil=useMemo(()=>bodyGeometry(config,[[cut1,1],[cut2,1]],false,true),[config,cut1,cut2]);
  const bottom=useMemo(()=>bodyGeometry(config,[[cut2,1],[-config.depth,1]],false,true),[config,cut2]);
  const sod=useMemo(()=>bodyGeometry(config,[[.018,1],[-.16,1]],false,true),[config]);
  const top=useMemo(()=>lawnWithOpenings(config,config.surface==='pond'?[]:openings),[config,openings]);
  useEffect(()=>()=>Object.values(maps).forEach(t=>t.dispose()),[maps]);
  useEffect(()=>()=>{rock.dispose();sod.dispose();soil.dispose();bottom.dispose();},[rock,sod,soil,bottom]);
  useEffect(()=>()=>top.dispose(),[top]);
  return <group>
    <mesh rotation={[-Math.PI/2,0,0]} position={[.45,config.groundY-config.depth-.524,-.25]}><planeGeometry args={[config.size[0]*1.625,config.size[1]*1.625]}/><meshBasicMaterial map={maps.shade} transparent depthWrite={false} toneMapped={false}/></mesh>
    <mesh geometry={rock}>
      {rocky?<meshStandardMaterial color="#ceb389" map={maps.stone} bumpMap={maps.bump} bumpScale={.085} roughness={.98} flatShading/>
        :<meshStandardMaterial color="#c8b384" roughness={.97}/>}
    </mesh>
    {!rocky&&<>
    <mesh geometry={soil}><meshStandardMaterial color="#dfcea6" roughness={.97}/></mesh>
    <mesh geometry={bottom}><meshStandardMaterial color="#ad9872" roughness={.97}/></mesh>
    <mesh geometry={sod}><meshStandardMaterial color={config.surface==='pond'?'#557e75':config.colors.sod} roughness={1}/></mesh>
    </>}
    {config.surface==='pond'?<PondSurface geometry={top} water={openings[0]?.water??{deep:[.035,.18,.15],middle:[.13,.36,.27],shallow:[.36,.43,.26],speed:1}} motion={motion}/>:<mesh geometry={top} receiveShadow><meshStandardMaterial color={config.colors.stoneTint} map={groundStone.map} bumpMap={groundStone.bump} bumpScale={.015} roughness={.92}/></mesh>}
    {config.surface!=='pond'&&<EdgeDetails config={config} paths={paths}/>}
    {config.goldDust&&<GoldDustCurtains base={config} motion={motion}/>}
  </group>;
}
