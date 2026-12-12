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

export function playWindChimeSound(volume=1,tube=0){
  try{
    const context=getSheepSignalAudio();
    if(!context||context.state!=='running')return;
    const start=context.currentTime+.012;
    const pitch=tube===0?1547:1949;
    const voices=[
      {freq:pitch,duration:.61,level:.082},
      {freq:pitch*2.13,duration:.24,level:.033},
      {freq:pitch*3.02,duration:.103,level:.015},
    ];
    voices.forEach(({freq,duration,level})=>{
      const oscillator=context.createOscillator(),gain=context.createGain();
      oscillator.frequency.setValueAtTime(freq,start);
      gain.gain.setValueAtTime(.0001,start);
      gain.gain.exponentialRampToValueAtTime(level*volume,start+.004);
      gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
      oscillator.connect(gain).connect(context.destination);
      oscillator.onended=()=>{oscillator.disconnect();gain.disconnect()};
      oscillator.start(start);
      oscillator.stop(start+duration);
    });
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
      if(!creekSample){
        const rate=context.sampleRate;
        creekSample=context.createBuffer(1,Math.round(rate*.31),rate);
        const samples=creekSample.getChannelData(0);
        const smoothing=1-Math.exp(-2*Math.PI*1900/rate);
        let softNoise=0;
        for(let i=0;i<samples.length;i++){
          const time=i/rate;
          softNoise+=(Math.random()*2-1-softNoise)*smoothing;
          const attack=Math.min(1,time/.007);
          const tail=(1-time/.31)*Math.exp(-time*16);
          const bubble=Math.sin(2*Math.PI*(485*time+540*time*time))*.049;
          samples[i]=(softNoise*.22+bubble)*attack*tail;
        }
      }
      const source=context.createBufferSource();
      source.buffer=creekSample;
      source.connect(context.destination);
      source.onended=()=>source.disconnect();
      source.start();
    }catch{
      // The ripple animation still runs when sound cannot be played.
    }
  });
}
