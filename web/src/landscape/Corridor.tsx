import {fretwork} from './fretwork';
import {carvedBracket} from './carvedBracket';
import {useEffect,useMemo} from 'react';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import type {CorridorConfig,PavilionConfig} from './config';
import {architectureMaps,combined,GOLD_TRIM_RADIUS,GOLD_TRIM_WIDTH,type Piece} from './architecture';
import {corridorPlacement} from './corridorLayout';

function roofSection(config:CorridorConfig,x:number,t:number){const half=config.width*.5+.22,u=Math.abs(x)/half,top=.2145+config.columnHeight,returning=!!config.position;const from=returning?config.width*.5-x:-.25,to=config.turnAtEnd?config.length+x:config.length+.18,z=Math.max(from,Math.min(to,-.25+(config.length+(config.turnAtEnd?half:.18)+.25)*t));const curl=(!returning?.065*Math.pow(1-t,12):0)+(!config.turnAtEnd?.065*Math.pow(t,12):0);return new T.Vector3(x,top+config.roofRise*(1-Math.pow(u,.72))+.055*Math.pow(u,10)+curl*Math.pow(u,4),z)}
export function corridorRoof(config:CorridorConfig){const p:number[]=[],uv:number[]=[],ix:number[]=[],nx=24,nz=72,half=config.width*.5+.22;for(const side of [-1,1]){const start=p.length/3;for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const u=i/nx,point=roofSection(config,side*u*half,j/nz);point.y+=(.5+.5*Math.cos(point.z/.13*Math.PI*2))*.008*u;p.push(point.x,point.y,point.z);uv.push(point.z*.6,u*1.1);if(j<nz&&i<nx){const a=start+j*(nx+1)+i;if(side===-1)ix.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2);else ix.push(a,a+1,a+nx+1,a+1,a+nx+2,a+nx+1);}}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g;}
function corridorTiles(config:CorridorConfig){const parts:Piece[]=[],half=config.width*.5+.22,count=Math.ceil((config.length+(config.turnAtEnd?half:.18)+.25)/.22);for(const side of [-1,1])for(let tile=0;tile<count;tile++){const pos:number[]=[],ix:number[]=[];for(let j=0;j<=28;j++)for(let k=0;k<=8;k++){const u=j/28,t=(tile+k/8)/count,point=roofSection(config,side*u*half,t);point.y+=.015+Math.sin(k/8*Math.PI)*.025*u;pos.push(point.x,point.y,point.z);if(j<28&&k<8){const a=j*9+k;ix.push(a,a+9,a+1,a+1,a+9,a+10);}}const n=pos.length/3,original=ix.slice();for(let q=0;q<n;q++)pos.push(pos[q*3],pos[q*3+1]-.065,pos[q*3+2]);for(let q=0;q<original.length;q+=3)ix.push(original[q]+n,original[q+2]+n,original[q+1]+n);const edge=(a:number,b:number)=>ix.push(a,b,a+n,b,b+n,a+n);for(let j=0;j<28;j++){edge(j*9,(j+1)*9);edge(j*9+8,(j+1)*9+8);}for(let k=0;k<8;k++){edge(k,k+1);edge(252+k,252+k+1);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();parts.push({geometry:g,color:['#8197a4','#718e9f','#8da2ad'][tile%3]});}return combined(parts);}
function structure(config:CorridorConfig,pavilion:PavilionConfig){
  const wood:Piece[]=[],trim:Piece[]=[],stone:Piece[]=[],half=config.width*.43,top=.2145+config.columnHeight;
  const box=(list:Piece[],position:[number,number,number],size:[number,number,number],color:string)=>list.push({geometry:new T.BoxGeometry(...size),position,color});
  for(let bay=0;bay<=config.bays;bay++){
    const z=.13+(config.length-.26)*bay/config.bays;
    for(const x of [-half,half]){
      wood.push({geometry:new T.CylinderGeometry(.067,.067,config.columnHeight,64),position:[x,.2145+config.columnHeight*.5,z],color:pavilion.colors.wood});
      stone.push({geometry:new T.CylinderGeometry(.083,.101,.09,12),position:[x,.26,z],color:pavilion.colors.stone});trim.push({geometry:new T.CylinderGeometry(.071,.071,.025,64),position:[x,.32,z],color:pavilion.colors.gold});
      box(wood,[x,top-.025,z],[.16,.065,.16],pavilion.colors.paint);
      box(wood,[x,top+.02,z],[.23,.05,.19],pavilion.colors.wood);for(const direction of [-1,1])wood.push({geometry:carvedBracket(),position:[x,top-.31,z],rotation:[0,direction===1?-Math.PI/2:Math.PI/2,0],color:pavilion.colors.wood});
    }
    box(wood,[0,top-.055,z],[config.width,.11,.085],pavilion.colors.woodDark);
    box(trim,[0,top-.085,z+.05],[config.width-.12,.012,.01],pavilion.colors.gold);
    // One visible cross-beam per bay; slim details avoid a dense lattice at this scale.
    for(const x of [-1,0,1])box(trim,[x*config.width*.23,top-.035,z+.045],[.045,.05,.012],pavilion.colors.gold);
  }
  for(const side of [-1,1]){
    const x=side*half;
    for(let bay=0;bay<config.bays;bay++){const length=(config.length-.26)/config.bays;wood.push({geometry:fretwork(length-.1,.28),position:[x,top-.17,.13+(bay+.5)*length],rotation:[0,Math.PI/2,0],color:pavilion.colors.wood});}
    const railLength=config.turnAtEnd&&side===-1?config.length-config.width:config.length;
    for(const y of [.38,.79])box(wood,[x,y,railLength*.5],[.045,.05,railLength],pavilion.colors.wood);
    box(trim,[x,.82,railLength*.5],[.05,.012,railLength],pavilion.colors.gold);
    const count=Math.ceil(railLength/.19);
    for(let i=0;i<=count;i++)box(wood,[x,.585,railLength*i/count],[.023,.36,.023],pavilion.colors.wood);
  }
  // Backend railing only. Both side-by-side surfaces at the pavilion connection stay open.
  if(!config.turnAtEnd)for(const y of [.38,.79])box(wood,[0,y,config.length],[config.width*.86,.05,.045],pavilion.colors.wood);
  if(!config.turnAtEnd)for(let i=0;i<5;i++)box(wood,[(i-2)*config.width*.16,.585,config.length],[.023,.36,.023],pavilion.colors.wood);
  return {wood:combined(wood),trim:combined(trim),stone:combined(stone)};
}
function roofEdges(config:CorridorConfig){const pieces:T.BufferGeometry[]=[],half=config.width*.5+.22;for(const x of [0]){const start=config.position?config.width*.5:-.25,end=config.turnAtEnd?config.length:config.length+.18;const points=Array.from({length:65},(_,i)=>new T.Vector3(0,.2145+config.columnHeight+config.roofRise+.065,start+(end-start)*i/64));pieces.push(new T.TubeGeometry(new T.CatmullRomCurve3(points),64,GOLD_TRIM_RADIUS,10,false));}const g=mergeGeometries(pieces,false)!;pieces.forEach(p=>p.dispose());return g;}
export default function Corridor({config,pavilion,groundY}:{config:CorridorConfig;pavilion:PavilionConfig;groundY:number}){
  const placement=corridorPlacement(pavilion,config),textures=useMemo(architectureMaps,[]);
  const tiles=useMemo(()=>corridorTiles(config),[config]);
  const roof=useMemo(()=>corridorRoof(config),[config]),frame=useMemo(()=>structure(config,pavilion),[config,pavilion]),trim=useMemo(()=>roofEdges(config),[config]);
  useEffect(()=>()=>{roof.dispose();tiles.dispose();trim.dispose();Object.values(frame).forEach(g=>g.dispose());},[roof,tiles,trim,frame]);
  useEffect(()=>()=>Object.values(textures).forEach(t=>t.dispose()),[textures]);
  return <group position={[placement.position[0],groundY,placement.position[1]]} rotation={[0,placement.rotation,0]}>
    <mesh position={[0,.002,config.length*.5]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[config.width*1.7,config.length+1]}/><meshBasicMaterial map={textures.shadow} transparent depthWrite={false}/></mesh>
    <mesh position={[0,.065,config.length*.5]}><boxGeometry args={[config.width+.12,.13,config.length+.08]}/><meshStandardMaterial color="#d4d1c9" roughness={1}/></mesh>
    <mesh position={[0,.15,config.length*.5]}><boxGeometry args={[config.width,.09,config.length+.05]}/><meshStandardMaterial color={pavilion.colors.stone} roughness={.9}/></mesh>
    <mesh position={[0,.202,config.length*.5]}><boxGeometry args={[config.width+.035,.025,config.length+.05]}/><meshStandardMaterial color="#f1eee7" roughness={.88}/></mesh>
    {Array.from({length:Math.ceil(config.length/.39)},(_,i)=><mesh key={i} position={[0,.2148,i*.39]}><boxGeometry args={[config.width-.09,.0005,.007]}/><meshStandardMaterial color="#bdb39a" roughness={1}/></mesh>)}
    <mesh geometry={frame.stone}><meshStandardMaterial vertexColors roughness={.94}/></mesh>
    <mesh geometry={frame.wood}><meshStandardMaterial vertexColors map={textures.wood} roughness={.34}/></mesh>
    <mesh geometry={frame.trim}><meshStandardMaterial vertexColors metalness={.28} roughness={.32}/></mesh>
    <mesh geometry={roof} castShadow receiveShadow><meshPhysicalMaterial color="#718d9e" roughness={.52} clearcoat={.12} side={T.DoubleSide}/></mesh><mesh geometry={tiles} castShadow receiveShadow><meshStandardMaterial vertexColors roughness={.54} side={T.DoubleSide}/></mesh>
    <mesh geometry={trim}><meshStandardMaterial color={pavilion.colors.gold} metalness={.28} roughness={.32}/></mesh>
  </group>;
}





