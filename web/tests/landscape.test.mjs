import test from 'node:test';
import assert from 'node:assert/strict';
import {gardenStudy} from '../src/landscape/config.ts';
import {basePoint,lakePoint,lakeUV,shorelineRadius,worldPoint,validateLandscape} from '../src/landscape/layout.ts';
import {lawnWithOpenings} from '../src/landscape/ground.ts';

function area(geometry){
  const p=geometry.attributes.position,ix=geometry.index;let sum=0;
  for(let i=0;i<ix.count;i+=3){const a=ix.getX(i),b=ix.getX(i+1),c=ix.getX(i+2);
    sum+=Math.abs((p.getX(b)-p.getX(a))*(p.getZ(c)-p.getZ(a))-(p.getZ(b)-p.getZ(a))*(p.getX(c)-p.getX(a)))/2;
  }return sum;
}
function polygonArea(points){return Math.abs(points.reduce((a,[x,z],i)=>{const next=points[(i+1)%points.length];return a+x*next[1]-next[0]*z;},0))/2;}
test('ground supports no lake without leaving an opening',()=>{
  const g=lawnWithOpenings(gardenStudy.base,[]);
  const expected=polygonArea(Array.from({length:192},(_,i)=>basePoint(gardenStudy.base,i/192,.999)));
  assert.ok(Math.abs(area(g)-expected)<.0001);g.dispose();
});
test('moved and rotated lake has the correct matching ground opening',()=>{
  const lake={...structuredClone(gardenStudy.lakes[0]),position:[-1,-.8],rotation:.73,radii:[1.1,.78]};
  const plain=lawnWithOpenings(gardenStudy.base,[]),cut=lawnWithOpenings(gardenStudy.base,[lake]);
  const hole=polygonArea(Array.from({length:160},(_,i)=>lakePoint(lake,i/160,lake.openingScale)));
  assert.ok(Math.abs(area(plain)-area(cut)-hole)<.0001);
  plain.dispose();cut.dispose();
});
test('water UVs undo position and rotation, preserving the configured shoreline',()=>{
  const lake={...structuredClone(gardenStudy.lakes[0]),position:[-1,.5],rotation:1.1,shoreline:[.04,.02,.01]};
  for(let i=0;i<160;i++){
    const a=i/160*Math.PI*2,[x,z]=lakePoint(lake,i/160),[u,v]=lakeUV(lake,x,z);
    assert.ok(Math.abs(Math.hypot((u-.5)*2.3,(v-.5)*2.3)-shorelineRadius(lake,a))<1e-10);
  }
});
test('multiple distinct lakes cut independent holes',()=>{
  const original=structuredClone(gardenStudy),lake=structuredClone(original.lakes[0]);
  const first={...lake,id:'one',position:[-1.6,0],radii:[.7,.55]};
  const second={...lake,id:'two',position:[1.6,0],radii:[.8,.6],rotation:.4};
  original.lakes=[first,second];assert.doesNotThrow(()=>validateLandscape(original));
  const plain=lawnWithOpenings(original.base,[]),cut=lawnWithOpenings(original.base,original.lakes);
  const expected=original.lakes.reduce((a,l)=>a+polygonArea(Array.from({length:160},(_,i)=>lakePoint(l,i/160,l.openingScale))),0);
  assert.ok(Math.abs(area(plain)-area(cut)-expected)<.0001);plain.dispose();cut.dispose();
});
test('whole landscape transform carries the lake with the base',()=>{
  const scene={...gardenStudy,position:[2,3,-1],rotation:Math.PI/2};
  const actual=worldPoint(scene,[1,.024,2]);
  assert.ok(Math.abs(actual[0]-4)<1e-10);assert.ok(Math.abs(actual[1]-3.024)<1e-10);assert.ok(Math.abs(actual[2]+2)<1e-10);
});
test('invalid duplicated, overlapping and off-base lakes are rejected',()=>{
  const s=structuredClone(gardenStudy);assert.doesNotThrow(()=>validateLandscape(s));
  s.lakes.push(structuredClone(s.lakes[0]));assert.throws(()=>validateLandscape(s),/标识重复/);
  s.lakes[1].id='other';assert.throws(()=>validateLandscape(s),/重叠/);
  s.lakes=[{...s.lakes[0],position:[4,4]}];assert.throws(()=>validateLandscape(s),/超出/);
});
