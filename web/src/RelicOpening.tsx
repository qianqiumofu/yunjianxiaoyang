import {useEffect,useRef,useState} from 'react';
import './relic-opening.css';

const relicImage='./relic-cutouts/r0.webp';
const sheepImage='./previews/cards/r0-sheep.webp';

export default function RelicOpening({worldReady,onCloudCover,onDone}:{
  worldReady:boolean;
  onCloudCover:()=>void;
  onDone:()=>void;
}){
  const dialog=useRef<HTMLDialogElement>(null);
  const art=useRef<HTMLDivElement>(null);
  const [phase,setPhase]=useState<'preparing'|'morphing'|'flying'|'covered'>('preparing');
  const revealing=phase==='covered'&&worldReady;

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
    if(phase==='covered')onCloudCover();
  },[phase,onCloudCover]);

  return <dialog ref={dialog} className="relic-opening" data-phase={phase} data-revealing={revealing}
    aria-label="三羊尊化为羊羊" onCancel={event=>{event.preventDefault();onDone()}}
    onAnimationEnd={event=>{
      if(event.animationName==='relic-opening-form-sheep'&&phase==='morphing')setPhase('flying');
      if(event.animationName==='relic-opening-cloud-in'&&phase==='flying')setPhase('covered');
      if(event.animationName==='relic-opening-reveal'&&revealing)onDone();
    }}>
    <div className="relic-opening-stage">
      <div className="relic-opening-sky" aria-hidden="true"/>
      <div ref={art} className="relic-opening-art">
        <img className="relic-opening-object" src={relicImage} alt="三羊尊"/>
        <img className="relic-opening-carved-head" src={relicImage} alt="" aria-hidden="true"/>
        <div className="relic-opening-character">
          <img className="relic-opening-sheep" src={sheepImage} alt="三羊尊羊羊"/>
          <img className="relic-opening-sheep-head" src={sheepImage} alt="" aria-hidden="true"/>
        </div>
      </div>
      <div className="relic-opening-cloud-bank" aria-hidden="true"/>
    </div>
    {phase==='covered'&&!worldReady&&<p className="relic-opening-status" role="status">羊羊世界加载中…</p>}
    <button type="button" autoFocus onClick={onDone}>跳过动画 →</button>
  </dialog>;
}
