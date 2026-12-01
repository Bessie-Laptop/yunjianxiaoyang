import {groundOutline,insideOutline,boundaryDistance} from '../landscape/footprint.ts';
import {random} from '../landscape/layout.ts';
import type {Point2} from '../landscape/config';
import {ceramicBase,toCreek,toWorld,creekStart,creekEnd,creekCenter,creekWidth,terrainHeight,mainRocks,bambooGroves,fernBeds,creekBridge} from './config.ts';
import {ceramicSurfaceHeight} from './bridgeGeometry.ts';

export function ceramicNavigation(radius=.43,actors?:Map<string,Point2>){
  const outline=groundOutline(ceramicBase);
  const bridge=creekBridge,center=creekCenter(bridge.v),half=bridge.length/2+bridge.ramp;
  const approaches=[toWorld(center-half-.07,bridge.v),toWorld(center+half+.07,bridge.v)];
  let reservation:{id:string;sign:number}|null=null;
  const cooldowns=new Map<string,number>();
  function valid(x:number,z:number){
    if(!insideOutline([x,z],outline)||boundaryDistance([x,z],outline)<radius+.14)return false;
    const [u,v]=toCreek(x,z);
    const onDeck=Math.abs(u-center)<=half+.005&&Math.abs(v-bridge.v)<bridge.width/2-radius-.025;
    const acrossBridge=Math.abs(u-center);
    const fromBridgeCenter=Math.abs(v-bridge.v);
    if(acrossBridge<half-.03&&!onDeck&&fromBridgeCenter<bridge.width/2+radius)return false;
    if(!onDeck&&v>creekStart-radius&&v<creekEnd+radius&&Math.abs(u-creekCenter(v))<creekWidth(Math.max(creekStart,Math.min(creekEnd,v)))+radius+.13)return false;
    for(const rock of mainRocks)if(Math.hypot(u-rock.uv[0],v-rock.uv[1])<Math.max(rock.size[0],rock.size[2])*.53+radius)return false;
    for(const grove of bambooGroves)if(Math.hypot(u-grove.uv[0],v-grove.uv[1])<grove.spread+radius+.10)return false;
    for(const [fu,fv,size] of fernBeds)if(Math.hypot(u-fu,v-fv)<size*.55+radius)return false;
    // Avoid the steep bank transitions; the sheep use the gentler meadow.
    const gradient=Math.hypot(terrainHeight(x+.1,z)-terrainHeight(x-.1,z),terrainHeight(x,z+.1)-terrainHeight(x,z-.1))/.2;
    return onDeck||gradient<.55;
  }
  function clear(a:Point2,b:Point2){
    const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.07));
    for(let i=0;i<=n;i++)if(!valid(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))return false;
    return true;
  }
  function target(from:Point2,seed:number):Point2|null{
    const [u]=toCreek(...from),side=u<center?0:1,entry=approaches[side],exit=approaches[1-side];
    if(reservation&&actors){
      const owner=actors.get(reservation.id);
      if(!owner)reservation=null;
      else if((toCreek(...owner)[0]-center)*reservation.sign<-(half+.03)){
        // Explore the new bank before turning back, leaving the bridge available
        // for the other sheep instead of repeatedly reserving it at the exit.
        cooldowns.set(reservation.id,5);reservation=null;
      }
    }
    const id=actors?[...actors].find(([,p])=>Math.hypot(p[0]-from[0],p[1]-from[1])<.05)?.[0]:undefined;
    const cooling=id?(cooldowns.get(id)??0):0;if(id&&cooling>0)cooldowns.set(id,cooling-1);
    const busy=(reservation&&reservation.id!==id)||cooling>0;
    if(!busy&&Math.hypot(from[0]-entry[0],from[1]-entry[1])<.22&&clear(from,exit)){
      if(id)reservation={id,sign:side===0?-1:1};return exit;
    }
    if(!busy&&random(seed+41)<.65&&clear(from,entry))return entry;
    for(let i=0;i<70;i++){
      const a=random(seed+i*3.7)*Math.PI*2,r=.35+random(seed+i*7.9+31)*1.3;
      const to:Point2=[from[0]+Math.cos(a)*r,from[1]+Math.sin(a)*r],[tu,tv]=toCreek(...to);
      if(busy&&Math.abs(tu-center)<half+.3&&Math.abs(tv-bridge.v)<bridge.width/2+radius)continue;
      if(clear(from,to))return to;
    }return null;
  }
  return {valid,clear,target,height:ceramicSurfaceHeight};
}
