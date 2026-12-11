import {useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import Portal,{type SceneLibraryTab} from './Portal';
import RoundClose from './RoundClose';
import SceneNav from './SceneNav';
import SheepDialogue from './SheepDialogue';
import SiteBrand from './SiteBrand';
import {sheepGuideTitle} from './worldProgress';
import './scene-header.css';

export default function SceneHeader({current,hasMarkers=false}: {current: string;hasMarkers?: boolean}) {
  const [showMarkers,setShowMarkers]=useState(()=>localStorage.getItem('sheep-interaction-markers')!=='hidden');
  const [library,setLibrary]=useState<SceneLibraryTab|null>(null);
  const libraryDialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    if(library&&!libraryDialog.current?.open)libraryDialog.current?.showModal();
  },[library]);
  return <><header className="creek-header scene-header">
    <SiteBrand/>
    <SceneNav current={current}/>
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
      <a className="scene-home" href="./?tab=worlds">地图 ↗</a>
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
    <SheepDialogue/>
  </>;
}
