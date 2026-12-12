import SheepFocusCamera from '../SheepFocusCamera';
import WorldFirstFrame from '../WorldFirstFrame';
import RoundClose from '../RoundClose';
import SceneHeader from '../SceneHeader';
import SceneCloseups,{type SceneCloseup} from '../SceneCloseups';
import {useEffect,useLayoutEffect,useState,type ReactNode} from 'react';
import {Canvas,useThree} from '@react-three/fiber';
import {OrbitControls} from '@react-three/drei';
import * as T from 'three';
import FixedBackdrop from '../FixedBackdrop';
import SeasonBackdrop from './SeasonBackdrop';
import MeadowSunset from '../stone/MeadowSunset';
import {sceneOverviewRise} from './sceneOverview';
import '../ceramic/ceramic.css';
import './scene-study.css';

function Camera({reset,view}:{reset:number;view:SceneCloseup|null}){
  const {camera,size,controls}=useThree();
  useLayoutEffect(()=>{
    const c=camera as T.OrthographicCamera;
    const target=new T.Vector3(...(view?.target??[0,.65,0]));
    const [width,height]=view?.fit??[14.7*11/9,13*11/9];
    c.position.copy(target).add(new T.Vector3(17*Math.SQRT1_2,view?10:sceneOverviewRise,17*Math.SQRT1_2));
    c.lookAt(target);
    c.zoom=Math.min(size.width/width,size.height/height);
    c.updateProjectionMatrix();
    const orbit=controls as unknown as {target:T.Vector3;update:()=>void}|null;
    orbit?.target.copy(target); orbit?.update();
  },[camera,size,controls,reset,view]);
  return <><SheepFocusCamera/><WorldFirstFrame ready={Boolean(controls)&&size.width>0&&size.height>0}/></>;
}

export default function SceneStudy({season,title,eyebrow,description,details,closeups,overlay,children}:{
  season:'stone'|'bronze';title:string;eyebrow:string;description:string;details:string;closeups:readonly SceneCloseup[];
  overlay?:ReactNode;children:(motion:boolean)=>ReactNode;
}){
  const [reset,setReset]=useState(0),[view,setView]=useState<SceneCloseup|null>(null),[reference,setReference]=useState(false),[motion,setMotion]=useState(true);
  useEffect(()=>{document.title=`云间寻小羊 · ${title}`},[title]);
  useEffect(()=>{if(!reference)return;const key=(e:KeyboardEvent)=>{if(e.key==='Escape')setReference(false)};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[reference]);
  return <div className={`ceramic-study seasonal-study season-${season}`}>
    <SceneHeader current={season}/>
    <main className="creek-main">
      <Canvas orthographic shadows dpr={[1,1.5]} camera={{position:[17*Math.SQRT1_2,sceneOverviewRise+.65,17*Math.SQRT1_2],zoom:40,near:.1,far:150}} gl={{antialias:true,stencil:true,toneMapping:T.ACESFilmicToneMapping,toneMappingExposure:1.03}}>
        <color attach="background" args={[season==='stone'?'#fae4d4':'#edf2f2']}/>
        <ambientLight intensity={.85}/><hemisphereLight args={[season==='stone'?'#fff3d4':'#edf7ff',season==='stone'?'#a39a65':'#788c86',1.1]}/>
        <directionalLight position={season==='stone'?[-9,6,-3]:[-5,12,7]} intensity={season==='stone'?2:1.65} color={season==='stone'?'#ffdfad':'#f8fbff'} castShadow shadow-mapSize={[2048,2048]} shadow-camera-left={-10} shadow-camera-right={10} shadow-camera-top={11} shadow-camera-bottom={-10} shadow-normalBias={.025}/>
        <FixedBackdrop azimuth={Math.PI/4} polar={Math.atan2(17,10)} target={[0,.65,0]}>{season==='stone'?<MeadowSunset/>:<SeasonBackdrop/>}</FixedBackdrop>
        {children(motion)}
        <OrbitControls makeDefault target={[0,.65,0]} enablePan={false} minZoom={18} maxZoom={130} minPolarAngle={.25} maxPolarAngle={1.38} minAzimuthAngle={Math.PI/4-Math.PI/3} maxAzimuthAngle={Math.PI/4+Math.PI/3}/>
        <Camera reset={reset} view={view}/>
      </Canvas>
      <div className="creek-title"><span>{eyebrow}</span><h1>{title}</h1><p>{description}</p><i>{season==='stone'?'夕照 · 风过金草':'冬日 · 雪落青铜'}</i></div>
      <SceneCloseups label={season==='stone'?'近看郊原':'近看古墟'} views={closeups} selected={view} onSelect={next=>{setView(next);setReset(v=>v+1)}}/>
      <div className="creek-bottom"><div>{details}</div><div className="creek-controls"><button onClick={()=>setMotion(v=>!v)}>{motion?'暂停动态':'继续动态'}</button><button onClick={()=>setReference(true)}>对照参考图</button><button onClick={()=>{setView(null);setReset(v=>v+1)}}>复位视角 ↺</button></div></div>
      <div className="creek-help">{season==='bronze'&&'敲编钟，找头顶有问号的羊羊 · '}点击羊羊对话 · 拖动羊羊移动 · 拖动空白处环顾 · 滚轮缩放</div>
      {overlay}
      {reference&&<div className="creek-reference-backdrop" onClick={()=>setReference(false)}><section className="creek-reference" role="dialog" aria-modal="true" aria-label={`${title}参考图`} onClick={e=>e.stopPropagation()}><RoundClose aria-label="关闭参考图" autoFocus onClick={()=>setReference(false)}/><img src={season==='stone'?'./references/stone-sunset-wetland-reference.png':'./references/bronze-reference.png?v=foundation-shape-v2-20261117'} alt={`${title}当前参考图`}/></section></div>}
    </main><footer className="creek-footer"><span>{title} · {season==='stone'?'雕塑组':'青铜器组'}</span><span>一方小境，一段珍藏</span></footer>
  </div>;
}
