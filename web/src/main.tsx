import EndingLetter from './EndingLetter';
import {WorldFirstFrameContext} from './WorldFirstFrame';
import {sceneSheepIds} from './sceneSheepImages';
import {worlds} from './worldProgress';
import {loadSheepReference} from './landscape/ReferenceSheep';
import RoundClose from './RoundClose';
import BronzeStudy from './bronze/BronzeStudy';
import ClayReference from './ClayReference';
import StoneStudy from './stone/StoneStudy';
import Portal from './Portal';
import JadeStudy from './jade/JadeStudy';
import CeramicStudy from './ceramic/CeramicStudy';
import React, {use,useRef,useState,useEffect,useMemo,useCallback,Suspense} from 'react';
import {createRoot} from 'react-dom/client';
import {Canvas,useFrame,useThree,ThreeEvent} from '@react-three/fiber';
import {OrbitControls,OrthographicCamera,Html,SoftShadows,useProgress} from '@react-three/drei';
import {EffectComposer,Outline,Selection,Select,HueSaturation,BrightnessContrast} from '@react-three/postprocessing';
import * as THREE from 'three';
import './style.css';
import './scene-themes.css';
import './viewport-layout.css';
import BaseStudy from './BaseStudy';
import {FineGarden,FineSheep,DetailCamera,type DetailView} from './FineAssets';
import DetailedSheep from './DetailedSheep';
import {GroundTexture,Meadow,SkyLife,PondLife,PondFrog,IslandBase} from './GardenLife';
import ReferenceGarden from './ReferenceGarden';
import {DetailedPavilion,GardenDetails} from './Garden';
import details from './relicDetails';
import {isWalkable,pathIsClear,findRoute} from './movement';

const relics=[{name:'掐丝珐琅双羊尊',date:'清晚期',color:'#269baa',description:'双羊联体，背驮方形尊。羊身饰深浅相间的蓝色条带形锦纹，肩饰红色旋转纹，腿饰回纹，耳、角、牙齿为铜鎏金质。',hello:'我把蓝色锦纹穿在身上，还带着金灿灿的羊角。来花苑陪我走一走吧！'}, {name:'乾隆款掐丝珐琅牧羊人笔架',date:'清乾隆',color:'#e9ddbe',description:'笔架呈卧羊式，背负牧人。羊通体卷毛纹以双线掐丝作轮廓，填施白、褐二色珐琅，下设鎏金长方座。',hello:'我的卷卷毛是白色和褐色珐琅做的。今天先伸伸小短腿，陪你逛一逛花苑。'}];
function EnamelMaterial({index}:{index:number}){
 const texture=useMemo(()=>{const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d')!;g.fillStyle=index?'#eee0bf':'#238d9e';g.fillRect(0,0,512,256);g.strokeStyle=index?'#a78253':'#d8b260';g.lineWidth=2;
 for(let y=0;y<256;y+=32)for(let x=0;x<512;x+=32){if(index){g.beginPath();g.arc(x+16,y+16,12,0,Math.PI*1.8);g.stroke();g.beginPath();g.arc(x+16,y+16,6,0,Math.PI*1.8);g.stroke();}else{g.fillStyle=(x/32+y/32)%2?'#20879c':'#3769a5';g.fillRect(x,y,32,32);g.strokeRect(x,y,32,32);}}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;},[index]);useEffect(()=>()=>texture.dispose(),[texture]);return <meshStandardMaterial map={texture} metalness={.5} roughness={.3}/>;
}
function Ball({at,size=1,color}:{at:[number,number,number],size?:number,color:string}){return <mesh position={at} castShadow><icosahedronGeometry args={[size,1]}/><meshStandardMaterial color={color} roughness={.75}/></mesh>}
function Tree({x,z}:{x:number,z:number}){const crown=useRef<THREE.Group>(null);useFrame(({clock})=>{if(crown.current)crown.current.rotation.z=Math.sin(clock.elapsedTime*.8+x)*.025});return <group position={[x,0,z]}><mesh position={[0,.8,0]} castShadow><cylinderGeometry args={[.07,.14,1.6,7]}/><meshStandardMaterial color="#927451"/></mesh>{[-1,1].map(side=><mesh key={side} position={[side*.18,1.25,0]} rotation={[0,0,-side*.5]}><cylinderGeometry args={[.04,.075,.85,6]}/><meshStandardMaterial color="#927451"/></mesh>)}<group ref={crown} position={[0,1.45,0]}>{Array.from({length:32},(_,i)=>{const a=i*2.399,r=.25+(i%5)*.11;return <Ball key={i} at={[Math.cos(a)*r,.2+Math.sin(i*1.7)*.25,Math.sin(a)*r]} size={.23+(i%3)*.025} color={x<0?['#eaaebc','#f3c7cb','#dc96aa'][i%3]:['#9dbb70','#b6cd88','#87a85d'][i%3]}/>})}</group></group>}
function Cloud({x,z}:{x:number,z:number}){const ref=useRef<THREE.Group>(null);useFrame(({clock})=>{if(ref.current)ref.current.position.x=x+Math.sin(clock.elapsedTime*.055+x)*1.4});return <group ref={ref} position={[x,4,z]}>{[0,1,2].map(i=><mesh key={i} position={[i*.55,Math.sin(i)*.2,0]} scale={[1.2,.6,.65]}><sphereGeometry args={[.5,12,8]}/><meshStandardMaterial color="#fffaf1" transparent opacity={.8}/></mesh>)}</group>}
function Pond(){const mat=useRef<THREE.ShaderMaterial>(null);useFrame(({clock})=>{if(mat.current)mat.current.uniforms.time.value=clock.elapsedTime});return <mesh rotation={[-Math.PI/2,0,0]} position={[2.1,.035,1.25]}><circleGeometry args={[1.3,48]}/><shaderMaterial ref={mat} uniforms={{time:{value:0}}} vertexShader={'varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }'} fragmentShader={'varying vec2 v;uniform float time;void main(){float a=sin(v.y*75.+sin(v.x*20.)*2.-time*1.8);float b=smoothstep(.93,1.,a);gl_FragColor=vec4(mix(vec3(.29,.65,.61),vec3(.8,.93,.82),b*.55),1.);}'}/></mesh>}
function Pavilion(){return <group position={[-1.9,0,-2.2]}>{[-1,1].flatMap(x=>[-.55,.55].map(z=><mesh key={`${x}${z}`} position={[x,1,z]} castShadow><cylinderGeometry args={[.075,.09,2,8]}/><meshStandardMaterial color="#ad5b42"/></mesh>))}<mesh position={[0,.12,0]}><boxGeometry args={[2.6,.24,1.6]}/><meshStandardMaterial color="#e9dec5"/></mesh><mesh position={[0,2.15,0]} rotation={[0,Math.PI/4,0]} scale={[1.65,1,.95]} castShadow><coneGeometry args={[1.25,.8,4]}/><meshStandardMaterial color="#627e78"/></mesh><Ball at={[0,2.65,0]} size={.12} color="#d7b95c"/></group>}
type Command={index:number,action:string,id:number};
function Sheep({index,onSelect,lock,active,command,paused,interactive=false}:{index:number,onSelect:(n:number)=>void,lock:(b:boolean)=>void,active:boolean,command:Command|null,paused:boolean,interactive?:boolean}){
 const root=useRef<THREE.Group>(null),legs=useRef<THREE.Group>(null);const held=useRef(false),moved=useRef(false),down=useRef<[number,number]>([0,0]);const target=useRef(new THREE.Vector3(index?1.5:-1.5,0,index?-1:1));const next=useRef(0);const initial=useRef(true);const item=relics[index];

 const [heart,setHeart]=useState(false);const summoned=useRef(false);const route=useRef<[number,number][]>([]);
 useEffect(()=>{if(command?.index!==index)return;if(command.action==='pet'){setHeart(true);const id=setTimeout(()=>setHeart(false),2200);return()=>clearTimeout(id);}if(command.action==='call'&&root.current){const x=root.current.position.x,z=root.current.position.z;route.current=findRoute(x,z,0,2.4);const first=route.current.shift();if(first){target.current.set(first[0],0,first[1]);summoned.current=true;next.current=Infinity;}}},[command]);
 const capture=useRef<{element:HTMLElement,id:number}|null>(null);
 const release=()=>{held.current=false;lock(false);const c=capture.current;capture.current=null;if(c?.element.hasPointerCapture(c.id))c.element.releasePointerCapture(c.id);};
 useEffect(()=>{const cancel=()=>{moved.current=true;release();};window.addEventListener('blur',cancel);window.addEventListener('pointercancel',cancel);window.addEventListener('lostpointercapture',cancel);window.addEventListener('pointerup',cancel);return()=>{window.removeEventListener('blur',cancel);window.removeEventListener('pointercancel',cancel);window.removeEventListener('lostpointercapture',cancel);window.removeEventListener('pointerup',cancel);};},[]);
 useFrame(({clock},dt)=>{
 const r=root.current;if(!r)return;
 if(initial.current){r.position.copy(target.current);initial.current=false;next.current=clock.elapsedTime+2;}
 if(held.current){if(moved.current)r.position.y=THREE.MathUtils.damp(r.position.y,.8,10,dt);return;}
 r.position.y=THREE.MathUtils.damp(r.position.y,0,10,dt);
 if(paused||(active&&!summoned.current)){legs.current?.children.forEach(l=>l.rotation.x=0);return;}
 if(clock.elapsedTime>next.current){for(let attempt=0;attempt<25;attempt++){const x=(Math.random()-.5)*6,z=(Math.random()-.5)*6;if(pathIsClear(r.position.x,r.position.z,x,z)){target.current.set(x,0,z);break;}}next.current=clock.elapsedTime+9+Math.random()*4;}
 const dir=target.current.clone().sub(r.position);dir.y=0;const walking=dir.length()>.08;if(!walking&&summoned.current){const waypoint=route.current.shift();if(waypoint)target.current.set(waypoint[0],0,waypoint[1]);else{summoned.current=false;next.current=clock.elapsedTime+3;}}
 if(walking){const step=Math.min(dt*.38,dir.length(),.05);dir.normalize();const x=r.position.x+dir.x*step,z=r.position.z+dir.z*step;if(isWalkable(x,z)){r.position.x=x;r.position.z=z;}else{target.current.copy(r.position).setY(0);next.current=0;}const desired=Math.atan2(dir.x,dir.z);r.rotation.y+=Math.atan2(Math.sin(desired-r.rotation.y),Math.cos(desired-r.rotation.y))*Math.min(dt*5,1);}
 legs.current?.children.forEach((leg,i)=>{leg.rotation.x=walking?Math.sin(clock.elapsedTime*6+(i===0||i===3?0:Math.PI))*.28:0;});
 });
 function end(e:ThreeEvent<PointerEvent>){if(!interactive||!held.current)return;e.stopPropagation();const clicked=!moved.current;release();if(clicked)onSelect(index);else if(root.current){target.current.copy(root.current.position).setY(0);next.current=0;}}
 return <group name={`Sheep_${index}`} ref={root} scale={.58}
 onPointerDown={e=>{if(!interactive||e.button!==0)return;e.stopPropagation();held.current=true;summoned.current=false;route.current=[];moved.current=false;down.current=[e.clientX,e.clientY];lock(true);const element=e.nativeEvent.target as HTMLElement;capture.current={element,id:e.pointerId};(e.target as HTMLElement).setPointerCapture(e.pointerId);}}
 onPointerMove={e=>{if(!interactive||!held.current)return;e.stopPropagation();if(Math.hypot(e.clientX-down.current[0],e.clientY-down.current[1])<6)return;moved.current=true;const point=new THREE.Vector3();if(e.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),-.845),point)&&isWalkable(point.x/1.3,point.z/1.3)){root.current?.position.set(point.x/1.3,.8,point.z/1.3);}}}
 onPointerUp={end} onPointerCancel={e=>{e.stopPropagation();release();}}>

 <Suspense fallback={null}>{index===0?<FineSheep legs={legs}/>:<DetailedSheep index={index} legs={legs}/>}</Suspense>
 {heart&&<Html center position={[0,1.7,0]} style={{pointerEvents:"none"}}><div className="heart">♥</div></Html>}

 </group>
}
function StudioReflection(){const {scene}=useThree();useEffect(()=>{const faces=Array.from({length:6},(_,i)=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d')!;const gradient=g.createLinearGradient(0,0,0,128);gradient.addColorStop(0,'#fff9e8');gradient.addColorStop(.45,i%2?'#d5dfda':'#f4edda');gradient.addColorStop(1,'#748574');g.fillStyle=gradient;g.fillRect(0,0,128,128);g.fillStyle='#ffffff';g.fillRect(20,12,24,60);return c;});const env=new THREE.CubeTexture(faces);env.colorSpace=THREE.SRGBColorSpace;env.needsUpdate=true;scene.environment=env;scene.environmentIntensity=.5;return()=>{scene.environment=null;env.dispose()};},[scene]);return null;}
function SceneCamera(){const {size}=useThree();return <OrthographicCamera makeDefault position={[10,9,12]} zoom={Math.min(size.width/16,size.height/13)}/>;}
function Grass(){const group=useRef<THREE.Group>(null);useFrame(({clock})=>{group.current?.children.forEach((g,i)=>g.rotation.z=Math.sin(clock.elapsedTime*1.2+i)*.06)});return <group ref={group}>{Array.from({length:45},(_,i)=>{const a=i*2.399,x=Math.cos(a)*3.65,z=Math.sin(a)*3.65;return <group key={i} position={[x,0,z]}>{[-1,0,1].map(j=><mesh key={j} position={[j*.035,.12,0]} rotation={[0,0,j*.3]}><coneGeometry args={[.035,.3,3]}/><meshStandardMaterial color={i%2?'#89a966':'#a0b671'}/></mesh>)}</group>})}</group>}
function Birds(){const group=useRef<THREE.Group>(null);useFrame(({clock})=>{if(group.current){const t=clock.elapsedTime*.12;group.current.position.set(Math.sin(t)*3,3.3+Math.sin(t*3)*.1,Math.cos(t)*2);group.current.rotation.y=-t;}});return <group ref={group}>{[-1,1].map(i=><mesh key={i} position={[i*.1,0,0]} rotation={[0,0,i*.2]}><boxGeometry args={[.23,.025,.07]}/><meshStandardMaterial color="#8a897c"/></mesh>)}</group>}
const AZ0=Math.atan2(10,12);
const BAKE_ANGLES=[-20,-15,-10,-5,0,5,10,15,20];
const MODE_NOTES:Record<number,string>={1:'真 3D：模型自带贴图 · 水平 ±20° 旋转、可缩放',2:'整场景烘焙成 9 张图 · 只能左右拖拽（±20°）',3:'烘焙背景 + 小羊 / 青蛙保持实时 3D 动画'};
// 场景改动后递增，强制 ② ③ 重新烘焙，避免继续用旧贴图
const BAKE_VERSION='base-3';
function placeCamera(camera:THREE.Camera,width:number,height:number,deg:number){const cam=camera as THREE.OrthographicCamera;const t=new THREE.Vector3(0,.8,0);const a=AZ0+deg*Math.PI/180;const r=Math.sqrt(244);cam.position.set(t.x+Math.sin(a)*r,t.y+8,t.z+Math.cos(a)*r);cam.zoom=Math.min(width/14.6,height/11.9);cam.updateProjectionMatrix();cam.lookAt(t);cam.updateMatrixWorld();}
function FixedCamera({angle,enabled}:{angle:number,enabled:boolean}){const {camera,size}=useThree();useFrame(()=>{if(enabled)placeCamera(camera,size.width,size.height,angle)});return null;}
function Baker({run,onDone}:{run:boolean,onDone:(urls:string[])=>void}){const {gl,camera,size}=useThree();const progress=useProgress();const phase=useRef(0),idx=useRef(0),urls=useRef<string[]>([]),wait=useRef(0);
 useEffect(()=>{if(run){phase.current=1;idx.current=0;urls.current=[];wait.current=0;}},[run]);
 useFrame((_,dt)=>{
  if(!run||progress.active)return;
  if(phase.current===1){wait.current+=dt;if(wait.current<.5)return;phase.current=2;}
  if(phase.current===2){placeCamera(camera,size.width,size.height,BAKE_ANGLES[idx.current]);phase.current=3;return;}
  urls.current.push(gl.domElement.toDataURL('image/jpeg',.92));
  idx.current+=1;
  if(idx.current>=BAKE_ANGLES.length){phase.current=0;onDone(urls.current);}
  else phase.current=2;
 });
 return null;}
function SizeWatch({enabled,onChange}:{enabled:boolean,onChange:()=>void}){const {size}=useThree();const last=useRef({w:size.width,h:size.height});const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
 useEffect(()=>{
  if(!enabled)return;
  if(Math.abs(size.width-last.current.w)<3&&Math.abs(size.height-last.current.h)<3)return;
  last.current={w:size.width,h:size.height};
  if(timer.current)clearTimeout(timer.current);
  timer.current=setTimeout(onChange,600);
  return()=>{if(timer.current)clearTimeout(timer.current);};
 },[size.width,size.height,enabled,onChange]);
 return null;}
function BakedBackdrop({images,angle}:{images:string[]|null,angle:number}){if(!images)return null;const t=(angle+20)/5,i=Math.max(0,Math.min(images.length-2,Math.floor(t))),f=Math.min(1,Math.max(0,t-i));return <div className="baked-bg">{images.map((u,k)=><div key={k} style={{backgroundImage:`url(${u})`,opacity:k===i?1-f:k===i+1?f:0}}/>)}</div>;}
function World(_props?:Record<string,unknown>){
 return <>
 <Canvas shadows gl={{toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.16}} dpr={[1,1.5]}>
  <color attach="background" args={['#fbf7ec']}/>
  <SoftShadows size={9} samples={6} focus={.5}/><SceneCamera/>
  <OrbitControls makeDefault target={[0,.6,0]} minZoom={15} maxZoom={140} minPolarAngle={.3} maxPolarAngle={Math.PI/2.3} minAzimuthAngle={AZ0-Math.PI/9} maxAzimuthAngle={AZ0+Math.PI/9} enablePan={false}/>
  <ambientLight intensity={.34} color="#fff4de"/><hemisphereLight args={["#fff1cd","#8fa06e",.8]}/><directionalLight position={[-4.5,9.5,5.5]} intensity={2.4} color="#ffe9c2" castShadow shadow-mapSize={[2048,2048]} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={9} shadow-camera-bottom={-8} shadow-normalBias={.05} shadow-bias={-.0004} shadow-radius={3}/><directionalLight position={[5,4.5,-4]} intensity={.65} color="#d8e8ee"/><StudioReflection/>
  <Selection><Select enabled><group scale={1.3}>
   <IslandBase/>
   <GroundTexture/><ReferenceGarden fine/><Suspense fallback={null}><FineGarden/></Suspense><Meadow/><SkyLife/><PondLife signal={0} onHop={()=>{}} showFrog/>
  </group></Select>
  <EffectComposer multisampling={2} autoClear={false}><HueSaturation saturation={.16}/><BrightnessContrast brightness={.012} contrast={.05}/><Outline blur visibleEdgeColor="#6b563a" hiddenEdgeColor="#b9ad96" edgeStrength={1.7} width={900}/></EffectComposer></Selection>
 </Canvas>
 </>;}

// 单界面：只展示场景预览（旧的多方案界面已停用）
function Scene(){
 return <>
  <header><a className="brand">☁ 云间寻小羊<small>在文物里，遇见小小的你</small></a><nav><span>寻羊揭谜</span><b>羊羊世界</b><span>陶艺羊羊工坊</span><span>我的收藏</span></nav><span className="badge">场景预览</span></header>
  <main><section className="viewport"><World/><div className="scene-label">✦ 春日 · 微风</div><div className="hint">拖拽旋转（±20°）· 滚轮缩放</div></section></main>
  <footer><span>一方小境，一段珍藏</span><span>场景预览</span></footer>
 </>;}

// 旧版多方案界面（已停用，仅保留代码备查）
function LegacyApp(){
 const[selected,setSelected]=useState<number|null>(null);
 const[formal,setFormal]=useState(false);
 const[key,setKey]=useState(0);
 const[paused,setPaused]=useState(false);
 const[command,setCommand]=useState<Command|null>(null);
 const[view,setView]=useState<DetailView>('full');
 const[mode,setMode]=useState<number>(()=>{const m=Number(new URLSearchParams(location.search).get('mode'));return m===2||m===3?m:1;});
 const[baked,setBaked]=useState<{ver:string,urls:string[]}|null>(null);
 const[baking,setBaking]=useState(false);
 const[angle,setAngle]=useState(0);
 const drag=useRef<{x:number,a:number,id:number}|null>(null);
 useEffect(()=>{const u=new URL(location.href);if(mode===1)u.searchParams.delete('mode');else u.searchParams.set('mode',String(mode));history.replaceState(null,'',u);},[mode]);
 const changeMode=(m:number)=>{if(m===mode||baking)return;setMode(m);if(m!==1&&baked?.ver!==BAKE_VERSION)setBaking(true);};
 const finishBake=(urls:string[])=>{setBaked({ver:BAKE_VERSION,urls});setBaking(false);};
 const rebake=useCallback(()=>setBaking(true),[]);
 useEffect(()=>{if(mode!==1&&baked?.ver!==BAKE_VERSION&&!baking)setBaking(true);},[mode,baked,baking]);
 const startDrag=(e:React.PointerEvent)=>{if(mode===1||baking||e.button!==0)return;if((e.target as HTMLElement).closest('button'))return;drag.current={x:e.clientX,a:angle,id:e.pointerId};(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);};
 const moveDrag=(e:React.PointerEvent)=>{const d=drag.current;if(!d||d.id!==e.pointerId)return;setAngle(Math.max(-20,Math.min(20,d.a+(e.clientX-d.x)*.18)));};
 const endDrag=(e:React.PointerEvent)=>{const d=drag.current;if(!d||d.id!==e.pointerId)return;drag.current=null;try{(e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId)}catch{}};
 const hint=mode===1?<>空白处拖拽旋转（±20°）· 滚轮缩放<br/><strong>点击小羊认识它 · 拖动抱起 · 点击青蛙跳荷叶</strong></>:mode===2?<>左右拖拽切换视角（±20°）<br/><strong>纯贴图方案：场景静止，没有 3D 动画</strong></>:<>左右拖拽切换视角（±20°）<br/><strong>小羊 / 青蛙仍是实时 3D，可互动</strong></>;
 return <><header><a className="brand">☁ 云间寻小羊<small>在文物里，遇见小小的你</small></a><nav><span>寻羊揭谜</span><b>羊羊世界</b><span>陶艺羊羊工坊</span><span>我的收藏</span></nav><span className="badge">交互原型 · 01</span></header><main><aside><div className="eyebrow">THE ENAMEL GARDEN</div><h1>锦彩芳苑</h1><p>金线勾勒小小奇遇，<br/>在花影间，遇见珐琅小羊。</p><div className="tags">珐琅专属世界 · 2 只羊羊</div><div className="note">原型体验模式<br/><small>可切换全景与近景，观察瓦片、叶片、水岸与珐琅细节。</small></div><button onClick={()=>{setKey(k=>k+1);setSelected(null);setView('full')}}>↺ 回到初始视角</button><button onClick={()=>setPaused(!paused)}>{paused?'▷ 恢复羊羊散步':'Ⅱ 暂停羊羊散步'}</button><div className="detail-views">{([['full','全景'],['building','建筑近景'],['tree','植物近景'],['water','水岸近景'],['sheep','珐琅羊近景']] as [DetailView,string][]).map(([id,label])=><button key={id} className={view===id?'active':''} disabled={mode!==1} title={mode!==1?'切回方案①可使用近景':'观察近景'} onClick={()=>{setView(id);if(id==='sheep')setPaused(true)}}>{label}</button>)}</div><div className="sheep-list">{relics.map((r,i)=><button key={r.name} onClick={()=>{setSelected(i);setFormal(false)}}>认识{ i===0?'蓝锦羊':'卷毛羊'} ↗</button>)}</div><div className="map-list"><b>当前场景</b><div>✿ 锦彩芳苑 <em>正在漫游</em></div><small>其余地图将在后续开放</small></div></aside><section className="viewport" onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag}><World key={key} view={view} command={command} paused={paused} selected={selected} onSelect={(n:number)=>{setSelected(n);setFormal(false)}} mode={mode} setMode={changeMode} angle={angle} baked={baked?.ver===BAKE_VERSION?baked.urls:null} baking={baking} onBaked={finishBake} onResize={rebake}/><div className="scene-label">✦ 春日 · 微风</div><div className="hint">{hint}</div></section>{selected!==null&&<article className="dialog"><RoundClose className="close" onClick={()=>setSelected(null)}/><small>来自故宫文物资料 · {relics[selected].date}</small><h2>{relics[selected].name}</h2><img className="relic-photo" src={details[selected].image} alt={details[selected].name}/><p className={formal?'official':''}>{formal?details[selected].text:relics[selected].hello}</p><div className="interaction-buttons"><button onClick={()=>setCommand({index:selected,action:'pet',id:Date.now()})}>♡ 摸摸它</button><button onClick={()=>{setPaused(false);setCommand({index:selected,action:'call',id:Date.now()})}}>来这里～</button></div><button onClick={()=>setFormal(!formal)}>{formal?'听羊羊说话':'查看文物正式介绍'}</button><button onClick={()=>setSelected(null)}>让它继续散步 →</button></article>}</main><footer><span>一方小境，一段珍藏</span><span>首版 · 场景与抓取交互研究</span></footer></>}
const params=new URLSearchParams(location.search);
const scene=params.get('scene');
const endingPreview=params.get('ending')==='preview';
const worldScenes={bronze:BronzeStudy,jade:JadeStudy,ceramic:CeramicStudy,garden:BaseStudy,stone:StoneStudy};
const world=scene&&Object.hasOwn(worldScenes,scene)?scene as keyof typeof worldScenes:'ceramic';
const worldName=worlds.find(([id])=>id===world)?.[1];
const worldReady=!endingPreview&&scene!==null&&scene!=='clay-reference'&&scene!=='legacy'
  ?Promise.all(sceneSheepIds(world).map(loadSheepReference))
  :null;

function WorldScene(){
  if(worldReady)use(worldReady);
  const World=worldScenes[world];
  return <World/>;
}

function WorldEntry(){
  const [ready,setReady]=useState(false);
  const onReady=useCallback(()=>setReady(true),[]);
  return <WorldFirstFrameContext.Provider value={onReady}>
    <p className={ready?'world-loading is-ready':'world-loading'} role={ready?undefined:'status'} aria-hidden={ready}>
      {!ready&&<>「{worldName}」加载中...</>}
    </p>
    <Suspense fallback={null}><WorldScene/></Suspense>
  </WorldFirstFrameContext.Provider>;
}

createRoot(document.getElementById('root')!).render(endingPreview?<EndingLetter preview/>:<>
  <EndingLetter/>
  {scene===null?<Portal/>:scene==='clay-reference'?<ClayReference/>:scene==='legacy'?<Scene/>:
    <WorldEntry/>}
</>);






