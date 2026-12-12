type StoneSound='pickup'|'roll'|'ground'|'water';

const soundSettings={
  pickup:{duration:.13,filter:1700,tone:610,level:.045},
  roll:{duration:.16,filter:960,tone:290,level:.045},
  ground:{duration:.21,filter:560,tone:135,level:.066},
};

let context:AudioContext|undefined;
let texture:AudioBuffer|undefined;
let waterSample:AudioBuffer|undefined;

function createWaterSample(audio:AudioContext){
  const rate=audio.sampleRate;
  const sample=audio.createBuffer(1,Math.round(rate*.48),rate);
  const channel=sample.getChannelData(0);
  const droplets=[
    {start:.006,pitch:290,length:.11,level:.17},
    {start:.052,pitch:468,length:.065,level:.035},
    {start:.098,pitch:680,length:.045,level:.023},
    {start:.148,pitch:520,length:.072,level:.019},
    {start:.21,pitch:810,length:.065,level:.011},
  ];
  let softNoise=0,lowNoise=0;
  for(let i=0;i<channel.length;i++){
    const t=i/rate;
    const noise=Math.random()*2-1;
    softNoise+=(noise-softNoise)*(1-Math.exp(-2*Math.PI*3000/rate));
    lowNoise+=(softNoise-lowNoise)*(1-Math.exp(-2*Math.PI*680/rate));
    const swell=Math.min(t/.009,1)*Math.exp(-t*14);
    channel[i]=(softNoise-lowNoise)*swell*.32+lowNoise*swell*.22;
    for(const {start,pitch,length,level} of droplets){
      const age=t-start;
      if(age<0||age>=length)continue;
      const envelope=Math.min(1,age/.003)*Math.exp(-age/length*5)*(1-age/length);
      const phase=2*Math.PI*pitch*(age+.34*age**2/length);
      channel[i]+=Math.sin(phase)*envelope*level;
    }
  }
  return sample;
}

export function playMeadowStoneSound(sound:StoneSound){
  if(typeof AudioContext==='undefined')return;
  try{
    const audio=context??(context=new AudioContext());
    if(audio.state==='suspended')void audio.resume().catch(()=>{});
    if(sound==='water'){
      const source=audio.createBufferSource();
      source.buffer=waterSample??(waterSample=createWaterSample(audio));
      source.connect(audio.destination);
      source.onended=()=>source.disconnect();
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
    envelope.gain.exponentialRampToValueAtTime(level,start+.009);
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
