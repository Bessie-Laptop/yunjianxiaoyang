import {createWaterSample} from '../waterRippleSample';

type StoneSound='pickup'|'roll'|'ground'|'water';

const soundSettings={
  pickup:{duration:.13,filter:950,tone:390,level:.037},
  roll:{duration:.16,filter:690,tone:230,level:.038},
  ground:{duration:.21,filter:440,tone:122,level:.057},
};

let context:AudioContext|undefined;
let texture:AudioBuffer|undefined;
let waterSample:AudioBuffer|undefined;

export function playMeadowStoneSound(sound:StoneSound){
  if(typeof AudioContext==='undefined')return;
  try{
    const audio=context??(context=new AudioContext());
    if(audio.state==='suspended')void audio.resume().catch(()=>{});
    if(sound==='water'){
      const source=audio.createBufferSource();
      const filter=audio.createBiquadFilter();
      filter.type='highpass';
      filter.frequency.value=230;
      filter.Q.value=.65;
      source.buffer=waterSample??(waterSample=createWaterSample(audio,{textureLevel:.055,duration:1.2}));
      source.connect(filter).connect(audio.destination);
      source.onended=()=>{source.disconnect();filter.disconnect()};
      source.start();
      return;
    }
    if(!texture){
      texture=audio.createBuffer(1,audio.sampleRate,audio.sampleRate);
      const channel=texture.getChannelData(0);
      for(let i=0;i<channel.length;i++)channel[i]=Math.random()*2-1;
    }

    const {duration,filter,tone,level}=soundSettings[sound];
    const start=audio.currentTime;
    const noise=audio.createBufferSource();
    const noiseFilter=audio.createBiquadFilter();
    const voice=audio.createOscillator();
    const voiceGain=audio.createGain();
    const envelope=audio.createGain();
    noise.buffer=texture;
    noiseFilter.type='bandpass';
    noiseFilter.frequency.setValueAtTime(filter,start);
    noiseFilter.frequency.exponentialRampToValueAtTime(filter*.62,start+duration);
    voice.frequency.setValueAtTime(tone,start);
    voice.frequency.exponentialRampToValueAtTime(tone*.58,start+duration*.62);
    voiceGain.gain.value=.49;
    envelope.gain.setValueAtTime(.0001,start);
    envelope.gain.exponentialRampToValueAtTime(level,start+.02);
    envelope.gain.exponentialRampToValueAtTime(.0001,start+duration);
    noise.connect(noiseFilter).connect(envelope);
    voice.connect(voiceGain).connect(envelope);
    envelope.connect(audio.destination);
    noise.onended=()=>{
      noise.disconnect();
      noiseFilter.disconnect();
      voice.disconnect();
      voiceGain.disconnect();
      envelope.disconnect();
    };
    voice.start(start);
    voice.stop(start+duration);
    noise.start(start,Math.random()*(texture.duration-duration),duration);
  }catch{
    // The stone can still be placed if audio is unavailable.
  }
}
