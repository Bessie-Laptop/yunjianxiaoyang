type Finish='bronze'|'jade'|'glaze'|'enamel'|'stone'|'clay'|'wood'|'ivory';

type Profile={body:string;finish:Finish;width:number;headHeight:number;resting?:true;stationary?:true};

// Per-card depth and scale estimates support the reconstructed silhouettes.
export const catalogSheepProfiles={
  r0:{body:'#595643',finish:'bronze',width:.39,headHeight:1.04},
  r1:{body:'#726653',finish:'bronze',width:.33,headHeight:1.13},
  r2:{body:'#727867',finish:'bronze',width:.25,headHeight:1.18},
  r3:{body:'#d7b273',finish:'jade',width:.37,headHeight:.88,resting:true},
  r4:{body:'#c28e52',finish:'jade',width:.41,headHeight:.97,resting:true},
  r5:{body:'#dddcc7',finish:'jade',width:.35,headHeight:1.12},
  r6:{body:'#e6cfbf',finish:'jade',width:.29,headHeight:1.22},
  r7:{body:'#d8d2bf',finish:'jade',width:.39,headHeight:1.09},
  r8:{body:'#e7d4bf',finish:'jade',width:.39,headHeight:1.01,resting:true},
  r9:{body:'#e2dcc9',finish:'jade',width:.42,headHeight:1.01},
  r10:{body:'#9d9b76',finish:'jade',width:.34,headHeight:.72,resting:true},
  r11:{body:'#b1aa85',finish:'jade',width:.34,headHeight:1.10},
  r12:{body:'#b4b998',finish:'jade',width:.34,headHeight:.93,resting:true},
  r13:{body:'#bdc2a4',finish:'jade',width:.38,headHeight:.84,resting:true},
  r14:{body:'#d9bb65',finish:'jade',width:.36,headHeight:1.11},
  r15:{body:'#613d36',finish:'glaze',width:.34,headHeight:1.06},
  r16:{body:'#e9e7dc',finish:'glaze',width:.29,headHeight:1.12},
  r17:{body:'#979b67',finish:'glaze',width:.43,headHeight:1.14},
  r18:{body:'#b2ac68',finish:'glaze',width:.46,headHeight:1.11},
  r19:{body:'#958675',finish:'enamel',width:.34,headHeight:1.13},
  r20:{body:'#3c8c8a',finish:'enamel',width:.39,headHeight:1.13},
  r21:{body:'#8e694a',finish:'wood',width:.26,headHeight:1.12},
  r22:{body:'#666963',finish:'stone',width:.38,headHeight:1.00,resting:true},
  r23:{body:'#c3a17d',finish:'clay',width:.36,headHeight:.90,resting:true},
  r24:{body:'#78726c',finish:'clay',width:.24,headHeight:.93,stationary:true},
  r25:{body:'#a49480',finish:'clay',width:.29,headHeight:.97},
  r26:{body:'#96877f',finish:'clay',width:.34,headHeight:1.07},
  r27:{body:'#e1cba2',finish:'ivory',width:.27,headHeight:1.23},
  r28:{body:'#575955',finish:'stone',width:.42,headHeight:.99,resting:true},
} satisfies Record<string,Profile>;

export type RelicSheepId=keyof typeof catalogSheepProfiles;
