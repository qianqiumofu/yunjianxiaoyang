import './magnifier-progress.css';

export type MagnifierProgress={found:number;total:number};

export function magnifierProgressLabel({found,total}:MagnifierProgress){
  return `放大镜进度，已找到 ${found} / ${total} 处纹样`;
}

export default function MagnifierProgressBadge({progress,compact=false}:{
  progress:MagnifierProgress;
  compact?:boolean;
}){
  if(!progress.total)return null;
  const label=magnifierProgressLabel(progress);
  return <span className="magnifier-progress-badge" data-compact={compact} data-complete={progress.found>=progress.total}
    role="img" aria-label={label} title={label}>
    <svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" aria-hidden="true">
      <circle cx="8.25" cy="8.25" r="4.75"/>
      <path d="m11.7 11.7 4.5 4.5"/>
    </svg>
    {!compact&&<span aria-hidden="true">{progress.found}/{progress.total}</span>}
  </span>;
}
