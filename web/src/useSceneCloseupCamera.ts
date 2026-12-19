import {useContext,useLayoutEffect,useRef} from 'react';
import {useThree} from '@react-three/fiber';
import {MathUtils,OrthographicCamera,Vector3} from 'three';
import {WorldSheepContext} from './worldSheepContext';
import type {CloseupAngle} from './SceneCloseups';

type Orbit={
  target:Vector3;
  enableDamping:boolean;
  minZoom:number;
  update:()=>void;
  addEventListener:(type:'change',listener:()=>void)=>void;
  removeEventListener:(type:'change',listener:()=>void)=>void;
};
type View={position:Vector3;target:Vector3;zoom:number};
const defaultOverviewZoom=1.04;

export default function useSceneCloseupCamera(
  viewKey:object|string|null, reset:number, target:Vector3, overviewOffset:Vector3, fit:readonly number[],
  closeupAngle:CloseupAngle|null, onOverviewChange:(changed:boolean)=>void,
){
  const {camera,controls,size,invalidate}=useThree();
  const clearFocus=useContext(WorldSheepContext)?.clearFocus;
  const overview=useRef<View|null>(null);
  const defaultOverview=useRef<View|null>(null);
  const closeupMinZoom=useRef(0);
  const applied=useRef<{viewKey:typeof viewKey;reset:number;controls:typeof controls;camera:typeof camera}|null>(null);

  useLayoutEffect(()=>{
    if(!(camera instanceof OrthographicCamera)||!controls||!size.width||!size.height)return;
    const orbit=controls as unknown as Orbit;
    const last=applied.current;
    if(last?.viewKey===viewKey&&last.reset===reset&&last.controls===controls&&last.camera===camera)return;

    const resetView=!last||last.reset!==reset||last.controls!==controls||last.camera!==camera;
    if(last?.controls!==controls)closeupMinZoom.current=orbit.minZoom;
    if(!last||last.controls!==controls||last.camera!==camera){
      overview.current=null;
      defaultOverview.current=null;
    }
    if(resetView&&viewKey===null)overview.current=null;
    const isDefaultOverview=viewKey===null&&!overview.current;

    if(viewKey!==null&&!resetView&&last.viewKey===null){
      overview.current={position:camera.position.clone(),target:orbit.target.clone(),zoom:camera.zoom};
    }
    const currentOffset=viewKey!==null&&!closeupAngle&&!resetView
      ?camera.position.clone().sub(orbit.target):null;
    // Finish any pending orbit movement before placing the camera in the selected view.
    if(orbit.enableDamping){
      orbit.enableDamping=false;
      orbit.update();
      orbit.enableDamping=true;
    }

    if(viewKey!==null){
      if(closeupAngle){
        const azimuth=MathUtils.degToRad(closeupAngle[0]);
        const polar=MathUtils.degToRad(90-closeupAngle[1]);
        camera.position.setFromSphericalCoords(overviewOffset.length(),polar,azimuth).add(target);
      }else{
        camera.position.copy(target).add(currentOffset??overviewOffset);
      }
      orbit.target.copy(target);
      camera.zoom=Math.min(size.width/fit[0],size.height/fit[1]);
    }else if(overview.current){
      camera.position.copy(overview.current.position);
      orbit.target.copy(overview.current.target);
      camera.zoom=overview.current.zoom;
      overview.current=null;
    }else{
      camera.position.copy(target).add(overviewOffset);
      orbit.target.copy(target);
      camera.zoom=Math.min(size.width/fit[0],size.height/fit[1])*defaultOverviewZoom;
    }

    orbit.minZoom=viewKey===null&&!isDefaultOverview
      ?defaultOverview.current?.zoom??closeupMinZoom.current
      :closeupMinZoom.current;
    camera.updateProjectionMatrix();
    orbit.update();
    if(isDefaultOverview){
      defaultOverview.current={position:camera.position.clone(),target:orbit.target.clone(),zoom:camera.zoom};
      orbit.minZoom=camera.zoom;
    }
    applied.current={viewKey,reset,controls,camera};
    if(last)clearFocus?.();
    invalidate();
  });

  useLayoutEffect(()=>{
    if(!(camera instanceof OrthographicCamera)||!controls)return;
    const orbit=controls as unknown as Orbit;
    const report=()=>{
      const initial=defaultOverview.current;
      onOverviewChange(viewKey===null&&initial!==null&&(
        camera.position.distanceToSquared(initial.position)>1e-6
        ||orbit.target.distanceToSquared(initial.target)>1e-6
        ||Math.abs(camera.zoom-initial.zoom)>.01
      ));
    };
    report();
    orbit.addEventListener('change',report);
    return ()=>orbit.removeEventListener('change',report);
  },[camera,controls,viewKey,reset,onOverviewChange]);
}
