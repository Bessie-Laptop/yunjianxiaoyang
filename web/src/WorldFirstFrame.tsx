import {createContext,useContext,useEffect,useRef} from 'react';
import {useFrame} from '@react-three/fiber';

export const WorldFirstFrameContext=createContext<(()=>void)|null>(null);

export default function WorldFirstFrame({ready}:{ready:boolean}){
  const onReady=useContext(WorldFirstFrameContext);
  const frame=useRef<number|null>(null);
  useFrame(()=>{
    if(!ready||!onReady||frame.current!==null)return;
    // The current R3F frame renders after its subscribers run.
    frame.current=requestAnimationFrame(onReady);
  });
  useEffect(()=>()=>{if(frame.current!==null)cancelAnimationFrame(frame.current)},[]);
  return null;
}
