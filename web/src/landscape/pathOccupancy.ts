import type {PathConfig} from './config';
import {pathCurve,pathWidthAt} from './pathGeometry.ts';

/** Stable grass/pebble exclusion area, including the section clipped at the island edge. */
export function pathOccupancy(paths:PathConfig[],margin=.025){
  const strips=paths.map(path=>({points:pathCurve(path).getSpacedPoints(120),path}));
  return (x:number,z:number)=>strips.some(({points,path})=>{
    for(let i=0;i<points.length-1;i++){
      const a=points[i],b=points[i+1],dx=b.x-a.x,dz=b.z-a.z;
      const t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz)));
      const radius=pathWidthAt(path,(i+t)/(points.length-1))*.5+margin;
      if((x-a.x-t*dx)**2+(z-a.z-t*dz)**2<=radius*radius)return true;
    }return false;
  });
}
