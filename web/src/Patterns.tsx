import RoundClose from './RoundClose';
import PatternWheel from './PatternWheel';
import PatternQuiz from './PatternQuiz';
import variants from './patternVariants.json';
import {useEffect,useId,useRef,useState} from 'react';
import patterns from './patterns.json';
import catalog from './catalog.json';
import ArchiveKeywords, {patternKeywords} from './ArchiveKeywords';
import {canFindPattern} from './SheepChallenges';
import {patternStickers,savedStickerCatalog} from './patternStickers';
export type Sticker={id:string;pattern:string;x:number;y:number;size:number;rotation:number};

export function PatternLibrary({learned,onLearn,onFind,relic,foundDetails,onOpenPattern,initialPattern,onCardClose}:{learned:string[];onLearn:(id:string)=>void;onFind:(id:string)=>void;relic?:string;foundDetails:string[];onOpenPattern:(id:string)=>void;initialPattern?:string;onCardClose:()=>void}){
  const [active,setActive]=useState<string|null>(initialPattern??null);
  const [cardOpen,setCardOpen]=useState(Boolean(initialPattern));
  const dialog=useRef<HTMLDialogElement>(null);
  const titleId=useId();
  const selectedVariant=variants.find(v=>v.id===active);
  const list=patterns.filter(p=>!relic||p.relics.includes(relic)||canFindPattern(relic,p.id));
  const pattern=list.find(p=>p.id===(selectedVariant?.parent??active));
  const [patternName,variantName]=(selectedVariant?.name??pattern?.name??'').split('·');

  useEffect(()=>{
    const element=dialog.current;
    if(cardOpen&&element&&!element.open)element.showModal();
  },[cardOpen]);

  function findRelic(id:string){
    dialog.current?.close();
    onFind(id);
  }

  const reading=pattern&&<article className="pattern-reading">
    <img src={selectedVariant?.image??pattern.image} alt={selectedVariant?.name??pattern.name} fetchPriority="high"/>
    <div>
      <h3 id={titleId}>{patternName}{variantName&&<small className="pattern-variant-name">{variantName}</small>}</h3>
      <p><ArchiveKeywords text={pattern.intro} keywords={patternKeywords[pattern.id]}/></p>
      <details><summary>纹样小档案</summary><p><ArchiveKeywords text={pattern.description} keywords={patternKeywords[pattern.id]}/></p></details>
      <h4>认一认它的模样</h4><p><ArchiveKeywords text={pattern.structure} keywords={patternKeywords[pattern.id]}/></p>
      <h4>在哪里遇见它</h4><p><ArchiveKeywords text={pattern.application} keywords={patternKeywords[pattern.id]}/></p>
      {pattern.relics.length>0&&<h4>相关文物</h4>}
      {pattern.relics.length>0&&<div className="pattern-relic-links">
        {pattern.relics.map(id=>{
          const related=catalog.find(item=>item.id===id);
          return related&&<button className="onward-button" key={id} onClick={()=>findRelic(id)}>前往「{related.name}」 →</button>;
        })}
      </div>}
    </div>
  </article>;

  if(relic&&!list.length)return null;
  return <section className="pattern-library">
    {relic&&<>
      <h3>这件文物里的纹样 <small>{list.length}</small></h3>
      <p>用放大镜在照片中找到纹样，解锁后点击查看介绍。</p>
    </>}
    {relic?<div className="pattern-grid">{list.map((p,index)=>foundDetails.includes(`${relic}:${p.id}`)?<button key={p.id} aria-haspopup="dialog"
      onClick={()=>onOpenPattern(p.id)}>
      <img src={p.image} alt={p.name}/><b>{p.name}</b>
    </button>:<div className="pattern-hunt-locked" key={p.id} aria-label={`纹样 ${index+1} 尚未找到`}>?</div>)}</div>:<>
      <PatternWheel active={active} onSelect={setActive} onOpen={id=>{setActive(id);setCardOpen(true)}}>
        <PatternQuiz learned={learned} onLearn={onLearn}/>
      </PatternWheel>
      <dialog ref={dialog} className="pattern-card" aria-labelledby={titleId} onClose={()=>{setCardOpen(false);onCardClose()}}
        onClick={event=>{if(event.target===event.currentTarget)event.currentTarget.close()}}>
        <div className="pattern-card-content">
          <RoundClose className="pattern-card-close" aria-label="关闭纹样介绍" onClick={()=>dialog.current?.close()} autoFocus/>
          {cardOpen&&reading}
        </div>
      </dialog>
    </>}
  </section>;
}
export function StickerLayer({stickers,onChange}:{stickers:Sticker[];onChange?:(s:Sticker[])=>void}){const [selected,setSelected]=useState<string|null>(null);const current=stickers.find(s=>s.id===selected);function update(values:Partial<Sticker>){onChange?.(stickers.map(s=>s.id===selected?{...s,...values}:s))}return <><svg className="sticker-layer" viewBox="0 0 400 300" aria-label="纹样贴饰画布" onPointerDown={e=>{if(e.target===e.currentTarget)setSelected(null)}}>{stickers.map(s=><g key={s.id} transform={`translate(${s.x} ${s.y}) rotate(${s.rotation})`} onPointerDown={e=>{if(!onChange)return;e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);setSelected(s.id)}} onPointerMove={e=>{if(!onChange||!e.currentTarget.hasPointerCapture(e.pointerId))return;const rect=e.currentTarget.ownerSVGElement!.getBoundingClientRect();onChange(stickers.map(t=>t.id===s.id?{...t,x:Math.max(30,Math.min(370,(e.clientX-rect.left)/rect.width*400)),y:Math.max(30,Math.min(270,(e.clientY-rect.top)/rect.height*300))}:t))}} onPointerUp={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId)}}><image href={savedStickerCatalog.find(p=>p.id===s.pattern)?.image} x={-s.size/2} y={-s.size/2} width={s.size} height={s.size}/>{onChange&&selected===s.id&&<rect x={-s.size/2} y={-s.size/2} width={s.size} height={s.size} fill="none" stroke="#697e54" strokeDasharray="4 3"/>}</g>)}</svg>{onChange&&current&&<div className="sticker-tools"><label>贴纸大小<input aria-label="贴纸大小" type="range" min="20" max="160" value={current.size} onChange={e=>update({size:+e.target.value})}/></label><label>旋转角度<input aria-label="旋转角度" type="range" min="-180" max="180" value={current.rotation} onChange={e=>update({rotation:+e.target.value})}/></label><button onClick={()=>{onChange(stickers.filter(s=>s.id!==selected));setSelected(null)}}>删除选中贴纸</button></div>}</>}
export function StickerPicker({unlocked,onAdd,onRead}:{unlocked:string[];onAdd:(id:string)=>void;onRead:()=>void}){const [preview,setPreview]=useState(patternStickers[0]);return <section><h3>纹样贴纸 · {unlocked.length}/{patternStickers.length} 已解锁</h3><div className="pattern-grid">{patternStickers.map(p=><button key={p.id} onClick={()=>setPreview(p)} aria-pressed={preview.id===p.id}><img src={p.image} alt=""/><b>{p.name}</b><small>{unlocked.includes(p.id)?'可使用':'未解锁'}</small></button>)}</div><p>{preview.intro}</p><button disabled={!unlocked.includes(preview.id)} onClick={()=>onAdd(preview.id)}>添加{preview.name}贴纸</button> <button className="onward-button" onClick={onRead}>认识纹样 · 前往图鉴 →</button></section>}

