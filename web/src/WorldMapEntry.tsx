import {lazy,Suspense} from 'react';
import MapLoadBoundary from './MapLoadBoundary';
import {worlds} from './worldProgress';
import './sheep-world-map.css';

const SheepWorldMap=lazy(()=>import('./SheepWorldMap'));

export default function WorldMapEntry({current,onReturn,fullscreen=false}:{
  current?:string;onReturn?:()=>void;fullscreen?:boolean;
}){
  return <MapLoadBoundary fallback={<div className="map-load-error">
    <p role="alert">世界地图加载失败，可以直接选择地区。</p>
    <nav aria-label="选择地区">
      {worlds.map(([id,name])=><a key={id} href={`?scene=${id}`}>{name}</a>)}
    </nav>
  </div>}>
    <Suspense fallback={null}>
      <SheepWorldMap current={current} onReturn={onReturn} fullscreen={fullscreen}/>
    </Suspense>
  </MapLoadBoundary>;
}
