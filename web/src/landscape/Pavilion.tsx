import {fretwork} from './fretwork';
import {carvedBracket} from './carvedBracket';
import {useEffect,useMemo} from 'react';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import type {PavilionConfig,Point2} from './config';
import PavilionWindChime from './PavilionWindChime';
import {architectureMaps as maps,combined,GOLD_TRIM_RADIUS,GOLD_TRIM_WIDTH,GOLD_TILE_COLORS,type Piece} from './architecture';
import {pavilionRailings} from './corridorLayout';
import {pavilionRoof,roofFascia,roofPoint} from './pavilionGeometry';
import {PAVILION_STEPS as stairs} from './pavilionLayout';
import {surfaceMaps} from './StonePath';

function octagon(w:number,d:number){const x=w/2,z=d/2,k=Math.SQRT2-1;return [[-x*k,z],[x*k,z],[x,z*k],[x,-z*k],[x*k,-z],[-x*k,-z],[-x,-z*k],[-x,z*k]] as [number,number][];}
function woodwork(config:PavilionConfig){
  const pieces:Piece[]=[],gold:Piece[]=[],stone:Piece[]=[],painted:Piece[]=[],[w,d]=config.platform,top=.23+config.columnHeight;
  const points=octagon(w*.83,d*.83);
  const beam=(collection:Piece[],a:[number,number],b:[number,number],y:number,height:number,depth:number,color:string)=>{
    const dx=b[0]-a[0],dz=b[1]-a[1];collection.push({geometry:new T.BoxGeometry(Math.hypot(dx,dz),height,depth),position:[(a[0]+b[0])/2,y,(a[1]+b[1])/2],rotation:[0,-Math.atan2(dz,dx),0],color});
  };
  points.forEach(([x,z],i)=>{
    stone.push({geometry:new T.CylinderGeometry(.10,.125,.13,16),position:[x,.255,z],color:config.colors.gold});
    pieces.push({geometry:new T.CylinderGeometry(.068,.068,config.columnHeight,32),position:[x,.32+config.columnHeight/2,z],color:config.colors.wood});
    gold.push({geometry:new T.CylinderGeometry(.073,.073,.025,32),position:[x,.34,z],color:config.colors.gold});
    for(let tier=0;tier<3;tier++){
      const span=.19+tier*.09;
      for(const turn of [0,Math.PI/2])pieces.push({geometry:new T.BoxGeometry(span,.05,.085),position:[x,top-.04+tier*.06,z],rotation:[0,turn+i*Math.PI/4,0],color:config.colors.wood});
    }
    const next=points[(i+1)%8];
    // Keep the front entrance open; low red fretwork fills the other seven bays.
    if(i!==0){
      const dx=next[0]-x,dz=next[1]-z,length=Math.hypot(dx,dz)-.12;
      pieces.push({geometry:fretwork(length,.25),position:[(x+next[0])/2,.57,(z+next[1])/2],rotation:[0,-Math.atan2(dz,dx),0],color:config.colors.wood});
      beam(pieces,[x,z],next,.72,.055,.075,config.colors.wood);
      beam(pieces,[x,z],next,.42,.045,.075,config.colors.wood);
    }
    beam(pieces,[x,z],next,top-.08,.15,.12,config.colors.woodDark);
    // A blue-green painted frieze beneath the roof, with fine borders.
    beam(painted,[x,z],next,top-.09,.17,.16,'#436b7a');
    beam(painted,[x,z],next,top-.015,.025,.18,'#71948a');
    beam(painted,[x,z],next,top-.17,.022,.18,'#71948a');
    const dx=next[0]-x,dz=next[1]-z,len=Math.hypot(dx,dz);
    const motifs=Math.max(3,Math.round(len/.12));
    for(let n=0;n<motifs;n++){
      const t=(n+.5)/motifs,px=x+dx*t,pz=z+dz*t;
      painted.push({geometry:new T.BoxGeometry(.035,.075,.174),position:[px,top-.09,pz],rotation:[0,-Math.atan2(dz,dx),0],color:n%2?'#a8bba4':'#739c9b'});
    }
    pieces.push({geometry:fretwork(Math.max(.1,len-.10),.22),position:[(x+next[0])/2,top-.25,(z+next[1])/2],rotation:[0,-Math.atan2(dz,dx),0],color:config.colors.wood});
  });
  return {wood:combined(pieces),gold:combined(gold),stone:combined(stone),painted:combined(painted)};
}
function OctagonalSlab({width,depth,height,y,color,stoneMaps,circular=false}:{width:number;depth:number;height:number;y:number;color:string;stoneMaps:ReturnType<typeof surfaceMaps>;circular?:boolean}){
  const geometry=useMemo(()=>{
    const radius=Math.max(width,depth)/2;
    const points=circular?Array.from({length:96},(_,i)=>new T.Vector2(Math.cos(i/96*Math.PI*2)*radius,Math.sin(i/96*Math.PI*2)*radius)):octagon(width,depth).map(([x,z])=>new T.Vector2(x,-z));
    const shape=new T.Shape(points);
    const g=new T.ExtrudeGeometry(shape,{depth:height,bevelEnabled:false});g.rotateX(-Math.PI/2);return g;
  },[width,depth,height,circular]);
  useEffect(()=>()=>geometry.dispose(),[geometry]);
  return <mesh geometry={geometry} position={[0,y-height/2,0]} castShadow receiveShadow><meshStandardMaterial color={color} map={stoneMaps.map} bumpMap={stoneMaps.bump} bumpScale={.015} roughness={.92}/></mesh>;
}
function roofTrim(config:PavilionConfig){
  const parts:T.BufferGeometry[]=[];
  for(let side=0;side<8;side++){
    const edge=Array.from({length:49},(_,i)=>roofPoint(config,side,-1+i/24,1,.012));
    const hip=Array.from({length:33},(_,i)=>roofPoint(config,side,1,i/32,.024));
    for(const [points,r] of [[hip,GOLD_TRIM_RADIUS]] as [T.Vector3[],number][]){const g=new T.TubeGeometry(new T.CatmullRomCurve3(points),points.length-1,r,10,false);parts.push(g);}
  }
  const g=mergeGeometries(parts,false)!;parts.forEach(p=>p.dispose());return g;
}
const pavilionTileRoughness=.72;

function RoofTiles({config}:{config:PavilionConfig}){
  const geometry=useMemo(()=>{
    const tiles:T.BufferGeometry[]=[];
    const lengthSteps=28,widthSteps=8,stride=widthSteps+1;
    const halfTileWidth=.075,tileThickness=.022;
    // Stop the outer tiles at the hip so the tiles from adjacent slopes cannot overlap.
    const hipLimit=.994;
    const baseColor=new T.Color(config.colors.roof);
    const tileColors=GOLD_TILE_COLORS.map(color=>new T.Color(color));
    const color=new T.Color();
    for(let side=0;side<8;side++)for(let i=0;i<13;i++){
      const centre=-.95+i*1.9/12;
      const left=Math.max(centre-halfTileWidth,-hipLimit);
      const right=Math.min(centre+halfTileWidth,hipLimit);
      const positions:number[]=[],colors:number[]=[],indices:number[]=[];
      for(let j=0;j<=lengthSteps;j++){
        const v=.025+j/lengthSteps*.975;
        // Tile rows converge at the finial, where high contrast becomes subpixel noise.
        const relief=T.MathUtils.smoothstep(v,.12,.55);
        // Roll the last part of each tile past the fascia so their end faces are not coplanar.
        const eaveOverhang=T.MathUtils.smoothstep(v,.8,1)*.018;
        color.copy(baseColor).lerp(tileColors[i%tileColors.length],relief*.6);
        for(let k=0;k<=widthSteps;k++){
          const u=T.MathUtils.lerp(left,right,k/widthSteps);
          const t=(u-centre+halfTileWidth)/(2*halfTileWidth);
          const point=roofPoint(config,side,u,v,.015+Math.sin(t*Math.PI)*.025*v*relief);
          point.x+=(point.x-config.roofPeak[0])*eaveOverhang;
          point.z+=(point.z-config.roofPeak[1])*eaveOverhang;
          positions.push(point.x,point.y,point.z);
          colors.push(color.r,color.g,color.b);
          if(j<lengthSteps&&k<widthSteps){
            const a=j*stride+k;
            indices.push(a,a+stride,a+1,a+1,a+stride,a+stride+1);
          }
        }
      }
      const vertexCount=positions.length/3;
      const topIndexCount=indices.length;
      for(let q=0;q<vertexCount;q++)positions.push(positions[q*3],positions[q*3+1]-tileThickness,positions[q*3+2]);
      for(let q=0;q<topIndexCount;q+=3){
        indices.push(indices[q]+vertexCount,indices[q+2]+vertexCount,indices[q+1]+vertexCount);
      }
      const closeEdge=(a:number,b:number)=>indices.push(a,b,a+vertexCount,b,b+vertexCount,a+vertexCount);
      for(let j=0;j<lengthSteps;j++){
        closeEdge(j*stride,(j+1)*stride);
        closeEdge(j*stride+widthSteps,(j+1)*stride+widthSteps);
      }
      for(let k=0;k<widthSteps;k++){
        closeEdge(k,k+1);
        closeEdge(lengthSteps*stride+k,lengthSteps*stride+k+1);
      }
      const tile=new T.BufferGeometry();
      tile.setAttribute('position',new T.Float32BufferAttribute(positions,3));
      tile.setAttribute('color',new T.Float32BufferAttribute(colors.concat(colors),3));
      tile.setIndex(indices);
      tile.computeVertexNormals();
      tiles.push(tile);
    }
    const roofTiles=mergeGeometries(tiles,false)!;
    tiles.forEach(tile=>tile.dispose());
    return roofTiles;
  },[config]);
  useEffect(()=>()=>geometry.dispose(),[geometry]);
  return <mesh geometry={geometry} castShadow>
    <meshStandardMaterial vertexColors roughness={pavilionTileRoughness} side={T.DoubleSide}/>
  </mesh>;
}
export default function Pavilion({config,groundY,onWindChime}:{config:PavilionConfig;groundY:number;onWindChime?:(target:Point2)=>void}){
  const roof=useMemo(()=>pavilionRoof(config),[config]),fascia=useMemo(()=>roofFascia(config),[config]),trim=useMemo(()=>roofTrim(config),[config]),frame=useMemo(()=>woodwork(config),[config]),textures=useMemo(maps,[]);
  useEffect(()=>()=>{roof.dispose();fascia.dispose();trim.dispose();Object.values(frame).forEach(g=>g.dispose());},[roof,fascia,trim,frame]);
  useEffect(()=>()=>Object.values(textures).forEach(t=>t.dispose()),[textures]);
  const [w,d]=config.platform,top=.23+config.columnHeight;
  const baseLift=.15, floorY=.15, floorThickness=.09;
  const roofLift=.16;
  const chimeAnchor=roofPoint(config,0,.24,.96,roofLift-.078);
  const stoneMaps=useMemo(surfaceMaps,[]);
  useEffect(()=>()=>{stoneMaps.map.dispose();stoneMaps.bump.dispose()},[stoneMaps]);
  const foundationColor='#d5cdbb';
  // The top tread overlaps the platform. Leave a tiny offset to avoid z-fighting.
  const stairRise=(baseLift+floorY+floorThickness/2-.001)/stairs.count;
  return <group position={[config.position[0],groundY+baseLift,config.position[1]]} rotation={[0,config.rotation,0]}>
    <mesh rotation={[-Math.PI/2,0,0]} position={[.15,.002,.05]}><planeGeometry args={[w*1.65,d*1.65]}/><meshBasicMaterial map={textures.shadow} transparent depthWrite={false}/></mesh>
    <OctagonalSlab circular width={w+.48} depth={d+.48} height={.28} y={-.01} color={foundationColor} stoneMaps={stoneMaps}/>
    <OctagonalSlab circular width={w+.36} depth={d+.36} height={floorThickness} y={floorY} color={config.colors.stone} stoneMaps={stoneMaps}/>
    {Array.from({length:stairs.count},(_,i)=>{
      const height=(i+1)*stairRise;
      const centreZ=d/2+stairs.firstCentre-i*stairs.spacing;
      return <mesh key={i} position={[0,height/2-baseLift,centreZ]} castShadow receiveShadow>
        <boxGeometry args={[stairs.width-i*stairs.widthStep,height,stairs.depth]}/>
        <meshStandardMaterial color={foundationColor} map={stoneMaps.map} bumpMap={stoneMaps.bump} bumpScale={.015} roughness={.92}/>
      </mesh>;
    })}
    <mesh geometry={frame.stone}><meshStandardMaterial vertexColors roughness={.94}/></mesh>
    <mesh geometry={frame.wood} castShadow receiveShadow><meshStandardMaterial vertexColors map={textures.wood} roughness={.62}/></mesh>
    <mesh geometry={frame.gold}><meshStandardMaterial vertexColors metalness={.30} roughness={.32}/></mesh>
    <mesh geometry={frame.painted} castShadow receiveShadow><meshStandardMaterial vertexColors roughness={.7}/></mesh>
    <OctagonalSlab width={w*.86} depth={d*.86} height={.06} y={top+.025} color={config.colors.woodDark} stoneMaps={stoneMaps}/>
    {onWindChime&&<PavilionWindChime position={[chimeAnchor.x,chimeAnchor.y,chimeAnchor.z]} onRing={onWindChime}/>}
    <group position={[0,roofLift,0]}>
    <mesh geometry={fascia}><meshStandardMaterial color={config.colors.woodDark} roughness={.7} side={T.DoubleSide}/></mesh>
    <mesh geometry={roof} castShadow><meshStandardMaterial color={config.colors.roof} roughness={pavilionTileRoughness} side={T.DoubleSide}/></mesh><RoofTiles config={config}/>
    <mesh geometry={trim}><meshStandardMaterial color={config.colors.gold} metalness={.32} roughness={.30}/></mesh>
    <mesh position={[config.roofPeak[0],top+config.roofRise+.08,config.roofPeak[1]]}><cylinderGeometry args={[.105,.14,.1,24]}/><meshStandardMaterial color={config.colors.gold} metalness={.28} roughness={.35}/></mesh>
    <mesh position={[config.roofPeak[0],top+config.roofRise+.25,config.roofPeak[1]]} scale={[1,1,1]}><sphereGeometry args={[.13,32,24]}/><meshStandardMaterial color={config.colors.gold} metalness={.28} roughness={.32}/></mesh>
    </group>
  </group>;
}
