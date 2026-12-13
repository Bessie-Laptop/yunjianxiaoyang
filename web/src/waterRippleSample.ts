export function createWaterSample(audio:AudioContext,{textureLevel=0,duration=.8}={}){
  const rate=audio.sampleRate;
  const sample=audio.createBuffer(1,Math.round(rate*duration),rate);
  const channel=sample.getChannelData(0);
  const droplets=[
    {start:.006,pitch:180,length:.17,level:.052},
    {start:.052,pitch:266,length:.065,level:.029},
    {start:.098,pitch:353,length:.045,level:.016},
    {start:.148,pitch:295,length:.072,level:.015},
    {start:.21,pitch:403,length:.065,level:.008},
  ];
  const splashSmoothing=1-Math.exp(-2*Math.PI*1044/rate);
  const smoothing=1-Math.exp(-2*Math.PI*410/rate);
  let splashNoise=0,waterTexture=0;
  for(let i=0;i<channel.length;i++){
    const t=i/rate;
    const swell=Math.min(t/.048,1)*Math.exp(-5.6*t/duration)*Math.min(1,(duration-t)/.08);
    const body=Math.sin(2*Math.PI*(89*t+1.3*(1-Math.exp(-t*9))));
    const ripple=Math.sin(2*Math.PI*(137*t+1.6*(1-Math.exp(-t*7))));
    channel[i]=(body*.029+ripple*.015)*swell;
    if(textureLevel>0){
      splashNoise+=(Math.random()*2-1-splashNoise)*splashSmoothing;
      waterTexture+=(splashNoise-waterTexture)*smoothing;
      channel[i]+=(waterTexture+splashNoise)*textureLevel*swell;
    }
    for(const {start,pitch,length,level} of droplets){
      const age=t-start;
      if(age<0||age>=length)continue;
      const envelope=Math.min(1,age/.022)*Math.exp(-age/length*4)*(1-age/length);
      const phase=2*Math.PI*pitch*(age+.34*age**2/length);
      channel[i]+=Math.sin(phase)*envelope*level;
    }
  }
  return sample;
}
