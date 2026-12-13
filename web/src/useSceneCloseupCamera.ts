import {useContext,useLayoutEffect,useRef} from 'react';
import {useThree} from '@react-three/fiber';
import {OrthographicCamera,Vector3} from 'three';
import {WorldSheepContext} from './worldSheepContext';

type Orbit={target:Vector3;update:()=>void};
type View={position:Vector3;target:Vector3;zoom:number};

export default function useSceneCloseupCamera(
  viewKey:object|string|null, reset:number, target:Vector3, overviewOffset:Vector3, fit:readonly number[],
){
  const {camera,controls,size,invalidate}=useThree();
  const clearFocus=useContext(WorldSheepContext)?.clearFocus;
  const overview=useRef<View|null>(null);
  const applied=useRef<{viewKey:typeof viewKey;reset:number;controls:typeof controls;camera:typeof camera}|null>(null);

  useLayoutEffect(()=>{
    if(!(camera instanceof OrthographicCamera)||!controls||!size.width||!size.height)return;
    const orbit=controls as unknown as Orbit;
    const last=applied.current;
    if(last?.viewKey===viewKey&&last.reset===reset&&last.controls===controls&&last.camera===camera)return;

    const resetView=!last||last.reset!==reset||last.controls!==controls||last.camera!==camera;
    if(!last||last.controls!==controls||last.camera!==camera||(resetView&&viewKey===null))overview.current=null;

    if(viewKey!==null){
      if(!resetView&&last.viewKey===null){
        overview.current={position:camera.position.clone(),target:orbit.target.clone(),zoom:camera.zoom};
      }
      // Keep the viewing direction while moving the center and changing the framing.
      if(resetView)camera.position.copy(target).add(overviewOffset);
      else camera.position.sub(orbit.target).add(target);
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
      camera.zoom=Math.min(size.width/fit[0],size.height/fit[1]);
    }

    camera.updateProjectionMatrix();
    orbit.update();
    applied.current={viewKey,reset,controls,camera};
    if(last)clearFocus?.();
    invalidate();
  });
}
