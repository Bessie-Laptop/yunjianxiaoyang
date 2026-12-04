import {createContext,useContext,useEffect,useRef} from 'react';
import {useFrame} from '@react-three/fiber';

export const WorldFirstFrameContext=createContext<(()=>void)|null>(null);

export default function WorldFirstFrame({ready,frames=1}:{ready:boolean;frames?:number}){
  const onReady=useContext(WorldFirstFrameContext);
  const frame=useRef<number|null>(null);
  const renderedFrames=useRef(0);
  useFrame(()=>{
    if(!ready){
      renderedFrames.current=0;
      return;
    }
    if(!onReady||frame.current!==null||++renderedFrames.current<frames)return;
    // The current R3F frame renders after its subscribers run.
    frame.current=requestAnimationFrame(onReady);
  });
  useEffect(()=>()=>{if(frame.current!==null)cancelAnimationFrame(frame.current)},[]);
  return null;
}
