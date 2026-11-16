import type {LakeConfig} from './config.ts';
import {random} from './layout.ts';
export function pondPads(lake:LakeConfig){return Array.from({length:12},(_,i)=>{const angle=i*2.399,r=.19+random(i+103)*.48;return {id:i,x:Math.cos(angle)*r*lake.radii[0],z:Math.sin(angle)*r*lake.radii[1],y:.006+i*.0005,angle,scale:.65+random(i+77)*.55}})}
export function frogHopPosition(a:{x:number;z:number;y:number},b:{x:number;z:number;y:number},t:number){const p=Math.max(0,Math.min(1,t)),ease=p*p*(3-2*p);return [a.x+(b.x-a.x)*ease,a.y+(b.y-a.y)*ease+Math.sin(p*Math.PI)*(.25+Math.hypot(b.x-a.x,b.z-a.z)*.18),a.z+(b.z-a.z)*ease] as [number,number,number]}
