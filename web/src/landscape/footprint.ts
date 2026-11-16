import type {BaseConfig,Point2} from './config';
import {basePoint} from './layout.ts';
export function groundOutline(base:BaseConfig):Point2[]{return Array.from({length:192},(_,i)=>basePoint(base,i/192,.999));}
export function boundaryDistance([x,z]:Point2,outline:Point2[]){
  let min=Infinity;
  for(let i=0;i<outline.length;i++){
    const [ax,az]=outline[i],[bx,bz]=outline[(i+1)%outline.length],dx=bx-ax,dz=bz-az;
    const t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)));
    min=Math.min(min,Math.hypot(x-ax-t*dx,z-az-t*dz));
  }return min;
}
export function insideOutline(point:Point2,outline:Point2[]){
  if(boundaryDistance(point,outline)<1e-7)return true;
  const [x,z]=point;let inside=false;
  for(let i=0,j=outline.length-1;i<outline.length;j=i++){
    const [xi,zi]=outline[i],[xj,zj]=outline[j];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)inside=!inside;
  }return inside;
}
export function polygonArea(poly:Point2[]){return poly.reduce((sum,[x,z],i)=>{const next=poly[(i+1)%poly.length];return sum+x*next[1]-next[0]*z;},0)*.5;}
function clipTriangle(input:Point2[],triangle:Point2[]){
  let poly=input;const sign=Math.sign(polygonArea(triangle));
  for(let edge=0;edge<3&&poly.length;edge++){
    const [ax,az]=triangle[edge],[bx,bz]=triangle[(edge+1)%3];
    const distance=([x,z]:Point2)=>((bx-ax)*(z-az)-(bz-az)*(x-ax))*sign;
    const output:Point2[]=[];
    for(let i=0;i<poly.length;i++){
      const from=poly[i],to=poly[(i+1)%poly.length],da=distance(from),db=distance(to),a=da>=-1e-10,b=db>=-1e-10;
      if(a)output.push(from);
      if(a!==b){const t=da/(da-db);output.push([from[0]+(to[0]-from[0])*t,from[1]+(to[1]-from[1])*t]);}
    }poly=output;
  }
  const clean=poly.filter((p,i)=>i===0||Math.hypot(p[0]-poly[i-1][0],p[1]-poly[i-1][1])>1e-8);
  if(clean.length>2&&Math.hypot(clean[0][0]-clean.at(-1)![0],clean[0][1]-clean.at(-1)![1])<1e-8)clean.pop();
  return clean.length>=3&&Math.abs(polygonArea(clean))>1e-9?clean:[];
}
/** The island is star-shaped. Its exact sampled triangle fan also handles chipped,
 * slightly concave contour segments without approximating them by a rectangle.
 */
export function clipToOutline(poly:Point2[],outline:Point2[]):Point2[][]{
  if(poly.every(p=>insideOutline(p,outline)))return [poly];
  const fragments:Point2[][]=[];
  for(let i=0;i<outline.length;i++){
    const cut=clipTriangle(poly,[[0,0],outline[i],outline[(i+1)%outline.length]]);if(cut.length)fragments.push(cut);
  }return fragments;
}
