import * as T from 'three';
import type {PavilionConfig} from './config';

const roofBackingOffset=-.015;

/** All roof parts derive from one section so corner ridges and fascia stay attached. */
export function roofPoint(config:PavilionConfig,side:number,u:number,v:number,offset=0):T.Vector3{
  const half=config.roofWidth*.5,x=u*v*half*Math.tan(Math.PI/8),z=v*half;
  const base=.23+config.columnHeight;
  // Each roof bay sags gently between its two raised hip ridges.
  const sag=.055*(1-u*u)*Math.pow(v,1.6);
  // A flowing concave roof slope: steep near the finial, relaxed at the eave.
  const slope=1-1.65*v+.65*v*v;
  const cornerLift=.12*Math.pow(Math.abs(u),6)*Math.pow(v,7);
  const y=base+config.roofRise*slope+.025*Math.pow(v,10)+cornerLift-sag+offset;
  const a=side*Math.PI*.25;return new T.Vector3(x*Math.cos(a)+z*Math.sin(a)+config.roofPeak[0]*(1-v),y,-x*Math.sin(a)+z*Math.cos(a)+config.roofPeak[1]*(1-v));
}
export function pavilionRoof(config:PavilionConfig){
  const p:number[]=[],uv:number[]=[],ix:number[]=[],nx=64,ny=24;
  for(let side=0;side<8;side++){
    const start=p.length/3;
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const u=-1+2*i/nx,v=j/ny;
      // The tiles supply the visible relief. Keep the roof backing below them.
      const point=roofPoint(config,side,u,v,roofBackingOffset);
      p.push(point.x,point.y,point.z);uv.push(u*v*3.5+.5,v*1.5);
      if(j<ny&&i<nx){const a=start+j*(nx+1)+i;ix.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2);}
    }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g;
}
export function roofFascia(config:PavilionConfig){
  const p:number[]=[],ix:number[]=[];
  for(let side=0;side<8;side++){
    const start=p.length/3;
    for(let i=0;i<=64;i++){
      const point=roofPoint(config,side,-1+i/32,1);
      p.push(point.x,point.y+roofBackingOffset,point.z,point.x,point.y-.085,point.z);
      if(i<64){const a=start+i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2);}
    }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g;
}
