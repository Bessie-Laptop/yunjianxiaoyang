import PathRailings from './PathRailings';
import PavilionFlowerCrowns from './PavilionFlowerCrowns';

import type {LandscapeConfig,Point2} from './config';
import {validateLandscape} from './layout';
import IslandBase from './IslandBase';
import Lakeside from '../Lakeside';
import StonePath from './StonePath';
import Pavilion from './Pavilion';
import LayoutReservations from './LayoutReservations';
import Corridor from './Corridor';
import {withCorridorOpenings} from './corridorLayout';
import BlossomTree from './BlossomTree';
import PeonyBed from './PeonyBed';
import GreenTree from './GreenTree';
import LakeRock from './LakeRock';
import Shrubs from './Shrubs';
import WalkingSheep from './WalkingSheep';
import GardenAccents from './GardenAccents';

export default function Landscape({config,motion=false,showReservations=false}:{config:LandscapeConfig;motion?:boolean;showReservations?:boolean}){
  validateLandscape(config);
  const actors=useMemo(()=>new Map<string,Point2>(config.sheep?.map(s=>[s.id,s.position])),[config.sheep]);
  const pavilions=useMemo(()=>config.pavilions?.map(p=>withCorridorOpenings(p,config.corridors??[])),[config.pavilions,config.corridors]);
  const beds=useMemo(()=>config.peonyStudy?config.peonyBeds?.filter(b=>b.id===config.peonyStudy!.bedId).map(b=>({...b,plants:[b.plants[config.peonyStudy!.plantIndex]]})):config.peonyBeds,[config.peonyBeds,config.peonyStudy]);
  return <group name="GardenLandscape" position={config.position} rotation={[0,config.rotation,0]}>
    <IslandBase config={config.base} openings={config.lakes} paths={config.paths}/>
    {config.lakes.map(lake=><Lakeside key={lake.id} config={lake} groundY={config.base.groundY} motion={motion} bounds={[config.base.size[0]*.5-.12,config.base.size[1]*.5-.12]}/>)}
    {config.paths?.map(path=><group key={path.id}><StonePath config={path} groundY={config.base.groundY} base={config.base}/><PathRailings gold={config.pavilions?.[0]?.colors.gold??'#e6b747'} config={path} groundY={config.base.groundY} base={config.base}/></group>)}
    {pavilions?.map(pavilion=><group key={pavilion.id}><Pavilion config={pavilion} groundY={config.base.groundY}/></group>)}
    {config.corridors?.map(corridor=>{
      const pavilion=pavilions?.find(p=>p.id===corridor.connectTo);
      if(!pavilion)throw new Error(`回廊未找到连接亭子：${corridor.connectTo}`);
      return <Corridor key={corridor.id} config={corridor} pavilion={pavilion} groundY={config.base.groundY}/>;
    })}
    {config.blossomTrees?.map(tree=><BlossomTree key={tree.id} config={tree} groundY={config.base.groundY}/>)}
    {beds?.map(bed=><PeonyBed key={bed.id} config={bed} groundY={config.base.groundY}/>)}
    {config.greenTrees?.map(tree=><GreenTree key={tree.id} config={tree} groundY={config.base.groundY} leavesOnly/>)}
    {config.lakeRocks?.map(rock=><LakeRock key={rock.id} config={rock} groundY={config.base.groundY}/>)}
    {config.shrubs&&<Shrubs config={config.shrubs} groundY={config.base.groundY}/>}
    <GardenAccents config={config} motion={motion}/>
    {config.sheep?.map(sheep=><WalkingSheep key={sheep.id} config={sheep} actors={actors} landscape={config} motion={motion} driveFrames={config.lakes.length===0}/>)}
    {showReservations&&<LayoutReservations areas={config.reservations??[]} groundY={config.base.groundY}/>}
  </group>;
}
import {useMemo} from 'react';







