import {useLayoutEffect} from 'react';
import {useThree} from '@react-three/fiber';
import * as T from 'three';
/** Soft spring daylight; no projected or baked shadow decals. Preserve pink petals and whites. */
export default function GardenLighting(){const {scene,invalidate}=useThree();useLayoutEffect(()=>{scene.traverse(o=>{const mesh=o as T.Mesh;if(!mesh.isMesh||mesh.userData.isBackdrop)return;mesh.castShadow=false;mesh.receiveShadow=false;const materials=Array.isArray(mesh.material)?mesh.material:[mesh.material];if(materials.some(m=>m instanceof T.ShadowMaterial||m instanceof T.MeshBasicMaterial&&m.transparent&&m.depthWrite===false)){mesh.visible=false;return}materials.forEach(m=>{if(!(m instanceof T.MeshStandardMaterial)||m.userData.springTone)return;m.userData.springTone=true;const previous=m.onBeforeCompile,oldKey=m.customProgramCacheKey.bind(m);m.onBeforeCompile=(shader,renderer)=>{previous.call(m,shader,renderer);shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
float springGreen=step(diffuseColor.r*.95,diffuseColor.g)*step(diffuseColor.b*1.15,diffuseColor.g);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.43,.64,.22),springGreen*.18);`)};m.customProgramCacheKey=()=>oldKey()+':fresh-green-v2';m.needsUpdate=true;});});invalidate()},[scene,invalidate]);return <directionalLight position={[-3,9,5]} intensity={1.35} color="#fff8e9"/>}

