import {Canvas} from '@react-three/fiber';
import {PinchedSheep} from './ClaySculpture';

export default function ClayReference(){
 return <main style={{height:'100dvh',overflow:'hidden',background:'#f8f0e5',padding:24,boxSizing:'border-box',color:'#746653',display:'grid',gridTemplateRows:'72px minmax(0,1fr)'}}>
  <header style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}><h2>陶土羊羊 · 造型对照</h2><a href="./">返回工坊</a></header>
  <div style={{display:'grid',gridTemplateColumns:'minmax(0,1fr) minmax(0,1fr)',minHeight:0,gap:16}}>
   <figure style={{margin:0,minHeight:0,display:'grid',gridTemplateRows:'minmax(0,1fr) 40px'}}><div style={{minHeight:0,display:'flex',alignItems:'center'}}><img style={{width:'100%',maxHeight:'100%',objectFit:'contain'}} src="./references/clay-sheep-reference.png" alt="用户提供的陶土羊羊造型参考"/></div><figcaption>参考图</figcaption></figure>
   <section style={{minHeight:0,minWidth:0,display:'grid',gridTemplateRows:'minmax(0,1fr) 40px'}}>
    <div style={{position:'relative',minHeight:0,overflow:'hidden'}}><div style={{position:'absolute',inset:0}}>
     <Canvas shadows frameloop="demand" camera={{position:[3,2.3,7],fov:32}} onCreated={({camera})=>{camera.lookAt(0,1.25,0);camera.updateProjectionMatrix()}}>
      <color attach="background" args={['#f8f0e5']}/><ambientLight intensity={1}/><directionalLight position={[-3,6,5]} intensity={2.3} color="#fff0de" castShadow shadow-mapSize={[2048,2048]}/>
      <PinchedSheep progress={100} step={2} color="#dfb995"/>
      <mesh rotation={[-Math.PI/2,0,0]} position={[0,.235,0]} receiveShadow><planeGeometry args={[30,30]}/><shadowMaterial opacity={.16}/></mesh>
     </Canvas>
    </div></div><p style={{margin:0}}>当前 3D 模型 · 固定对照视角 · 与工坊同步</p>
   </section>
  </div>
 </main>
}
