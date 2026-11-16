import {useMemo} from 'react';
import type {PavilionConfig,BlossomTreeConfig} from './config';
import BlossomTree from './BlossomTree';
export default function PavilionFlowerCrowns({config,groundY}:{config:PavilionConfig;groundY:number}){const crowns=useMemo<BlossomTreeConfig[]>(()=>[
{id:'left-blossom',position:[-3.15,1.4],height:2.3,spread:1.20,seed:17,flowers:95,colors:['#d78da2','#e29caf','#d4899f','#e6a9b7'],bark:'#806a4f'}],[]);return <group name="RoofPinkFlowerCrowns">{crowns.map(c=><BlossomTree key={c.id} config={c} groundY={groundY} crownOnly roofConfig={config}/>)}</group>}
