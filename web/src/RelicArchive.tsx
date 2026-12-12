import type {ReactNode} from 'react';
import type catalog from './catalog.json';
import {PatternFinds,PatternHunt} from './SheepChallenges';
import {archiveBody,RelicArchiveText} from './RelicArchiveText';
import './sheep-dialog.css';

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
