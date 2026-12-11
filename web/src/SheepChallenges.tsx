import {useEffect, useId, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode} from 'react';
import catalog from './catalog.json';
import patterns from './patterns.json';
import RoundClose from './RoundClose';
import {prefetchOriginal} from './prefetchOriginal';
import {photoPreview} from './DiscoverCarousel';
import './sheep-challenges.css';

// Coordinates are percentages of the full, uncropped catalog photograph.
type Hotspot=readonly [pattern:string,x:number,y:number,rx:number,ry:number,clue:string];
const originalHotspots:Record<string,readonly Hotspot[]> = {
  r0: [['p0',50,68,22,9,'看看尊腹下半部，找一找兽面的眼睛。'],['p1',53,59,18,4,'在兽面附近找细小的回旋底纹。']],
  r1: [['p0',63,78,5,12,'看看方鼎靠前的器足上有没有兽面。'],['p1',48,47,11,6,'找方鼎腹部中央反复折转的线条。'],['p2',47,58,13,5,'看方鼎腹部，找一排凸起的小圆点。']],
  r9: [['p5',49,75,22,12,'瓶腹上一瓣瓣竖排的纹饰像什么？']],
  r10: [['p6',65,53,8,6,'仔细看右边水池开口外侧的小颗粒。']],
  r12: [['p7',37,32,10,13,'看看高处那两棵芭蕉，找到展开的叶子。']],
  r20: [['p0',52,47,11,9,'看双羊背上的方尊，找一张左右对称的脸。']],
};
const hotspots:Record<string,readonly Hotspot[]>={
  ...originalHotspots,
  r13:[
    ['p3',55,49,3,7,'看斜放的黑漆笔杆中段，找盘曲的金色龙身。'],
    ['p4',47,75,3,3,'看黑漆笔杆靠近下端的位置，找红色花朵上方卷曲的小云头。'],
  ],
  r16:[
    ['p4',45,40,4,3,'看碗口下方、松枝左侧，找卷曲的青花云头。'],
    ['p8',59,44,5,5,'看羊首上方偏右，找一簇簇放射状的松针。'],
    ['p9',69,51,3,7,'看羊背右上侧，找细长枝条旁成簇的竹叶。'],
    ['p10',65,70,3,3,'看羊腿右下侧，找散开的花瓣。'],
  ],
  r20:[...originalHotspots.r20,['p1',65,80,3,6,'看右下方靠前的羊腿，找方折回转的纹样。']],
};

type Question = readonly [prompt: string, first: string, second: string, third: string, correct: 0|1|2];
const questions: Record<string,Question> = {
  r0:['我的尊肩上有几只卷角羊首？','一只','三只','四只',1],
  r1:['鼎内铭文里的「羊」指什么？','燃料','器足的形状','族名',2],
  r2:['要点灯，应该掀起我身上的哪一处？','羊背','羊角','羊蹄',0],
  r3:['我的细羊毛是怎么表现出来的？','贴上真羊毛','用细线刻在玉上','涂上青釉',1],
  r4:['掀开我的圆盖，肚子里可以装什么？','墨块','毛笔','研墨用的水',2],
  r5:['提起彩色提梁后，水会从哪里流出来？','羊首壶嘴','壶盖','壶底',0],
  r6:['我身上一圈圈的纹饰像什么？','莲瓣','绳索','羽翼',1],
  r7:['除了当壶嘴的我，另外两个羊首在哪儿？','壶底','壶盖','壶肩',2],
  r8:['我仰着头时，两只羊角往哪个方向弯？','往后弯','往前伸','向上直立',0],
  r9:['想找莲瓣纹，要往瓶子的哪里看？','瓶盖','瓶腹','瓶耳',1],
  r10:['我身旁有几方可以盛水的小池？','一方','三方','两方',2],
  r11:['我们三只玉羊一起送来什么祝福？','三阳开泰','松鹤延年','五谷丰登',0],
  r12:['毛笔想竖着放，可以插在哪里？','石座底下','芭蕉树里','羊角之间',1],
  r13:['我们的羊角保留了玉石的什么颜色？','青蓝色','朱红色','原来的黄色',2],
  r14:['玉尊底下的器足由什么变成？','三只羊的前足','三只羊的卷角','三片莲瓣',0],
  r15:['三只塑贴小羊藏在瓶子的哪里？','瓶口上','靠近瓶脚','瓶盖上',1],
  r16:['碗外三只青花羊的姿态是什么？','三只都在睡觉','三只都在奔跑','站立、行走和回头',2],
  r17:['我把刻出来的小翅膀藏在哪里？','肚子两侧','两只羊角上','尾巴下',0],
  r18:['我的眼睛点了什么颜色？','蓝彩','褐彩','白彩',1],
  r19:['除了背上的牧羊人，我还能帮忙托住什么？','一盏灯','一个小碗','一支毛笔',2],
  r20:['我和搭档背对背，一起驮着什么？','方尊','砚台','圆碗',0],
  r21:['我的卷毛是从什么材料里雕出来的？','白玉','竹根','灰陶',1],
  r22:['我的双胞胎身上，也有怎样的羊毛纹？','长长的直线','一片片莲瓣','一圈套一圈的圆纹',2],
  r23:['我的年轮一样的细纹藏在哪里？','卷角上','肚子下','耳尖上',0],
  r24:['哪一点最能帮你认出我这只幼龄羊？','背着牧羊人','还没长角','长着一对大卷角',1],
  r25:['和另一只同名陶羊比，我的招牌动作是什么？','跪卧不动','低头吃草','扭头张嘴像在喊小羊',2],
  r26:['怎样认出我这只同名陶羊？','往下弯的卷角和小短腿','翘起的长尾巴','背上的圆盖',0],
  r27:['我正准备迈出哪条腿？','左前腿','右后腿','左后腿',1],
  r28:['我和双胞胎石羊摆出了什么姿势？','站立','奔跑','跪卧',2],
};

const previousProgressKey = 'sheep-challenges-v1';
const progressKey = 'sheep-challenges-v2';
const detailPatterns = new Map<string,string>();
for(const [relic,targets] of Object.entries(hotspots)){
  for(const [pattern] of targets)detailPatterns.set(`${relic}:${pattern}`,pattern);
}
const requiredPatternCount = new Set(detailPatterns.values()).size;
const previousHotspotIds=Object.entries(originalHotspots)
  .flatMap(([relic,targets])=>targets.map(([pattern])=>`${relic}:${pattern}`));
const questionIds = catalog.map(relic=>relic.id);
type Progress = {details: string[]; answers: string[]};
export const challengeCompletedEvent='sheep-challenges-completed';

function foundPatternIds(details:readonly string[]){
  const found=new Set<string>();
  for(const detail of details){
    const pattern=detailPatterns.get(detail);
    if(pattern)found.add(pattern);
  }
  return found;
}

export function challengeTotals(progress:Progress){
  return {
    patterns: {found:foundPatternIds(progress.details).size,total:requiredPatternCount},
    answers: {found:progress.answers.length,total:questionIds.length},
  };
}

export function unfinishedPatternRelics(details:readonly string[]){
  const found=foundPatternIds(details);
  return Object.entries(hotspots)
    .filter(([, targets])=>targets.some(([pattern])=>!found.has(pattern)))
    .map(([id])=>id);
}

function isComplete(progress:Progress){
  return foundPatternIds(progress.details).size===requiredPatternCount&&progress.answers.length===questionIds.length;
}

function readProgress():Progress{
  try {
    const current=localStorage.getItem(progressKey);
    const saved=JSON.parse(current??localStorage.getItem(previousProgressKey)??'{}');
    const validDetails=current===null?previousHotspotIds:[...detailPatterns.keys()];
    return {
      details:Array.isArray(saved.details)?validDetails.filter(id=>saved.details.includes(id)):[],
      answers:questionIds.filter(id=>Array.isArray(saved.answers)&&saved.answers.includes(id)),
    };
  } catch {
    return {details:[],answers:[]};
  }
}

const challengeProgressChanged='sheep:challenge-progress';

export function useSheepChallenges(){
  const [progress,setProgress]=useState(readProgress);
  useEffect(()=>{
    const refresh=()=>setProgress(readProgress());
    function sync(event:StorageEvent){
      if(event.key===progressKey||event.key===previousProgressKey||event.key===null)refresh();
    }
    window.addEventListener('storage',sync);
    window.addEventListener(challengeProgressChanged,refresh);
    return ()=>{
      window.removeEventListener('storage',sync);
      window.removeEventListener(challengeProgressChanged,refresh);
    };
  },[]);
  function record(kind:keyof Progress,id:string){
    const saved=readProgress();
    const next={details:[...new Set([...saved.details,...progress.details])],answers:[...new Set([...saved.answers,...progress.answers])]};
    if(!next[kind].includes(id))next[kind].push(id);
    localStorage.setItem(progressKey,JSON.stringify(next));
    window.dispatchEvent(new Event(challengeProgressChanged));
    if(!isComplete(saved)&&isComplete(next))window.dispatchEvent(new Event(challengeCompletedEvent));
  }
  return {progress,record};
}

function ChallengeDialog({title,onClose,children}:{title:string;onClose:()=>void;children:ReactNode}){
  const dialog=useRef<HTMLDialogElement>(null);
  const titleId=useId();
  useEffect(()=>{
    const element=dialog.current;
    if(element&&!element.open)element.showModal();
  },[]);
  return <dialog ref={dialog} className="sheep-challenge-dialog" aria-labelledby={titleId}
    onClose={onClose} onClick={event=>{if(event.target===event.currentTarget)event.currentTarget.close()}}>
    <div className="sheep-challenge-dialog-body">
      <h2 id={titleId}>{title}</h2>
      <RoundClose aria-label={`关闭${title}`} onClick={()=>dialog.current?.close()}/>
      {children}
    </div>
  </dialog>;
}

export function PatternHunt({relic,details,onFind,inline=false}:{relic:typeof catalog[number];details:string[];onFind:(id:string)=>void;inline?:boolean}){
  const [open,setOpen]=useState(false);
  const activeHunt=inline||open;
  const [original,setOriginal]=useState<'loading'|'ready'|'failed'>('loading');
  const [attempt,setAttempt]=useState(0);
  const [aim,setAim]=useState({x:50,y:50});
  const photo=useRef<HTMLDivElement>(null);
  const visibleImage=useRef<HTMLImageElement>(null);
  const [size,setSize]=useState({width:0,height:0});
  const [ratio,setRatio]=useState(1);
  const [message,setMessage]=useState('');
  const [misses,setMisses]=useState(0);
  const targets=hotspots[relic.id]??[];
  const related=patterns.some(pattern=>pattern.relics.includes(relic.id));
  const isHunt=targets.length>0;
  const remaining=targets.filter(([id])=>!details.includes(`${relic.id}:${id}`));
  const highlighted=misses>=3?remaining[0]:undefined;
  const photoUrl=original==='ready'?relic.image:photoPreview(relic.id);
  useEffect(()=>{
    if(!activeHunt)return;
    let active=true;
    const image=new Image();
    image.fetchPriority='high';
    image.src=relic.image;
    const timeout=window.setTimeout(()=>{if(active)setOriginal('failed')},15000);
    void image.decode().then(()=>{
      if(active)setOriginal('ready');
    },()=>{
      if(active)setOriginal('failed');
    }).finally(()=>window.clearTimeout(timeout));
    return ()=>{active=false;window.clearTimeout(timeout)};
  },[activeHunt,relic.image,attempt]);
  useEffect(()=>{
    const element=photo.current;
    if(!activeHunt||!element)return;
    const observer=new ResizeObserver(([entry])=>setSize({width:entry.contentRect.width,height:entry.contentRect.height}));
    observer.observe(element);
    return ()=>observer.disconnect();
  },[activeHunt]);
  if(!inline&&!isHunt&&!related)return null;

  function locate(x:number,y:number){
    if(!isHunt)return;
    if(!visibleImage.current?.complete||!visibleImage.current.naturalWidth){
      setMessage('照片正在加载，请稍后再试。');
      return;
    }
    let hit:Hotspot|undefined;
    let closest=Infinity;
    for(const target of remaining){
      const [,cx,cy,rx,ry]=target;
      const dx=(x-cx)/rx,dy=(y-cy)/ry;
      const distance=dx*dx+dy*dy;
      if(Math.abs(dx)<=1&&Math.abs(dy)<=1&&distance<closest){
        hit=target;
        closest=distance;
      }
    }
    if(!hit){
      if(remaining.length)setMisses(count=>Math.min(3,count+1));
      setMessage(remaining.length?'这里没有找到新纹样，换个位置试试。':'这张照片的纹样已找齐。');
      return;
    }
    const name=patterns.find(pattern=>pattern.id===hit[0])?.name??'纹样';
    setMisses(0);
    onFind(`${relic.id}:${hit[0]}`);
    setMessage(inline?`找到${name}了！`:`找到${name}了！可以打开它的介绍。`);
  }

  function moveLens(event:PointerEvent<HTMLDivElement>){
    const bounds=event.currentTarget.getBoundingClientRect();
    setAim({x:100*(event.clientX-bounds.left)/bounds.width,y:100*(event.clientY-bounds.top)/bounds.height});
  }

  const radius=inline?34:42;
  const feedback=(misses>0?remaining[0]?.[5]:undefined)
    ??(message||(isHunt&&remaining.length===0?'纹样已找齐。':'移动放大镜观察细节，点击确认。'));
  const picture=<div ref={photo} className="pattern-hunt-photo" tabIndex={0} role="group" aria-label="文物照片与放大镜"
        style={inline?{'--hunt-photo-ratio':ratio} as CSSProperties:undefined}
        onPointerDown={moveLens}
        onPointerMove={moveLens}
        onClick={event=>{
          const bounds=event.currentTarget.getBoundingClientRect();
          locate(100*(event.clientX-bounds.left)/bounds.width,100*(event.clientY-bounds.top)/bounds.height);
        }}
        onKeyDown={event=>{
          const steps:Record<string,readonly [number,number]>={ArrowLeft:[-3,0],ArrowRight:[3,0],ArrowUp:[0,-3],ArrowDown:[0,3]};
          if(event.key==='Enter'){event.preventDefault();locate(aim.x,aim.y);}
          const step=steps[event.key];
          if(step){
            event.preventDefault();
            setAim(({x,y})=>({x:Math.max(0,Math.min(100,x+step[0])),y:Math.max(0,Math.min(100,y+step[1]))}));
          }
        }}>
        <img ref={visibleImage} src={photoUrl} alt={relic.name} draggable={false}
          onLoad={inline?event=>{
            const {naturalWidth,naturalHeight}=event.currentTarget;
            if(naturalHeight)setRatio(naturalWidth/naturalHeight);
          }:undefined}/>
        {size.width>0&&size.height>0&&<span aria-hidden="true" className="pattern-hunt-lens" style={{
          '--lens-x':`${aim.x}%`,'--lens-y':`${aim.y}%`,backgroundImage:`url("${photoUrl}")`,
          backgroundSize:`${size.width*2}px ${size.height*2}px`,
          backgroundPosition:`${radius-size.width*aim.x/50}px ${radius-size.height*aim.y/50}px`,
        } as CSSProperties}/>}
        {highlighted&&<span className="pattern-hunt-highlight" aria-hidden="true"
          style={{left:`${highlighted[1]}%`,top:`${highlighted[2]}%`,
            width:`${highlighted[3]*2}%`,height:`${highlighted[4]*2}%`}}/>}
      </div>;
  const retry=original==='failed'&&<button type="button" className="portal-cta"
    onClick={()=>{setOriginal('loading');setAttempt(count=>count+1)}}>重试加载原图</button>;
  if(inline)return <section className="pattern-hunt pattern-hunt-inline sheep-dialog-media" aria-label="用放大镜观察文物">
    <div className="pattern-hunt-fit">{picture}</div>
    <div className="pattern-hunt-caption">
      <div className="pattern-hunt-caption-heading">
        <span>放大镜</span>
        {isHunt&&<span>{targets.length-remaining.length} / {targets.length}</span>}
        {retry}
      </div>
      <p role="status">{feedback}</p>
    </div>
  </section>;

  const content=<>
      <p>{isHunt?'在照片上拖动放大镜，点击找到的纹样。也可用方向键移动，按 Enter 确认。':'这张原图暂未标出可验证的纹样位置。可以移动放大镜观察文物细节。'}</p>
      {picture}
      {retry}
      {isHunt&&<p>已找到 {targets.length-remaining.length} / {targets.length} 处纹样</p>}
      {isHunt&&<p role="status">{feedback}</p>}
  </>;

  return <section className="pattern-hunt">
    <button type="button" className="portal-cta onward-button" aria-haspopup="dialog" onClick={()=>setOpen(true)}
      onPointerEnter={()=>prefetchOriginal(relic.image)} onFocus={()=>prefetchOriginal(relic.image)}>
      🔍 用放大镜找纹样{isHunt&&` · ${targets.length-remaining.length}/${targets.length}`}
    </button>
    {open&&<ChallengeDialog title="用放大镜找纹样" onClose={()=>setOpen(false)}>{content}</ChallengeDialog>}
  </section>;
}

export function canFindPattern(relic:string,pattern:string){
  return hotspots[relic]?.some(([id])=>id===pattern)??false;
}

export function patternHuntProgress(relicId:string,details:readonly string[]){
  const targets=hotspots[relicId]??[];
  return {
    found:targets.filter(([id])=>details.includes(`${relicId}:${id}`)).length,
    total:targets.length,
  };
}

export function PatternFinds({relicId,details,onOpen}:{
  relicId:string;details:readonly string[];onOpen?:(id:string)=>void;
}){
  const targets=hotspots[relicId]??[];
  if(!targets.length)return null;
  return <section className="sheep-pattern-finds" aria-label="纹样收集">
    <h3>纹样收集</h3>
    <ul className="sheep-pattern-finds-list" aria-live="polite">
      {targets.map(([id])=>{
        const pattern=details.includes(`${relicId}:${id}`)?patterns.find(item=>item.id===id):undefined;
        const tile=<>
          <span className="sheep-pattern-finds-image">
            {pattern?<img src={pattern.image} alt="" decoding="async"/>:<span aria-hidden="true">?</span>}
          </span>
          <span className="sheep-pattern-finds-name">{pattern?.name??'待发现'}</span>
        </>;
        return <li key={id} data-found={Boolean(pattern)}>
          {pattern&&onOpen
            ?<button type="button" className="sheep-pattern-finds-open" aria-haspopup="dialog" onClick={()=>onOpen(id)}>{tile}</button>
            :tile}
        </li>;
      })}
    </ul>
  </section>;
}

export function SheepQuestion({id,progress,onCorrect}:{id:string;progress:Progress;onCorrect:()=>void}){
  const [open,setOpen]=useState(false);
  const [wrong,setWrong]=useState<number|null>(null);
  const [celebrating,setCelebrating]=useState(false);
  useEffect(()=>{
    if(!celebrating)return;
    const timer=window.setTimeout(()=>setCelebrating(false),1200);
    return ()=>window.clearTimeout(timer);
  },[celebrating,id]);
  const question=questions[id];
  if(!question)return null;
  const [prompt,first,second,third,correct]=question;
  const solved=progress.answers.includes(id);
  return <section className="sheep-question">
    <button className="sheep-dialog-action" type="button" aria-haspopup="dialog" data-answered={solved}
      onClick={()=>setOpen(true)}>{solved?'✓ 问答已完成':'羊羊问答'}</button>
    {open&&<ChallengeDialog title="「羊羊问答」" onClose={()=>{setOpen(false);setCelebrating(false);}}>
      <p>Q: {prompt}</p>
      <div className="sheep-question-options">
        {[first,second,third].map((answer,index)=><button key={answer} type="button" disabled={solved}
          aria-pressed={solved?index===correct:wrong===index}
          onClick={()=>{
            if(index!==correct){setWrong(index);return;}
            setWrong(null);
            setCelebrating(true);
            onCorrect();
          }}>{answer}</button>)}
      </div>
      <p role="status">{solved?'答对啦！':wrong!==null?'再看看我的照片和档案，试一次吧。':''}</p>
      {celebrating&&<div className="sheep-question-confetti" aria-hidden="true">
        {Array.from({length:20},(_,index)=>{
          const spread=index%10-4.5;
          return <span key={index} style={{
            '--confetti-x':`${spread*5}vw`,
            '--confetti-rise':`${36+(index*17)%64}px`,
            '--confetti-turn':`${(index%2===0?1:-1)*(210+index*19)}deg`,
            animationDelay:`${(index*11)%110}ms`,
          } as CSSProperties}/>;
        })}
      </div>}
      <p className="sheep-question-progress">问答进度：{progress.answers.length}/{questionIds.length}</p>
    </ChallengeDialog>}
  </section>;
}
