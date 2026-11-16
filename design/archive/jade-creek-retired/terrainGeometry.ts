import * as T from 'three';
import {TessellateModifier} from 'three/addons/modifiers/TessellateModifier.js';
import {groundOutline,insideOutline,clipToOutline} from '../landscape/footprint.ts';
import type {Point2} from '../landscape/config';
import {ceramicBase,creekStart,creekEnd,creekCenter,creekWidth,toWorld,toCreek,terrainHeight,waterHeight} from './config.ts';

export function islandShape(){return new T.Shape(ceramicOutline.map(([x,z])=>new T.Vector2(x,-z))); }
export const ceramicOutline=groundOutline(ceramicBase);
function segmentExit(a:Point2,b:Point2){
  const dx=b[0]-a[0],dz=b[1]-a[1];let best:{point:Point2;edge:number;t:number}|null=null;
  for(let i=0;i<ceramicOutline.length;i++){
    const c=ceramicOutline[i],d=ceramicOutline[(i+1)%ceramicOutline.length],ex=d[0]-c[0],ez=d[1]-c[1],det=dx*ez-dz*ex;
    if(Math.abs(det)<1e-10)continue;
    const cx=c[0]-a[0],cz=c[1]-a[1],t=(cx*ez-cz*ex)/det,u=(cx*dz-cz*dx)/det;
    if(t>=0&&t<=1&&u>=0&&u<=1&&(!best||t<best.t))best={point:[a[0]+t*dx,a[1]+t*dz],edge:i,t};
  }
  if(!best)throw new Error('溪岸未找到浮岛出口');return best;
}
export function openCreekBanks(){
  return [-1,1].map(side=>{
    const points:Point2[]=[];
    for(let i=0;i<=320;i++){
      const v=creekStart+(creekEnd-creekStart)*i/320,p=toWorld(creekCenter(v)+side*creekWidth(v),v);
      if(points.length&&!insideOutline(p,ceramicOutline)){
        const exit=segmentExit(points.at(-1)!,p);points.push(exit.point);return {points,edge:exit.edge};
      }points.push(p);
    }
    throw new Error('溪岸需要在浮岛边缘形成出口');
  });
}
/** A single U-shaped land contour: the creek is a true open notch, not a hole
 * crossing the outer polygon (which would create invalid triangulation). */
export function openMeadowShape(){
  const [left,right]=openCreekBanks(),n=ceramicOutline.length;
  const forward=(left.edge-right.edge+n)%n,dir=forward>n/2?1:-1;
  const points:Point2[]=[...left.points.slice().reverse(),...right.points];
  let edge=right.edge;
  for(let i=0;i<n;i++){
    if(edge===left.edge)break;
    points.push(ceramicOutline[(edge+(dir===1?1:0)+n)%n]);edge=(edge+dir+n)%n;
  }
  return new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)));
}
export function riverOutline(){
  const points:T.Vector2[]=[];
  for(const side of [-1,1])for(let i=0;i<=160;i++){
    const t=side===-1?i/160:1-i/160,v=creekStart+(creekEnd-creekStart)*t;
    const [x,z]=toWorld(creekCenter(v)+side*creekWidth(v),v);points.push(new T.Vector2(x,-z));
  }
  return points;
}
export function meadowGeometry(){
  const shape=openMeadowShape();
  const flat=new T.ShapeGeometry(shape);flat.rotateX(-Math.PI/2);
  const g=new TessellateModifier(.32,10).modify(flat);flat.dispose();
  const p=g.attributes.position,colors:number[]=[],normals:number[]=[];
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),y=terrainHeight(x,z);p.setY(i,y);
    const [u,v]=toCreek(x,z),d=Math.abs(u-creekCenter(v))-creekWidth(v);
    const c=new T.Color('#a8c65b').lerp(new T.Color('#8bad47'),Math.exp(-Math.max(0,d)*1.3)*.48);
    c.lerp(new T.Color('#b4bd78'),(.5+.5*Math.sin(x*2.5+z*.8)*Math.sin(z*2-x))*.14);
    colors.push(c.r,c.g,c.b);
    const n=new T.Vector3(-(terrainHeight(x+.01,z)-terrainHeight(x-.01,z))/.02,1,-(terrainHeight(x,z+.01)-terrainHeight(x,z-.01))/.02).normalize();normals.push(n.x,n.y,n.z);
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));g.computeBoundingSphere();return g;
}
export function creekRibbon(from:number,to:number,level:number,bed=false){
  const positions:number[]=[],indices:number[]=[],rows=Math.max(8,Math.ceil((to-from)*20)),cols=20;
  for(let j=0;j<=rows;j++){
    const v=from+(to-from)*j/rows,w=creekWidth(v)*(bed?1.03:.985);
    for(let k=0;k<=cols;k++){
      const u=k/cols*2-1,[x,z]=toWorld(creekCenter(v)+u*w,v);
      const y=bed?waterHeight(v)-.11+(Math.abs(u)**3)*.11:level;
      positions.push(x,y,z);
      if(j<rows&&k<cols){const a=j*(cols+1)+k;indices.push(a,a+cols+1,a+1,a+1,a+cols+1,a+cols+2)}
    }
  }
  const clipped:number[]=[],clippedUV:number[]=[],clippedColors:number[]=[];
  for(let i=0;i<indices.length;i+=3){
    const tri=indices.slice(i,i+3).map(ix=>[positions[ix*3],positions[ix*3+2]] as Point2);
    for(const poly of clipToOutline(tri,ceramicOutline))for(let j=1;j<poly.length-1;j++)for(const [x,z] of [poly[0],poly[j],poly[j+1]]){
      const [u,v]=toCreek(x,z),r=(u-creekCenter(v))/creekWidth(v),y=bed?waterHeight(v)-.11+(Math.abs(r)**3)*.11:level;
      clipped.push(x,y,z);clippedUV.push((r+1)*.5,(v-creekStart)/(creekEnd-creekStart));
      const color=new T.Color('#c9c69d').lerp(new T.Color('#7eaa96'),1-Math.min(1,Math.abs(r)));clippedColors.push(color.r,color.g,color.b);
    }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(clipped,3));g.setAttribute('uv',new T.Float32BufferAttribute(clippedUV,2));g.setAttribute('color',new T.Float32BufferAttribute(clippedColors,3));g.computeVertexNormals();return g;
}

export function sodRimGeometry(){
  const p:number[]=[],ix:number[]=[];
  for(let i=0;i<ceramicOutline.length;i++){
    const a=ceramicOutline[i],b=ceramicOutline[(i+1)%ceramicOutline.length];
    const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.045));
    for(let j=0;j<n;j++){
      const q=[j/n,(j+1)/n].map(t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t] as Point2);
      const [u,v]=toCreek((q[0][0]+q[1][0])*.5,(q[0][1]+q[1][1])*.5),mouth=v>creekStart&&Math.abs(u-creekCenter(v))<creekWidth(v),top=mouth?-.075:.045,k=p.length/3;
      p.push(q[0][0],-.26,q[0][1],q[1][0],-.26,q[1][1],q[0][0],top,q[0][1],q[1][0],top,q[1][1]);ix.push(k,k+2,k+1,k+1,k+2,k+3);
    }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g;
}

export function creekBankWalls(){
  const p:number[]=[],colors:number[]=[],ix:number[]=[];
  openCreekBanks().forEach((bank,side)=>{
    const offset=p.length/3;
    bank.points.forEach(([x,z],i)=>{
      const [u,v]=toCreek(x,z),[bx,bz]=toWorld(u+(side===0?.025:-.025),v);
      p.push(x,terrainHeight(x,z),z,bx,waterHeight(v)-.11,bz);
      const top=new T.Color('#899e5e'),bottom=new T.Color('#b1af8a');colors.push(top.r,top.g,top.b,bottom.r,bottom.g,bottom.b);
      if(i<bank.points.length-1){const k=offset+i*2;if(side===0)ix.push(k,k+1,k+2,k+2,k+1,k+3);else ix.push(k,k+2,k+1,k+2,k+3,k+1)}
    });
  });
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(ix);g.computeVertexNormals();return g;
}

