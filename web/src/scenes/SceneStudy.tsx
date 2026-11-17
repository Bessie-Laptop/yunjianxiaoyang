import {useEffect,useState,type ReactNode} from 'react';
import {Canvas,useThree} from '@react-three/fiber';
import {OrbitControls} from '@react-three/drei';
import * as T from 'three';
import FixedBackdrop from '../FixedBackdrop';
import SeasonBackdrop from './SeasonBackdrop';
import '../ceramic/ceramic.css';
import './scene-study.css';

function Camera({reset,close}:{reset:number;close:boolean}){
  const {camera,size,controls}=useThree();
  useEffect(()=>{
    const c=camera as T.OrthographicCamera;
    c.position.set(14,12,14); c.lookAt(0,.5,0);
    c.zoom=Math.min(size.width/(close?10:18.8),size.height/(close?9:16.5));
    c.updateProjectionMatrix();
    const orbit=controls as unknown as {target:T.Vector3;update:()=>void}|null;
    orbit?.target.set(0,.5,0); orbit?.update();
  },[camera,size,controls,reset,close]);
  return null;
}

export default function SceneStudy({season,title,eyebrow,description,details,children}:{season:'stone'|'bronze';title:string;eyebrow:string;description:string;details:string;children:(motion:boolean)=>ReactNode}){
  const [reset,setReset]=useState(0),[close,setClose]=useState(false),[reference,setReference]=useState(false),[motion,setMotion]=useState(true);
  useEffect(()=>{document.title=`云间寻小羊 · ${title}`},[title]);
  useEffect(()=>{if(!reference)return;const key=(e:KeyboardEvent)=>{if(e.key==='Escape')setReference(false)};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[reference]);
  return <div className={`ceramic-study seasonal-study season-${season}`}>
    <header className="creek-header"><a className="creek-brand" href="/">云间寻小羊<small>在文物里，慢慢遇见吉祥</small></a><nav aria-label="场景切换"><a href="?scene=jade">玉环牧场</a><a href="?scene=ceramic">青釉溪坞</a><a href="?scene=garden">锦彩芳苑</a><a className={season==='stone'?'active':''} href="?scene=stone">朴石郊原</a><a className={season==='bronze'?'active':''} href="?scene=bronze">吉金古墟</a></nav><a className="scene-home" href="/">返回云间 ↗</a></header>
    <main className="creek-main">
      <Canvas orthographic shadows dpr={[1,1.5]} camera={{position:[14,12,14],zoom:40,near:.1,far:150}} gl={{antialias:true,toneMapping:T.ACESFilmicToneMapping,toneMappingExposure:1.03}}>
        <color attach="background" args={[season==='stone'?'#faf1e2':'#edf2f2']}/>
        <ambientLight intensity={.85}/><hemisphereLight args={[season==='stone'?'#fff3d4':'#edf7ff',season==='stone'?'#a39a65':'#788c86',1.1]}/>
        <directionalLight position={[-5,12,7]} intensity={season==='stone'?2:1.65} color={season==='stone'?'#ffedc9':'#f8fbff'} castShadow shadow-mapSize={[2048,2048]} shadow-camera-left={-10} shadow-camera-right={10} shadow-camera-top={11} shadow-camera-bottom={-10} shadow-normalBias={.025}/>
        <FixedBackdrop azimuth={Math.PI/4} polar={Math.atan2(Math.hypot(14,14),11.5)} target={[0,.5,0]}><SeasonBackdrop winter={season==='bronze'}/></FixedBackdrop>
        {children(motion)}
        <OrbitControls makeDefault target={[0,.5,0]} enablePan={false} minZoom={18} maxZoom={130} minPolarAngle={.25} maxPolarAngle={1.38} minAzimuthAngle={Math.PI/4-Math.PI/3} maxAzimuthAngle={Math.PI/4+Math.PI/3}/>
        <Camera reset={reset} close={close}/>
      </Canvas>
      <div className="creek-title"><span>{eyebrow}</span><h1>{title}</h1><p>{description}</p><i>{season==='stone'?'晴日 · 风过金草':'冬日 · 雪落青铜'}</i></div>
      <div className="creek-bottom"><div>{details}</div><div className="creek-controls"><button onClick={()=>setClose(v=>!v)}>{close?'返回全景':'靠近细看'}</button><button onClick={()=>setMotion(v=>!v)}>{motion?'暂停动态':'继续动态'}</button><button onClick={()=>setReference(true)}>对照参考图</button><button onClick={()=>{setClose(false);setReset(v=>v+1)}}>复位视角 ↺</button></div></div>
      <div className="creek-help">拖动环顾 · 滚轮细看 · {season==='stone'?'留一片草地，等风经过':'点按编钟，听一声古意'}</div>
      {reference&&<div className="creek-reference-backdrop" onClick={()=>setReference(false)}><section className="creek-reference" role="dialog" aria-modal="true" aria-label={`${title}参考图`} onClick={e=>e.stopPropagation()}><button aria-label="关闭参考图" autoFocus onClick={()=>setReference(false)}>×</button><img src={`/references/${season}-reference.png`} alt={`${title}当前参考图`}/></section></div>}
    </main><footer className="creek-footer"><span>{title} · {season==='stone'?'雕塑':'青铜器'}</span><span>一方小境，一段珍藏</span></footer>
  </div>;
}
