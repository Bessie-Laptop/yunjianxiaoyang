import SceneStudy from '../scenes/SceneStudy';
import {Chimes,Ding,Disc,Gu} from './BronzeRelics';
import BronzeWeather from './BronzeWeather';

function Block({at,size,color}:{at:[number,number,number];size:[number,number,number];color:string}){return <mesh position={at} castShadow receiveShadow><boxGeometry args={size}/><meshStandardMaterial color={color} roughness={.93}/></mesh>}
function Plinth({width=2,depth=1.8,height=.25}:{width?:number;depth?:number;height?:number}){return <group><Block at={[0,height/2,0]} size={[width,height,depth]} color="#8a9b85"/><Block at={[0,height+.035,0]} size={[width+.04,.07,depth+.04]} color="#edf3f0"/></group>}
function Ground(){return <group name="SnowSquareIsland">
  <Block at={[0,-1.58,0]} size={[11,.65,11]} color="#688471"/><Block at={[0,-.94,0]} size={[11,.63,11]} color="#d5d5bf"/><Block at={[0,-.37,0]} size={[11,.51,11]} color="#72917b"/><Block at={[0,-.07,0]} size={[11,.09,11]} color="#dce7e1"/>
  {Array.from({length:12},(_,row)=>Array.from({length:12},(_,col)=>{const x=(col-5.5)*.87,z=(row-5.5)*.87;return <Block key={`${row}-${col}`} at={[x,.005,z]} size={[.83,.065,.83]} color={['#9daea1','#b2bfb1','#a8b8a9','#93a99c'][(row*7+col*3)%4]}/>;}))}
  {Array.from({length:125},(_,i)=>{const a=i*2.399,r=1+(i%11)*.44,x=Math.cos(a)*r,z=Math.sin(a)*r;const border=Math.abs(x)>4||Math.abs(z)>4;if(!border&&Math.abs(x+z*.18)<1.25&&z>-.4)return null;return <mesh key={i} position={[x,.064,z]} scale={[.3+i%4*.13,.045+i%3*.012,.25+i%5*.09]} receiveShadow><sphereGeometry args={[1,12,6]}/><meshStandardMaterial color={i%3?'#edf3f0':'#e5eeeb'} roughness={1}/></mesh>})}
  {[-1,1].flatMap(side=>[0,1,2,3,4,5,6,7,8,9,10].flatMap(i=>[[side*5.25,(i-5)*1.02],[(i-5)*1.02,side*5.25]].map(([x,z],j)=><Block key={`${side}-${i}-${j}`} at={[x,.055,z]} size={[j===0?.45:1.03,.13,j===0?1.03:.45]} color="#f0f5f2"/>)))}
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,-1.93,0]} receiveShadow><planeGeometry args={[150,150]}/><shadowMaterial opacity={.1}/></mesh>
  </group>}

function WinterTufts(){return <group>{[[-4.6,-1],[-4.2,3.7],[4.6,1.5],[4.2,-3.7],[-.3,-4.6],[2.8,4.7],[-2.5,4.8]].map(([x,z],i)=><group key={i} position={[x,.04,z]}>{Array.from({length:7},(_,j)=><mesh key={j} position={[(j-3)*.05,.17,Math.sin(j)*.1]} rotation={[Math.sin(j)*.25,0,(j-3)*.13]}><cylinderGeometry args={[.009,.017,.37+j%3*.07,5]}/><meshStandardMaterial color="#bcad86" roughness={1}/></mesh>)}</group>)}</group>}
function World({motion}:{motion:boolean}){return <>
  <Ground/>
  <group position={[-2.35,.04,-2.1]}><Plinth width={4.1} depth={3.3} height={.43}/><group position={[0,.5,0]}><Ding/></group>
    {[0,1,2].map(i=><group key={i} position={[0,.04+i*.12,2.2-i*.27]}><Block at={[0,0,0]} size={[2.3,.12,.32]} color="#96a58f"/><Block at={[0,.075,0]} size={[2.32,.035,.30]} color="#eaf1eb"/></group>)}
  </group>
  <group position={[2.5,.04,-2.55]}><Plinth width={4.1} depth={1.35} height={.2}/><group position={[0,.27,0]}><Chimes motion={motion}/></group></group>
  <group position={[.35,.04,-3.55]}><Plinth width={.9} depth={.85} height={.3}/><group position={[0,.37,0]} scale={.65}><Gu/></group></group>
  <group position={[-3.45,.04,2.45]}><Plinth width={2} depth={1.8}/><group position={[0,.32,0]}><Ding small/></group></group>
  <group position={[3.25,.04,2.4]}><Plinth width={1.55} depth={1.5}/><group position={[0,.32,0]}><Gu/></group></group>
  {[[0,3.8,.62],[.65,.1,.6],[-1.45,4.4,.43]].map(([x,z,r],i)=><group key={i} position={[x,.07,z]}><Disc radius={r}/></group>)}
  <WinterTufts/><BronzeWeather motion={motion}/>
  </>}
export default function BronzeStudy(){return <SceneStudy season="bronze" title="吉金古墟" eyebrow="THE BRONZE SANCTUARY / 02" description={'雪压鼎耳，钟声越过千年。\n在一方青绿里，等一场慢雪。'} details="三足鼎 / 编钟 / 铜觚 / 雪阶">{motion=><World motion={motion}/>}</SceneStudy>}
