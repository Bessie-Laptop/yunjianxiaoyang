import * as T from 'three';
import {MarchingCubes} from 'three/addons/objects/MarchingCubes.js';
import type {LakeRockConfig} from './config';

function ellipsoid(x:number,y:number,z:number,cx:number,cy:number,cz:number,rx:number,ry:number,rz:number){
  return (Math.hypot((x-cx)/rx,(y-cy)/ry,(z-cz)/rz)-1)*Math.min(rx,ry,rz);
}
function blend(a:number,b:number,k=.045){const h=Math.max(0,Math.min(1,.5+.5*(b-a)/k));return b*(1-h)+a*h-k*h*(1-h);}
/** Negative in rock, positive in air. Three separate warped tunnels really remove volume. */
export function rockDistance(x:number,y:number,z:number,seed=71){
  // Taper the crown toward the rock centre, without shifting it to either side.
  const upper=Math.max(0,Math.min(1,(y+.12)/.6));
  const taper=1-.38*upper;
  x/=taper;z/=taper;
  const lean=x-.20*(y+.5)*(1-upper);
  let body=ellipsoid(x,y,z,-.02,-.71,0,.64,.21,.43);
  body=blend(body,ellipsoid(lean,y,z,-.27,-.18,.02,.30,.58,.31),.10);
  body=blend(body,ellipsoid(lean,y,z,.18,-.16,-.05,.26,.57,.29),.10);
  body=blend(body,ellipsoid(lean,y,z,-.01,.30,-.02,.37,.22,.27),.10);
  body=blend(body,ellipsoid(lean,y,z,.39,-.52,.09,.23,.30,.29),.07);

  body=Math.max(body,.68*x+.21*z+.28*y-.54,-.58*x+.18*z+.22*y-.46,.24*x-.62*z+.12*y-.37);
  body=Math.max(body,-ellipsoid(x,y,z,-.35,.18,.28,.17,.23,.13));
  body=Math.max(body,-ellipsoid(x,y,z,.38,-.36,.28,.18,.21,.15));
  body=Math.max(body,-ellipsoid(x,y,z,-.19,-.65,.35,.22,.10,.14));
  // Broad weathering folds, rather than a noisy rippled surface.
  body+=.013*Math.sin(x*17+y*7+z*13)+.008*Math.sin(y*19-z*11+seed*.1);
  body=Math.max(body,-y-.88);
  const u=.833*x-.553*z,v=.553*x+.833*z;
  const holes=[[-.10,-.16,.145,.210],[-.30,-.40,.065,.080],[.26,-.10,.100,.145]];
  for(let i=0;i<holes.length;i++){
    const [cu,cy,ru,ry]=holes[i],warp=.035*Math.sin(v*5+i*1.4);
    const a=(u-cu-warp)/ru,b=(y-cy-.50*v-.015*Math.sin(v*6+i))/ry;
    const angle=Math.atan2(b,a),rim=1+.14*Math.sin(angle*3+i*1.7)+.075*Math.sin(angle*5-i*.8)+.035*Math.sin(angle*8+i);const hole=(Math.hypot(a,b)-rim)*Math.min(ru,ry);
    body=Math.max(body,-hole);
  }return body;
}
export function lakeRockGeometry(config:LakeRockConfig,resolution=68){
  const material=new T.MeshStandardMaterial(),surface=new MarchingCubes(resolution,material,false,false,40000);surface.isolation=0;
  for(let z=0;z<resolution;z++)for(let y=0;y<resolution;y++)for(let x=0;x<resolution;x++){
    surface.field[x+y*resolution+z*resolution*resolution]=-rockDistance(x/resolution*2-1,y/resolution*2-1,z/resolution*2-1,config.seed);
  }
  surface.update();
  const count=surface.geometry.drawRange.count,g=new T.BufferGeometry();
  const positions=(surface.geometry.attributes.position.array as Float32Array).slice(0,count*3),normals=(surface.geometry.attributes.normal.array as Float32Array).slice(0,count*3),colors:number[]=[];
  for(let i=0;i<count;i++){
    const x=positions[i*3],y=positions[i*3+1],z=positions[i*3+2],normal=new T.Vector3(normals[i*3],normals[i*3+1],normals[i*3+2]).normalize();
    const radial=new T.Vector3(x,y*.35,z).normalize(),cavity=normal.dot(radial)<-.12?.76:1;
    const grain=.92+.045*Math.sin(x*67+y*59+z*83)+.035*Math.sin(y*31+Math.sin(x*11)*2);
    const color=new T.Color().setRGB(grain*cavity,grain*cavity,grain*cavity);
    const moss=Math.max(0,Math.min(1,(-.43-y)*2.5))*(.5+.5*Math.sin(x*19+z*17))*.45;
    color.lerp(new T.Color('#8d9a68'),moss);colors.push(color.r,color.g,color.b);
  }
  g.setAttribute('position',new T.BufferAttribute(positions,3));g.setAttribute('normal',new T.BufferAttribute(normals,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.scale(config.size[0]/1.55,config.size[1]/1.8,config.size[2]/1.2);g.translate(0,config.size[1]*.88/1.8-.015,0);g.normalizeNormals();g.computeBoundingBox();g.computeBoundingSphere();
  surface.geometry.dispose();material.dispose();return g;
}



