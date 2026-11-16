import {useMemo,useRef,type MutableRefObject} from 'react';
import {useFrame} from '@react-three/fiber';
import * as T from 'three';
import {random} from '../landscape/layout';
export type LeafBurst={start:number;serial:number};

/** A separate particle canopy: source foliage is never removed or modified. */
export default function FallingLeaves({geometry,sources,root,seed,burst,normalCount=24,extraCount=220}:{geometry:T.BufferGeometry;sources:T.Vector3[];root:[number,number,number];seed:number;burst:MutableRefObject<LeafBurst>;normalCount?:number;extraCount?:number}){
 const NORMAL=normalCount,TOTAL=normalCount+extraCount; const ref=useRef<T.InstancedMesh>(null);
 const scratch=useMemo(()=>({m:new T.Matrix4(),p:new T.Vector3(),q:new T.Quaternion(),s:new T.Vector3(),e:new T.Euler()}),[]);
 const colors=useMemo(()=>Array.from({length:TOTAL},(_,i)=>new T.Color(['#bd4c16','#d27023','#d79736','#a9441d'][i%4])),[TOTAL]);
 const initialized=useRef(false);
 useFrame(()=>{const mesh=ref.current;if(!mesh)return;const now=performance.now()/1000,elapsed=now-burst.current.start;
 if(!initialized.current){colors.forEach((c,i)=>mesh.setColorAt(i,c));if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;initialized.current=true;}
 for(let i=0;i<TOTAL;i++){
 const extra=i>=NORMAL,rand=(n:number)=>random(seed+i*17.31+n+(extra?burst.current.serial*91:0)),source=sources[Math.floor(rand(2)*sources.length)];
 let age=extra?elapsed-rand(5)*.45:(now*.8+rand(7)*4.8)%4.8;
 const active=!extra||(elapsed>=0&&elapsed<3&&age>=0);
 const fall=.58+rand(13)*.23,sway=Math.sin(age*2.3+rand(19)*6.28)*.13;
 const x=source.x+age*(.13+rand(23)*.15)+sway,z=source.z+age*(rand(29)-.35)*.18;
 const wx=x+root[0],wz=z+root[2],u=(wx-wz)*Math.SQRT1_2,v=(wx+wz)*Math.SQRT1_2;
 const ground=.12+.22*Math.exp(-((u+1)**2/6+(v+2.4)**2/2))+.07*Math.sin(u*.7)*Math.cos(v*.8)-root[1]+.025;
 const fallingY=source.y-age*fall,landingAge=(source.y-ground)/fall;
 const fade=active?Math.max(0,Math.min(1,age/.12,(landingAge+.38-age)/.38,extra?(3-elapsed)/.25:(4.8-age)/.25)):0;
 const len=(.10+rand(31)*.065)*fade;
 scratch.p.set(x,Math.max(ground,fallingY),z);scratch.e.set(age*(1.3+rand(41))+.3,rand(43)*6.28+age*.9,Math.sin(age*3+rand(47)*6.28)*.8);scratch.q.setFromEuler(scratch.e);scratch.s.setScalar(len);scratch.m.compose(scratch.p,scratch.q,scratch.s);mesh.setMatrixAt(i,scratch.m);
 }
 mesh.instanceMatrix.needsUpdate=true;
 });
 return <instancedMesh name="FallingMapleLeaves" ref={ref} args={[geometry,undefined,TOTAL]} frustumCulled={false}><meshStandardMaterial vertexColors side={T.DoubleSide} roughness={.82}/></instancedMesh>;
}

