import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import type {BaseConfig,PathConfig,Point2} from './config';
import {random} from './layout.ts';
import {groundOutline,clipToOutline,boundaryDistance} from './footprint.ts';

const pathProfiles=new WeakMap<T.CatmullRomCurve3,PathConfig>();
export function pathWidthAt(config:PathConfig,t:number){
  const fade=Math.max(0,1-t/.38);return config.width+((config.startWidth??config.width)-config.width)*fade*fade;
}
export function pathCurve(config:PathConfig){
  const curve=new T.CatmullRomCurve3(config.points.map(([x,z])=>new T.Vector3(x,0,z)),false,'centripetal');
  pathProfiles.set(curve,config);return curve;
}
function across(curve:T.CatmullRomCurve3,t:number,offset:number){
  const config=pathProfiles.get(curve);if(config)offset*=pathWidthAt(config,t)/config.width;
  const center=curve.getPointAt(t),tangent=curve.getTangentAt(t);return new T.Vector2(center.x-tangent.z*offset,-center.z-tangent.x*offset);
}
function patch(curve:T.CatmullRomCurve3,from:number,to:number,left:number,right:number){
  const points:T.Vector2[]=[],steps=4;
  for(let i=0;i<=steps;i++)points.push(across(curve,from+(to-from)*i/steps,left));
  for(let i=steps;i>=0;i--)points.push(across(curve,from+(to-from)*i/steps,right));
  return new T.Shape(points);
}
export function pathGeometry(config:PathConfig,groundY:number,base?:BaseConfig){
  if(config.points.length<2||config.width<=0||config.columns<1||!Number.isInteger(config.columns)||config.stoneLength<=0||config.gap<=0||config.gap>=config.width/config.columns||config.gap>=config.stoneLength*.5||config.thickness<=0||config.bevel<0||config.bevel>=config.thickness*.5||!config.colors.length)throw new Error(`小径参数无效：${config.id}`);
  const curve=pathCurve(config),length=curve.getLength();if(length<.01)throw new Error('小径控制点不能全部重合');
  if(config.edgeFlush&&!base)throw new Error('齐边小径需要基座轮廓配置');
  const outline=config.edgeFlush&&base?groundOutline(base):null;
  const grade=(x:number,z:number)=>{if(!outline)return 0;const t=Math.max(0,1-boundaryDistance([x,z],outline)/.38);return t*t*(3-2*t);};
  const rows=Math.max(2,Math.round(length/config.stoneLength)),dt=config.gap/length*.5,width=config.width/config.columns,tiles:T.BufferGeometry[]=[];
  let count=0;
  for(let col=0;col<config.columns;col++)for(let row=-1;row<rows;row++){
    const stagger=col%2===0?0:.5,from=Math.max(0,(row+stagger)/rows)+dt,to=Math.min(1,(row+stagger+1)/rows)-dt;
    if(from>=to)continue;
    // Subtle running-bond offsets remain shared between neighboring columns.
    const left=-config.width*.5+col*width+config.gap*.5,right=left+width-config.gap;
    const shape=patch(curve,from,to,left,right),points=shape.getPoints().map(p=>[p.x,-p.y] as Point2);
    if(Math.hypot(points[0][0]-points.at(-1)![0],points[0][1]-points.at(-1)![1])<1e-8)points.pop();
    const fragments=outline?clipToOutline(points,outline):[points];
    const cut=fragments.length!==1||fragments[0]!==points||!!outline&&points.some(p=>boundaryDistance(p,outline)<config.bevel);
    const color=new T.Color(config.colors[Math.floor(random(count+config.seed)*config.colors.length)]);
    for(const fragment of fragments){
      const bevel=cut?0:config.bevel;
      const clipped=new T.Shape(fragment.map(([x,z])=>new T.Vector2(x,-z)));
      const geo=new T.ExtrudeGeometry(clipped,{depth:config.thickness-bevel*2,bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel*.65,bevelSegments:2,steps:1,curveSegments:1});
      geo.rotateX(-Math.PI/2);geo.translate(0,groundY+.006+bevel,0);
      const p=geo.attributes.position,colors:number[]=[];
      for(let i=0;i<p.count;i++){
        p.setY(i,p.getY(i)-(.006+config.thickness)*grade(p.getX(i),p.getZ(i)));colors.push(color.r,color.g,color.b);
      }
      geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();tiles.push(geo);
    }
    if(fragments.length)count++;
  }
  const stones=mergeGeometries(tiles,false);tiles.forEach(g=>g.dispose());if(!stones)throw new Error('小径几何合并失败');
  // Fine sampled verge follows the complete S curve rather than a low-resolution polygon.
  function strip(extra:number,y:number){
    const p:number[]=[],uv:number[]=[],ix:number[]=[],steps=Math.max(80,rows*5);
    for(let i=0;i<=steps;i++){
      for(const side of [-1,1]){const v=across(curve,i/steps,side*(config.width*.5+extra));p.push(v.x,y,-v.y);uv.push(i/steps,side===1?1:0);}
      if(i<steps){const k=i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2);}
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g;
  }
  function clippedStrip(geo:T.BufferGeometry){
    if(!outline)return geo;
    const p=geo.attributes.position,uv=geo.attributes.uv,indices=geo.index!,positions:number[]=[],texcoords:number[]=[];
    for(let i=0;i<indices.count;i+=3){
      const ids=[indices.getX(i),indices.getX(i+1),indices.getX(i+2)],tri=ids.map(j=>[p.getX(j),p.getZ(j)] as Point2);
      const [[ax,az],[bx,bz],[cx,cz]]=tri,den=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz);
      if(Math.abs(den)<1e-12)continue;
      for(const poly of clipToOutline(tri,outline))for(let k=1;k<poly.length-1;k++)for(const [x,z] of [poly[0],poly[k],poly[k+1]]){
        const a=((bz-cz)*(x-cx)+(cx-bx)*(z-cz))/den,b=((cz-az)*(x-cx)+(ax-cx)*(z-cz))/den,c=1-a-b;
        const y=a*p.getY(ids[0])+b*p.getY(ids[1])+c*p.getY(ids[2]);positions.push(x,y-(y-groundY)*grade(x,z),z);
        texcoords.push(a*uv.getX(ids[0])+b*uv.getX(ids[1])+c*uv.getX(ids[2]),a*uv.getY(ids[0])+b*uv.getY(ids[1])+c*uv.getY(ids[2]));
      }
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(texcoords,2));g.computeVertexNormals();geo.dispose();return g;
  }
  return {stones,bed:clippedStrip(strip(.018,groundY+.004)),verge:clippedStrip(strip(.075,groundY+.002)),count,length};
}
