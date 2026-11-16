import test from 'node:test';
import assert from 'node:assert/strict';
import {gardenStudy} from '../src/landscape/config.ts';
import {pavilionEntry,PAVILION_STEPS} from '../src/landscape/pavilionLayout.ts';
import {pathCurve} from '../src/landscape/pathGeometry.ts';
import {pavilionRoof,roofFascia,roofPoint} from '../src/landscape/pavilionGeometry.ts';

test('path ends on the centre of the physical bottom stair and approaches perpendicular to its face',()=>{
  const pavilion=gardenStudy.pavilions[0],curve=pathCurve(gardenStudy.paths[0]);
  const end=curve.getPointAt(1),[x,z]=pavilionEntry(pavilion);
  assert.ok(Math.abs(end.x-x)<1e-9&&Math.abs(end.z-z)<1e-9);
  const tangent=curve.getTangentAt(1),outX=Math.sin(pavilion.rotation),outZ=Math.cos(pavilion.rotation);
  assert.ok(tangent.x*-outX+tangent.z*-outZ>.999);
  const expected=pavilion.platform[1]*.5+PAVILION_STEPS.firstCentre+PAVILION_STEPS.depth*.5;
  assert.ok(Math.abs(Math.hypot(x-pavilion.position[0],z-pavilion.position[1])-expected)<1e-9);
});
test('entrance follows platform resizing and rotated placements',()=>{
  const p={...structuredClone(gardenStudy.pavilions[0]),position:[1,-2],platform:[2,3],rotation:0};
  const first=pavilionEntry(p);assert.ok(Math.abs(first[0]-1)<1e-9&&Math.abs(first[1]-(-2+1.5+.47+.15))<1e-9);
  const p2={...p,rotation:Math.PI/2};const [x,z]=pavilionEntry(p2);
  assert.ok(Math.abs(x-(1+1.5+.47+.15))<1e-9&&Math.abs(z+2)<1e-9);
});
test('roof and fascia are finite and eaves stay inside the base',()=>{
  const config=gardenStudy.pavilions[0],roof=pavilionRoof(config),fascia=roofFascia(config);
  for(const geo of [roof,fascia])for(const key of ['position','normal'])assert.ok(Array.from(geo.attributes[key].array).every(Number.isFinite));
  const c=Math.cos(config.rotation),s=Math.sin(config.rotation);
  for(let side=0;side<4;side++)for(let i=0;i<=64;i++){
    const v=roofPoint(config,side,-1+i/32,1),x=config.position[0]+c*v.x+s*v.z,z=config.position[1]-s*v.x+c*v.z;
    assert.ok(Math.abs(x)<gardenStudy.base.size[0]*.5&&Math.abs(z)<gardenStudy.base.size[1]*.5);
  }roof.dispose();fascia.dispose();
});
