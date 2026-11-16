import test from 'node:test';
import assert from 'node:assert/strict';
import {pondPads,frogHopPosition} from '../src/landscape/pondLayout.ts';
import {gardenStudy} from '../src/landscape/config.ts';
test('frog hop starts and lands at the exact rendered pad surface with clearance in midair',()=>{const pads=pondPads(gardenStudy.lakes[0]);for(const a of pads)for(const b of pads){assert.deepEqual(frogHopPosition(a,b,0),[a.x,a.y,a.z]);const end=frogHopPosition(a,b,1);assert.ok(Math.hypot(end[0]-b.x,end[1]-b.y,end[2]-b.z)<1e-12);assert.ok(frogHopPosition(a,b,.5)[1]>Math.max(a.y,b.y)+.24)}});
test('frog landing pads fit inside the pond and provide reachable alternative leaves',()=>{const lake=gardenStudy.lakes[0],pads=pondPads(lake).filter(p=>p.scale>.9&&p.id!==1&&p.id!==9);for(const p of pads){assert.ok(Math.hypot(p.x/lake.radii[0],p.z/lake.radii[1])<.8);assert.ok(pads.some(b=>Math.hypot(b.x-p.x,b.z-p.z)>.22&&Math.hypot(b.x-p.x,b.z-p.z)<1.3))}});
