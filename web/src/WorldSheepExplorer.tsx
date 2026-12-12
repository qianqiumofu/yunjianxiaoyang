import {useCallback,useMemo,useState,type ReactNode} from 'react';
import catalog from './catalog.json';
import {sheepArt} from './DiscoverCarousel';
import {greetSheep} from './SheepDialogue';
import {patternHuntProgress,useSheepChallenges} from './SheepChallenges';
import MagnifierProgressBadge,{magnifierProgressLabel} from './MagnifierProgressBadge';
import {sheepGuideTitle,useDiscoveries,worlds} from './worldProgress';
import {WorldSheepContext,type SceneSheep} from './worldSheepContext';
import type {RelicSheepId} from './landscape/catalogSheepProfiles';
import './world-sheep-explorer.css';

export default function WorldSheepExplorer({scene,children}:{scene:string;children:ReactNode}){
  const category=worlds.find(([id])=>id===scene)?.[2];
  const sheep=catalog.filter(relic=>relic.group===category);
  const [open,setOpen]=useState(true);
  const [selected,setSelected]=useState<RelicSheepId|null>(null);
  const [storyFocus,setStoryFocus]=useState<RelicSheepId|null>(null);
  const focused=storyFocus??selected;
  const [recent,setRecent]=useState<RelicSheepId|null>(null);
  const [sheepObjects]=useState(()=>new Map<RelicSheepId,SceneSheep>());
  const highlighted=focused??recent;
  const {found,recordDiscovery}=useDiscoveries();
  const {progress}=useSheepChallenges();
  const [seenAnswers,setSeenAnswers]=useState(()=>new Set(progress.answers));
  const meet=useCallback((id:RelicSheepId)=>{
    setRecent(id);
    recordDiscovery(id);
  },[recordDiscovery]);
  const context=useMemo(()=>({highlighted,focused,setStoryFocus,meet,sheepObjects}),[highlighted,focused,meet,sheepObjects]);
  const count=sheep.filter(relic=>found.includes(relic.id)).length;

  return <WorldSheepContext.Provider value={context}>
    <div className="world-explorer" data-world={scene} data-roster-open={open}>
      <div className="world-explorer-scene">{children}</div>
      <button type="button" className="world-sheep-toggle" aria-controls="world-sheep-roster"
        aria-expanded={open} aria-label={open?'收起羊羊世界':'展开羊羊世界'}
        onClick={()=>setOpen(value=>!value)}><span aria-hidden="true"/></button>
      <aside id="world-sheep-roster" className="world-sheep-roster" aria-labelledby="world-sheep-title" hidden={!open}>
        <div className="world-sheep-roster-heading">
          <h2 id="world-sheep-title">羊羊世界</h2>
          <span aria-live="polite">{count} / {sheep.length}</span>
        </div>
        <p>点头像聚焦，再点恢复视角。与羊羊互动或在「{sheepGuideTitle}」翻卡可解锁档案。</p>
        <ul>
          {sheep.map(relic=>{
            const id=relic.id as RelicSheepId;
            const unlocked=found.includes(id);
            const hunt=patternHuntProgress(id,progress.details);
            const answered=progress.answers.includes(id);
            const label=focused===id?`取消聚焦${relic.name}`:`聚焦${relic.name}`;
            const avatarLabel=[label,answered?'羊羊问答已完成':'',hunt.total?magnifierProgressLabel(hunt):''].filter(Boolean).join('，');
            return <li key={id} data-highlighted={highlighted===id}>
              <button type="button" className="world-sheep-locate" aria-pressed={focused===id}
                aria-label={avatarLabel}
                onClick={()=>{
                  setRecent(null);
                  setStoryFocus(null);
                  setSelected(focused===id?null:id);
                }}>
                <span className="world-sheep-avatar magnifier-progress-image">
                  <img src={sheepArt(id)} alt="" decoding="async"/>
                  {answered&&<span className="world-sheep-answer-badge" title="羊羊问答已完成" aria-hidden="true"
                    data-new={!seenAnswers.has(id)} onAnimationEnd={()=>setSeenAnswers(seen=>new Set([...seen,id]))}>
                    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m4 8 2.5 2.5 5-5"/>
                    </svg>
                  </span>}
                  <MagnifierProgressBadge progress={hunt} compact/>
                </span>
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
