import EndingLetter from './EndingLetter';
import {WorldFirstFrameContext} from './worldFirstFrameContext';
import {sceneSheepIds} from './sceneSheepImages';
import {worlds} from './worldProgress';
import Portal from './Portal';
import WorldSheepExplorer from './WorldSheepExplorer';
import RelicOpening from './RelicOpening';
import {lazy,useState,useCallback,Suspense} from 'react';
import {createRoot} from 'react-dom/client';
import './style.css';
import './scene-themes.css';
import './viewport-layout.css';

const ClayReference=lazy(()=>import('./ClayReference'));
const LegacyScene=lazy(()=>import('./LegacyScene'));

const params=new URLSearchParams(location.search);
const scene=params.get('scene');
const endingPreview=params.get('ending')==='preview';
const portalRequested=scene===null&&(params.has('tab')||params.get('intro')==='original');
const relicOpeningRequested=params.get('intro')==='relic';
const worldScenes={
  bronze:()=>import('./bronze/BronzeStudy'),
  jade:()=>import('./jade/JadeStudy'),
  ceramic:()=>import('./ceramic/CeramicStudy'),
  garden:()=>import('./BaseStudy'),
  stone:()=>import('./stone/StoneStudy'),
};
const world=scene&&Object.hasOwn(worldScenes,scene)?scene as keyof typeof worldScenes:'bronze';
const worldName=worlds.find(([id])=>id===world)?.[1];
const World=lazy(async()=>{
  const [module]=await Promise.all([
    worldScenes[world](),
    import('./landscape/ReferenceSheep').then(({loadSheepReference})=>
      Promise.all(sceneSheepIds(world).map(loadSheepReference))),
  ]);
  return module;
});

function WorldEntry(){
  const [ready,setReady]=useState(false);
  const [opening,setOpening]=useState(relicOpeningRequested);
  const [showWorld,setShowWorld]=useState(!relicOpeningRequested);
  const onReady=useCallback(()=>setReady(true),[]);
  const enterWorld=useCallback(()=>setShowWorld(true),[]);
  const finishOpening=useCallback(()=>{
    setShowWorld(true);
    setOpening(false);
  },[]);
  return <WorldFirstFrameContext.Provider value={onReady}>
    <p className={ready?'world-loading is-ready':'world-loading'} role={ready?undefined:'status'} aria-hidden={ready}>
      {!ready&&<>「{worldName}」加载中...</>}
    </p>
    {showWorld&&<WorldSheepExplorer scene={world}><Suspense fallback={null}><World/></Suspense></WorldSheepExplorer>}
    {opening&&<RelicOpening worldReady={ready} onCloudCover={enterWorld} onDone={finishOpening}/>}
  </WorldFirstFrameContext.Provider>;
}

createRoot(document.getElementById('root')!).render(endingPreview?<EndingLetter preview/>:<>
  <EndingLetter/>
  {portalRequested?<Portal/>:scene==='clay-reference'?<Suspense><ClayReference/></Suspense>:scene==='legacy'?<Suspense><LegacyScene/></Suspense>:
    <WorldEntry/>}
</>);






