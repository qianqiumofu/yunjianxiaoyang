import {lazy,Suspense,useEffect,useId,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import Portal,{type SceneLibraryTab} from './Portal';
import RoundClose from './RoundClose';
import SheepDialogue from './SheepDialogue';
import {challengeTotals,unfinishedPatternRelics,useSheepChallenges} from './SheepChallenges';
import SiteBrand,{HomeLink} from './SiteBrand';
import {pickUnfinishedWorld,sheepDiscoveryTotal,sheepGuideTitle,unfinishedSheepRelics,useDiscoveries} from './worldProgress';
import './scene-header.css';

const SheepWorldMap=lazy(()=>import('./SheepWorldMap'));

export default function SceneHeader({current}:{current:string}){
  const [library,setLibrary]=useState<SceneLibraryTab|null>(null);
  const [mapOpen,setMapOpen]=useState(false);
  const [progressOpen,setProgressOpen]=useState(false);
  const progressMenu=useRef<HTMLDivElement>(null);
  const progressButton=useRef<HTMLButtonElement>(null);
  const progressId=useId();
  const {found}=useDiscoveries();
  const {progress}=useSheepChallenges();
  const totals=challengeTotals(progress);
  const counters=[
    {label:'吉羊',found:found.length,total:sheepDiscoveryTotal,pending:()=>unfinishedSheepRelics(found)},
    {label:'纹样细节',...totals.patterns,pending:()=>unfinishedPatternRelics(progress.details)},
    {label:'羊羊问答',...totals.answers,pending:()=>unfinishedSheepRelics(progress.answers)},
  ];
  const libraryDialog=useRef<HTMLDialogElement>(null);
  const mapDialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    if(library&&!libraryDialog.current?.open)libraryDialog.current?.showModal();
  },[library]);
  useEffect(()=>{
    if(mapOpen&&!mapDialog.current?.open)mapDialog.current?.showModal();
  },[mapOpen]);
  useEffect(()=>{
    if(!progressOpen)return;
    function dismissOutside(event:PointerEvent){
      if(event.target instanceof Node&&!progressMenu.current?.contains(event.target))setProgressOpen(false);
    }
    function dismissOnEscape(event:KeyboardEvent){
      if(event.key!=='Escape')return;
      setProgressOpen(false);
      progressButton.current?.focus();
    }
    document.addEventListener('pointerdown',dismissOutside,true);
    document.addEventListener('keydown',dismissOnEscape);
    return ()=>{
      document.removeEventListener('pointerdown',dismissOutside,true);
      document.removeEventListener('keydown',dismissOnEscape);
    };
  },[progressOpen]);

  function visitUnfinished(relics:string[]){
    const next=pickUnfinishedWorld(relics,current);
    setProgressOpen(false);
    if(next)window.location.assign(`?scene=${next}`);
    else progressButton.current?.focus();
  }

  return <><header className="creek-header scene-header">
    <SiteBrand/>
    <div className="scene-library-actions" role="group" aria-label="场景资料">
      <button type="button" aria-haspopup="dialog" onClick={()=>setLibrary('discover')}>{sheepGuideTitle}</button>
      <button type="button" aria-haspopup="dialog" onClick={()=>setLibrary('patterns')}>纹样图鉴</button>
      <button className="scene-map-toggle" type="button" aria-haspopup="dialog" onClick={()=>setMapOpen(true)}>世界地图</button>
      <div className="scene-progress-menu" ref={progressMenu}>
        <button ref={progressButton} type="button" aria-expanded={progressOpen} aria-controls={progressId}
          onClick={()=>setProgressOpen(open=>!open)}>通关进度</button>
        <div className="scene-clearance-progress" id={progressId} role="region" aria-label="通关进度" hidden={!progressOpen}>
          <ul>
            {counters.map(({label,found,total,pending})=><li key={label}>
              <span>{label}</span>
              <strong>{found} / {total}</strong>
              {found>=total?<span className="scene-progress-complete">已完成</span>:
                <button type="button" aria-label={`前往完成${label}`} onClick={()=>visitUnfinished(pending())}>前往</button>}
            </li>)}
          </ul>
        </div>
      </div>
    </div>
    <HomeLink/>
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
