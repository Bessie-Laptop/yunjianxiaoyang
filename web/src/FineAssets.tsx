import {useEffect,useMemo,useRef,type RefObject} from 'react';
import {useGLTF} from '@react-three/drei';
import {useThree,useFrame} from '@react-three/fiber';
import * as T from 'three';

const CX=-1.8,CZ=-1.5;
const hash=(n:number)=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s);};

function GoldTube({points,r=.013,c='#d8b25e'}:{points:[number,number,number][],r?:number,c?:string}){
  const curve=useMemo(()=>new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),[points]);
  return <mesh><tubeGeometry args={[curve,48,r,5,false]}/><meshStandardMaterial color={c} metalness={.7} roughness={.26}/></mesh>;
}
function eave(side:number):[number,number,number][]{
  return Array.from({length:21},(_,i)=>{
    const u=-1+i/10,y=2.42+.22*Math.pow(Math.abs(u),6);
    if(side===0)return [CX+u*1.6,y,CZ+1.6];
    if(side===2)return [CX-u*1.6,y,CZ-1.6];
    if(side===1)return [CX-1.6,y,CZ+u*1.6];
    return [CX+1.6,y,CZ-u*1.6];
  });
}
function Lantern({p}:{p:[number,number,number]}){
  return <group position={p}>
    <mesh position={[0,-.05,0]}><cylinderGeometry args={[.018,.018,.14,6]}/><meshStandardMaterial color="#d8b25e" metalness={.7} roughness={.3}/></mesh>
    <mesh position={[0,-.19,0]} scale={[1,1.15,1]}><sphereGeometry args={[.095,16,12]}/><meshStandardMaterial color="#cf4a34" emissive="#7a2016" emissiveIntensity={.4} roughness={.5}/></mesh>
    <mesh position={[0,-.31,0]}><cylinderGeometry args={[.034,.034,.03,10]}/><meshStandardMaterial color="#d8b25e" metalness={.7} roughness={.3}/></mesh>
    <mesh position={[0,-.37,0]}><coneGeometry args={[.018,.09,6]}/><meshStandardMaterial color="#c9a24e" metalness={.5}/></mesh>
  </group>;
}
function Petals(){
  const ref=useRef<T.InstancedMesh>(null);
  useEffect(()=>{
    const inst=ref.current;if(!inst)return;const o=new T.Object3D(),c=new T.Color();
    const centers=[[-3.3,-.6],[-2.8,-3.2],[3.35,-1.6]];let n=0;
    centers.forEach(([tx,tz],ti)=>{
      for(let i=0;i<30;i++){
        const a=hash(ti*97+i*3.7)*Math.PI*2,r=.3+hash(ti*53+i*1.9)*1.25;
        const x=tx+Math.cos(a)*r,z=tz+Math.sin(a)*r;
        if(Math.abs(x)>3.85||Math.abs(z)>3.85)continue;
        if(Math.hypot(x-2.1,z-1.25)<1.45)continue;
        o.position.set(x,.014,z);
        o.rotation.set(-Math.PI/2,0,hash(i*7.1+ti)*Math.PI*2);
        o.scale.setScalar(.75+hash(i*9.3+ti)*.55);o.updateMatrix();
        inst.setMatrixAt(n,o.matrix);
        inst.setColorAt(n,c.setHSL(.945+hash(i*5.3)*.03,.5+hash(i*6.1)*.2,.7+hash(i*8.7)*.12));
        n++;
      }
    });
    inst.count=n;inst.instanceMatrix.needsUpdate=true;
    if(inst.instanceColor)inst.instanceColor.needsUpdate=true;
  },[]);
  return <instancedMesh ref={ref} args={[undefined,undefined,120]} frustumCulled={false}>
    <planeGeometry args={[.045,.028]}/>
    <meshBasicMaterial side={T.DoubleSide} transparent opacity={.95}/>
  </instancedMesh>;
}
function FineDetails(){
  return <group>
    
    <mesh position={[CX,2.33,CZ]} receiveShadow><boxGeometry args={[2.9,.05,2.9]}/><meshStandardMaterial color="#74382a" roughness={.86}/></mesh>
    {[-1.15,0,1.15].map(z=><mesh key={'x'+z} position={[CX,2.29,CZ+z]}><boxGeometry args={[2.86,.08,.09]}/><meshStandardMaterial color="#8a4531" roughness={.8}/></mesh>)}
    {[-1.15,0,1.15].map(x=><mesh key={'z'+x} position={[CX+x,2.29,CZ]}><boxGeometry args={[.09,.08,2.86]}/><meshStandardMaterial color="#8a4531" roughness={.8}/></mesh>)}
    {[[CX-1.42,CZ+1.42],[CX+1.42,CZ+1.42],[CX-1.42,CZ-1.42],[CX+1.42,CZ-1.42]].map((p,i)=><Lantern key={i} p={[p[0],2.56,p[1]]}/>)}
    {[[2.34,1.5,.02],[3.13,1.02,-.18],[2.74,1.99,-.3],[2.32,.72,-.06],[2.98,.42,.02],[2.6,.55,-.76]].map((p,i)=><mesh key={i} position={p as [number,number,number]} scale={[.15+i%2*.05,.045,.11]}><sphereGeometry args={[1,10,7]}/><meshStandardMaterial color={i%2?'#7f9a52':'#8ea55b'} roughness={1} flatShading/></mesh>)}
    <Petals/>
  </group>;
}

const LEAFY=/Leaf_clusters|Sculpted_leaf|peony_petal/i;
function prepare(source:T.Group){const clone=source.clone(true);clone.traverse(o=>{if(!(o instanceof T.Mesh)||o.userData.isShell)return;
  // 删掉 GLB 里那块造型很差的湖边大石（Limestone 网格 x>2.5 的三角面）
  if(o.name==='Pavilion_foundation'&&o.geometry.index){const g=o.geometry.clone(),pos=g.attributes.position,src=g.index!.array,keep:number[]=[];for(let i=0;i<src.length;i+=3){const a=src[i],b=src[i+1],c=src[i+2];if((pos.getX(a)+pos.getX(b)+pos.getX(c))/3>2.5)continue;keep.push(a,b,c);}g.setIndex(keep);o.geometry=g;}
  o.castShadow=true;o.receiveShadow=true;
  for(const m of Array.isArray(o.material)?o.material:[o.material]){if(m instanceof T.MeshStandardMaterial){m.envMapIntensity=.8;for(const t of [m.map,m.normalMap,m.roughnessMap])if(t){t.anisotropy=8;t.needsUpdate=true;}}}
  // 叶片/花瓣补一层背面壳，让薄片有厚度
  if(LEAFY.test(o.name)){const base=(Array.isArray(o.material)?o.material[0]:o.material) as T.MeshStandardMaterial;const sm=base.clone();sm.side=T.BackSide;sm.color.multiplyScalar(.58);sm.userData.shell=true;const shell=new T.Mesh(o.geometry,sm);shell.userData.isShell=true;shell.castShadow=false;shell.receiveShadow=false;o.add(shell);}
});return clone;}
export function FineGarden(){const {scene}=useGLTF('./models/fine-garden-v1.glb');const model=useMemo(()=>prepare(scene),[scene]);const wind=useRef<{value:number}[]>([]);useEffect(()=>{const materials=new Set<T.Material>();model.traverse(o=>{if(o instanceof T.Mesh)for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m)});wind.current=[];for(const m of materials){if(!/Foliage_|Petal_/.test(m.name))continue;const time={value:0};wind.current.push(time);m.onBeforeCompile=shader=>{shader.uniforms.leafTime=time;shader.vertexShader='uniform float leafTime;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.x += sin(leafTime*.8+position.y*2.+position.z*1.7)*.012;\n'+(m.userData.shell?' transformed += normal * .01;':''));};m.needsUpdate=true;}},[model]);useFrame(({clock})=>wind.current.forEach(u=>u.value=clock.elapsedTime));return <group><primitive object={model}/><FineDetails/></group>;}
export function FineSheep({legs}:{legs:RefObject<T.Group|null>}){const {scene}=useGLTF('./models/hero-sheep-v1.glb');const model=useMemo(()=>prepare(scene),[scene]);useEffect(()=>{const joints=new T.Group();joints.children=[0,1,2,3].map(i=>model.getObjectByName('Leg_'+i)).filter(Boolean) as T.Object3D[];legs.current=joints;return()=>{legs.current=null}},[model,legs]);return <primitive object={model}/>;}
export type DetailView='full'|'building'|'tree'|'water'|'sheep';
export function DetailCamera({view}:{view:DetailView}){const state=useThree();useEffect(()=>{const controls=state.controls as unknown as {target:T.Vector3,update:()=>void}|null;const camera=state.camera as T.OrthographicCamera;if(!controls||!camera.isOrthographicCamera)return;const targets={full:[0,.8,0],building:[-2,2,-1.8],tree:[-4.1,1.9,-.8],water:[2.9,.7,1.3],sheep:[0,.8,1]};const target=new T.Vector3(...targets[view] as [number,number,number]);if(view==='sheep')state.scene.getObjectByName('Sheep_0')?.getWorldPosition(target);if(view==='sheep')target.y+=.65;camera.position.copy(target).add(new T.Vector3(10,8,12));controls.target.copy(target);const fit=view==='sheep'?4.4:view==='building'?9.6:view==='water'?8.2:9;camera.zoom=view==='full'?Math.min(state.size.width/14.6,state.size.height/11.9):Math.min(state.size.width/fit,state.size.height/fit);camera.updateProjectionMatrix();controls.update();},[view,state.controls,state.size.width,state.size.height,state.camera,state.scene]);return null;}
