import type {SceneCloseup} from '../SceneCloseups';
import CatalogFlock from '../landscape/CatalogFlock';
import {stoneSheepNavigation} from '../landscape/worldSheepNavigation';
import MeadowWetland from './MeadowWetland';
import {GoldenGround,Wheat,SmoothRock} from './StoneDetails';
import Tree from './MeadowTree';
import {MeadowGrass} from './MeadowSurface';
import SceneStudy from '../scenes/SceneStudy';
import '../ceramic/ceramic.css';
// Adjacent foundation layers meet at their edges to avoid coplanar side faces.
function World({motion}:{motion:boolean}){return <><group><mesh position={[0,-1.6125,0]} receiveShadow><boxGeometry args={[11,.625,11]}/><meshStandardMaterial color="#a58a66" roughness={1}/></mesh><mesh position={[0,-.8225,0]} receiveShadow><boxGeometry args={[11,.955,11]}/><meshStandardMaterial color="#dbc08d" roughness={1}/></mesh><mesh position={[0,-.1805,0]} receiveShadow><boxGeometry args={[11,.329,11]}/><meshStandardMaterial color="#b8ac58" roughness={1}/></mesh><GoldenGround/><MeadowWetland motion={motion}/><MeadowGrass/><Wheat motion={motion}/><SmoothRock greenPatches variant={0} position={[2.6,.7,-2.6]} scale={[1.65,1.15,1.2]}/><SmoothRock variant={1} position={[3.6,.4,-1.9]} scale={[.9,.7,.85]}/><SmoothRock variant={2} position={[-3.1,.45,2.6]} scale={[1.15,.75,.9]}/><SmoothRock variant={3} position={[3.6,.28,2.8]} scale={[.8,.45,.65]}/><Tree motion={motion} position={[2.8,.012,-3.8]} scale={1.1}/><Tree motion={motion} variant={1} position={[-3.7,0,-3.3]} scale={.6} small/><Tree motion={motion} variant={2} position={[4.2,0,-3.5]} scale={.48}/><CatalogFlock speedMultiplier={.8} category="雕塑" navigation={stoneSheepNavigation} halfWidth={5} motion={motion} scale={.767}/></group><mesh rotation={[-Math.PI/2,0,0]} position={[0,-2.3,0]} receiveShadow><planeGeometry args={[200,200]}/><shadowMaterial transparent opacity={.09}/></mesh></>}
const closeups:SceneCloseup[]=[{label:'湿地',target:[-1.15,.2,-.65],fit:[6.6,6.8]},{label:'圆石',target:[2.8,1,-2.6],fit:[4.8,4.4]},{label:'金麦',target:[1.6,.5,4.78],fit:[4.8,3.7]}];
export default function StoneStudy(){return <SceneStudy closeups={closeups} season="stone" title="朴石郊原" eyebrow="THE QUIET MEADOW / 05" description={'暖草拥着圆石，树影轻轻铺开。\n在软软的郊原，慢一点也很好。'} details="圆石 / 湿地 / 伞树 / 金麦">{motion=><World motion={motion}/>}</SceneStudy>}
