import {useContext,useEffect,useLayoutEffect,useRef} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {MathUtils,OrthographicCamera,Spherical,Vector3} from 'three';
import {WorldSheepContext} from './worldSheepContext';
import type {RelicSheepId} from './landscape/catalogSheepProfiles';
import {angleDelta,chooseSheepFocusAngle,sheepFocusBounds,type SheepFocusLimits} from './sheepFocusView';

type Orbit=SheepFocusLimits&{target:Vector3;minZoom:number;maxZoom:number;update:()=>void};
type View={position:Vector3;target:Vector3;zoom:number};
type Tracking={id:RelicSheepId;center:Vector3;lastPosition:Vector3;checkAfter:number};

export default function SheepFocusCamera({viewKey,reset}:{viewKey:object|string|null;reset:number}){
  const explorer=useContext(WorldSheepContext);
  const focused=explorer?.focused;
  const invalidate=useThree(state=>state.invalidate);
  const camera=useThree(state=>state.camera);
  const previous=useRef<View|null>(null);
  const tracking=useRef<Tracking|null>(null);
  const goal=useRef<View|null>(null);
  const offset=useRef(new Vector3()).current;
  const target=useRef(new Vector3()).current;
  const movement=useRef(new Vector3()).current;
  const arc=useRef(new Spherical()).current;
  const destinationArc=useRef(new Spherical()).current;
  useLayoutEffect(()=>{
    previous.current=null;
    goal.current=null;
    tracking.current=null;
  },[viewKey,reset,camera]);
  useEffect(()=>{invalidate()},[focused,invalidate]);

  useFrame(({camera,controls,scene,size,clock},delta)=>{
    const orbit=controls as unknown as Orbit|null;
    if(!(camera instanceof OrthographicCamera)||!orbit)return;

    const blend=window.matchMedia('(prefers-reduced-motion: reduce)').matches?1:1-Math.exp(-10*Math.min(delta,.05));
    if(focused){
      const sheep=explorer?.sheepObjects.get(focused);
      if(!sheep)return;
      previous.current??={position:camera.position.clone(),target:orbit.target.clone(),zoom:camera.zoom};
      const now=clock.elapsedTime;
      let tracked=tracking.current;
      sheep.object.getWorldPosition(target);
      const newSheep=tracked?.id!==focused;
      const moved=tracked&&now>=tracked.checkAfter&&tracked.lastPosition.distanceToSquared(target)>.36;
      if(newSheep||moved){
        const bounds=sheepFocusBounds(sheep);
        const center=bounds.getCenter(new Vector3());
        tracked={id:focused,center,lastPosition:target.clone(),checkAfter:now+.65};
        tracking.current=tracked;
        arc.setFromVector3(offset.subVectors(camera.position,orbit.target));
        const currentAngle={yaw:arc.theta,pitch:Math.PI/2-arc.phi};
        const angle=chooseSheepFocusAngle(scene,sheep,bounds,arc.radius,camera.layers.mask,currentAngle,orbit,!newSheep);
        if(newSheep||angle.yaw!==currentAngle.yaw||angle.pitch!==currentAngle.pitch){
          sheep.object.localToWorld(target.copy(center));
          arc.theta=angle.yaw;
          arc.phi=Math.PI/2-angle.pitch;
          const diameter=bounds.getSize(new Vector3()).length();
          const fit=Math.min(size.width,size.height)*.76/diameter;
          const desiredZoom=newSheep?Math.max(previous.current.zoom,Math.min(size.width/4.8,size.height/4.2)):camera.zoom;
          goal.current={
            position:new Vector3().setFromSpherical(arc).add(target),
            target:target.clone(),
            zoom:MathUtils.clamp(Math.min(desiredZoom,fit),orbit.minZoom,orbit.maxZoom),
          };
        }
      }
      if(!tracked)return;
      sheep.object.localToWorld(target.copy(tracked.center));
      if(goal.current){
        goal.current.position.add(movement.subVectors(target,goal.current.target));
        goal.current.target.copy(target);
      }else{
        movement.subVectors(target,orbit.target);
        if(movement.lengthSq()<.000001)return;
        movement.multiplyScalar(blend);
        orbit.target.add(movement);
        camera.position.add(movement);
        orbit.update();
        invalidate();
        return;
      }
    }else if(!focused&&previous.current){
      tracking.current=null;
      goal.current=previous.current;
    }

    const view=goal.current;
    if(!view)return;
    arc.setFromVector3(offset.subVectors(camera.position,orbit.target));
    destinationArc.setFromVector3(offset.subVectors(view.position,view.target));
    arc.theta+=angleDelta(arc.theta,destinationArc.theta)*blend;
    arc.phi=MathUtils.lerp(arc.phi,destinationArc.phi,blend);
    arc.radius=MathUtils.lerp(arc.radius,destinationArc.radius,blend);
    orbit.target.lerp(view.target,blend);
    camera.position.copy(orbit.target).add(offset.setFromSpherical(arc));
    camera.zoom=MathUtils.lerp(camera.zoom,view.zoom,blend);
    if(camera.position.distanceToSquared(view.position)<.000001
      &&orbit.target.distanceToSquared(view.target)<.000001&&Math.abs(camera.zoom-view.zoom)<.04){
      camera.position.copy(view.position);
      orbit.target.copy(view.target);
      camera.zoom=view.zoom;
      goal.current=null;
      if(!focused)previous.current=null;
    }else{
      invalidate();
    }
    camera.updateProjectionMatrix();
    orbit.update();
  });

  return null;
}
