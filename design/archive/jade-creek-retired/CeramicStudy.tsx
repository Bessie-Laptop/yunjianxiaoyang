import {useEffect,useState,useMemo} from 'react';
import {Canvas,useThree,useFrame} from '@react-three/fiber';
import {OrbitControls} from '@react-three/drei';
import * as T from 'three';
import CeramicWorld from './CeramicWorld';
import {stageNames,type CeramicStage,toWorld,ceramicSheep,mainRocks,bambooGroves,creekBridge,creekCenter} from './config';
import './ceramic.css';
import CeramicLightProbe from './CeramicLightProbe';

type View='full'|'water'|'bamboo'|'rock'|'sheep'|'porcelain'|'bridge';
type Angle='normal'|'top'|'low'|'back';
function Camera({view,angle,reset}:{view:View;angle:Angle;reset:number}){
  const {camera,size,controls,scene}=useThree();
  const follow=useMemo(()=>({p:new T.Vector3(),delta:new T.Vector3()}),[]);
  useFrame((_,dt)=>{
    if(view!=='sheep'&&view!=='porcelain')return;
    const config=ceramicSheep[view==='sheep'?0:1],object=scene.getObjectByName(`Sheep_${config.id}`),ctrl=controls as unknown as {target:T.Vector3;update:()=>void}|null;if(!object||!ctrl)return;
    object.getWorldPosition(follow.p);follow.p.y+=.45;follow.delta.copy(follow.p).sub(ctrl.target).multiplyScalar(1-Math.exp(-Math.min(dt,.1)*4));camera.position.add(follow.delta);ctrl.target.add(follow.delta);ctrl.update();
  });
  useEffect(()=>{
    const ctrl=controls as unknown as {target:T.Vector3;update:()=>void}|null,cam=camera as T.OrthographicCamera;
    const targets={full:[0,1.0,0],water:[...toWorld(0,-.25),.4],bamboo:[...toWorld(...bambooGroves[0].uv),3.1],rock:[...toWorld(...mainRocks[0].uv),1.4],sheep:[...ceramicSheep[0].position,.7],porcelain:[...ceramicSheep[1].position,.7],bridge:[...toWorld(creekCenter(creekBridge.v),creekBridge.v),.95]};
    const p=targets[view],target=view==='full'?new T.Vector3(...p):new T.Vector3(p[0],p[2],p[1]);
    const az=Math.PI/4+(angle==='back'?Math.PI:0),polar=angle==='top'?.30:angle==='low'?1.30:1.02;
    cam.position.copy(target).add(new T.Vector3(Math.sin(az)*Math.sin(polar)*24,Math.cos(polar)*24,Math.cos(az)*Math.sin(polar)*24));
    cam.lookAt(target);const fit=view==='full'?(angle==='top'?[17.0,18.0]:[15.9,14.7]):view==='bamboo'?[6.5,8.3]:view==='water'?[6.5,5.5]:view==='rock'?[4.4,4.5]:view==='bridge'?[6.4,5.2]:[3.9,3.4];
    cam.zoom=Math.min(size.width/fit[0],size.height/fit[1]);cam.updateProjectionMatrix();ctrl?.target.copy(target);ctrl?.update();
  },[view,angle,reset,camera,controls,size]);return null;
}

export default function CeramicStudy(){
  const query=new URLSearchParams(location.search).get('stage');
  const stage:CeramicStage=stageNames.includes(query as CeramicStage)?query as CeramicStage:'complete';
  const [view,setView]=useState<View>('full'),[angle,setAngle]=useState<Angle>('normal'),[motion,setMotion]=useState(true),[reset,setReset]=useState(0),[backdrop,setBackdrop]=useState(true),[reference,setReference]=useState(false);
  useEffect(()=>{document.title='云间寻小羊 · 古玉牧场'},[]);
  return <div className="ceramic-study">
    <header className="creek-header"><a className="creek-brand" href="?scene=ceramic">云间寻小羊<small>山水之间，遇见小小的你</small></a><nav aria-label="场景切换"><a className="active" href="?scene=jade">古玉牧场</a><a href="?scene=ceramic">青釉溪坞</a><a href="?scene=garden">锦彩芳苑</a></nav><span className="creek-category">玉石 · 青草浅溪</span></header>
    <main className="creek-main">
      <Canvas orthographic shadows="soft" frameloop="demand" dpr={[1,1.5]} camera={{position:[12,14,12],near:.1,far:100,zoom:60}} gl={{antialias:true,toneMapping:T.ACESFilmicToneMapping,toneMappingExposure:1.0}}>
        <color attach="background" args={['#f8f3e8']}/><ambientLight intensity={.35}/><hemisphereLight args={['#fff7df','#718a6b',.85]}/>
        <directionalLight position={[-4,10,5]} intensity={1.95} color="#fff0cd" castShadow shadow-mapSize={[2048,2048]} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={9} shadow-camera-bottom={-8} shadow-normalBias={.04} shadow-bias={-.0003} shadow-radius={4}/><directionalLight position={[6,5,-5]} intensity={.65} color="#cde5e6"/>
        <CeramicLightProbe/><CeramicWorld stage={stage} motion={motion} backdrop={backdrop&&angle!=='back'}/><OrbitControls makeDefault enablePan={false} enableDamping={false} minPolarAngle={.25} maxPolarAngle={1.38} minAzimuthAngle={Math.PI/4+(angle==='back'?Math.PI:0)-Math.PI/3} maxAzimuthAngle={Math.PI/4+(angle==='back'?Math.PI:0)+Math.PI/3} minZoom={25} maxZoom={210}/><Camera view={view} angle={angle} reset={reset}/>
      </Canvas>
      <div className="creek-title"><span>THE JADE MEADOW / 01</span><h1>古玉牧场</h1><p>草色映玉，浅溪生光。<br/>在一方山水里，慢慢走。</p><i>雨后 · 溪谷</i></div>
      <details className="creek-inspector"><summary>细看牧场 <span>＋</span></summary><div>
        <p>在草坡上寻一处风景</p><div className="creek-view-buttons">{([['full','全景'],['water','叠水近景'],['bamboo','乔木近景'],['rock','山石近景'],['sheep','青玉羊近景'],['porcelain','白玉羊近景']] as [View,string][]).map(([id,label])=><button key={id} className={view===id?'active':''} onClick={()=>{setView(id);setAngle('normal')}}>{label}</button>)}</div>
        <p>换个角度看看</p><div className="creek-angle-buttons">{([['normal','常规'],['top','俯视'],['low','低角度'],['back','背面']] as [Angle,string][]).map(([id,label])=><button key={id} className={angle===id?'active':''} onClick={()=>setAngle(id)}>{label}</button>)}</div><div className="creek-extra-buttons"><button aria-pressed={backdrop} onClick={()=>setBackdrop(v=>!v)}>{backdrop?'隐藏远山':'显示远山'}</button><button onClick={()=>setReference(true)}>对照原图 ↗</button></div>
      </div></details>
      <div className="creek-bottom"><div><span className="creek-status"/>一溪玉色，满坡春草</div><div className="creek-controls"><button aria-pressed={!motion} onClick={()=>setMotion(v=>!v)}>{motion?'暂停动态':'恢复动态'}</button><span/><button onClick={()=>{setView('full');setAngle('normal');setReset(v=>v+1)}}>复位视角 ↺</button></div></div>
      <div className="creek-help">拖动环顾与俯仰 · 滚轮靠近细看</div>
    {reference&&<div className="creek-reference-backdrop" onClick={()=>setReference(false)}><section className="creek-reference" role="dialog" aria-modal="true" aria-label="古玉场景原图" onClick={e=>e.stopPropagation()}><button aria-label="关闭原图" onClick={()=>setReference(false)}>×</button><img src="/references/jade-reference.png" alt="古玉牧场原始场景参考：竹林、层叠溪流、湿石、远山与窑烟"/><p>古玉牧场 · 原始场景参考</p></section></div>}</main><footer className="creek-footer"><span>乔木 / 草坡 / 浅溪 / 云山</span><span>一方小境，一段珍藏</span></footer>
  </div>;
}



