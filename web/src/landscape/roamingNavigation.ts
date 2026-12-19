import type {Point2,SheepConfig} from './config';
import type {RelicSheepId} from './catalogSheepProfiles';
import {random} from './layout.ts';

export type RoamingNavigation={
  valid:(x:number,z:number)=>boolean;
  clear:(from:Point2,to:Point2)=>boolean;
  target:(from:Point2,seed:number)=>Point2|null;
  height:(x:number,z:number)=>number;
};

export function roamingNavigation(valid:RoamingNavigation['valid'],height:RoamingNavigation['height']):RoamingNavigation{
  function clear(from:Point2,to:Point2){
    const steps=Math.max(1,Math.ceil(Math.hypot(to[0]-from[0],to[1]-from[1])/.09));
    for(let i=0;i<=steps;i++){
      const t=i/steps;
      if(!valid(from[0]+(to[0]-from[0])*t,from[1]+(to[1]-from[1])*t))return false;
    }
    return true;
  }
  function target(from:Point2,seed:number):Point2|null{
    for(let i=0;i<60;i++){
      const angle=random(seed+i*19)*Math.PI*2,distance=.55+random(seed+i*31+7)*1.6;
      const to:Point2=[from[0]+Math.cos(angle)*distance,from[1]+Math.sin(angle)*distance];
      if(clear(from,to))return to;
    }
    return null;
  }
  return {valid,clear,target,height};
}

export function placeCatalogSheep(ids:readonly RelicSheepId[],navigation:RoamingNavigation,halfWidth:number,occupied:readonly Point2[]=[],scale=.55):SheepConfig[]{
  const available:Point2[]=[];
  const divisions=Math.ceil(halfWidth*4);
  for(let row=-divisions;row<=divisions;row++)for(let col=-divisions;col<=divisions;col++){
    const x=col*.25,z=row*.25;
    if(navigation.valid(x,z))available.push([x,z]);
  }
  const used=[...occupied];
  return ids.map(id=>{
    const index=Number(id.slice(1)),seed=index*137+41;
    const start=Math.floor(random(seed+15)*available.length);
    const candidates=[...available.slice(start),...available.slice(0,start)];
    const room=(point:Point2,spacing:number)=>used.every(other=>Math.hypot(point[0]-other[0],point[1]-other[1])>=spacing);
    const position=candidates.find(point=>room(point,.85)&&navigation.target(point,seed)!==null)
      ??candidates.find(point=>room(point,.60));
    if(!position)throw new Error(`No available ground for ${id}`);
    used.push(position);
    const sizeFactor=catalogSheepSize[id]??1;
    return {id,relicId:id,position,scale:scale*(.92+random(seed+83)*.16)*sizeFactor,speed:.35+random(seed+1)*.16,seed};
  });
}

const catalogSheepSize:Partial<Record<RelicSheepId,number>>={
  r1:1.0925, // 羊父丁方鼎
  r2:1.0925, // 铜羊灯
  r21:.924, // 周芝岩款竹根雕羊
  r22:1.20, // 石羊（一）
  r24:.782, // 陶幼龄羊
  r28:1.20, // 石羊（二）
};
