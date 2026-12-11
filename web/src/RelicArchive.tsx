import type {CSSProperties,ReactNode} from 'react';
import type catalog from './catalog.json';
import {catalogSheepProfiles,type RelicSheepId} from './landscape/catalogSheepProfiles';
import {PatternFinds,PatternHunt} from './SheepChallenges';
import {archiveBody,RelicArchiveText} from './RelicArchiveText';
import './sheep-dialog.css';

const materialCardColors:Record<(typeof catalogSheepProfiles)[RelicSheepId]['finish'],string>={
  bronze:'#436236',
  jade:'#3e7050',
  glaze:'#657538',
  enamel:'#237076',
  stone:'#4b6381',
  clay:'#965033',
  wood:'#874d32',
  ivory:'#94692c',
};
const relicCardColors:Partial<Record<RelicSheepId,string>>={
  r3:'#926328', r4:'#915633', r5:'#827837', r6:'#935b50', r7:'#88713c',
  r8:'#9b6338', r9:'#807536', r14:'#956c22', r15:'#903f35', r16:'#31588e',
  r19:'#896246',
};
export function relicArchiveTheme(relicId:string):CSSProperties{
  const id=relicId as RelicSheepId;
  const {body,finish}=catalogSheepProfiles[id];
  return {'--sheep-color':body,'--sheep-card-tone':relicCardColors[id]??materialCardColors[finish]} as CSSProperties;
}

export default function RelicArchive({relic,details,onFind,onOpenPattern,children}:{
  relic:(typeof catalog)[number];
  details:string[];
  onFind:(id:string)=>void;
  onOpenPattern?:(id:string)=>void;
  children?:ReactNode;
}){
  return <div className="sheep-dialog-layout sheep-dialog-archive">
    <PatternHunt inline relic={relic} details={details} onFind={onFind}/>
    <div className="sheep-archive-information">
      <section className="sheep-archive-reading" aria-label="文物介绍" tabIndex={0}>
        <p><RelicArchiveText text={archiveBody(relic.text,relic.name)||'文物介绍正在整理。'}/></p>
        {children}
      </section>
      <PatternFinds relicId={relic.id} details={details} onOpen={onOpenPattern}/>
    </div>
  </div>;
}
