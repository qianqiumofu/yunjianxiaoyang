let audio:AudioContext|undefined;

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

export function playSheepSignalSound(kind:'whistle'|'chime',volume=1,tube=0){
  if(typeof AudioContext==='undefined')return;
  try{
    const context=getSheepSignalAudio();
    if(!context)return;
    if(context.state!=='running'){
      if(kind==='chime')return;
      void context.resume().catch(()=>{});
    }
    const now=context.currentTime+(kind==='chime' ? .012 : 0);
    const pitch=tube===0?1547:1949;
    const voices=kind==='whistle'
      ?[{time:0,freq:630,duration:.23,level:.105},{time:.18,freq:815,duration:.32,level:.079}]
      :[{time:0,freq:pitch,duration:.61,level:.082},
        {time:0,freq:pitch*2.13,duration:.24,level:.033},
        {time:0,freq:pitch*3.02,duration:.103,level:.015}];
    voices.forEach(({time,freq,duration,level})=>{
      const start=now+time,oscillator=context.createOscillator(),gain=context.createGain();
      oscillator.frequency.setValueAtTime(freq,start);
      if(kind==='whistle'){
        oscillator.frequency.exponentialRampToValueAtTime(freq*1.09,start+duration*.57);
        oscillator.frequency.exponentialRampToValueAtTime(freq*.98,start+duration);
      }
      gain.gain.setValueAtTime(.0001,start);
      gain.gain.exponentialRampToValueAtTime(level*volume,start+(kind==='whistle' ? .07 : .004));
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
