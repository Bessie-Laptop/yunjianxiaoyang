import {useRef} from 'react';
import type {RootState} from '@react-three/fiber';
import {SoftClay,PinchedSheep,type ClayGesture} from './ClaySculpture';

import {Canvas} from '@react-three/fiber';
import {RoundedBox,OrbitControls} from '@react-three/drei';
import * as T from 'three';
export default function ClayScene({progress,step,color,gesture,angle=0}:{progress:number;step:number;color:string;gesture:ClayGesture;angle?:number}){const state=useRef<RootState|null>(null);const control=useRef<{enabled:boolean}|null>(null);return <Canvas onCreated={s=>{state.current=s}} onPointerDownCapture={e=>{const s=state.current;if(!s)return;const rect=e.currentTarget.getBoundingClientRect();s.raycaster.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1),s.camera);const hit=s.raycaster.intersectObjects(s.scene.children,true)[0];let o:T.Object3D|undefined=hit?.object;let clay=false;while(o){if(o.userData.clay){clay=true;break}o=o.parent??undefined}(e.nativeEvent as PointerEvent & {clayHit?:boolean}).clayHit=clay;if(control.current)control.current.enabled=!clay}} onPointerUpCapture={()=>{if(control.current)control.current.enabled=true}} onPointerCancel={()=>{if(control.current)control.current.enabled=true}} shadows dpr={[1,1.5]} camera={{position:[4,4.3,6],fov:37}}><color attach="background" args={['#f2efe5']}/><ambientLight intensity={1}/><hemisphereLight args={['#fff8e8','#b3baa0',1.2]}/><directionalLight position={[-3,7,4]} intensity={2} color="#fff0d8" castShadow shadow-mapSize={[1024,1024]}/><RoundedBox args={[6,.22,3.7]} radius={.12} position={[0,-.12,0]} receiveShadow><meshStandardMaterial color="#d9c2a4" roughness={.9}/></RoundedBox><mesh position={[0,.07,0]} receiveShadow><cylinderGeometry args={[1.6,1.7,.15,64]}/><meshStandardMaterial color="#c3b49c" roughness={.9}/></mesh><mesh position={[0,.19,0]} receiveShadow><cylinderGeometry args={[1.43,1.43,.09,64]}/><meshStandardMaterial color="#e2d7c3" roughness={.8}/></mesh>{[.7,1.05,1.3].map(r=><mesh key={r} position={[0,.24,0]} rotation={[-Math.PI/2,0,0]}><torusGeometry args={[r,.006,4,64]}/><meshStandardMaterial color="#c9baa0"/></mesh>)}<group userData={{clay:true}}>{step===0?<SoftClay gesture={gesture}/>:<PinchedSheep key="horn-rotation-180-fixed" progress={progress} step={step} color={color} angle={angle}/>}</group>{[-1,1].map((side)=><group key={side} position={[side*2.2,.1,0]} rotation={[0,side*.25,0]}><mesh rotation={[0,0,.1]}><cylinderGeometry args={[.06,.07,1.3,12]}/><meshStandardMaterial color="#ae9473"/></mesh><mesh position={[.15,.05,.65]} rotation={[Math.PI/2,0,.3]}><capsuleGeometry args={[.07,.85,5,10]}/><meshStandardMaterial color="#a5b59d"/></mesh><mesh position={[-.1,.05,-.65]} scale={[.25,.05,.37]}><sphereGeometry args={[1,16,12]}/><meshStandardMaterial color="#e4ddc8"/></mesh></group>)}<OrbitControls ref={control as never} makeDefault enablePan={false} enableZoom enableRotate enableDamping minDistance={4} maxDistance={12} minPolarAngle={.2} maxPolarAngle={Math.PI/2-.05} target={[0,.35,0]}/></Canvas>}








