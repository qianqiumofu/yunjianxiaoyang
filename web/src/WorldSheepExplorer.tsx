import {useCallback,useMemo,useState,type ReactNode} from 'react';
import type {Object3D} from 'three';
import catalog from './catalog.json';
import {sheepArt} from './DiscoverCarousel';
import {greetSheep} from './SheepDialogue';
import {sheepGuideTitle,useDiscoveries,worlds} from './worldProgress';
import {WorldSheepContext} from './worldSheepContext';
import type {RelicSheepId} from './landscape/catalogSheepProfiles';
import './world-sheep-explorer.css';

export default function WorldSheepExplorer({scene,children}:{scene:string;children:ReactNode}){
  const category=worlds.find(([id])=>id===scene)?.[2];
  const sheep=catalog.filter(relic=>relic.group===category);
  const [open,setOpen]=useState(true);
  const [focused,setFocused]=useState<RelicSheepId|null>(null);
  const [recent,setRecent]=useState<RelicSheepId|null>(null);
  const [sheepObjects]=useState(()=>new Map<RelicSheepId,Object3D>());
  const highlighted=focused??recent;
  const {found,recordDiscovery}=useDiscoveries();
  const meet=useCallback((id:RelicSheepId)=>{
    setRecent(id);
    recordDiscovery(id);
  },[recordDiscovery]);
  const context=useMemo(()=>({highlighted,focused,meet,sheepObjects}),[highlighted,focused,meet,sheepObjects]);
  const count=sheep.filter(relic=>found.includes(relic.id)).length;

  return <WorldSheepContext.Provider value={context}>
    <div className="world-explorer" data-world={scene} data-roster-open={open}>
      <div className="world-explorer-scene">{children}</div>
      <button type="button" className="world-sheep-toggle" aria-controls="world-sheep-roster"
        aria-expanded={open} aria-label={open?'收起场景羊羊':'展开场景羊羊'}
        onClick={()=>setOpen(value=>!value)}><span aria-hidden="true"/></button>
      <aside id="world-sheep-roster" className="world-sheep-roster" aria-labelledby="world-sheep-title" hidden={!open}>
        <div className="world-sheep-roster-heading">
          <h2 id="world-sheep-title">场景羊羊</h2>
          <span aria-live="polite">{count} / {sheep.length}</span>
        </div>
        <p>点头像聚焦，再点恢复视角。与羊羊互动或在「{sheepGuideTitle}」翻卡可解锁档案。</p>
        <ul>
          {sheep.map(relic=>{
            const id=relic.id as RelicSheepId;
            const unlocked=found.includes(id);
            return <li key={id} data-highlighted={highlighted===id}>
              <button type="button" className="world-sheep-locate" aria-pressed={focused===id}
                aria-label={focused===id?`取消聚焦${relic.name}`:`聚焦${relic.name}`}
                onClick={()=>{setRecent(null);setFocused(current=>current===id?null:id)}}>
                <img src={sheepArt(id)} alt="" decoding="async"/>
                <span>{relic.name}</span>
              </button>
              <button type="button" className="world-sheep-view" disabled={!unlocked}
                aria-haspopup="dialog" aria-label={`${relic.name}${unlocked?' · 查看档案':' · 未解锁'}`}
                onClick={()=>{setRecent(id);greetSheep(id)}}>
                {unlocked?'查看':'未解锁'}
              </button>
            </li>;
          })}
        </ul>
      </aside>
    </div>
  </WorldSheepContext.Provider>;
}
