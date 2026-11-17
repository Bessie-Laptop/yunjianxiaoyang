import {useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import * as T from 'three';

export default function BronzeWeather({motion}:{motion:boolean}){
  const mesh=useRef<T.InstancedMesh>(null),time=useRef(0);
  const flakes=useMemo(()=>Array.from({length:220},(_,i)=>({x:Math.sin(i*127.1)*5.4,z:Math.cos(i*311.7)*5.4,y:(i*.618%1)*7,speed:.23+(i%7)*.045,size:.018+(i%4)*.009})),[]);
  useFrame((_,dt)=>{if(!mesh.current)return;if(motion)time.current+=Math.min(dt,.05);const o=new T.Object3D();flakes.forEach((f,i)=>{const y=((f.y-time.current*f.speed)%7+7)%7;o.position.set(f.x+Math.sin(time.current*.3+i)*.2,y+.14,f.z+Math.cos(time.current*.2+i)*.15);o.rotation.set(time.current*.12+i,0,.6);o.scale.setScalar(f.size);o.updateMatrix();mesh.current!.setMatrixAt(i,o.matrix)});mesh.current.instanceMatrix.needsUpdate=true});
  return <instancedMesh ref={mesh} args={[undefined,undefined,220]} frustumCulled={false}><octahedronGeometry args={[1,0]}/><meshBasicMaterial color="#ffffff" transparent opacity={.85}/></instancedMesh>;
}
