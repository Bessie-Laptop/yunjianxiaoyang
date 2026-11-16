import * as T from 'three';
import type {BaseConfig,LakeConfig} from './config';
import {basePoint,lakePoint} from './layout.ts';
export const SHORE_SEGMENTS=160;

/** An independent ground builder: zero, one or multiple lake openings. */
export function lawnWithOpenings(base:BaseConfig,lakes:LakeConfig[]){
  const shape=new T.Shape(Array.from({length:192},(_,i)=>{const [x,z]=basePoint(base,i/192,.999);return new T.Vector2(x,-z);}));
  for(const lake of lakes)shape.holes.push(new T.Path(Array.from({length:SHORE_SEGMENTS},(_,i)=>{
    const [x,z]=lakePoint(lake,i/SHORE_SEGMENTS,lake.openingScale);return new T.Vector2(x,-z);
  })));
  const g=new T.ShapeGeometry(shape);g.rotateX(-Math.PI/2);const p=g.attributes.position,uv=g.attributes.uv;
  for(let i=0;i<p.count;i++){p.setY(i,base.groundY);uv.setXY(i,p.getX(i)/base.size[0]+.5,p.getZ(i)/base.size[1]+.5);}
  g.computeVertexNormals();return g;
}
