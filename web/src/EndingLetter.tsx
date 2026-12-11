import {useEffect,useRef,useState,type CSSProperties} from 'react';
import {challengeCompletedEvent} from './SheepChallenges';
import './ending-letter.css';

const characterInterval=75;
const paragraphPause=300;
const textStart=2100;

const paragraphs=[
  [
    '从你人生中度过的第一个羊年，到即将到来的又一个羊年，你已经走了好远。',
    '那些慢慢长大的日子，那些累了也愿意再坚持一下的时刻，都值得你为自己感到骄傲。',
    '一路走到这里，你真的已经很棒了！',
  ],
  [
    '古人把对吉祥的期盼藏进一只只小羊里。',
    '今天，这份穿越岁月的祝福送给你。',
    '愿你在新的一年里平安喜乐，带着一路攒下的勇气，朝自己向往的生活走去。',
    '愿你所热爱的，都在往后的日子里慢慢长得枝繁叶茂。',
  ],
  ['羊年快乐，愿你一路向前，欣欣向荣！'],
].map(sentences=>Array.from(sentences.join('')));

const lastCharacterStart=textStart+(paragraphs.flat().length-1)*characterInterval
  +(paragraphs.length-1)*paragraphPause;

const confettiPaths=[-1,1].map(direction=>({
  direction,
  ribbons:Array.from({length:48},()=>({
    '--spread':`${12+Math.random()*70}vw`,
    '--rise':`${28+Math.random()*29}dvh`,
    '--drift':`${-15+Math.random()*30}vw`,
    '--duration':`${1.55+Math.random()*.74}s`,
    '--spin':`${-620+Math.random()*1240}deg`,
    '--color':['#efc579','#bc695f','#83a690','#dca0ae','#87abc9'][Math.floor(Math.random()*5)],
  } as CSSProperties)),
}));

export default function EndingLetter({preview=false}:{preview?:boolean}){
  const dialog=useRef<HTMLDialogElement>(null);
  const celebrationDialog=useRef<HTMLDialogElement>(null);
  const celebrationTimer=useRef<number|undefined>(undefined);
  const [open,setOpen]=useState(false);
  const [celebrating,setCelebrating]=useState(false);
  const [unsealed,setUnsealed]=useState(false);
  const [fullyShown,setFullyShown]=useState(false);

  function skipPlayback(){
    window.clearTimeout(celebrationTimer.current);
    setCelebrating(false);
    setOpen(true);
    setUnsealed(true);
    setFullyShown(true);
  }

  function unseal(){
    setUnsealed(true);
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)setFullyShown(true);
  }

  useEffect(()=>{
    let started=false;
    const finish=()=>{
      if(started)return;
      started=true;
      setCelebrating(true);
      celebrationTimer.current=window.setTimeout(()=>{
        setCelebrating(false);
        setOpen(true);
      },2350);
    };
    if(preview){
      document.title='云间寻小羊 · 通关寄语预览';
      finish();
      return ()=>window.clearTimeout(celebrationTimer.current);
    }
    window.addEventListener(challengeCompletedEvent,finish);
    return ()=>{window.removeEventListener(challengeCompletedEvent,finish);window.clearTimeout(celebrationTimer.current)};
  },[preview]);
  useEffect(()=>{
    const element=dialog.current;
    if(open&&element&&!element.open)element.showModal();
  },[open]);
  useEffect(()=>{
    const element=celebrationDialog.current;
    if(celebrating&&element&&!element.open)element.showModal();
  },[celebrating]);
  if(!open)return celebrating?<dialog ref={celebrationDialog} className="ending-celebration"
    aria-labelledby="ending-congratulations" onCancel={event=>event.preventDefault()}>
      <p id="ending-congratulations">恭喜你，成功通关啦！</p>
      <button className="ending-skip" type="button" onClick={skipPlayback}>跳过动画 →</button>
      <div className="ending-confetti" aria-hidden="true">
        {confettiPaths.map(({direction,ribbons})=><div key={direction}
          className={direction===1?'ending-confetti-launch ending-confetti-left':'ending-confetti-launch ending-confetti-right'}
          style={{'--direction':direction} as CSSProperties}>
          <span className="ending-confetti-popper"/>
          {ribbons.map((style,index)=><i key={index} style={style}/>)}
        </div>)}
      </div>
  </dialog>:null;
  return <dialog ref={dialog} className="ending-letter" aria-labelledby="ending-letter-title"
    onClose={()=>{setOpen(false);setUnsealed(false);setFullyShown(false)}}>
    {!fullyShown&&<div className="ending-skip-row">
      <button className="ending-skip" type="button" onClick={skipPlayback}>跳过动画 →</button>
    </div>}
    <div className={`ending-stage${unsealed?' ending-unsealed':''}${fullyShown?' ending-instant':''}`}>
      <div className="ending-envelope">
        <div className="ending-envelope-folds" aria-hidden="true"/>
        <div className="ending-flap" aria-hidden="true"/>
        <button type="button" className="ending-seal" aria-label="点击火漆印，打开信封"
          disabled={unsealed} onClick={unseal}>
          <svg className="ending-oracle-sheep" viewBox="0 0 48 48" fill="none" aria-hidden="true">
            <path d="M24 42L24 19M24 22C16 22 9 16 9 7M24 22C32 22 39 16 39 7M17 29Q24 33 31 29"
              stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        {!unsealed&&<p className="ending-envelope-hint">点击火漆印，打开信封</p>}
      </div>
      <article className="ending-paper">
        <div className="ending-paper-ornaments" aria-hidden="true">
          {[0,1,2,3].map(corner=><svg key={corner} viewBox="0 0 48 48" fill="currentColor">
            <path transform="translate(0 48) scale(1 -1)"
              d="M1 1C5 1 8 7 7 11C13 12 15 17 11 20C8 23 4 21 4 18C4 16 6 15 8 16C6 17 7 19 9 18C10 17 9 15 7 15C4 15 3 19 5 22L7 24C3 27 6 32 10 30C12 29 12 27 10 27C11 28 9 29 8 28C6 26 9 23 12 24C14 24 15 25 16 26C21 22 26 25 26 30C26 32 25 34 23 35C27 38 24 42 21 40C19 39 20 37 21 38C20 40 23 40 23 38C23 35 19 35 18 38C16 42 20 45 24 42C26 44 29 43 30 42C27 40 29 36 32 36C36 34 39 37 39 41C43 41 47 44 48 47H1Z"/>
          </svg>)}
        </div>
        <h1 id="ending-letter-title" className="ending-line">来自开发者的寄语～</h1>
        <div className="ending-ruled">
          {paragraphs.map((characters,paragraphIndex)=>{
            const previousCharacters=paragraphs.slice(0,paragraphIndex)
              .reduce((count,paragraph)=>count+paragraph.length,0);
            const start=textStart+previousCharacters*characterInterval+paragraphIndex*paragraphPause;
            return <p key={paragraphIndex} className={paragraphIndex===paragraphs.length-1?'ending-blessing':undefined}>
              {characters.map((character,index)=><span key={index} className="ending-character"
                onAnimationEnd={paragraphIndex===paragraphs.length-1&&index===characters.length-1
                  ?()=>setFullyShown(true):undefined}
                style={{animationDelay:`${start+index*characterInterval}ms`}}>{character}</span>)}
            </p>;
          })}
        </div>
      </article>
    </div>
    <div className="ending-actions" aria-hidden={!unsealed}
      style={{'--ending-last-character-start':`${lastCharacterStart}ms`} as CSSProperties}>
      <button type="button" onClick={()=>location.assign('?tab=worlds')}>返回羊羊世界</button>
    </div>
  </dialog>;
}
