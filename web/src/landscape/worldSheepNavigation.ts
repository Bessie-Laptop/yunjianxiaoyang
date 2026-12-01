import {roamingNavigation} from './roamingNavigation.ts';
import {boundaryDistance,insideOutline} from './footprint.ts';
import {wetlandBank} from '../stone/meadowWetlandLayout.ts';

const bronzePlatforms=[
  [-2.35,-2.1,2.25,1.82],[-2.35,-.17,1.31,.50],[2.5,-2.55,2.25,.85],
  [.35,-3.55,.65,.62],[-3.45,2.45,1.2,1.1],[3.25,2.4,.96,.94],
];
export const bronzeSheepNavigation=roamingNavigation((x,z)=>
  Math.abs(x)<4.98&&Math.abs(z)<4.98&&
  bronzePlatforms.every(([cx,cz,w,d])=>Math.abs(x-cx)>w||Math.abs(z-cz)>d),
()=>.038);

const stoneObstacles=[
  [2.6,-2.6,1.82], [3.6,-1.9,1.02], [-3.1,2.6,1.25], [3.6,2.8,.94],
  [2.8,-3.8,.59],[-3.7,-3.3,.44],[4.2,-3.5,.40],
];
export const stoneSheepNavigation=roamingNavigation((x,z)=>
  Math.abs(x)<4.88&&Math.abs(z)<4.88&&!insideOutline([x,z],wetlandBank)&&
  boundaryDistance([x,z],wetlandBank)>.22&&
  stoneObstacles.every(([cx,cz,radius])=>Math.hypot(x-cx,z-cz)>radius),
()=>.018);

export function jadeTerrainHeight(u:number,v:number){
  return .12+.22*Math.exp(-((u+1)**2/6+(v+2.4)**2/2))+.07*Math.sin(u*.7)*Math.cos(v*.8);
}

const jadeObstacles=[
  [-2.25,-1.9,1.50],[2.45,-1.85,.98],[-3.65,-1.95,.52],[3.4,1.7,.48],
  [-1,-3.2,.40],[.2,-3.45,.40],[1.45,-3.2,.40],[2.8,-2.9,.40],[3.7,-1.6,.40],
  [-3.1,-1.6,.55],[-1.3,-1.6,.50],[2.4,-1.7,.62],[-3.9,1.5,.46],[3.8,2.5,.45],[.4,-2.2,.54],
];
const jadeLocal=(x:number,z:number)=>[(x-z)*Math.SQRT1_2,(x+z)*Math.SQRT1_2] as const;
export const jadeSheepNavigation=roamingNavigation((x,z)=>{
  const [u,v]=jadeLocal(x,z);
  return Math.abs(u)<4.02&&Math.abs(v)<4.02&&jadeObstacles.every(([a,b,radius])=>Math.hypot(u-a,v-b)>radius);
},(x,z)=>jadeTerrainHeight(...jadeLocal(x,z))+.008);
