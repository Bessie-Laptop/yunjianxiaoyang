import test from 'node:test';
import assert from 'node:assert/strict';
import {gardenStudy} from '../src/landscape/config.ts';
import {pathGeometry} from '../src/landscape/pathGeometry.ts';
import {lakeUV,shorelineRadius} from '../src/landscape/layout.ts';
const config=gardenStudy.paths[0];
function release(g){g.stones.dispose();g.bed.dispose();g.verge.dispose();}
test('path builds finite beveled tiles and upward-facing ground transitions',()=>{
  const g=pathGeometry(config,gardenStudy.base.groundY,gardenStudy.base);
  assert.ok(g.count>30);assert.ok(g.length>4);
  for(const geo of [g.stones,g.bed,g.verge])for(const key of ['position','normal'])assert.ok(Array.from(geo.attributes[key].array).every(Number.isFinite));
  assert.ok(g.bed.attributes.normal.getY(0)>.99);
  assert.ok(g.verge.attributes.normal.getY(0)>.99);
  release(g);
});
test('current path tiles remain outside the lake opening',()=>{
  const g=pathGeometry(config,gardenStudy.base.groundY,gardenStudy.base),lake=gardenStudy.lakes[0],p=g.stones.attributes.position;
  for(let i=0;i<p.count;i++){
    const [u,v]=lakeUV(lake,p.getX(i),p.getZ(i)),x=(u-.5)*2.3,z=(v-.5)*2.3;
    assert.ok(Math.hypot(x,z)/shorelineRadius(lake,Math.atan2(z,x))>lake.openingScale);
  }release(g);
});
test('a separate path configuration can be rebuilt with a different width and route',()=>{
  const other={...structuredClone(config),points:[[-2,-2],[-1,0],[-2,2]],width:.6,columns:2,stoneLength:.3,edgeFlush:false};
  const g=pathGeometry(other,.4);assert.ok(g.count>20);
  const p=g.stones.attributes.position;let minY=Infinity;
  for(let i=0;i<p.count;i++)minY=Math.min(minY,p.getY(i));assert.ok(minY>.4);release(g);
  assert.throws(()=>pathGeometry({...other,gap:1},.4),/参数无效/);
});
