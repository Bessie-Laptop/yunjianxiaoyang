import {groundOutline,insideOutline,boundaryDistance} from '../landscape/footprint.ts';
import {random} from '../landscape/layout.ts';
import type {Point2} from '../landscape/config';
import {ceramicBase,toCreek,creekStart,creekEnd,creekCenter,creekWidth,terrainHeight,mainRocks} from './config.ts';
export function ceramicNavigation(radius=.43,_actors?:Map<string,Point2>){
 const outline=groundOutline(ceramicBase);
 function valid(x:number,z:number){if(!insideOutline([x,z],outline)||boundaryDistance([x,z],outline)<radius+.14)return false;const [u,v]=toCreek(x,z);if(v>creekStart-radius&&v<creekEnd+radius&&Math.abs(u-creekCenter(v))<creekWidth(Math.max(creekStart,Math.min(creekEnd,v)))+radius+.13)return false;for(const r of mainRocks)if(Math.hypot(u-r.uv[0],v-r.uv[1])<Math.max(r.size[0],r.size[2])*.53+radius)return false;for(const [a,b] of [[-3.1,-2.1],[-4,-1.1],[-2.3,-3.1]])if(Math.hypot(u-a,v-b)<radius+.2)return false;return Math.hypot(terrainHeight(x+.1,z)-terrainHeight(x-.1,z),terrainHeight(x,z+.1)-terrainHeight(x,z-.1))/.2<.55;}
 function clear(a:Point2,b:Point2){const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.05);for(let i=0;i<=n;i++)if(!valid(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))return false;return true;}
 function target(from:Point2,seed:number):Point2|null{for(let i=0;i<100;i++){const a=random(seed+i*3.7)*Math.PI*2,r=.3+random(seed+i*7.9+31)*1.3;const to:Point2=[from[0]+Math.cos(a)*r,from[1]+Math.sin(a)*r];if(clear(from,to))return to;}return null;}
 return {valid,clear,target,height:terrainHeight};
}
