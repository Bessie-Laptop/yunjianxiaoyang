import {useLayoutEffect} from 'react';
import {useThree} from '@react-three/fiber';
import * as T from 'three';
/** Warm spring sunlight with projected shadows. */
export default function GardenLighting(){const {scene,invalidate}=useThree();useLayoutEffect(()=>{scene.traverse(o=>{const mesh=o as T.Mesh;if(!mesh.isMesh||mesh.userData.isBackdrop)return;const materials=Array.isArray(mesh.material)?mesh.material:[mesh.material];if(materials.some(m=>m instanceof T.ShadowMaterial||m instanceof T.MeshBasicMaterial&&m.transparent&&m.depthWrite===false)){mesh.visible=false;return}materials.forEach(m=>{if(!(m instanceof T.MeshStandardMaterial)||m.userData.springTone)return;m.userData.springTone=true;const previous=m.onBeforeCompile,oldKey=m.customProgramCacheKey.bind(m);m.onBeforeCompile=(shader,renderer)=>{previous.call(m,shader,renderer);shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
float springGreen=step(diffuseColor.r*.95,diffuseColor.g)*step(diffuseColor.b*1.15,diffuseColor.g);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.43,.64,.22),springGreen*.18);`)};m.customProgramCacheKey=()=>oldKey()+':fresh-green-v2';m.needsUpdate=true;});});invalidate()},[scene,invalidate]);return <directionalLight position={[5,8,6]} intensity={1.65} color="#fff4dc" castShadow shadow-mapSize={[2048,2048]} shadow-camera-left={-7} shadow-camera-right={7} shadow-camera-top={7} shadow-camera-bottom={-7} shadow-camera-near={.5} shadow-camera-far={25} shadow-normalBias={.025} shadow-bias={-.0002} shadow-radius={3}/>}

