import type {LandscapeConfig,Point2} from './config';
import {groundOutline,insideOutline,boundaryDistance} from './footprint.ts';
import {lakeUV,shorelineRadius,random} from './layout.ts';
import {corridorPlacement} from './corridorLayout.ts';
import {pathOccupancy} from './pathOccupancy.ts';
import {pathCurve} from './pathGeometry.ts';

export function sheepNavigation(scene:LandscapeConfig,radius=.19){
  const outline=groundOutline(scene.base);
  const paths=(scene.paths??[]).map(path=>({path,points:pathCurve(path).getSpacedPoints(100)}));
  const onStonePath=pathOccupancy(scene.paths??[],-radius*.55);
  function inBox(x:number,z:number,cx:number,cz:number,w:number,d:number,rotation:number){
    const dx=x-cx,dz=z-cz,c=Math.cos(rotation),s=Math.sin(rotation);
    return Math.abs(c*dx-s*dz)<w*.5+radius&&Math.abs(s*dx+c*dz)<d*.5+radius;
  }
  function valid(x:number,z:number){
    if(scene.paths?.some(path=>path.id==='garden-walk')&&!onStonePath(x,z))return false;
    if(!insideOutline([x,z],outline)||boundaryDistance([x,z],outline)<radius+.1)return false;
    for(const lake of scene.lakes){
      const [u,v]=lakeUV(lake,x,z),a=(u-.5)*2.3,b=(v-.5)*2.3;
      if(Math.hypot(a,b)/shorelineRadius(lake,Math.atan2(b,a))<lake.openingScale+radius/Math.min(...lake.radii))return false;
    }
    for(const p of scene.pavilions??[]){
      if(inBox(x,z,...p.position,...p.platform,p.rotation))return false;
      const c=Math.cos(p.rotation),s=Math.sin(p.rotation),distance=p.platform[1]*.5+.32;
      if(inBox(x,z,p.position[0]+s*distance,p.position[1]+c*distance,1.22,.68,p.rotation))return false;
    }
    for(const corridor of scene.corridors??[]){
      const p=scene.pavilions?.find(p=>p.id===corridor.connectTo);if(!p)continue;
      const at=corridorPlacement(p,corridor);
      if(inBox(x,z,at.position[0]+at.outward[0]*corridor.length*.5,at.position[1]+at.outward[1]*corridor.length*.5,corridor.width,corridor.length,at.rotation))return false;
    }
    for(const tree of [...(scene.blossomTrees??[]),...(scene.greenTrees??[])])if(Math.hypot(x-tree.position[0],z-tree.position[1])<.16+radius)return false;
    for(const rock of scene.lakeRocks??[])if(inBox(x,z,...rock.position,rock.size[0],rock.size[2],rock.rotation))return false;
    for(const lamp of scene.lanterns??[])if(Math.hypot(x-lamp.position[0],z-lamp.position[1])<.24*lamp.scale+radius)return false;
    for(const shrub of scene.shrubs??[])if(Math.hypot(x-shrub.position[0],z-shrub.position[1])<shrub.radius+radius)return false;
    for(const bed of scene.peonyBeds??[])for(const flower of bed.plants)if(Math.hypot(x-bed.position[0]-flower.position[0],z-bed.position[1]-flower.position[1])<flower.radius*.7+radius)return false;
    return true;
  }
  function clear(a:Point2,b:Point2){
    const steps=Math.max(1,Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.07));
    for(let i=0;i<=steps;i++)if(!valid(a[0]+(b[0]-a[0])*i/steps,a[1]+(b[1]-a[1])*i/steps))return false;
    return true;
  }
  function target(from:Point2,seed:number):Point2|null{
    for(let i=0;i<48;i++){
      const a=random(seed+i*3.7)*Math.PI*2,d=.6+random(seed+i*7.1+19)*1.55;
      const to:Point2=[from[0]+Math.sin(a)*d,from[1]+Math.cos(a)*d];if(clear(from,to))return to;
    }return null;
  }
  function height(x:number,z:number){
    let raised=0;
    for(const {path,points} of paths){
      let distance=Infinity;
      for(let i=0;i<points.length-1;i++){
        const a=points[i],b=points[i+1],dx=b.x-a.x,dz=b.z-a.z;
        const t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz)));
        distance=Math.min(distance,Math.hypot(x-a.x-t*dx,z-a.z-t*dz));
      }
      const t=Math.max(0,Math.min(1,(path.width*.5+.035-distance)/.10));
      raised=Math.max(raised,(path.thickness+.006)*t*t*(3-2*t));
    }return scene.base.groundY+raised;
  }
  return {valid,clear,target,height};
}
