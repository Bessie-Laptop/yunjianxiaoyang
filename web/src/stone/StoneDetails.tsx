import {meadowStoneMaterial} from './meadowStoneMaterial';
import {meadowDryness} from './MeadowSurface';
import {useMemo,useEffect,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {random} from '../landscape/layout';
import * as T from 'three';
export function BarkBranch({a,b,r}:{a:T.Vector3;b:T.Vector3;r:number}){const geometry=useMemo(()=>{const delta=b.clone().sub(a),bend=new T.Vector3(-delta.z,.03,delta.x).normalize().multiplyScalar(delta.length()*.07);const curve=new T.CatmullRomCurve3([a,a.clone().lerp(b,.32).add(bend),a.clone().lerp(b,.7).addScaledVector(bend,.7),b]);const g=new T.TubeGeometry(curve,14,r,14,false),pos=g.attributes.position;for(let i=0;i<pos.count;i++){const ring=Math.floor(i/15),t=ring/14,center=curve.getPoint(t),v=new T.Vector3().fromBufferAttribute(pos,i).sub(center);v.multiplyScalar((1-.42*t)*(1+.07*Math.sin(i%15*3.1+ring*.4)));pos.setXYZ(i,center.x+v.x,center.y+v.y,center.z+v.z)}g.computeVertexNormals();return g},[a,b,r]);const bark=useMemo(()=>{const canvas=document.createElement('canvas');canvas.width=128;canvas.height=256;const ctx=canvas.getContext('2d')!;ctx.fillStyle='#a48761';ctx.fillRect(0,0,128,256);for(let i=0;i<100;i++){ctx.strokeStyle=i%2?'#8c704e':'#b59b73';ctx.lineWidth=.5+i%3*.4;ctx.beginPath();const x=i*17.13%128;ctx.moveTo(x,0);for(let y=0;y<=256;y+=8)ctx.lineTo(x+Math.sin(y*.035+i)*2,y);ctx.stroke()}const t=new T.CanvasTexture(canvas);t.wrapS=t.wrapT=T.RepeatWrapping;return t},[]);return <mesh geometry={geometry} castShadow receiveShadow><meshStandardMaterial map={bark} bumpMap={bark} bumpScale={.035} roughness={1}/></mesh>}
export function GoldenGround(){
  const {map,bump}=useMemo(()=>{
    const tile=document.createElement('canvas');
    tile.width=tile.height=512;
    const ctx=tile.getContext('2d')!;
    ctx.fillStyle='#d6b35e';
    ctx.fillRect(0,0,512,512);
    for(let i=0;i<42000;i++){
      ctx.fillStyle=['#c5a051','#e1c476','#edd28c','#ceb063'][i%4];
      ctx.globalAlpha=.2+random(i*7+76)*.3;
      ctx.fillRect(random(i*11+21)*512,random(i*13+17)*512,.6+random(i*17+9)*2,.5+random(i*19+7)*1.5);
    }
    const ground=document.createElement('canvas');
    ground.width=ground.height=1536;
    const groundCtx=ground.getContext('2d')!;
    const tileSize=ground.width/5;
    for(let z=0;z<5;z++)for(let x=0;x<5;x++)groundCtx.drawImage(tile,x*tileSize,z*tileSize,Math.ceil(tileSize),Math.ceil(tileSize));

    const patches=document.createElement('canvas');
    patches.width=patches.height=96;
    const patchCtx=patches.getContext('2d')!;
    const pixels=patchCtx.createImageData(96,96);
    for(let z=0;z<96;z++)for(let x=0;x<96;x++){
      const offset=(z*96+x)*4;
      pixels.data.set([184,148,103,Math.round(90*meadowDryness((x+.5)/96*10.8-5.4,(z+.5)/96*10.8-5.4))],offset);
    }
    patchCtx.putImageData(pixels,0,0);
    groundCtx.drawImage(patches,0,0,ground.width,ground.height);
    const map=new T.CanvasTexture(ground);
    map.colorSpace=T.SRGBColorSpace;
    const bump=new T.CanvasTexture(tile);
    bump.wrapS=bump.wrapT=T.RepeatWrapping;
    bump.repeat.set(5,5);
    return {map,bump};
  },[]);
  useEffect(()=>()=>{map.dispose();bump.dispose()},[map,bump]);
  return <mesh rotation={[-Math.PI/2,0,0]} position={[0,.012,0]} receiveShadow>
    <planeGeometry args={[10.8,10.8]}/>
    <meshStandardMaterial map={map} bumpMap={bump} bumpScale={.065} roughness={1}/>
  </mesh>;
}
export function Wheat({motion=true}:{motion?:boolean}){
 const stem=useRef<T.InstancedMesh>(null),heads=useRef<T.InstancedMesh>(null),leaves=useRef<T.InstancedMesh>(null),time=useRef(0);
 const data=useMemo(()=>{
  const stalk=new T.CylinderGeometry(.009,.014,.65,5);stalk.translate(0,.325,0);
  const grain=new T.SphereGeometry(1,6,5),leaf=new T.BufferGeometry();
  leaf.setAttribute('position',new T.Float32BufferAttribute([0,.12,0,.05,.28,.02,.27,.36,0,0,.12,0,.27,.36,0,.06,.24,-.02],3));leaf.computeVertexNormals();
  // Two loose edge bands: uneven spacing, small gaps, varied height and lean.
  const plants=Array.from({length:144},(_,i)=>{
   const edge=Math.floor(i/72),row=Math.floor(i%72/36),j=i%36;
   const along=-4.95+(j+(row?.45:0))/36*9.85+(random(i*13+51)-.5)*.24;
   const inset=(row===0?4.98:4.66)+(random(i*17+83)-.5)*.22;
   return {x:edge===0?along:inset,z:edge===0?inset:along,scale:.63+random(i*19+7)*.47,yaw:(edge===0?0:Math.PI/2)+(random(i*23+3)-.5)*1.3,lean:(random(i*29+13)-.5)*.25};
  }).filter((_,i)=>{const j=i%36;return j!==9&&j!==25&&random(i*31+47)>.10});return {stalk,grain,leaf,plants};
 },[]);
 useEffect(()=>()=>{data.stalk.dispose();data.grain.dispose();data.leaf.dispose()},[data]);
 useFrame((_,dt)=>{
  if(motion)time.current+=Math.min(dt,.05);
  if(!stem.current||!heads.current||!leaves.current)return;
  const o=new T.Object3D(),c=new T.Color();
  data.plants.forEach((p,i)=>{
   const bend=.08+Math.sin(time.current*1.2+p.x*.6+p.z*.4)*.065;
   o.position.set(p.x,.018,p.z);o.rotation.set(bend+p.lean*.4,p.yaw,p.lean);o.scale.setScalar(p.scale);o.updateMatrix();
   stem.current!.setMatrixAt(i,o.matrix);leaves.current!.setMatrixAt(i,o.matrix);
   const base=o.matrix.clone();
   for(let j=0;j<8;j++){
    const side=j%2?1:-1,k=Math.floor(j/2),local=new T.Matrix4().compose(new T.Vector3(side*(.035-k*.006),.48+k*.07,0),new T.Quaternion().setFromEuler(new T.Euler(0,0,-side*.4)),new T.Vector3(.024-k*.003,.055-k*.004,.018));
    heads.current!.setMatrixAt(i*8+j,base.clone().multiply(local));
   }
   c.set(['#d7b660','#c9b468','#dfc47d'][i%3]);stem.current!.setColorAt(i,c);
  });
  for(const mesh of [stem.current,heads.current,leaves.current])mesh.instanceMatrix.needsUpdate=true;
  if(stem.current.instanceColor)stem.current.instanceColor.needsUpdate=true;
 });
 return <group name="MeadowWheat"><instancedMesh ref={stem} args={[data.stalk,undefined,data.plants.length]} frustumCulled={false}><meshStandardMaterial roughness={1}/></instancedMesh><instancedMesh ref={heads} args={[data.grain,undefined,data.plants.length*8]} frustumCulled={false}><meshStandardMaterial color="#f2e5b8" roughness={1}/></instancedMesh><instancedMesh ref={leaves} args={[data.leaf,undefined,data.plants.length]} frustumCulled={false}><meshStandardMaterial color="#b9ac59" roughness={1} side={T.DoubleSide}/></instancedMesh></group>;
}
export function Shrubs(){const geometry=useMemo(()=>{const p:number[]=[],c:number[]=[];for(let i=0;i<220;i++){const a=i*2.399,r=Math.sqrt((i+.5)/220),x=Math.cos(a)*r*.5,z=Math.sin(a)*r*.35,y=.08+.25*(1-r*r),yaw=i*1.7;const dx=Math.cos(yaw)*.065,dz=Math.sin(yaw)*.065,col=new T.Color(['#91a471','#a8b47e','#bbc38d'][i%3]);for(const v of [[x-dx,y,z-dz],[x-dz*.6,y+.025,z+dx*.6],[x+dx,y+.045,z+dz],[x-dx,y,z-dz],[x+dx,y+.045,z+dz],[x+dz*.6,y-.015,z-dx*.6]]){p.push(...v);c.push(col.r,col.g,col.b)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();return g},[]);return <group>{Array.from({length:12},(_,i)=><group key={i} position={[Math.sin(i*5.1)*4.8,.03,-4.4+Math.cos(i*2.3)*.5]} rotation={[0,i,0]}><mesh geometry={geometry} castShadow><meshStandardMaterial vertexColors side={T.DoubleSide} roughness={1}/></mesh>{[0,1,2].map(j=><mesh key={j} position={[(j-1)*.09,.10,0]} rotation={[0,0,(j-1)*.3]}><cylinderGeometry args={[.008,.014,.2,4]}/><meshStandardMaterial color="#9b885b"/></mesh>)}</group>)}</group>}
// Individual fissure paths traced to the visible reference composition; coordinates are rock-local.
type Fissure={points:[number,number,number][];width:number;depth:number};
const rockFissures:Fissure[][]=[
 [{points:[[-.55,.70,-.65],[-.42,.70,-.25],[-.48,.70,.15],[-.56,.35,.60],[-.65,-.15,.68]],width:.034,depth:.13},{points:[[.06,.70,-.72],[.16,.70,-.12],[.28,.67,.42],[.36,.2,.73]],width:.021,depth:.085},{points:[[.51,.69,-.38],[.58,.6,.05],[.65,.12,.45]],width:.014,depth:.06}],
 [{points:[[-.18,.70,-.52],[-.08,.70,-.10],[.17,.69,.25],[.28,.1,.76]],width:.022,depth:.085},{points:[[.17,.69,.25],[.48,.65,.30],[.66,.35,.40]],width:.010,depth:.04}],
 [{points:[[-.60,.70,-.60],[-.35,.70,-.12],[-.22,.70,.27],[-.30,.36,.72],[-.45,-.16,.79]],width:.036,depth:.15},{points:[[.21,.70,-.76],[.35,.70,-.29],[.49,.70,.16],[.66,.18,.60]],width:.025,depth:.11},{points:[[-.35,.70,-.12],[.02,.70,-.23],[.26,.70,-.08]],width:.013,depth:.055}],
 [{points:[[-.48,.70,-.33],[-.10,.70,-.02],[.29,.70,.19],[.56,.2,.66]],width:.024,depth:.095},{points:[[-.10,.70,-.02],[-.12,.5,.70]],width:.012,depth:.05}],
 [{points:[[-.28,.70,-.44],[.04,.70,-.08],[.27,.5,.57]],width:.014,depth:.045}]
];
export function SmoothRock({position,scale,variant=0,greenPatches=false}:{greenPatches?:boolean;position:[number,number,number];scale:[number,number,number];variant?:number}){const geometry=useMemo(()=>{const g=new T.SphereGeometry(1,144,96),p=g.attributes.position,colors:number[]=[],weathering:number[]=[];const paths=rockFissures[variant].slice(0,1);for(let i=0;i<p.count;i++){const v=new T.Vector3().fromBufferAttribute(p,i),originalY=v.y;const noise=1+.14*Math.sin(v.x*4.6+v.z*3)*Math.cos(v.y*4)+.055*Math.sin(v.z*11+v.x*7),level=Math.max(-.45,originalY),taper=1-.12*(level+.45)/1.45;v.x*=noise*taper;v.z*=noise*taper;v.y=Math.max(-.2,.18+(originalY>0?.56*Math.pow(originalY,.72):originalY*.4));v.y+=Math.max(0,originalY)*(.07*Math.sin(v.x*7+v.z*3)+.045*Math.cos(v.z*9));let depth=0,shade=0;for(const path of paths)for(let j=1;j<path.points.length;j++){const a=new T.Vector3(...path.points[j-1]),b=new T.Vector3(...path.points[j]),ab=b.clone().sub(a),t=T.MathUtils.clamp(v.clone().sub(a).dot(ab)/ab.lengthSq(),0,1),near=a.addScaledVector(ab,t),d=v.distanceTo(near),endT=(j-1+t)/(path.points.length-1),width=path.width*.85*(.45+.55*Math.sin(Math.PI*endT)),cut=Math.exp(-Math.pow(d/width,2));if(cut*path.depth*.8>depth){depth=cut*path.depth*.8;shade=cut}}const normal=new T.Vector3(v.x,originalY>.4?1:Math.max(-.2,originalY),v.z).normalize();v.addScaledVector(normal,-depth);p.setXYZ(i,v.x,v.y,v.z);const col=new T.Color('#c9bfa7').lerp(new T.Color('#a99f88'),.24+.18*Math.sin(v.x*12+v.z*8+v.y*19)).multiplyScalar(1-shade*.35);const belowCrest=1-T.MathUtils.smoothstep(originalY,.62,.84);const foregroundRock=variant===2||variant===3;let coat=0;if(greenPatches||foregroundRock){const spread=.58+.22*Math.sin(v.x*5.8+.4)*Math.cos(v.z*6.3-.5)+.13*Math.sin(v.x*11.5-v.z*9.1)*Math.cos(v.z*8.2+v.x*2.1);coat=T.MathUtils.smoothstep(v.y,.26,.54)*T.MathUtils.smoothstep(spread,.38,.68)*(1-shade*.75)*belowCrest*(greenPatches?1:.57);const greenStone=new T.Color('#88906a').lerp(new T.Color('#a9ad84'),.5+.5*Math.sin(v.x*15+v.z*11));greenStone.lerp(new T.Color('#b7bb90'),T.MathUtils.smoothstep(v.y,.51,.74)*.38);col.lerp(greenStone,coat)}
      const groovePattern=.58+.24*Math.sin(v.x*29+v.y*13)*Math.cos(v.z*24-v.y*8)+.12*Math.sin(v.z*39+v.x*17);
      const grooveCoverage=foregroundRock
        ?T.MathUtils.smoothstep(shade,.07,.46)
        :T.MathUtils.smoothstep(shade,.16,.68);
      const recess=foregroundRock?Math.max(belowCrest,T.MathUtils.smoothstep(depth,.014,.045)):belowCrest;
      const grooveMoss=grooveCoverage*T.MathUtils.smoothstep(groovePattern,.37,.68)*recess;
      col.lerp(new T.Color('#88936a'),grooveMoss*(foregroundRock?.92:.76));
      weathering.push(Math.max(coat,grooveMoss));colors.push(col.r,col.g,col.b)}g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setAttribute('stoneWeathering',new T.Float32BufferAttribute(weathering,1));g.computeVertexNormals();return g},[variant,greenPatches]);const material=useMemo(meadowStoneMaterial,[]);useEffect(()=>()=>geometry.dispose(),[geometry]);useEffect(()=>()=>material.dispose(),[material]);return <group position={[position[0],.012+scale[1]*.2,position[2]]} scale={scale} rotation={[0,.4,0]}><mesh geometry={geometry} material={material} castShadow receiveShadow/></group>}

