import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3,Euler} from 'three';
import {whiteSheepLegPose} from '../src/landscape/whiteSheepLeg.ts';

test('white supporting hooves remain grounded through a full stride and body sway',()=>{
  for(const terrain of [0,.048])for(let i=0;i<120;i++){
    const phase=i/120*Math.PI*2,roll=Math.sin(phase)*.012,bob=(1-Math.cos(phase*2))*.004,scale=.46;
    const p=whiteSheepLegPose({x:.27,z:.36,phase,walking:true,scale,yaw:.8,rootX:0,rootZ:0,rootY:0,bob,roll,height:()=>terrain});
    const hoof=new Vector3(0,-.43,.015).applyEuler(new Euler(p.angle,0,0)).add(new Vector3(.27,p.y,.36)).applyEuler(new Euler(0,0,roll));
    let bottom=Infinity;
    // Independently sample the actual hoof surface under the combined transforms.
    for(let a=0;a<=40;a++)for(let b=0;b<80;b++){
      const u=a/40*Math.PI,v=b/80*Math.PI*2;
      const point=new Vector3(.105*Math.sin(u)*Math.cos(v),.075*Math.cos(u),.125*Math.sin(u)*Math.sin(v)).applyEuler(new Euler(p.angle,0,0)).applyEuler(new Euler(0,0,roll));
      bottom=Math.min(bottom,(hoof.y+point.y)*scale+bob);
    }
    const lift=Math.max(0,Math.cos(phase))*.035*scale;
    assert.ok(Math.abs(bottom-terrain-lift)<.0002);
    assert.ok(p.y+.06*Math.cos(p.angle)>.40,'leg root stays inside torso');
  }
});
