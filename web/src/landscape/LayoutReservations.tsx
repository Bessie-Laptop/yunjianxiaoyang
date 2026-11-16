import {Html,Line} from '@react-three/drei';
import type {LayoutReservation} from './config';

/** Review-only markers, not substitute assets or a completed garden. */
export default function LayoutReservations({areas,groundY}:{areas:LayoutReservation[];groundY:number}){
  return <group>{areas.map(area=>{
    const [x,z]=area.position,[w,d]=area.size,y=groundY+.055;
    const points:[number,number,number][]=[[x-w*.5,y,z-d*.5],[x+w*.5,y,z-d*.5],[x+w*.5,y,z+d*.5],[x-w*.5,y,z+d*.5],[x-w*.5,y,z-d*.5]];
    return <group key={area.id}>
      <Line points={points} color="#8b795b" dashed dashSize={.1} gapSize={.075} lineWidth={1}/>
      <Html center position={[x,y+.08,z]} style={{pointerEvents:'none'}}><span className="reservation-label">预留 · {area.label}</span></Html>
    </group>;
  })}</group>;
}
