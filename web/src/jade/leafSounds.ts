let context:AudioContext|undefined;
let noise:AudioBuffer|undefined;
let lastRustle=-Infinity;

type LeafSound='rustle'|'wind';

export function playLeafSound(sound:LeafSound,duration:number){
  if(typeof AudioContext==='undefined')return;
  if(sound==='rustle'){
    const now=performance.now();
    if(now-lastRustle<1250)return;
    lastRustle=now;
  }

  try{
    const audio=context??(context=new AudioContext());
    if(audio.state==='suspended')void audio.resume().catch(()=>{});
    if(!noise){
      noise=audio.createBuffer(1,audio.sampleRate*5,audio.sampleRate);
      const samples=noise.getChannelData(0);
      for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
    }

    const start=audio.currentTime;
    const wind=sound==='wind';
    const source=audio.createBufferSource();
    source.buffer=noise;
    const filter=audio.createBiquadFilter();
    filter.type='bandpass';
    filter.Q.value=wind ? .4 : .6;
    filter.frequency.setValueAtTime(wind?320:1350,start);
    filter.frequency.exponentialRampToValueAtTime(wind?590:1580,start+duration*.38);
    filter.frequency.exponentialRampToValueAtTime(wind?235:820,start+duration);
    const gain=audio.createGain();
    const envelope=wind
      ?[0,.035,.09,.15,.14,.1,.055,.022,0]
      :[0,.06,.12,.095,.105,.079,.086,.055,.048,.025,0];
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
