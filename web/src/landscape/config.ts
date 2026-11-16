/** All distances use scene units. Lake positions are local to the base. */
import {pavilionEntry} from './pavilionLayout.ts';
export type Point2=[number,number];
export type GrassStyle={
  clumps:number; bladesPerClump:number; seed:number;
  height:[number,number]; frontHeight:[number,number]; width:[number,number]; spread:number;
  colors:string[];
};
export type BaseConfig={
  size:Point2; depth:number; groundY:number; cornerPower:number; smoothOutline?:boolean;
  colors:{sod:string; lawnTint:string; stoneTint:string};
  edge:{moss:number; grit:number; grass:number};
};
export type LakeConfig={
  id:string; position:Point2; radii:Point2; rotation:number;
  shoreline:[number,number,number]; openingScale:number; depth:number; seed:number;
  water:{deep:Point3; middle:Point3; shallow:Point3; speed:number};
  bankColors:[string,string,string,string,string,string,string];
  stones:{groups:{t:number; count:number; size:number}[]; colors:string[]; pebbles:number; moss:number};
  grass:GrassStyle;
};
export type Point3=[number,number,number];
export type PathConfig={
  id:string;points:Point2[];width:number;columns:number;stoneLength:number;
  gap:number;thickness:number;bevel:number;seed:number;
  colors:string[];jointColor:string;vergeColor:string;edgeFlush?:boolean;
};
export type PavilionSide='front'|'right'|'back'|'left';
export type PavilionConfig={
  id:string;position:Point2;rotation:number;platform:Point2;roofWidth:number;
  columnHeight:number;roofRise:number;roofPeak:Point2;
  colors:{stone:string;wood:string;woodDark:string;paint:string;gold:string;roof:string};
  openSides?:PavilionSide[];
};
export type CorridorConfig={id:string;connectTo:string;side:PavilionSide;length:number;width:number;bays:number;columnHeight:number;roofRise:number;position?:Point2;rotation?:number;turnAtEnd?:boolean};
export type BlossomTreeConfig={id:string;position:Point2;height:number;spread:number;seed:number;flowers:number;colors:string[];bark:string};
export type PeonyConfig={position:Point2;radius:number;height:number;color:string;tilt:number;azimuth?:number;seed:number};
export type PeonyBedConfig={id:string;position:Point2;plants:PeonyConfig[];leafColor:string};
export type GreenTreeConfig={id:string;position:Point2;height:number;spread:number;leaves:number;seed:number;colors:string[];bark:string};
export type LakeRockConfig={id:string;position:Point2;size:Point3;rotation:number;color:string;seed:number};
export type LanternConfig={id:string;position:Point2;scale:number};
export type ShrubConfig={id:string;position:Point2;radius:number;height:number;seed:number;whiteFlowers?:boolean};
export type SheepConfig={id:string;position:Point2;scale:number;speed:number;seed:number;model:'blue-enamel'|'white-enamel'|'celadon'|'blue-white'};
export type LayoutReservation={id:string;label:string;position:Point2;size:Point2};
export type LandscapeConfig={position:Point3;rotation:number;base:BaseConfig;lakes:LakeConfig[];paths?:PathConfig[];pavilions?:PavilionConfig[];corridors?:CorridorConfig[];blossomTrees?:BlossomTreeConfig[];peonyBeds?:PeonyBedConfig[];peonyStudy?:{bedId:string;plantIndex:number};greenTrees?:GreenTreeConfig[];lakeRocks?:LakeRockConfig[];shrubs?:ShrubConfig[];sheep?:SheepConfig[];lanterns?:LanternConfig[];reservations?:LayoutReservation[]};

export const studyCamera={azimuth:Math.PI/4,polar:Math.PI/3};

const referencePavilion:PavilionConfig={
  id:'garden-pavilion',position:[-2.35,.2],rotation:Math.PI/2,platform:[2.2,2.1],roofWidth:2.9,
  columnHeight:1.65,roofRise:1.0,roofPeak:[0,0],
  colors:{stone:'#eeeae0',wood:'#b06650',woodDark:'#8c5747',paint:'#6f8259',gold:'#e6b747',roof:'#93a0a6'},
};

export const gardenStudy:LandscapeConfig={
  position:[0,0,0],rotation:0,
  base:{size:[8,8],depth:1.63,groundY:.024,cornerPower:0,smoothOutline:true,
    colors:{sod:'#7d915b',lawnTint:'#ffffff',stoneTint:'#ffffff'},
    edge:{moss:0,grit:0,grass:0}},
  lakes:[{
    id:'enamel-pond',position:[1.95,-1.25],radii:[1.4,1.25],rotation:0,
    shoreline:[.075,.04,.018],openingScale:1.15,depth:.129,seed:0,
    water:{deep:[.035,.18,.15],middle:[.13,.36,.27],shallow:[.36,.43,.26],speed:1},
    bankColors:['#889254','#92965b','#b6ad7e','#b7ad80','#6f8e70','#416c60','#345c53'],
    stones:{groups:[{t:.57,count:7,size:.21},{t:.79,count:6,size:.17},{t:.97,count:5,size:.12},{t:.32,count:4,size:.13}],
      colors:['#bbb59e','#a7aa94','#cdc6ac','#9c9d87'],pebbles:240,moss:65},
    grass:{clumps:380,bladesPerClump:7,seed:0,height:[.12,.31],frontHeight:[.07,.17],width:[.022,.047],spread:.085,
      colors:['#677d43','#82934f','#a1ab64','#728d50','#b1b878']},
  }],
  paths:[{
    id:'garden-walk',points:[[2.4,4.35],[1.5,3.5],[.65,2.7],[-.15,1.65],[.05,.85],pavilionEntry(referencePavilion,.65),pavilionEntry(referencePavilion)],
    width:1.15,columns:3,stoneLength:.39,gap:.022,thickness:.045,bevel:.009,seed:47,
    colors:['#d5c6a7','#dfd1b3','#d8caac','#cbbd9e','#e2d4b7'],jointColor:'#938c6f',vergeColor:'#a8a27a',
    edgeFlush:true,
  }],
  pavilions:[referencePavilion],
  corridors:[{id:'garden-corridor',connectTo:'garden-pavilion',side:'right',length:2.2,width:1.0,bays:3,columnHeight:1.45,roofRise:.32,turnAtEnd:true},{id:'garden-corridor-return',connectTo:'garden-pavilion',side:'right',position:[-2.85,-3.1],rotation:Math.PI/2,length:2.1666666667,width:1.0,bays:2,columnHeight:1.45,roofRise:.32}],
  blossomTrees:[
    {id:'right-blossom',position:[.9,-3.1],height:2.35,spread:1.6,seed:97,flowers:240,colors:['#dfa0b2','#d78da2','#e6a9b7','#d4899f'],bark:'#857056'},
  ],
  greenTrees:[],
  lakeRocks:[{id:'lake-rock',position:[2.2,-3],size:[1.55,1.8,1.05],rotation:.12,color:'#b8b9a8',seed:71}],
  shrubs:[
    {id:'shrub-04',position:[-.2,-3.65],radius:.3,height:.33,seed:43},
    {id:'shrub-05',position:[3.5,-2.0],radius:.26,height:.24,seed:59},
    {id:'shrub-06',position:[3.5,-.1],radius:.3,height:.27,seed:67},
      {id:'shrub-09',position:[.0,3.4],radius:.38,height:.30,seed:97,whiteFlowers:true},
    {id:'shrub-12',position:[-.8,-.65],radius:.34,height:.27,seed:127},
    {id:'shrub-20',position:[-0.55,-3.5],radius:0.43,height:0.4,seed:270},
    {id:'shrub-21',position:[0.1,-3.45],radius:0.32,height:0.29,seed:287},
    {id:'shrub-22',position:[3.3,-2.8],radius:0.35,height:0.37,seed:304},
    {id:'shrub-23',position:[3.6,-2.45],radius:0.29,height:0.29,seed:321},
  ],
  lanterns:[{id:'entry-lantern',position:[-.55,3.2],scale:.85},{id:'pond-lantern',position:[3.38,.7],scale:.78}],
  sheep:[{id:'blue-enamel',model:'blue-enamel',position:[.4,.25],scale:.55,speed:.29,seed:37},{id:'white-enamel',model:'white-enamel',position:[.5,1.55],scale:.55,speed:.27,seed:91}],
  peonyBeds:[
    {id:'upper-left-large-flowers',position:[-2.76,2.61],leafColor:'#789253',plants:[
      {position:[-.15,0],radius:.43,height:.64,color:'#eda8bd',tilt:.19,azimuth:.5,seed:541},
      {position:[.05,.67],radius:.35,height:.53,color:'#f5e7ce',tilt:.24,azimuth:2,seed:557},
      {position:[-.1,-.53],radius:.34,height:.58,color:'#edbdd0',tilt:.21,azimuth:1.2,seed:569},
    ]},
    {id:'rear-left-large-flowers',position:[-3.16,-1.24],leafColor:'#789253',plants:[
      {position:[0,0],radius:.34,height:.58,color:'#edacc1',tilt:.2,azimuth:.7,seed:577},
      {position:[.02,-.63],radius:.3,height:.5,color:'#f2dfc5',tilt:.26,azimuth:2.4,seed:581},
    ]},
    {id:'right-railing-large-flowers',position:[2.85,2.64],leafColor:'#789253',plants:[
      {position:[-.25,-.05],radius:.29,height:.51,color:'#edacc1',tilt:.2,azimuth:.9,seed:647},
      {position:[.28,.2],radius:.308,height:.528,color:'#f3dfc7',tilt:.23,azimuth:2.2,seed:659},
      {position:[.38,-.22],radius:.36,height:.58,color:'#f5e7ce',tilt:.25,azimuth:2.1,seed:619},
      {position:[-.08,-.48],radius:.33,height:.5,color:'#efbfd0',tilt:.22,azimuth:-.5,seed:631},
    ]},
    {id:'left-peonies',position:[-1.84,2.67],leafColor:'#6f8c4d',plants:[
      {position:[-.43,-.03],radius:.47,height:.67,color:'#e8a2b5',tilt:.18,azimuth:.78,seed:3},
      {position:[.1,-.35],radius:.31,height:.53,color:'#f2dfbb',tilt:.29,azimuth:2.1,seed:11},
      {position:[.19,.17],radius:.32,height:.43,color:'#efb7c5',tilt:.36,azimuth:-.55,seed:23},
      {position:[-.3,.56],radius:.2662,height:.4114,color:'#edc7ce',tilt:.22,azimuth:3.6,seed:29},
    ]},
    {id:'front-peonies',position:[2.69,1.85],leafColor:'#789253',plants:[
      {position:[-.2,.05],radius:.40,height:.5,color:'#edb0bf',tilt:.27,azimuth:.35,seed:43},
      {position:[.35,-.22],radius:.34,height:.65,color:'#f0dfbc',tilt:.19,azimuth:1.8,seed:59},
      {position:[.56,.23],radius:.24,height:.36,color:'#e4a4b7',tilt:.39,azimuth:-1.1,seed:61},
    ]},
    {id:'pond-peonies',position:[2.75,-2.8],leafColor:'#718c51',plants:[
      {position:[0,0],radius:.23,height:.42,color:'#edc2cd',tilt:.29,azimuth:.6,seed:79},
      {position:[.35,.15],radius:.19,height:.29,color:'#f1dfbe',tilt:.37,azimuth:2.9,seed:83},
    ]},
  ],
  // Spatial reservations only: these assets are not yet constructed or rendered.
  reservations:[
  ],
};
















