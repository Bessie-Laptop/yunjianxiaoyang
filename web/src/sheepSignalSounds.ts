import {createWaterSample} from './waterRippleSample';

let audio:AudioContext|undefined;
let creekSample:AudioBuffer|undefined;
let lastRipple=-Infinity;

function getSheepSignalAudio(){
  if(typeof AudioContext==='undefined')return;
  try{
    return audio??(audio=new AudioContext());
  }catch{
    return undefined;
  }
}

export function startSheepSignalWhenReady(start:()=>void){
  const context=getSheepSignalAudio();
  if(!context||context.state==='running'){
    start();
    return;
  }

  // Keep a silent interaction available if the browser declines the audio request.
  let started=false;
  const timer=window.setTimeout(finish,180);
  function finish(){
    if(started)return;
    started=true;
    window.clearTimeout(timer);
    start();
  }
  void context.resume().then(finish,finish);
}

export function playWindChimeSound(){
  try{
    const context=getSheepSignalAudio();
    if(!context||context.state!=='running')return;
    const start=context.currentTime+.012;
    const pitch=1840;
    const volumes=[1,.78,.62,.48];
    const gaps=[.08+Math.random()*.05,.20+Math.random()*.09,.11+Math.random()*.07];
    const voices=[
      {ratio:1,duration:.53,level:.074},
      {ratio:2.13,duration:.22,level:.039},
      {ratio:3.02,duration:.10,level:.024},
    ];
    let strikeTime=start;
    for(const [index,volume] of volumes.entries()){
      for(const {ratio,duration,level} of voices){
        const oscillator=context.createOscillator(),gain=context.createGain();
        oscillator.frequency.setValueAtTime(pitch*ratio,strikeTime);
        gain.gain.setValueAtTime(0,strikeTime);
        gain.gain.linearRampToValueAtTime(level*volume,strikeTime+.004);
        gain.gain.exponentialRampToValueAtTime(.0001,strikeTime+duration);
        oscillator.connect(gain).connect(context.destination);
        oscillator.onended=()=>{oscillator.disconnect();gain.disconnect()};
        oscillator.start(strikeTime);
        oscillator.stop(strikeTime+duration);
      }
      strikeTime+=gaps[index]??0;
    }
  }catch{
    // The scene interaction is also available without audio.
  }
}

export function playCreekRippleSound(){
  const now=performance.now();
  if(now-lastRipple<140)return;
  lastRipple=now;
  startSheepSignalWhenReady(()=>{
    try{
      const context=getSheepSignalAudio();
      if(!context||context.state!=='running')return;
      const sample=creekSample??(creekSample=createWaterSample(context));
      const start=context.currentTime;
      const repeatInterval=sample.duration*.85;
      [1.079,.754,.468,.29].forEach((level,repeat)=>{
        const source=context.createBufferSource();
        const gain=context.createGain();
        gain.gain.value=level;
        source.buffer=sample;
        source.connect(gain).connect(context.destination);
        source.onended=()=>{source.disconnect();gain.disconnect()};
        source.start(start+repeat*repeatInterval);
      });
    }catch{
      // The ripple animation still runs when sound cannot be played.
    }
  });
}
