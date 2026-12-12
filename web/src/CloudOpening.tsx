import {useCallback,useEffect,useLayoutEffect,useRef,useState} from 'react';
import CloudPassage from './CloudPassage';
import './relic-opening.css';
import {mapArrivalPause} from './mapArrival';

export default function CloudOpening({mapReady,onDone,onReveal}:{mapReady:boolean;onDone:()=>void;onReveal:()=>void}){
  const dialog=useRef<HTMLDialogElement>(null);
  const [reduceMotion]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [exited,setExited]=useState(reduceMotion);
  const [buffered,setBuffered]=useState(reduceMotion);
  const reachSky=useCallback(()=>setExited(true),[]);
  const revealing=buffered&&mapReady;

  useEffect(()=>{
    if(!exited||reduceMotion)return;
    const timer=window.setTimeout(()=>setBuffered(true),mapArrivalPause);
    return ()=>window.clearTimeout(timer);
  },[exited,reduceMotion]);
  useLayoutEffect(()=>{if(revealing)onReveal()},[onReveal,revealing]);

  useEffect(()=>{
    const element=dialog.current;
    if(element&&!element.open)element.showModal();
    return ()=>{if(element?.open)element.close()};
  },[]);

  return <dialog ref={dialog} className="relic-opening" data-opening="clouds"
    data-revealing={revealing} aria-label="穿过云层进入羊羊世界"
    onCancel={event=>{event.preventDefault();onDone()}}>
    <div className="relic-opening-stage cloud-opening-travel" onAnimationEnd={event=>{
      if(event.target===event.currentTarget&&event.animationName==='cloud-opening-blend-out'&&revealing)onDone();
    }}>
      {!reduceMotion&&<CloudPassage onExit={reachSky}/>}
    </div>
    {buffered&&!mapReady&&<p className="relic-opening-status" role="status">羊羊世界加载中…</p>}
    <button type="button" autoFocus onClick={onDone}>跳过动画 →</button>
  </dialog>;
}
