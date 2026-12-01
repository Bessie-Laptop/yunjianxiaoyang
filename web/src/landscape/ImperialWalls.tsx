import {useEffect,useMemo} from 'react';
import {architectureMaps,GOLD_TILE_COLORS,GOLD_TILE_ROUGHNESS} from './architecture';
/** Two upright walls share the square island's rear edges and corner. */
export default function ImperialWalls({groundY,color}:{groundY:number;color:string}){
  const maps=useMemo(architectureMaps,[]);
  useEffect(()=>()=>Object.values(maps).forEach(t=>t.dispose()),[maps]);
  return <group name="ImperialGardenWalls" position={[0,groundY,0]}>
    {[0,1].map(side=><group key={side} position={side===0?[0,0,-3.86]:[-3.86,0,0]} rotation={[0,side*Math.PI/2,0]}>
      <mesh position={[0,.56,0]} castShadow receiveShadow><boxGeometry args={[7.82,1.12,.16]}/><meshStandardMaterial color={color} map={maps.wood} roughness={.62}/></mesh>
      <mesh position={[0,.075,0]} receiveShadow><boxGeometry args={[7.84,.15,.20]}/><meshStandardMaterial color="#d6c6a5" roughness={1}/></mesh>
      <mesh position={[0,1.15,0]} castShadow><boxGeometry args={[7.92,.10,.29]}/><meshStandardMaterial color={GOLD_TILE_COLORS[0]} roughness={GOLD_TILE_ROUGHNESS}/></mesh>
      {Array.from({length:65},(_,i)=><mesh key={i} position={[-3.9+i*.122,1.205,0]} rotation={[Math.PI/2,0,0]} castShadow receiveShadow><cylinderGeometry args={[.065,.065,.32,8]}/><meshStandardMaterial color={GOLD_TILE_COLORS[i%GOLD_TILE_COLORS.length]} roughness={GOLD_TILE_ROUGHNESS}/></mesh>)}
    </group>)}
  </group>;
}
