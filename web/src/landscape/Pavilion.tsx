import {fretwork} from './fretwork';
import {carvedBracket} from './carvedBracket';
import {useEffect,useMemo} from 'react';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import type {PavilionConfig} from './config';
import {architectureMaps as maps,combined,GOLD_TRIM_RADIUS,GOLD_TRIM_WIDTH,type Piece} from './architecture';
import {pavilionRailings} from './corridorLayout';
import {pavilionRoof,roofFascia,roofPoint} from './pavilionGeometry';
import {PAVILION_STEPS as stairs} from './pavilionLayout';

function woodwork(config:PavilionConfig){
  const pieces:Piece[]=[],gold:Piece[]=[],stone:Piece[]=[],[w,d]=config.platform,x=w*.4,z=d*.4,top=.23+config.columnHeight;
  const box=(collection:Piece[],position:[number,number,number],size:[number,number,number],color:string)=>collection.push({geometry:new T.BoxGeometry(...size),position,color});
  const pole=(position:[number,number,number],radius:number,height:number,color:string)=>pieces.push({geometry:new T.CylinderGeometry(radius,radius,height,64),position,color});
  for(const sx of [-1,1])for(const sz of [-1,1]){
    const px=x*sx,pz=z*sz;
    stone.push({geometry:new T.CylinderGeometry(.115,.14,.13,16),position:[px,.255,pz],color:config.colors.stone});
    pole([px,.32+config.columnHeight*.5,pz],.086,config.columnHeight,config.colors.wood);
    gold.push({geometry:new T.CylinderGeometry(.093,.093,.025,64),position:[px,.34,pz],color:config.colors.gold});
    box(pieces,[px,top-.1,pz],[.16,.16,.16],config.colors.woodDark);
    // Tiered corbels under the roof eaves.
    for(let tier=0;tier<3;tier++){const y=top-.04+tier*.065,span=.22+tier*.13;box(pieces,[px,y,pz],[span,.055,.11],config.colors.wood);box(pieces,[px,y,pz],[.11,.055,span],config.colors.wood);for(const s of [-1,1]){box(pieces,[px+s*span*.4,y+.045,pz],[.065,.09,.14],config.colors.wood);box(pieces,[px,y+.045,pz+s*span*.4],[.14,.09,.065],config.colors.wood);}}
  }
  for(const side of [-1,1]){
    pieces.push({geometry:fretwork(x*2-.12,.3),position:[0,top-.19,z*side],color:config.colors.wood});
    pieces.push({geometry:fretwork(z*2-.12,.3),position:[x*side,top-.19,0],rotation:[0,Math.PI/2,0],color:config.colors.wood});
    for(const end of [-1,1]){pieces.push({geometry:carvedBracket(),position:[x*end,top-.36,z*side],rotation:[0,end===1?Math.PI:0,0],color:config.colors.wood});pieces.push({geometry:carvedBracket(),position:[x*side,top-.36,z*end],rotation:[0,end===1?Math.PI/2:-Math.PI/2,0],color:config.colors.wood});}
  }
  function railing(axis:'x'|'z',fixed:number,from:number,to:number){
    const mid=(from+to)*.5,len=to-from;
    for(const y of [.38,.79])box(pieces,axis==='x'?[mid,y,fixed]:[fixed,y,mid],axis==='x'?[len,.055,.055]:[.055,.055,len],config.colors.wood);
    const count=Math.max(2,Math.floor(len/.19));for(let i=0;i<=count;i++){
      const v=from+(to-from)*i/count;box(pieces,axis==='x'?[v,.585,fixed]:[fixed,.585,v],axis==='x'?[.024,.36,.026]:[.026,.36,.024],config.colors.wood);
    }
    box(gold,axis==='x'?[mid,.82,fixed]:[fixed,.82,mid],axis==='x'?[len,.012,.06]:[.06,.012,len],config.colors.gold);
  }
  for(const run of pavilionRailings(config))railing(run.axis,run.fixed,run.from,run.to);
  return {wood:combined(pieces),gold:combined(gold),stone:combined(stone)};
}
function roofTrim(config:PavilionConfig){
  const parts:T.BufferGeometry[]=[];
  for(let side=0;side<4;side++){
    const edge=Array.from({length:49},(_,i)=>roofPoint(config,side,-1+i/24,1,.012));
    const hip=Array.from({length:33},(_,i)=>roofPoint(config,side,1,i/32,.024));
    for(const [points,r] of [[hip,GOLD_TRIM_RADIUS]] as [T.Vector3[],number][]){const g=new T.TubeGeometry(new T.CatmullRomCurve3(points),points.length-1,r,10,false);parts.push(g);}
  }
  const g=mergeGeometries(parts,false)!;parts.forEach(p=>p.dispose());return g;
}
function RoofTiles({config}:{config:PavilionConfig}){const geo=useMemo(()=>{const pieces:Piece[]=[];for(let side=0;side<4;side++)for(let i=0;i<13;i++){const u=-.95+i*1.9/12;const pos:number[]=[],ix:number[]=[];for(let j=0;j<=28;j++){const v=.025+j/28*.975;for(let k=0;k<=8;k++){const t=k/8,uu=u+(t-.5)*.15,point=roofPoint(config,side,uu,v,.015+Math.sin(t*Math.PI)*.025*v);pos.push(point.x,point.y,point.z);if(j<28&&k<8){const a=j*9+k;ix.push(a,a+9,a+1,a+1,a+9,a+10);}}}const n=pos.length/3,original=ix.slice();for(let q=0;q<n;q++)pos.push(pos[q*3],pos[q*3+1]-.065,pos[q*3+2]);for(let q=0;q<original.length;q+=3)ix.push(original[q]+n,original[q+2]+n,original[q+1]+n);const edge=(a:number,b:number)=>ix.push(a,b,a+n,b,b+n,a+n);for(let j=0;j<28;j++){edge(j*9,(j+1)*9);edge(j*9+8,(j+1)*9+8);}for(let k=0;k<8;k++){edge(k,k+1);edge(28*9+k,28*9+k+1);}const tile=new T.BufferGeometry();tile.setAttribute('position',new T.Float32BufferAttribute(pos,3));tile.setIndex(ix);tile.computeVertexNormals();pieces.push({geometry:tile,color:['#8197a4','#718e9f','#8da2ad'][i%3]});}return combined(pieces)},[config]);useEffect(()=>()=>geo.dispose(),[geo]);return <mesh geometry={geo} castShadow receiveShadow><meshStandardMaterial vertexColors roughness={.54} side={T.DoubleSide}/></mesh>}
export default function Pavilion({config,groundY}:{config:PavilionConfig;groundY:number}){
  const roof=useMemo(()=>pavilionRoof(config),[config]),fascia=useMemo(()=>roofFascia(config),[config]),trim=useMemo(()=>roofTrim(config),[config]),frame=useMemo(()=>woodwork(config),[config]),textures=useMemo(maps,[]);
  useEffect(()=>()=>{roof.dispose();fascia.dispose();trim.dispose();Object.values(frame).forEach(g=>g.dispose());},[roof,fascia,trim,frame]);
  useEffect(()=>()=>Object.values(textures).forEach(t=>t.dispose()),[textures]);
  const [w,d]=config.platform,top=.23+config.columnHeight;
  return <group position={[config.position[0],groundY,config.position[1]]} rotation={[0,config.rotation,0]}>
    <mesh rotation={[-Math.PI/2,0,0]} position={[.15,.002,.05]}><planeGeometry args={[w*1.65,d*1.65]}/><meshBasicMaterial map={textures.shadow} transparent depthWrite={false}/></mesh>
    <mesh position={[0,.065,0]}><boxGeometry args={[w+.12,.13,d+.12]}/><meshStandardMaterial color="#d4d1c9" roughness={1}/></mesh>
    <mesh position={[0,.15,0]}><boxGeometry args={[w,.09,d]}/><meshStandardMaterial color={config.colors.stone} roughness={.9}/></mesh>
    <mesh position={[0,.202,0]}><boxGeometry args={[w+.035,.025,d+.035]}/><meshStandardMaterial color="#f1eee7" roughness={.88}/></mesh>
    {Array.from({length:stairs.count},(_,i)=><mesh key={i} position={[0,stairs.firstHeight+i*stairs.height,d*.5+stairs.firstCentre-i*stairs.spacing]}><boxGeometry args={[stairs.width-i*stairs.widthStep,stairs.height,stairs.depth]}/><meshStandardMaterial color={config.colors.stone} roughness={.95}/></mesh>)}
    <mesh geometry={frame.stone}><meshStandardMaterial vertexColors roughness={.94}/></mesh>
    <mesh geometry={frame.wood}><meshStandardMaterial vertexColors map={textures.wood} roughness={.62}/></mesh>
    <mesh geometry={frame.gold}><meshStandardMaterial vertexColors metalness={.30} roughness={.32}/></mesh>
    <mesh position={[0,top+.025,0]}><boxGeometry args={[w*.86,.06,d*.86]}/><meshStandardMaterial color={config.colors.woodDark} roughness={.8}/></mesh>
    <mesh geometry={fascia}><meshStandardMaterial color={config.colors.woodDark} roughness={.7} side={T.DoubleSide}/></mesh>
    <mesh geometry={roof} castShadow receiveShadow><meshPhysicalMaterial color="#718d9e" roughness={.52} clearcoat={.12} side={T.DoubleSide}/></mesh><RoofTiles config={config}/>
    <mesh geometry={trim}><meshStandardMaterial color={config.colors.gold} metalness={.32} roughness={.30}/></mesh>
    <mesh position={[config.roofPeak[0],top+config.roofRise+.08,config.roofPeak[1]]}><cylinderGeometry args={[.105,.14,.1,24]}/><meshStandardMaterial color={config.colors.gold} metalness={.28} roughness={.35}/></mesh>
    <mesh position={[config.roofPeak[0],top+config.roofRise+.25,config.roofPeak[1]]} scale={[1,1,1]}><sphereGeometry args={[.13,32,24]}/><meshStandardMaterial color={config.colors.gold} metalness={.28} roughness={.32}/></mesh>
  </group>;
}








