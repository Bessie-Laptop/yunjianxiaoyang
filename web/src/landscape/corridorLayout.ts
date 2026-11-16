import type {CorridorConfig,PavilionConfig,Point2,PavilionSide} from './config';
export function corridorPlacement(pavilion:PavilionConfig,corridor:CorridorConfig){
  if(corridor.position)return {position:corridor.position,rotation:corridor.rotation??0,outward:[Math.sin(corridor.rotation??0),Math.cos(corridor.rotation??0)] as Point2,floorY:.2145};
  const normals:Record<PavilionSide,Point2>={front:[0,1],right:[1,0],back:[0,-1],left:[-1,0]};
  const [nx,nz]=normals[corridor.side],distance=(nx!==0?pavilion.platform[0]:pavilion.platform[1])*.5;
  const c=Math.cos(pavilion.rotation),s=Math.sin(pavilion.rotation),x=c*nx+s*nz,z=-s*nx+c*nz;
  return {position:[pavilion.position[0]+x*distance,pavilion.position[1]+z*distance] as Point2,rotation:Math.atan2(x,z),outward:[x,z] as Point2,floorY:.2145};
}
export type RailingRun={axis:'x'|'z';fixed:number;from:number;to:number;side:PavilionSide};
export function withCorridorOpenings(pavilion:PavilionConfig,corridors:CorridorConfig[]):PavilionConfig{
  return {...pavilion,openSides:Array.from(new Set([...(pavilion.openSides??[]),...corridors.filter(c=>c.connectTo===pavilion.id).map(c=>c.side)]))};
}
/** Both rendering and continuity checks use the actual planned railing runs. */
export function pavilionRailings(config:PavilionConfig):RailingRun[]{
  const x=config.platform[0]*.4,z=config.platform[1]*.4,runs:RailingRun[]=[
    {side:'back',axis:'x',fixed:-z,from:-x,to:x},
    {side:'left',axis:'z',fixed:-x,from:-z,to:z},
    {side:'right',axis:'z',fixed:x,from:-z,to:z},
    {side:'front',axis:'x',fixed:z,from:-x,to:-.52},
    {side:'front',axis:'x',fixed:z,from:.52,to:x},
  ];
  return runs.filter(run=>!config.openSides?.includes(run.side));
}
