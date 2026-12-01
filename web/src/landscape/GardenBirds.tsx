import {useEffect,useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import * as T from 'three';

const flightLanes=[
  {x:0,y:0,z:0,scale:1,speed:.48,phase:0},
  {x:-1.1,y:.95,z:-.3,scale:.82,speed:-.39,phase:1.5},
  {x:1.35,y:-1,z:.3,scale:.7,speed:.34,phase:3.3},
];
const horizontalRange=3.2;
const heading=(velocity:number)=>velocity>=0?.35:-.35;

export default function GardenBirds({motion}:{motion:boolean}){
  const wings=useRef<T.Group>(null);
  const time=useRef(0);
  const wing=useMemo(()=>{
    const shape=new T.Shape();
    shape.moveTo(0,0);
    shape.quadraticCurveTo(.095,.125,.23,.075);
    shape.quadraticCurveTo(.125,.064,.034,-.027);
    shape.closePath();
    return new T.ShapeGeometry(shape);
  },[]);
  useEffect(()=>()=>wing.dispose(),[wing]);

  useFrame((_,delta)=>{
    if(!motion||!wings.current)return;
    time.current+=Math.min(delta,.05);
    const t=time.current;
    wings.current.children.forEach((bird,index)=>{
      const {x,y,z,speed,phase}=flightLanes[index];
      const angle=t*speed+phase;
      bird.position.set(x+horizontalRange*Math.sin(angle),y+.06*Math.sin(angle*2),z);
      bird.rotation.y=heading(speed*Math.cos(angle));
      const flap=Math.sin(t*7-index*.9)*.68;
      bird.children[0].rotation.y=flap;
      bird.children[1].rotation.y=-flap;
    });
  });

  return <group name="GardenBirds" position={[-3.2,3.65,-4.1]} rotation={[0,Math.PI/4,0]}>
    <group ref={wings}>
      {flightLanes.map(({x,y,z,scale,speed,phase})=><group key={x}
        position={[x+horizontalRange*Math.sin(phase),y+.06*Math.sin(phase*2),z]}
        rotation={[0,heading(speed*Math.cos(phase)),0]}
        scale={scale}>
        <mesh geometry={wing}><meshBasicMaterial color="#6d716d" side={T.DoubleSide}/></mesh>
        <mesh geometry={wing} scale={[-1,1,1]}><meshBasicMaterial color="#6d716d" side={T.DoubleSide}/></mesh>
      </group>)}
    </group>
  </group>;
}
