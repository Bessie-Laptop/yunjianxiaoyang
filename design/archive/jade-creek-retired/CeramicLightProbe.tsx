import {useEffect} from 'react';
import {useThree} from '@react-three/fiber';
import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

/** Local reflection source for glazed ceramics; no network HDR dependency. */
export default function CeramicLightProbe(){
  const {gl,scene,invalidate}=useThree();
  useEffect(()=>{
    const generator=new T.PMREMGenerator(gl),room=new RoomEnvironment(),target=generator.fromScene(room,.04),previous=scene.environment;
    scene.environment=target.texture;scene.environmentIntensity=.13;invalidate();room.dispose();generator.dispose();
    return()=>{scene.environment=previous;target.dispose()};
  },[gl,scene,invalidate]);return null;
}
