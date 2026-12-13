import {useContext,useEffect,useLayoutEffect,useRef} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {MathUtils,OrthographicCamera,Spherical,Vector3} from 'three';
import {WorldSheepContext} from './worldSheepContext';
import type {RelicSheepId} from './landscape/catalogSheepProfiles';
import {angleDelta,chooseSheepFocusAngle} from './sheepFocusView';

type OrbitLimits={minAzimuthAngle:number;maxAzimuthAngle:number;maxPolarAngle:number};
type Orbit=OrbitLimits&{target:Vector3;minZoom:number;maxZoom:number;update:()=>void};
type View={position:Vector3;target:Vector3;zoom:number};
type SavedView=View&{orbit:Orbit;limits:OrbitLimits};

export default function SheepFocusCamera({viewKey,reset}:{viewKey:object|string|null;reset:number}){
  const explorer=useContext(WorldSheepContext);
  const focused=explorer?.focused;
  const invalidate=useThree(state=>state.invalidate);
  const camera=useThree(state=>state.camera);
  const previous=useRef<SavedView|null>(null);
  const lastFocus=useRef<RelicSheepId|null>(null);
  const goal=useRef<View|null>(null);
  const offset=useRef(new Vector3()).current;
  const arc=useRef(new Spherical()).current;
  const destinationArc=useRef(new Spherical()).current;
  useLayoutEffect(()=>{
    const saved=previous.current;
    if(saved&&camera instanceof OrthographicCamera){
      Object.assign(saved.orbit,saved.limits);
      camera.position.copy(saved.position);
      saved.orbit.target.copy(saved.target);
      camera.zoom=saved.zoom;
      camera.updateProjectionMatrix();
      saved.orbit.update();
    }
    previous.current=null;
    goal.current=null;
    lastFocus.current=null;
  },[viewKey,reset,camera]);
  useEffect(()=>{invalidate()},[focused,invalidate]);
  useEffect(()=>()=>{const saved=previous.current;if(saved)Object.assign(saved.orbit,saved.limits)},[]);

  useFrame(({camera,controls,scene,size},delta)=>{
    const orbit=controls as unknown as Orbit|null;
    if(!(camera instanceof OrthographicCamera)||!orbit)return;

    if(focused&&lastFocus.current!==focused){
      const sheep=explorer?.sheepObjects.get(focused);
      if(!sheep)return;
      if(!previous.current){
        const {minAzimuthAngle,maxAzimuthAngle,maxPolarAngle}=orbit;
        previous.current={
          position:camera.position.clone(),target:orbit.target.clone(),zoom:camera.zoom,
          orbit,limits:{minAzimuthAngle,maxAzimuthAngle,maxPolarAngle},
        };
        orbit.minAzimuthAngle=-Infinity;
        orbit.maxAzimuthAngle=Infinity;
        orbit.maxPolarAngle=Math.PI/2-MathUtils.degToRad(3);
      }

      arc.setFromVector3(offset.subVectors(camera.position,orbit.target));
      const angle=chooseSheepFocusAngle(scene,sheep,arc.radius,camera.layers.mask,
        {yaw:arc.theta,pitch:Math.PI/2-arc.phi});
      const target=sheep.object.getWorldPosition(new Vector3());
      target.y+=sheep.scale*.52;
      arc.theta=angle.yaw;
      arc.phi=Math.PI/2-angle.pitch;
      goal.current={
        position:new Vector3().setFromSpherical(arc).add(target),
        target,
        zoom:MathUtils.clamp(
          Math.max(previous.current.zoom,Math.min(size.width/4.8,size.height/4.2)),
          orbit.minZoom,orbit.maxZoom,
        ),
      };
      lastFocus.current=focused;
    }else if(!focused&&previous.current){
      lastFocus.current=null;
      goal.current=previous.current;
    }

    const view=goal.current;
    if(!view)return;
    const blend=window.matchMedia('(prefers-reduced-motion: reduce)').matches?1:1-Math.exp(-10*Math.min(delta,.05));
    if(focused){
      arc.setFromVector3(offset.subVectors(camera.position,orbit.target));
      destinationArc.setFromVector3(offset.subVectors(view.position,view.target));
      arc.theta+=angleDelta(arc.theta,destinationArc.theta)*blend;
      arc.phi=MathUtils.lerp(arc.phi,destinationArc.phi,blend);
      arc.radius=MathUtils.lerp(arc.radius,destinationArc.radius,blend);
      orbit.target.lerp(view.target,blend);
      camera.position.copy(orbit.target).add(offset.setFromSpherical(arc));
    }else{
      camera.position.lerp(view.position,blend);
      orbit.target.lerp(view.target,blend);
    }
    camera.zoom=MathUtils.lerp(camera.zoom,view.zoom,blend);
    if(camera.position.distanceToSquared(view.position)<.000001
      &&orbit.target.distanceToSquared(view.target)<.000001&&Math.abs(camera.zoom-view.zoom)<.04){
      camera.position.copy(view.position);
      orbit.target.copy(view.target);
      camera.zoom=view.zoom;
      goal.current=null;
      if(!focused&&previous.current){
        Object.assign(previous.current.orbit,previous.current.limits);
        previous.current=null;
      }
    }else{
      invalidate();
    }
    camera.updateProjectionMatrix();
    orbit.update();
  });

  return null;
}
