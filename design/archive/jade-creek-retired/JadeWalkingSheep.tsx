import {useEffect,useMemo,useRef} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import * as T from 'three';
import type {LandscapeConfig,SheepConfig,Point2} from '../landscape/config';
import {random} from '../landscape/layout';
import {sheepNavigation} from '../landscape/sheepNavigation';
import GardenSheep from './JadeSheep';
import {gardenSheepLegPose,gardenSheepRig} from '../landscape/gardenSheepLeg';
import {plantShadow} from '../landscape/plantGeometry';

export default function WalkingSheep({config,landscape,motion=true,driveFrames=true,actors,navigationOverride}:{config:SheepConfig;landscape:LandscapeConfig;motion?:boolean;driveFrames?:boolean;actors:Map<string,Point2>;navigationOverride?:ReturnType<typeof sheepNavigation>}){
  const root=useRef<T.Group>(null),body=useRef<T.Group>(null),legs=useRef<T.Group|null>(null);
  const navigation=useMemo(()=>navigationOverride??sheepNavigation(landscape,.72*config.scale),[landscape,config.scale,navigationOverride]),shadow=useMemo(plantShadow,[]),{invalidate}=useThree();
  const state=useRef({x:config.position[0],z:config.position[1],target:null as Point2|null,wait:1.2,phase:0,sequence:config.seed,yaw:0});
  useEffect(()=>()=>{actors.delete(config.id)},[actors,config.id]);
  useEffect(()=>{if(!motion||!driveFrames)return;const timer=window.setInterval(invalidate,1000/24);return()=>clearInterval(timer);},[motion,driveFrames,invalidate]);
  useEffect(()=>()=>{shadow.dispose();},[shadow]);
  useFrame((_,delta)=>{
    const r=root.current,b=body.current;if(!r||!b)return;const s=state.current,dt=Math.min(delta,.05);
    let walking=false;
    if(motion){
      if(!s.target){s.wait-=dt;if(s.wait<=0){s.target=navigation.target([s.x,s.z],s.sequence+=17);if(!s.target)s.wait=1.2;}}
      if(s.target){
        const dx=s.target[0]-s.x,dz=s.target[1]-s.z,distance=Math.hypot(dx,dz);
        if(distance<.035){s.target=null;s.wait=1.4+random(s.sequence+7)*2.1;}
        else{
          const step=Math.min(distance,dt*config.speed),nx=s.x+dx/distance*step,nz=s.z+dz/distance*step;
          if(navigation.valid(nx,nz)&&![...actors].some(([id,p])=>id!==config.id&&Math.hypot(nx-p[0],nz-p[1])<.78)){s.x=nx;s.z=nz;walking=true;const desired=Math.atan2(dx,dz);s.yaw+=Math.atan2(Math.sin(desired-s.yaw),Math.cos(desired-s.yaw))*Math.min(1,dt*5);}
          else{s.target=null;s.wait=.7;}
        }
      }
      if(walking)s.phase+=dt*7;
    }
    actors.set(config.id,[s.x,s.z]);
    r.position.set(s.x,navigation.height(s.x,s.z),s.z);r.rotation.y=s.yaw;
    b.position.y=walking?(1-Math.cos(s.phase*2))*.004:0;b.rotation.z=walking?Math.sin(s.phase)*.012:0;
    legs.current?.children.forEach((leg,i)=>{
      const phase=s.phase+(i===0||i===3?0:Math.PI);
      const pose=gardenSheepLegPose({x:leg.position.x,z:leg.position.z,phase,walking,scale:config.scale,yaw:s.yaw,rootX:s.x,rootZ:s.z,rootY:r.position.y,bob:b.position.y,roll:b.rotation.z,height:navigation.height});
      leg.rotation.x=pose.angle;
      const [shin,hoof]=leg.children;
      shin.position.y=(gardenSheepRig.rootOverlap-pose.reach)/2;
      shin.scale.y=pose.reach+gardenSheepRig.rootOverlap;
      hoof.position.y=-pose.reach;
    });
  });
  return <group ref={root} name={`Sheep_${config.id}`} position={[config.position[0],navigation.height(...config.position),config.position[1]]}>
    <mesh position={[0,.003,-.03]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[.65,.95]}/><meshBasicMaterial map={shadow} transparent depthWrite={false}/></mesh>
    <group ref={body} scale={config.scale}>
      <GardenSheep white={config.model==='white-enamel'||config.model==='blue-white'} legs={legs} finish={config.model==='celadon'?'celadon':config.model==='blue-white'?'porcelain':'enamel'}/>
    </group>
  </group>;
}

