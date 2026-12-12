import {lazy,Suspense,useCallback,useEffect,useId,useRef,useState,type CSSProperties} from 'react';
import './relic-opening.css';
import MapLoadBoundary from './MapLoadBoundary';
import RelicOpeningClouds,{OpeningBurstClouds,OpeningFlightClouds} from './RelicOpeningClouds';

const relicImage='./relic-cutouts/r0.webp';
const sheepImage='./previews/cards/r0-sheep.webp';
const turnTime=860;
const FlightSheep=lazy(()=>import('./RelicOpeningFlightSheep'));

export default function RelicOpening({worldReady,onCloudCover,onDone}:{
  worldReady:boolean;
  onCloudCover?:()=>void;
  onDone:()=>void;
}){
  const dialog=useRef<HTMLDialogElement>(null);
  const art=useRef<HTMLDivElement>(null);
  const [phase,setPhase]=useState<'preparing'|'morphing'|'turning'|'flying'|'covered'>('preparing');
  const revealing=phase==='covered'&&worldReady;
  const modelReady=useRef(false);
  const [useModel,setUseModel]=useState(false);
  const signalModelReady=useCallback(()=>{modelReady.current=true},[]);
  const inClouds=phase==='flying'||phase==='covered';

  useEffect(()=>{
    const element=dialog.current;
    if(element&&!element.open)element.showModal();
    let active=true;
    const images=Array.from(art.current?.querySelectorAll('img')??[]);
    const fallback=window.setTimeout(onDone,8000);
    void Promise.all(images.map(image=>image.decode())).then(()=>{
      window.clearTimeout(fallback);
      if(active)setPhase(matchMedia('(prefers-reduced-motion: reduce)').matches?'covered':'morphing');
    },()=>{
      if(active)onDone();
    });
    return ()=>{
      active=false;
      window.clearTimeout(fallback);
      if(element?.open)element.close();
    };
  },[onDone]);

  useEffect(()=>{
    if(phase==='covered')onCloudCover?.();
  },[phase,onCloudCover]);

  return <dialog ref={dialog} className="relic-opening" data-phase={phase} data-revealing={revealing}
    data-flight-model={useModel} style={{'--relic-turn-time':`${turnTime}ms`} as CSSProperties}
    aria-label="三羊尊化为羊羊" onCancel={event=>{event.preventDefault();onDone()}}
    onAnimationEnd={event=>{
      if(event.animationName==='relic-opening-form-sheep'&&phase==='morphing'){
        setUseModel(modelReady.current);
        setPhase('turning');
      }
      if(event.animationName==='relic-opening-turn'&&phase==='turning')setPhase('flying');
      if(event.animationName==='relic-opening-cloud-in'&&phase==='flying')setPhase('covered');
      if(event.animationName==='relic-opening-reveal'&&revealing)onDone();
    }}>
    <div className="relic-opening-stage">
      <div className="relic-opening-sky" aria-hidden="true"/>
      {inClouds&&<>
        <div className="relic-opening-mist relic-opening-mist-far" aria-hidden="true"/>
        <div className="relic-opening-mist relic-opening-mist-middle" aria-hidden="true"/>
        <OpeningFlightClouds/>
      </>}
      <div ref={art} className="relic-opening-art">
        <div className="relic-opening-morph-light" aria-hidden="true"/>
        <img className="relic-opening-object" src={relicImage} alt="三羊尊"/>
        <img className="relic-opening-carved-head" src={relicImage} alt="" aria-hidden="true"/>
        <div className="relic-opening-character">
          <img className="relic-opening-sheep" src={sheepImage} alt="三羊尊羊羊"/>
          <img className="relic-opening-sheep-head" src={sheepImage} alt="" aria-hidden="true"/>
          {(phase==='morphing'||useModel&&phase!=='covered')&&<div className="relic-opening-flight-model" aria-hidden="true">
            <MapLoadBoundary fallback={null}>
              <Suspense fallback={null}>
                <FlightSheep turning={phase==='turning'} flying={phase==='flying'} turnTime={turnTime} onReady={signalModelReady}/>
              </Suspense>
            </MapLoadBoundary>
          </div>}
          {!useModel&&(phase==='turning'||phase==='flying')&&<RearSheepSilhouette/>}
        </div>
      </div>
      {inClouds&&<>
        <div className="relic-opening-mist relic-opening-mist-near" aria-hidden="true"/>
        <OpeningBurstClouds/>
        <RelicOpeningClouds/>
      </>}
    </div>
    {phase==='covered'&&!worldReady&&<p className="relic-opening-status" role="status">羊羊世界加载中…</p>}
    <button type="button" autoFocus onClick={onDone}>跳过动画 →</button>
  </dialog>;
}


function RearSheepSilhouette(){
  const id=useId().replace(/[^a-zA-Z0-9_-]/g,'');
  return <svg className="relic-opening-rear-silhouette" viewBox="0 0 320 320" aria-hidden="true">
    <defs>
      <linearGradient id={`${id}-bronze`} x2="24%" y2="100%">
        <stop stopColor="#ae9d74"/><stop offset=".45" stopColor="#716f55"/><stop offset="1" stopColor="#454c39"/>
      </linearGradient>
    </defs>
    <g stroke="#465044" strokeWidth="3" strokeLinejoin="round">
      <path d="M119 106C87 104 71 82 87 60c15-21 41-18 56 1 10 13 11 31 3 44m55 1c32-2 48-24 32-46-15-21-41-18-56 1-10 13-11 31-3 44" fill="#8d8060"/>
      <path d="M111 193l-4 45q4 12 25 6l12-44m65-7 4 45q-4 12-25 6l-12-44" fill="#5a6049"/>
      <path d="M121 94q39-24 78 0c20 14 33 42 33 75 0 36-27 54-72 54s-72-18-72-54c0-33 13-61 33-75Z" fill={`url(#${id}-bronze)`}/>
      <path d="M148 125q9-20 22-6c11 12 4 32-11 39q-12-13-11-33Z" fill="#a2946b"/>
    </g>
    <path d="M111 151q15-16 31-8m38 0q16-8 31 8m-95 34q13 11 28 4m32 0q15 7 28-4M93 70q22-12 32 12m102-12q-22-12-32 12"
      fill="none" stroke="#c6ad78" strokeWidth="2.4" strokeLinecap="round" opacity=".7"/>
  </svg>;
}
