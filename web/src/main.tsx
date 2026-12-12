import EndingLetter from './EndingLetter';
import {WorldFirstFrameContext} from './worldFirstFrameContext';
import {sceneSheepIds} from './sceneSheepImages';
import {worlds} from './worldProgress';
import Portal from './Portal';
import WorldSheepExplorer from './WorldSheepExplorer';
import RelicOpening from './RelicOpening';
import MapLoading,{useMapLoading} from './MapLoading';
import MapLoadBoundary from './MapLoadBoundary';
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
const relicOpeningRequested=params.get('intro')==='relic';
const portalRequested=scene===null&&(!relicOpeningRequested||params.has('tab'));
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
  const {loading,scene,duration,offset}=useMapLoading(ready);
  const [opening,setOpening]=useState(relicOpeningRequested);
  const [showWorld,setShowWorld]=useState(!relicOpeningRequested);
  const onReady=useCallback(()=>setReady(true),[]);
  const enterWorld=useCallback(()=>setShowWorld(true),[]);
  const finishOpening=useCallback(()=>{
    setShowWorld(true);
    setOpening(false);
  },[]);
  return <WorldFirstFrameContext.Provider value={onReady}>
    {showWorld&&<div className="map-loading-content" inert={loading||opening} aria-busy={loading}>
      <WorldSheepExplorer scene={world}><Suspense fallback={null}><World/></Suspense></WorldSheepExplorer>
    </div>}
    {!opening&&loading&&<MapLoading scene={scene} duration={duration} offset={offset} label={worldName??'场景'}/>}
    {opening&&<RelicOpening worldReady={ready} onCloudCover={enterWorld} onDone={finishOpening}/>}
  </WorldFirstFrameContext.Provider>;
}

createRoot(document.getElementById('root')!).render(endingPreview?<EndingLetter preview/>:<>
  <EndingLetter/>
  {portalRequested?<Portal/>:scene==='clay-reference'?<Suspense><ClayReference/></Suspense>:scene==='legacy'?<Suspense><LegacyScene/></Suspense>:
    <MapLoadBoundary fallback={<div className="map-load-error">
      <p role="alert">场景加载失败，请返回地图后重试。</p>
      <a href="?tab=worlds">返回世界地图</a>
    </div>}><WorldEntry/></MapLoadBoundary>}
</>);






