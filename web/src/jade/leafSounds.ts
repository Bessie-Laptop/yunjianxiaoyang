let context:AudioContext|undefined;
let noise:AudioBuffer|undefined;
export function playLeafWind(duration:number){
  if(typeof AudioContext==='undefined')return;

  try{
    const audio=context??(context=new AudioContext());
    if(audio.state==='suspended')void audio.resume().catch(()=>{});
    if(!noise){
      noise=audio.createBuffer(1,audio.sampleRate*5,audio.sampleRate);
      const samples=noise.getChannelData(0);
      for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
    }

    const start=audio.currentTime;
    const source=audio.createBufferSource();
    source.buffer=noise;
    const filter=audio.createBiquadFilter();
    filter.type='bandpass';
    filter.Q.value=.4;
    filter.frequency.setValueAtTime(210,start);
    filter.frequency.exponentialRampToValueAtTime(340,start+duration*.38);
    filter.frequency.exponentialRampToValueAtTime(175,start+duration);
    const gain=audio.createGain();
    const envelope=[0,.012,.036,.056,.063,.054,.034,.014,0];
    gain.gain.setValueCurveAtTime(envelope,start,duration);
    source.connect(filter).connect(gain).connect(audio.destination);
    source.onended=()=>{
      source.disconnect();
      filter.disconnect();
      gain.disconnect();
    };
    source.start(start,Math.random()*(noise.duration-duration),duration);
  }catch{
    // Leaf interaction can still run if audio is unavailable.
  }
}
