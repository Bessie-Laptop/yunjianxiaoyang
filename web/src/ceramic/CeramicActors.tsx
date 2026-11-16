import {useMemo} from 'react';
import type {Point2} from '../landscape/config';
import WalkingSheep from '../landscape/WalkingSheep';
import {ceramicSheep,ceramicNavigationScene} from './config';
import {ceramicNavigation} from './navigation';

export default function CeramicActors({motion}:{motion:boolean}){
  const actors=useMemo(()=>new Map<string,Point2>(ceramicSheep.map(s=>[s.id,s.position])),[]),navigation=useMemo(()=>ceramicNavigation(.72*.60,actors),[actors]);
  return <group>{ceramicSheep.map(config=><WalkingSheep key={config.id} config={config} landscape={ceramicNavigationScene} navigationOverride={navigation} actors={actors} motion={motion} driveFrames={false}/>)}</group>;
}
