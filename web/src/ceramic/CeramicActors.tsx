import {useMemo} from 'react';
import type {Point2} from '../landscape/config';
import CatalogFlock from '../landscape/CatalogFlock';
import {ceramicSheep} from './config';
import {ceramicNavigation} from './navigation';

export default function CeramicActors({motion}:{motion:boolean}){
  const actors=useMemo(()=>new Map<string,Point2>(ceramicSheep.map(s=>[s.id,s.position])),[]),navigation=useMemo(()=>ceramicNavigation(.72*.60,actors),[actors]);
  return <CatalogFlock category="陶瓷" navigation={navigation} residents={ceramicSheep}
    halfWidth={5} actors={actors} motion={motion}/>;
}
