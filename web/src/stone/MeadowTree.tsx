import {useEffect,useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {taperedBranch} from '../landscape/plantGeometry';
import {roundedLeaf} from '../landscape/greenTreeGeometry';
import PlantInstances,{type PlantPart} from '../landscape/PlantInstances';
import {random} from '../landscape/layout';
import {wetlandRippleDirection} from './meadowWetlandLayout';

const [windX,windZ]=wetlandRippleDirection;
const swayAxis=new T.Vector3(windZ,0,-windX);
const canopyPivot=2.45;
const referenceTreeScale=1.1;

function flutterMaterials(){
  const clock={value:0};
  const wind={value:new T.Vector2(...wetlandRippleDirection)};
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.94,side:T.DoubleSide});
  const depthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});
  for(const shaderMaterial of [material,depthMaterial]){
    shaderMaterial.onBeforeCompile=shader=>{
      shader.uniforms.leafTime=clock;
      shader.uniforms.leafWind=wind;
      shader.vertexShader=`
        uniform float leafTime;
        uniform vec2 leafWind;
        float leafFlutter(){
          vec3 anchor=instanceMatrix[3].xyz;
          float flutterMask=step(.75,fract(sin(dot(anchor,vec3(127.1,311.7,74.7)))*43758.5453));
          float phase=dot(anchor,vec3(16.7,11.3,23.1));
          float speed=5.0+1.8*sin(phase*1.7);
          float strength=.24+.13*cos(phase*2.3);
          float gust=leafTime*2.0-dot(anchor.xz,leafWind)*2.8;
          return flutterMask*(.65+.35*sin(gust))*(strength*sin(leafTime*speed+phase)+.08*sin(leafTime*10.0+phase*2.0));
        }
      `+shader.vertexShader;
      shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        transformed.y+=leafFlutter()*position.z*position.z;`);
      shader.vertexShader=shader.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
        objectNormal.z-=objectNormal.y*2.0*leafFlutter()*position.z;`);
    };
    shaderMaterial.customProgramCacheKey=()=> 'meadow-leaf-flutter-sparse';
  }
  return {clock,material,depthMaterial};
}

/** Same branch/individual-leaf pipeline as GreenTree and MapleTree, with a broad meadow silhouette. */
export default function MeadowTree({position,scale=1,small=false,variant=0,motion}:{variant?:number;position:[number,number,number];scale?:number;small?:boolean;motion:boolean}){
  const {clock,material,depthMaterial}=useMemo(flutterMaterials,[]);
  const canopy=useRef<T.Group>(null);
  useFrame((_,dt)=>{
    if(!motion||!canopy.current)return;
    clock.value+=Math.min(dt,.05);
    const sway=.012+.008*Math.sin(clock.value*1.45-variant*.78);
    canopy.current.quaternion.setFromAxisAngle(swayAxis,sway);
    canopy.current.position.set(windX*sway,canopyPivot,windZ*sway);
  });
  const data=useMemo(()=>{
    const wood:T.BufferGeometry[]=[],leaves:PlantPart[]=[];
    const leafScale=referenceTreeScale/scale;
    const leavesPerCrown=Math.round(480*Math.min(1,(scale/referenceTreeScale)**1.6));
    const v=(x:number,y:number,z:number)=>new T.Vector3(x,y,z);
    const lean=variant===1?-.45:variant===2?.38:0;const trunk=[v(0,0,0),v(.14+lean*.2,.55,.02),v(-.15+lean*.5,1.12,.03),v(.08+lean,1.75,-.05),v(.02+lean,2.48,-.12)];
    wood.push(taperedBranch(trunk,.125,.032));
    for(let i=0;i<5;i++){
      const a=i*2.399;
      wood.push(taperedBranch([v(Math.cos(a)*.48,.012,Math.sin(a)*.45),v(Math.cos(a)*.22,.11,Math.sin(a)*.2),trunk[1]],.035,.065));
    }
    const spread=small?.8:1,top=variant===1?2.85:variant===2?2.65:2.9;
    const crowns=[v(-1.45*spread,top-.24,.15),v(1.35*spread,top-.2,.1),v(-.65*spread,top+.14,-.55),v(.3*spread,top+.29,-.25),v(.85*spread,top-.06,.65)];
    crowns.forEach((center,k)=>{
      const start=trunk[k%2?2:3],fork=start.clone().lerp(center,.58).add(v(0,-.08,0));
      wood.push(taperedBranch([start,fork,center],.06,.012));
      for(let j=0;j<5;j++){
        const a=j*2.399+k,tip=center.clone().add(v(Math.cos(a)*.7,.14+Math.sin(j)*.1,Math.sin(a)*.48));
        wood.push(taperedBranch([fork,center,tip],.014,.0025));
      }
      for(let i=0;i<leavesPerCrown;i++){
        const seed=variant*941+k*2371+i,a=random(seed+91)*Math.PI*2,r=Math.cbrt(random(seed+311)),vertical=random(seed+117)*2-1,radial=Math.sqrt(1-vertical*vertical),width=variant===1?.76:variant===2?.65:.97,x=Math.cos(a)*r*radial*width,z=Math.sin(a)*r*radial*(variant===2?.78:.75);
        const y=vertical*r*.19+.10*(1-radial*radial*r*r);
        const length=(.08+random(seed+17)*.055)*leafScale;
        leaves.push({position:center.clone().add(v(x,y,z)),quaternion:new T.Quaternion().setFromEuler(new T.Euler((random(seed+23)-.5)*2.4,a,(random(seed+71)-.5)*1.8)),scale:v(length*.85,length,length),color:['#7b963a','#91a744','#acba57','#bcc96b','#6e8736'][Math.floor(random(seed+51)*5)]});
      }
    });
    const merged=mergeGeometries(wood,false)!;wood.forEach(g=>g.dispose());
    return {wood:merged,leaves};
  },[scale,small,variant]);
  const leaf=useMemo(()=>{const g=roundedLeaf(),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,p.getY(i)+.19*Math.sin(z*Math.PI)-.3*Math.abs(x)+.05*Math.sin(z*5)*x);p.setX(i,x*(.8+.2*Math.sin(z*Math.PI)))}g.computeVertexNormals();return g},[]);
  useEffect(()=>()=>{data.wood.dispose()},[data]);
  useEffect(()=>()=>leaf.dispose(),[leaf]);
  useEffect(()=>()=>{material.dispose();depthMaterial.dispose()},[material,depthMaterial]);
  return <group position={position} scale={scale} name="MeadowUmbrellaTree">
    <mesh geometry={data.wood} castShadow receiveShadow><meshStandardMaterial color="#96734d" roughness={.96}/></mesh>
    <group ref={canopy} position-y={canopyPivot}>
      <group position-y={-canopyPivot}>
        <PlantInstances geometry={leaf} items={data.leaves} material={material} depthMaterial={depthMaterial} shadows/>
      </group>
    </group>
  </group>;
}
