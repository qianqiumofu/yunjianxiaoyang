import {prefetchSceneSheep} from './sceneSheepImages';
import SiteBrand,{HomeLink} from './SiteBrand';
import {patternHuntProgress,useSheepChallenges} from './SheepChallenges';
import RoundClose from './RoundClose';
import Intro from './Intro';
import RelicOpening from './RelicOpening';
import CloudOpening from './CloudOpening';
import WorldMapEntry from './WorldMapEntry';
import {mapArrivalDuration} from './mapArrival';
import MapCloudSurround from './MapCloudSurround';
import HomeBackdrop from './HomeBackdrop';
import {lazy,Suspense,useCallback,useEffect,useRef,useState,type CSSProperties,type ReactNode} from 'react';
import catalog from './catalog.json';
import RelicArchive from './RelicArchive';
import DiscoverCarousel, {loadDiscoverImages} from './DiscoverCarousel';
import './portal.css';
import {migratePatternProgress} from './patternStickers';
import {PatternLibrary,type Sticker} from './Patterns';
import {discoveryCount,sheepGuideTitle,useDiscoveries,worlds} from './worldProgress';

const groups=worlds.map(([, ,group])=>group);

const Workshop=lazy(()=>import('./Workshop'));

function PortalModule({children,preload}:{children:ReactNode;preload?:()=>Promise<unknown>}){
  const content=useRef<HTMLDivElement>(null);
  const [ready,setReady]=useState(false);
  useEffect(()=>{
    let active=true;
    const images=Array.from(content.current?.querySelectorAll('img')??[]);
    // Decode the mounted images in parallel and let a failed image settle too.
    const decoding=images.map(image=>{
      image.loading='eager';
      return image.decode();
    });
    void Promise.allSettled(preload?[...decoding,preload()]:decoding).then(()=>{if(active)setReady(true)});
    return ()=>{active=false};
  },[preload]);
  return <>{!ready&&<p className="portal-module-status" role="status">正在加载图片…</p>}<div ref={content}
    className={`portal-module ${ready?'portal-module-ready':'portal-module-loading'}`}
    aria-busy={!ready} inert={!ready}>{children}</div></>;
}

export type SceneLibraryTab='discover'|'patterns';

const titles=[sheepGuideTitle,'羊羊世界・云间漫游','陶艺羊羊工坊・塑新吉祥','我的收藏','纹样图鉴'];
const descriptions=[
  '翻开一张卡片，让千百年前的小羊与你相遇。',
  '五方小境，五种材质，收藏不同的吉祥。',
  '从一只素坯开始，把你的心意捏成小羊。',
  '把亲手制作的小羊，好好珍藏起来。',
  '从一笔一画里，认识古人的巧思。',
];

function read<T,>(key:string,fallback:T):T{
  try{return JSON.parse(localStorage.getItem(key)??'null')??fallback}
  catch{return fallback}
}

type Work={id:number;name:string;color:string;horn:number;stickers?:Sticker[]};
type Relic=(typeof catalog)[number];

export default function Portal({embedded}:{embedded?:{start:SceneLibraryTab;scene:string}}){
  const {progress,record}=useSheepChallenges();
  const params=new URLSearchParams(location.search);
  const returningToWorlds=params.get('tab')==='worlds';
  const linkedRelic=!embedded&&params.get('tab')==='discover'?catalog.find(item=>item.id===params.get('relic')):undefined;
  const initialTab=embedded?embedded.start==='discover'?0:4:linkedRelic?0:returningToWorlds?1:-1;
  const sceneGroup=worlds.find(([scene])=>scene===embedded?.scene)?.[2];
  const [showIntro,setShowIntro]=useState(!embedded&&params.get('intro')==='original'&&!returningToWorlds&&!linkedRelic);
  const [introFinished,setIntroFinished]=useState(false);
  const introMode=params.get('intro');
  const [opening,setOpening]=useState(!embedded&&returningToWorlds&&(introMode==='clouds'||introMode==='relic')?introMode:null);
  const [mapReady,setMapReady]=useState(false);
  const [mapSettling,setMapSettling]=useState(false);
  const enterMap=useCallback(()=>setMapSettling(true),[]);
  const signalMapReady=useCallback(()=>setMapReady(true),[]);
  const finishOpening=useCallback(()=>{
    setOpening(null);
    const url=new URL(location.href);
    url.searchParams.delete('intro');
    history.replaceState(history.state,'',url);
  },[]);
  const [tab,setTab]=useState(initialTab);
  const [group,setGroup]=useState(linkedRelic?.group??sceneGroup??'青铜器');
  const {found,recordDiscovery}=useDiscoveries();
  const [selected,setSelected]=useState<Relic|null>(linkedRelic??null);
  const [works,setWorks]=useState<Work[]>(()=>read('sheep-works',[]));
  const [cardJump,setCardJump]=useState({id:'',version:0});
  const [patternJump,setPatternJump]=useState<string>();
  const [learned,setLearned]=useState<string[]>(()=>migratePatternProgress(read<string[]>('sheep-patterns',[])));
  const main=useRef<HTMLElement>(null);
  const archive=useRef<HTMLDialogElement>(null);
  const sources=useRef<HTMLDialogElement>(null);

  useEffect(()=>{
    if(!embedded)document.title='云间寻小羊｜云里慢悠悠，去找古小羊';
  },[embedded]);
  useEffect(()=>{localStorage.setItem('sheep-patterns',JSON.stringify(learned))},[learned]);
  useEffect(()=>{if(!embedded)localStorage.setItem('sheep-works',JSON.stringify(works))},[embedded,works]);
  useEffect(()=>{
    if(selected&&!archive.current?.open)archive.current?.showModal();
  },[selected]);

  function switchTab(next:number){
    setTab(next);
    main.current?.scrollTo(0,0);
    if(!embedded)window.scrollTo(0,0);
  }

  function discover(relic:Relic){
    recordDiscovery(relic.id);
  }

  function openPattern(id:string){
    archive.current?.close();
    setPatternJump(id);
    switchTab(4);
  }

  const library=<PatternLibrary initialPattern={patternJump}
    onOpenPattern={openPattern}
    foundDetails={progress.details}
    onCardClose={()=>setPatternJump(undefined)}
    learned={learned}
    onLearn={id=>setLearned(value=>value.includes(id)?value:[...value,id])}
    onFind={id=>{
      const match=catalog.find(item=>item.id===id);
      if(!match)return;
      setPatternJump(undefined);
      setSelected(null);
      setGroup(match.group);
      setCardJump(jump=>({id,version:jump.version+1}));
      switchTab(0);
    }}/>;

  const selectedWorld=worlds.find(([, , worldGroup])=>worldGroup===selected?.group);
  return <div className={`portal portal-tab-${tab}${introFinished?' portal-intro-finished':''}${embedded?' portal-embedded':''}`}
    style={opening==='clouds'?{'--map-arrival-time':`${mapArrivalDuration}ms`} as CSSProperties:undefined}>
    {tab===1&&!embedded&&<MapCloudSurround/>}
    {opening==='clouds'&&<CloudOpening mapReady={mapReady} onDone={finishOpening} onReveal={enterMap}/>}
    {opening==='relic'&&<RelicOpening worldReady={mapReady} onDone={finishOpening}/>}
    {showIntro&&<Intro onDone={()=>{setIntroFinished(true);setShowIntro(false)}}/>}
    {embedded?<nav className="scene-library-nav" aria-label="场景资料分类">
      {[0,4].map(id=><button type="button" key={id} aria-current={tab===id?'page':undefined}
        onClick={()=>{setPatternJump(undefined);switchTab(id)}}>{titles[id]}</button>)}
    </nav>:<header className="portal-header">
      <SiteBrand/>
      {tab===1&&<HomeLink/>}
    </header>}
    <main className="portal-main" ref={main}>
      {tab===-1&&<section className="portal-hero">
        <HomeBackdrop/>
        <div className="portal-hero-copy">
          <h1 className="home-title"><span className="home-title-first">云里慢悠悠</span><span className="home-title-second">去找古小羊<span className="home-title-sheep">🐑</span></span></h1>
          <p>在软软的云间小世界里，藏着来自千百年前的吉羊纹样。</p>
          <a className="portal-cta" href="?tab=worlds&intro=clouds">开启云间小旅程 →</a>
          <p className="home-english">A LITTLE WANDER&nbsp;&nbsp; A LITTLE WONDER</p>
        </div>
      </section>}
      {tab!==-1&&<section className="portal-section" id="portal-gallery">
        {!embedded&&<div className="portal-section-title">
          <div><small>0{tab===4?3:tab+1} / {['DISCOVER','WANDER','CREATE','COLLECT','PATTERNS'][tab]}</small><h2>{titles[tab]}</h2></div>
          <p>{descriptions[tab]}</p>
        </div>}
        {tab===1?<div className="portal-module"><WorldMapEntry fullscreen onReady={opening?signalMapReady:undefined}
          arrival={opening==='clouds'?(mapSettling?'settling':'waiting'):undefined}/></div>:<PortalModule key={tab} preload={tab===0&&!embedded?loadDiscoverImages:undefined}>
          {tab===4&&library}
          {tab===0&&<>
            <div className="portal-filters">
              {groups.map(category=><button className={group===category?'active':''} key={category}
                aria-pressed={group===category} onClick={()=>{
                  if(category===group)return;
                  setGroup(category);
                  setCardJump(jump=>({...jump,id:''}));
                }}>
                {category}<small>{discoveryCount(found,category)} / {catalog.filter(relic=>relic.group===category).length}</small>
              </button>)}
            </div>
            <DiscoverCarousel key={group+cardJump.version} initialRelicId={cardJump.id}
              items={catalog.filter(relic=>relic.group===group)} found={found}
              patternProgress={id=>patternHuntProgress(id,progress.details)} onDiscover={discover}
              onDetails={relic=>{discover(relic);setSelected(relic)}}/>
          </>}
          {tab===2&&<Suspense>
            <Workshop unlocked={learned} onSave={work=>setWorks(value=>[work,...value])} onQuiz={()=>switchTab(4)}/>
          </Suspense>}
        </PortalModule>}
      </section>}
    </main>
    {!embedded&&tab!==2&&<footer className="portal-footer">
      <span>云里慢悠悠，去找古小羊🐑</span>
      <button type="button" className="portal-sources-button" aria-haspopup="dialog" onClick={()=>sources.current?.showModal()}>数据来源</button>
      <dialog ref={sources} className="portal-data-sources" aria-labelledby="portal-sources-title">
        <h2 id="portal-sources-title">数据来源</h2>
        <p><strong>文物资料</strong><br/><a href="https://www.dpm.org.cn/explore/collections.html" target="_blank" rel="noopener">故宫博物院官网 · 藏品</a></p>
        <p><strong>纹样资料</strong><br/>黄清穗编著，《中国经典纹样图鉴》，北京：人民邮电出版社，2021年1月。</p>
        <form method="dialog"><button type="submit" autoFocus>关闭</button></form>
      </dialog>
    </footer>}
    {selected&&<dialog ref={archive} className="scene-sheep-dialog"
      data-archive-scene={embedded?.scene??selectedWorld?.[0]} aria-label={`${selected.name}文物档案`}
      onClose={event=>{
        if(event.target!==event.currentTarget)return;
        event.stopPropagation();
        setSelected(null);
      }}
      onClick={event=>{if(event.target===event.currentTarget)event.currentTarget.close()}}>
      <article className="sheep-dialog-card sheep-dialog-card-archive">
        <h2 className="sheep-dialog-name">{selected.name}</h2>
        <RoundClose aria-label="关闭文物档案" onClick={()=>archive.current?.close()} autoFocus/>
        <RelicArchive key={selected.id} relic={selected} details={progress.details}
          onFind={detail=>record('details',detail)} onOpenPattern={openPattern}>
          {selectedWorld&&selectedWorld[0]!==embedded?.scene&&<a className="sheep-archive-link" href={`?scene=${selectedWorld[0]}`}
            onPointerEnter={()=>prefetchSceneSheep(selectedWorld[0])} onPointerDown={()=>prefetchSceneSheep(selectedWorld[0])}
            onFocus={()=>prefetchSceneSheep(selectedWorld[0])}>前往{selectedWorld[1]} →</a>}
        </RelicArchive>
      </article>
    </dialog>}
  </div>;
}
