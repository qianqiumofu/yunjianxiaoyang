import {useEffect,useRef,useState,type CSSProperties} from 'react';
import catalog from './catalog.json';
import RoundClose from './RoundClose';
import {catalogSheepProfiles,type RelicSheepId} from './landscape/catalogSheepProfiles';
import {sheepArt} from './DiscoverCarousel';
import {PatternHunt,SheepQuestion,useSheepChallenges} from './SheepChallenges';
import {archiveBody,RelicArchiveText} from './RelicArchiveText';

const introductions:Record<RelicSheepId,string>={
  r0:'我肩上有三张卷角羊脸。绕我走一圈，猜猜哪张最像在对你打招呼？',
  r1:'我的家族把名字藏在鼎内壁了。给你个提示，只有一个字，念出来像是在叫我！',
  r2:'天黑啦？掀开我的羊背就能点灯。围着我坐一会儿吧，等天亮了，我再把灯盘收起来。',
  r3:'我卧得久了，身上的羊毛还是一丝一丝的。要不要凑近看看，玉石上怎么也能长出细毛？',
  r4:'研墨缺水了就来找我。掀开背上的小圆盖，里面藏着一肚子水呢。',
  r5:'我的身子像个瓜，头却是小羊。提起彩色的提梁，看看水会从哪儿流出来？',
  r6:'猜猜我把绳子藏在哪儿了？顺着细细的尾巴往上找，它其实刻在我身上呢。',
  r7:'倒水的时候我负责张嘴，肩上那两只负责陪我。数一数，正好凑成三羊开泰！',
  r8:'嘘，我在抬头看云呢。你觉得我头顶那朵云，有没有长出一对往后弯的羊角？',
  r9:'我的两只羊耳一左一右守着瓶肩。想看莲花的话，得往瓶肚子上瞧。',
  r10:'我有两池水，今天你想研墨还是洗笔？三只小羊早就趴在池边等你啦。',
  r11:'我们三只一起给你送个好彩头。见到我们，就当春天来敲门啦！',
  r12:'毛笔在哪儿歇脚？横着能架在我们旁边，竖着还能躲进芭蕉树里。',
  r13:'两只小羊挨着我卧下，连毛笔也想来歇脚。你看，我们角上还留着玉石原来的黄色呢。',
  r14:'瞧，我连站着都有小圆台！猜猜托住这只玉尊的脚，是从哪儿伸出来的？',
  r15:'瓶身上的细纹像一张小地图。顺着往下找，瓶脚边有三只姿势各不相同的小羊。',
  r16:'我们三个在碗外绕圈。一只站着，一只往前走，还有一只回头看看你跟上了没有。',
  r17:'谁说羊没有翅膀？看看我的肚子两边。我先卧一会儿，等你帮我找到它们。',
  r18:'我的眼睛点着褐彩，嘴巴也微微张着。猜猜我是在叫你，还是准备给你倒一杯水？',
  r19:'牧羊人坐在我背上，毛笔也想搭个便车。你能找到给笔留的座位吗？',
  r20:'我和搭档背对背驮着一只方尊。你绕到另一边，我们两个就都见过你啦。',
  r21:'我这身卷毛是从竹根里雕出来的。前脚已经蹬出去啦，你要一起往坡上走吗？',
  r22:'你有看到我的双胞胎石羊吗？我们都盘着卷角，身上还刻着一圈圈羊毛呢～',
  r23:'想看年轮不用去找树。靠近一点，我的卷角上也藏着一圈圈细纹呢。',
  r24:'我的角还没长出来，耳朵倒是早早竖好啦。你刚才听到我边走边咩咩叫了吗？',
  r25:'有个小伙伴也叫「陶羊」，你发现了吗？认我可以看这边，我正扭着头喊小羊呢。',
  r26:'我和另一只羊都叫「陶羊」。下次遇见我们，看看谁长着往下卷的角和一双小短腿。',
  r27:'我刚抬起右后腿，准备往前迈一步。你来得正好，我们一起走吧！',
  r28:'你也遇到我的双胞胎了吗？如果它和我一样跪卧着，身上还刻着圆圈羊毛，那就是它啦～',
};

const dialogueEvent='sheep:dialogue';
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
const profiles:Record<RelicSheepId,readonly [period:string,appearance:string]>={
  r0:['商','大口宽肩，尊肩排着三只卷角羊首。'],
  r1:['档案未注明','方身四足、双立耳，饰雷纹和乳钉纹。'],
  r2:['西汉','圆身直立，昂首生角，背上有活动灯盘。'],
  r3:['汉','青白玉圆雕，盘角昂首，身上有细刻羊毛。'],
  r4:['汉（可能经明代改制）','青玉带褐斑，双角回卷，背上有小圆盖。'],
  r5:['清嘉庆','白玉瓜棱壶身，羊首作壶嘴，配珐琅提梁。'],
  r6:['清','顶端雕双角羊首，下端细尖，器身刻绳纹。'],
  r7:['清','圆身白玉壶，一只羊首作壶嘴，肩上另雕两只。'],
  r8:['清','白玉卧姿，仰头垂耳，两角向后弯。'],
  r9:['清乾隆','细颈宽腹，肩侧一对羊首耳，腹部刻莲瓣纹。'],
  r10:['清','两座椭圆水池前后相连，三只羊伏在池旁。'],
  r11:['清','青玉雕作三羊，取三阳开泰之意。'],
  r12:['清','青玉山石上卧着三只羊，石旁立着两棵芭蕉。'],
  r13:['清','青白玉雕成一大两小三只卧羊，角上留着黄皮色。'],
  r14:['清','黄玉圆尊，腹雕三个羊首，羊足立在圆托上。'],
  r15:['清雍正','仿哥釉有灰黑开片，近瓶底贴塑三只酱黑小羊。'],
  r16:['明嘉靖','青花碗外绘三只羊，或立、或行、或回首。'],
  r17:['西晋','披青绿釉，四足屈卧、双角后盘，腹侧刻羽翼。'],
  r18:['档案未注明','青釉圆腹，羊首作壶嘴，口沿和羊首点着褐斑。'],
  r19:['清乾隆','卧羊背着牧羊人，卷毛由白、褐两色珐琅组成。'],
  r20:['清晚期','两只羊相背共身，身披蓝色锦纹，背驮方尊。'],
  r21:['清','竹根雕出满身卷毛，前腿向前蹬，像要上坡。'],
  r22:['东汉','整石雕成跪卧姿，角卷成 C 形，身侧刻同心圆羊毛。'],
  r23:['唐','头大颈粗，四肢卧伏，卷角刻有细密年轮纹。'],
  r24:['东汉','没长角，双耳平伸，短尾微翘，张嘴迈步。'],
  r25:['东汉','体格粗壮，仰头偏向一侧，张嘴迈步。'],
  r26:['汉','灰陶身形圆厚，颈短腿短，角向下弯卷。'],
  r27:['日本明治时期','骨粉压制，仰头竖耳，右后腿轻抬向前。'],
  r28:['东汉（与石羊一为一对）','整石圆雕，跪卧侧卷角，身侧刻着同心圆羊毛纹。'],
};

export function greetSheep(id:RelicSheepId){
  window.dispatchEvent(new CustomEvent(dialogueEvent,{detail:id}));
}

export default function SheepDialogue(){
  const [id,setId]=useState<RelicSheepId|null>(null);
  const {progress,record}=useSheepChallenges();
  const [showPhoto,setShowPhoto]=useState(false);
  const [tab,setTab]=useState<'id'|'details'>('id');
  const idTab=useRef<HTMLButtonElement>(null);
  const detailsTab=useRef<HTMLButtonElement>(null);
  const portraitStart=useRef<{x:number;y:number}|null>(null);
  const portraitSwiped=useRef(false);
  const dialog=useRef<HTMLDialogElement>(null);
  const relic=catalog.find(item=>item.id===id);
  useEffect(()=>{
    function greet(event:Event){
      setShowPhoto(false);
      setTab('id');
      setId((event as CustomEvent<RelicSheepId>).detail);
    }
    window.addEventListener(dialogueEvent,greet);
    return ()=>window.removeEventListener(dialogueEvent,greet);
  },[]);
  useEffect(()=>{
    if(id&&!dialog.current?.open)dialog.current?.showModal();
  },[id]);
  if(!id||!relic)return null;
  const [period,appearance]=profiles[id];
  const {body,finish}=catalogSheepProfiles[id];
  return <dialog ref={dialog} className="scene-sheep-dialog" aria-label={relic.name}
    style={{'--sheep-color':body,'--sheep-card-tone':relicCardColors[id]??materialCardColors[finish]} as CSSProperties}
    onClose={()=>setId(null)} onClick={event=>{if(event.target===event.currentTarget)event.currentTarget.close()}}>
    <article>
      <RoundClose onClick={()=>dialog.current?.close()} aria-label="关闭羊羊档案"/>
      <div className="sheep-dialog-tabs" role="tablist" aria-label="羊羊档案"
        onKeyDown={event=>{
          if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
          event.preventDefault();
          const next=event.key==='Home'?'id':event.key==='End'?'details':tab==='id'?'details':'id';
          setTab(next);
          (next==='id'?idTab:detailsTab).current?.focus();
        }}>
        <button ref={idTab} type="button" role="tab" id="sheep-id-tab" aria-controls="sheep-id-panel"
          aria-selected={tab==='id'} tabIndex={tab==='id'?0:-1} onClick={()=>setTab('id')}>羊羊 ID</button>
        <button ref={detailsTab} type="button" role="tab" id="sheep-details-tab" aria-controls="sheep-details-panel"
          aria-selected={tab==='details'} tabIndex={tab==='details'?0:-1} onClick={()=>setTab('details')}>文物详情</button>
      </div>
      <div id="sheep-id-panel" role="tabpanel" aria-labelledby="sheep-id-tab" hidden={tab!=='id'} tabIndex={0}>
      <div className="sheep-dialog-profile">
        <button type="button" className="sheep-dialog-portrait sheep-dialog-panel"
          aria-label={showPhoto?'返回卡通羊羊':'点击或向上滑动查看文物原图'}
          onPointerDown={event=>{
            portraitSwiped.current=false;
            portraitStart.current={x:event.clientX,y:event.clientY};
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerUp={event=>{
            const start=portraitStart.current;
            portraitStart.current=null;
            if(!start)return;
            const dx=event.clientX-start.x,dy=event.clientY-start.y;
            portraitSwiped.current=Math.max(Math.abs(dx),Math.abs(dy))>=28;
            if(dy<=-28&&-dy>Math.abs(dx)*1.15)setShowPhoto(true);
          }}
          onPointerCancel={()=>{portraitStart.current=null;portraitSwiped.current=false}}
          onClick={event=>{
            if(event.detail===0||!portraitSwiped.current)setShowPhoto(value=>!value);
            portraitSwiped.current=false;
          }}>
          {showPhoto?<span className="sheep-dialog-photo-face">
            <img className="sheep-dialog-relic-photo" src={`./relic-cutouts/${id}.webp`} alt={relic.name+'文物照片'} draggable={false}/>
          </span>:<img src={sheepArt(id)} alt="" draggable={false}/>}
        </button>
        <div className="sheep-dialog-details">
          <dl className="sheep-dialog-facts">
            <div className="sheep-dialog-fact sheep-dialog-panel"><dt>姓名</dt><dd id="scene-sheep-name">{relic.name}</dd></div>
            <div className="sheep-dialog-fact sheep-dialog-panel"><dt>编号</dt><dd>{id.toUpperCase()}</dd></div>
            <div className="sheep-dialog-fact sheep-dialog-panel"><dt>朝代</dt><dd>{period}</dd></div>
            <div className="sheep-dialog-fact sheep-dialog-panel"><dt>外貌</dt><dd>{appearance}</dd></div>
          </dl>
          <div className="sheep-dialog-content">
            <p>
              <span className="sheep-dialog-quote sheep-dialog-quote-open" aria-hidden="true"/>
              {introductions[id]}
              <span className="sheep-dialog-quote sheep-dialog-quote-close" aria-hidden="true"/>
            </p>
            <div className="sheep-dialog-actions">
              <SheepQuestion key={id} id={id} progress={progress} onCorrect={()=>record('answers',id)}/>
            </div>
          </div>
        </div>
      </div>
      </div>
      <div id="sheep-details-panel" role="tabpanel" aria-labelledby="sheep-details-tab" hidden={tab!=='details'} tabIndex={0}>
        {tab==='details'&&<div className="sheep-dialog-archive">
          <h2>{relic.name}</h2>
          <PatternHunt key={id} inline relic={relic} details={progress.details} onFind={detail=>record('details',detail)}/>
          <p className="sheep-dialog-archive-text"><RelicArchiveText text={archiveBody(relic.text,relic.name)}/></p>
        </div>}
      </div>
    </article>
  </dialog>;
}
