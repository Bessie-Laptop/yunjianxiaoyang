import {useMemo,useRef} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import * as T from 'three';
import {waterFragment} from '../Lakeside';
import type {LakeConfig} from './config';

export default function PondSurface({geometry,water,motion}:{geometry:T.BufferGeometry;water:LakeConfig['water'];motion:boolean}){
  const material=useRef<T.ShaderMaterial>(null),{invalidate}=useThree();
  const uniforms=useMemo(()=>({time:{value:0},shoreShape:{value:new T.Vector3()},deepColor:{value:new T.Vector3(...water.deep)},middleColor:{value:new T.Vector3(...water.middle)},shallowColor:{value:new T.Vector3(...water.shallow)}}),[water]);
  useFrame((_,dt)=>{if(motion&&material.current){material.current.uniforms.time.value+=Math.min(dt,.08)*water.speed;invalidate()}});
  return <group position={[0,-.018,0]}>
    <mesh geometry={geometry}><shaderMaterial ref={material} uniforms={uniforms} vertexShader={'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'} fragmentShader={waterFragment}/></mesh>
    <mesh geometry={geometry} position={[0,.002,0]} receiveShadow><shadowMaterial transparent opacity={.24} depthWrite={false}/></mesh>
  </group>;
}
