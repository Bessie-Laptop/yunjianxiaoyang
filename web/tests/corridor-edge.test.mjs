import test from 'node:test';
import assert from 'node:assert/strict';
import {gardenStudy} from '../src/landscape/config.ts';
import {corridorPlacement,pavilionRailings,withCorridorOpenings} from '../src/landscape/corridorLayout.ts';
import {pathGeometry} from '../src/landscape/pathGeometry.ts';
import {groundOutline,insideOutline,boundaryDistance} from '../src/landscape/footprint.ts';

test('corridor deck begins at the pavilion platform and shares its floor elevation',()=>{
  const p=gardenStudy.pavilions[0],c=gardenStudy.corridors[0],at=corridorPlacement(p,c);
  assert.ok(Math.abs(at.position[0]-p.position[0])<1e-9);
  assert.ok(Math.abs(at.position[1]-(p.position[1]-p.platform[0]*.5))<1e-9);
  assert.ok(Math.abs(at.floorY-(.202+.025*.5))<1e-9);
  assert.ok(Math.abs(at.outward[0])<1e-9&&Math.abs(at.outward[1]+1)<1e-9);
});
test('only the connected pavilion railing side is removed, including after changing the connection',()=>{
  const p=gardenStudy.pavilions[0],c=gardenStudy.corridors[0];
  const first=pavilionRailings(withCorridorOpenings(p,[c]));
  assert.ok(!first.some(r=>r.side===c.side));assert.ok(first.some(r=>r.side==='left'));assert.ok(first.some(r=>r.side==='back'));
  const changed=pavilionRailings(withCorridorOpenings(p,[{...c,side:'back'}]));
  assert.ok(changed.some(r=>r.side==='right'));assert.ok(!changed.some(r=>r.side==='back'));
});
test('edge entrance tiles, bedding and verge stop at the exact island contour',()=>{
  const b=gardenStudy.base,g=pathGeometry(gardenStudy.paths[0],b.groundY,b),outline=groundOutline(b);
  let edgeVertices=0,edgeTop=-Infinity;
  for(const geo of [g.stones,g.bed,g.verge]){
    const p=geo.attributes.position;
    for(let i=0;i<p.count;i++){
      const point=[p.getX(i),p.getZ(i)],distance=boundaryDistance(point,outline);
      assert.ok(insideOutline(point,outline)||distance<2e-5,`outside island: ${point}`);
      if(distance<2e-5&&point[1]>3.7){edgeVertices++;edgeTop=Math.max(edgeTop,p.getY(i));}
    }
  }
  assert.ok(edgeVertices>10);assert.ok(Math.abs(edgeTop-b.groundY)<2e-5,`edge surface height ${edgeTop}`);
  for(const geo of [g.stones,g.bed,g.verge])geo.dispose();
});
