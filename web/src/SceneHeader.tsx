import {lazy,Suspense,useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import Portal,{type SceneLibraryTab} from './Portal';
import RoundClose from './RoundClose';
import SheepDialogue from './SheepDialogue';
import SiteBrand,{HomeLink} from './SiteBrand';
import {sheepGuideTitle} from './worldProgress';
import './scene-header.css';

const SheepWorldMap=lazy(()=>import('./SheepWorldMap'));

export default function SceneHeader({current,hasMarkers=false}: {current: string;hasMarkers?: boolean}) {
  const [showMarkers,setShowMarkers]=useState(()=>localStorage.getItem('sheep-interaction-markers')!=='hidden');
  const [library,setLibrary]=useState<SceneLibraryTab|null>(null);
  const [mapOpen,setMapOpen]=useState(false);
  const libraryDialog=useRef<HTMLDialogElement>(null);
  const mapDialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    if(library&&!libraryDialog.current?.open)libraryDialog.current?.showModal();
  },[library]);
  useEffect(()=>{
    if(mapOpen&&!mapDialog.current?.open)mapDialog.current?.showModal();
  },[mapOpen]);
  return <><header className="creek-header scene-header">
    <SiteBrand/>
    <div className="scene-library-actions" role="group" aria-label="场景资料">
      <button type="button" aria-haspopup="dialog" onClick={()=>setLibrary('discover')}>{sheepGuideTitle}</button>
      <button type="button" aria-haspopup="dialog" onClick={()=>setLibrary('patterns')}>纹样图鉴</button>
    </div>
    <div className="scene-header-actions">
      <button type="button" className="scene-marker-toggle" aria-label="显示互动光标"
        disabled={!hasMarkers} aria-pressed={hasMarkers&&showMarkers}
        title={!hasMarkers?'此场景没有互动光标':showMarkers?'隐藏互动光标':'显示互动光标'}
        onClick={()=>{
          const next=!showMarkers;
          setShowMarkers(next);
          localStorage.setItem('sheep-interaction-markers',next?'visible':'hidden');
        }}>
        <span aria-hidden="true">{hasMarkers&&showMarkers?'◆':'◇'}</span> 光标
      </button>
      <button className="scene-map-toggle" type="button" aria-haspopup="dialog" onClick={()=>setMapOpen(true)}>世界地图</button>
      <HomeLink/>
    </div>
  </header>
    {library&&createPortal(
      <dialog ref={libraryDialog} className="scene-library-dialog" aria-label="场景资料"
        onClose={event=>{if(event.target===event.currentTarget)setLibrary(null)}}
        onClick={event=>{if(event.target===event.currentTarget)event.currentTarget.close()}}>
        <div className="scene-library-content">
          <RoundClose className="scene-library-close" aria-label="关闭场景资料" onClick={()=>libraryDialog.current?.close()} autoFocus/>
          <Portal embedded={{start:library,scene:current}}/>
        </div>
      </dialog>,document.body)}
    {mapOpen&&createPortal(
      <dialog ref={mapDialog} className="world-map-dialog" aria-labelledby="world-map-title"
        onClose={event=>{if(event.target===event.currentTarget)setMapOpen(false)}}
        onClick={event=>{if(event.target===event.currentTarget)event.currentTarget.close()}}>
        <div className="world-map-dialog-content">
          <h2 id="world-map-title">世界地图</h2>
          <RoundClose className="world-map-close" aria-label="关闭世界地图"
            onClick={()=>mapDialog.current?.close()} autoFocus/>
          <Suspense fallback={<p className="world-map-loading" role="status">正在加载地图…</p>}>
            <SheepWorldMap current={current} onReturn={()=>mapDialog.current?.close()}/>
          </Suspense>
        </div>
      </dialog>,document.body)}
    <SheepDialogue/>
  </>;
}
