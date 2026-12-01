import {useEffect,useRef} from 'react';
import {useThree} from '@react-three/fiber';
import * as T from 'three';

export type PlantPart={position:T.Vector3;quaternion:T.Quaternion;scale:T.Vector3;color:string};
export default function PlantInstances({geometry,items,vertexColors=false,roughness=.86,shadows=false,material,depthMaterial}:{geometry:T.BufferGeometry;items:PlantPart[];vertexColors?:boolean;roughness?:number;shadows?:boolean;material?:T.MeshStandardMaterial;depthMaterial?:T.MeshDepthMaterial}){
  const ref=useRef<T.InstancedMesh>(null),{invalidate}=useThree();
  useEffect(()=>{
    const mesh=ref.current;if(!mesh)return;const matrix=new T.Matrix4(),color=new T.Color();
    items.forEach((part,i)=>{matrix.compose(part.position,part.quaternion,part.scale);mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color.set(part.color));});
    mesh.count=items.length;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere();invalidate();
  },[items,invalidate]);
  return <instancedMesh castShadow={shadows} receiveShadow={shadows} key={items.length} ref={ref} args={[geometry,material,Math.max(1,items.length)]} customDepthMaterial={depthMaterial}>
    {!material&&<meshStandardMaterial vertexColors={vertexColors} roughness={roughness} side={T.DoubleSide}/>}
  </instancedMesh>;
}
