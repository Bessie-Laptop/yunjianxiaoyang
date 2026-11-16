import {useEffect,useMemo,useRef} from 'react';
import {useThree} from '@react-three/fiber';
import * as T from 'three';

export type GrassBlade={position:[number,number,number];yaw:number;height:number;width:number;lean:number;color:string;depth?:number};
function simpleBladeGeometry(){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,-.32,.5,.18,.32,.5,.18,0,1,.52],3));
  g.setIndex([0,2,1,1,2,3,2,4,3]);g.computeVertexNormals();return g;
}
export default function Grass({blades,shape='blade'}:{blades:GrassBlade[];shape?:'blade'|'edge'}){
  const ref=useRef<T.InstancedMesh>(null),{invalidate}=useThree();
  const geometry=useMemo(()=>shape==='blade'?simpleBladeGeometry():new T.ConeGeometry(.5,1,3).translate(0,.5,0),[shape]);
  useEffect(()=>{
    if(!ref.current)return;const o=new T.Object3D(),c=new T.Color();
    blades.forEach((b,i)=>{o.position.set(...b.position);o.rotation.set(0,b.yaw,b.lean);o.scale.set(b.width,b.height,b.depth??b.height*.6);o.updateMatrix();ref.current!.setMatrixAt(i,o.matrix);ref.current!.setColorAt(i,c.set(b.color));});
    ref.current.count=blades.length;ref.current.instanceMatrix.needsUpdate=true;if(ref.current.instanceColor)ref.current.instanceColor.needsUpdate=true;ref.current.computeBoundingSphere();invalidate();
  },[blades,invalidate]);
  useEffect(()=>()=>geometry.dispose(),[geometry]);
  return <instancedMesh key={blades.length} ref={ref} args={[geometry,undefined,Math.max(1,blades.length)]}><meshStandardMaterial roughness={1} side={shape==='blade'?T.DoubleSide:T.FrontSide}/></instancedMesh>;
}
