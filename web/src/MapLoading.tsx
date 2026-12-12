import {useEffect,useState,type CSSProperties} from 'react';
import AnimatedScene from './AnimatedScene';
import {introScenes} from './introScenes';
import './Intro.css';

const minimumDisplay=2500;
const rotationInterval=5000;
const pageKey='sheep-map-loading-page';
const captions:Record<number,string>={
  1:'翻开【吉羊图鉴】里的文物卡片，找找纹样藏在哪些器物上。',
  2:'在【羊羊世界】跟着流云溪水，和慢悠悠游荡的文物小羊碰面。',
  3:'走进【纹样图鉴】，认识古人在器物上留下的纹样。',
};

function readStartPage(){
  try{
    const page=Number(sessionStorage.getItem(pageKey));
    if(Number.isInteger(page)&&page>=0&&page<introScenes.length)return page;
  }catch{
    // The loading animation also works when storage is unavailable.
  }
  return 0;
}

export function useMapLoading(ready:boolean){
  const [start]=useState(readStartPage);
  const [offset,setOffset]=useState(0);
  const scene=introScenes[(start+offset)%introScenes.length];
  const duration=scene.artwork===1?3500:minimumDisplay;
  const needsMinimum=offset===0||scene.artwork===1;
  const [elapsedOffset,setElapsedOffset]=useState(-1);
  const loading=!ready||(needsMinimum&&elapsedOffset!==offset);

  useEffect(()=>{
    if(!needsMinimum)return;
    const timer=window.setTimeout(()=>setElapsedOffset(offset),duration);
    return ()=>window.clearTimeout(timer);
  },[duration,needsMinimum,offset]);
  useEffect(()=>{
    try{
      sessionStorage.setItem(pageKey,String((start+1)%introScenes.length));
    }catch{
      // Storage only controls which artwork opens the next load.
    }
  },[start]);
  useEffect(()=>{
    if(ready)return;
    const timer=window.setInterval(()=>setOffset(page=>page+1),rotationInterval);
    return ()=>window.clearInterval(timer);
  },[ready]);
  return {loading,scene,duration,offset};
}

export default function MapLoading({scene,duration,offset,label}:{
  scene:(typeof introScenes)[number];duration:number;offset:number;label:string;
}){
  return <div className="cloud-intro map-opening">
    <div className="intro-brand">云间寻小羊<span role="status">{label}加载中…</span></div>
    <div className="intro-stage" style={{'--scene-duration':`${duration}ms`} as CSSProperties}>
      <div key={offset} className="intro-scene is-active is-started">
        <AnimatedScene index={scene.artwork}/>
        <div className="intro-caption">
          <span className="intro-chapter">{scene.artwork===1?'吉羊图鉴':scene.title}</span>
          <p>{captions[scene.artwork]??scene.line}</p>
        </div>
      </div>
    </div>
  </div>;
}
