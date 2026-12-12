import AnimatedScene from './AnimatedScene';
import {useEffect,useRef,useState,type CSSProperties} from 'react';
import './Intro.css';
import {introScenes as scenes} from './introScenes';
export default function Intro({onDone}:{onDone:()=>void}){
 const [step,setStep]=useState(0);
 const done=useRef(onDone);done.current=onDone;

 useEffect(()=>{const timer=setTimeout(()=>{if(step===scenes.length-1)done.current();else setStep(v=>v+1)},scenes[step].duration);return()=>clearTimeout(timer)},[step]);
 useEffect(()=>{const previous=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.body.style.overflow=previous}},[]);
 return <div className="cloud-intro" role="dialog" aria-modal="true" aria-label="云间寻小羊开场" onKeyDown={e=>{if(e.key==='Escape')done.current()}}><div className="intro-brand">云间寻小羊<span>序 · 云里遇吉祥</span></div>{step<scenes.length&&<button autoFocus className="intro-skip" onClick={()=>done.current()}>跳过动画 →</button>}{<><div className="intro-stage">{scenes.map((s,i)=><div key={s.artwork} className={'intro-scene '+(step===i?'is-active is-started':step>i?'is-started':'')} aria-hidden={step!==i} style={{'--scene-duration':s.duration+'ms'} as CSSProperties}><AnimatedScene index={s.artwork}/><div className="intro-caption"><span className="intro-chapter">0{i+1} / {s.title}</span><p>{s.line}</p></div></div>)}</div><div className="intro-timeline" aria-label={`第 ${step+1} 幕，共 ${scenes.length} 幕`}>{scenes.map((s,i)=><span key={s.artwork} className={step===i?'active':i<step?'done':''} style={{'--scene-duration':s.duration+'ms'} as CSSProperties}><i/></span>)}</div></>}</div>
}
