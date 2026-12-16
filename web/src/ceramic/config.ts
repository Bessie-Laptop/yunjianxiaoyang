import type {BaseConfig,Point2,SheepConfig,LandscapeConfig} from '../landscape/config';

const SQ=Math.SQRT1_2;
export const toWorld=(u:number,v:number):Point2=>[(v+u)*SQ,(v-u)*SQ];
export const toCreek=(x:number,z:number):Point2=>[(x-z)*SQ,(x+z)*SQ];
export const smooth=(a:number,b:number,x:number)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
export const creekStart=-4.6,creekEnd=6.2;
export const falls=[-1.75,.35] as const;
export const creekCenter=(v:number)=>-.10+.20*Math.sin(v*.82)+.075*Math.sin(v*1.7)-.48*smooth(1.3,3.0,v)+1.65*smooth(3.0,5.9,v);
export function creekWidth(v:number){
  const width=.72+.072*(v-creekStart)+.08*Math.sin(v*1.2);
  const cap=Math.sqrt(Math.max(.00001,Math.min(1,(v-creekStart)/.35)));
  return width*cap;
}
export const waterHeight=(v:number)=>v<falls[0]?.70:v<falls[1]?.36:.035;
export function terrainHeight(x:number,z:number){
  const [u,v]=toCreek(x,z),d=Math.max(0,Math.abs(u-creekCenter(v))-creekWidth(v));
  const bank=.035+.325*(1-smooth(.35,1.7,v))+.34*(1-smooth(-1.75,-.45,v));
  const hill=.28*Math.exp(-((u+2.1)**2/1.4+(v+1.6)**2/3))+.19*Math.exp(-((u-2.2)**2/1.5+(v+.7)**2/3));
  const height=.075+(bank+.055-.075)*Math.exp(-d*.3)+hill+.018*Math.sin(x*2.3+z)*Math.sin(z*1.7);
  const power=2/.22,radial=Math.pow(Math.pow(Math.abs(x)/4.4,power)+Math.pow(Math.abs(z)/4.4,power),1/power);
  const edge=1-smooth(.80,.985,radial);
  return .045+(height-.045)*edge;
}
export const ceramicBase:BaseConfig={size:[8.8,8.8],depth:1.65,groundY:.045,cornerPower:0,colors:{sod:'#70924f',lawnTint:'#ffffff',stoneTint:'#dfbc7d'},edge:{moss:0,grit:0,grass:0}};
export type CreekRock={id:string;uv:Point2;size:[number,number,number];seed:number;rotation:number;moss?:boolean};
export const mainRocks:CreekRock[]=[
  {id:'left-monolith',uv:[-2.15,-2.05],size:[1.45,1.5,1.18],seed:41,rotation:.28,moss:true},
  {id:'left-companion',uv:[-3.0,-1.6],size:[.80,.65,.84],seed:59,rotation:-.4,moss:true},
  {id:'right-outcrop',uv:[2.6,-1.65],size:[1.40,1.07,1.04],seed:71,rotation:.5,moss:true},
  {id:'right-shoulder',uv:[3.0,-2.2],size:[.85,.70,.85],seed:97,rotation:.15,moss:true},
  {id:'foreground-stone',uv:[-2.0,3.3],size:[.92,.53,.72],seed:131,rotation:-.3,moss:true},
  {id:'upper-left',uv:[-1.25,-3.20],size:[.76,.73,.73],seed:143,rotation:.7,moss:true},
  {id:'upper-right',uv:[1.22,-3.4],size:[.85,.82,.8],seed:163,rotation:-.5,moss:true},
];
export type BambooGrove={id:string;uv:Point2;height:number;spread:number;stems:number;seed:number};
export const bambooGroves:BambooGrove[]=[
  {id:'left-tall',uv:[-3.8,-.5],height:5.8,spread:.65,stems:5,seed:17},
  {id:'left-outer',uv:[-4.5,0],height:4.25,spread:.38,stems:3,seed:47},
  {id:'right-tall',uv:[3.85,-.8],height:5.2,spread:.60,stems:5,seed:79},
  {id:'right-outer',uv:[4.5,.1],height:3.85,spread:.35,stems:3,seed:107},
  {id:'upstream-sapling',uv:[-.7,-3.8],height:1.6,spread:.17,stems:2,seed:193},
];
export const fernBeds=[
  [-3.9,.9,1.0],[-3.3,1.15,.65],[-2.5,-2.5,.65],[3.8,.8,1.0],[4.1,.2,.65],
  [2.5,-2.3,.65],[-2.6,2.9,.54],[2.4,2.8,.58],[-1.3,-3.75,.52],[1.75,-3.5,.52],
  [-2.45,-2.25,1.1],[-3.2,-1.6,.85],[2.25,-2.5,1.15],[3.05,-1.9,.9],
  [-1.8,-3.5,.6],[1.9,-3.65,.6],
];
export const ceramicSheep:SheepConfig[]=[
  {id:'celadon-lamb',model:'celadon',relicId:'r17',position:toWorld(-2.25,1.55),scale:.60,speed:.34,seed:137},
  {id:'porcelain-lamb',model:'blue-white',relicId:'r16',position:toWorld(2.3,1.5),scale:.58,speed:.36,seed:239},
];
export const ceramicNavigationScene:LandscapeConfig={position:[0,0,0],rotation:0,base:ceramicBase,lakes:[],sheep:ceramicSheep};
export const stageNames=['terrain','water','rocks','plants','sheep','complete'] as const;
export type CeramicStage=typeof stageNames[number];
export const stageRank=(stage:CeramicStage)=>stageNames.indexOf(stage);

export const creekBridge={v:-.45,length:2.8,width:1.18,ramp:.85,deckY:.64,arch:.14};
