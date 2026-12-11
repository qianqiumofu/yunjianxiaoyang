import RoundClose from './RoundClose';
import {useEffect,useId,useRef,useState} from 'react';
import {motifOffsets,patternStickers as patterns} from './patternStickers';
import {sheepGuideTitle} from './worldProgress';

type Pattern=(typeof patterns)[number];

function answerLabel(pattern:Pattern){
  const [category,variant]=pattern.name.split('·');
  return category==='云纹'&&variant?variant:category;
}

function shuffled<T>(items:readonly T[]){
  const result=[...items];
  for(let i=result.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [result[i],result[j]]=[result[j],result[i]];
  }
  return result;
}

function makeQuestion(learned:string[],previous?:Pattern){
  const pool=patterns.filter(pattern=>pattern.id!==previous?.id);
  const unlearned=pool.filter(pattern=>!learned.includes(pattern.id));
  const answer=shuffled(unlearned.length?unlearned:pool)[0];
  const other=shuffled(patterns.filter(pattern=>pattern.parent!==answer.parent));
  const unique=new Map(other.map(pattern=>[answerLabel(pattern),pattern]));
  const distractors=[...unique.values()].slice(0,2);
  return {answer,options:shuffled([answer,...distractors])};
}

export default function PatternQuiz({learned,onLearn,onExplore}:{learned:string[];onLearn:(id:string)=>void;onExplore:()=>void}){
  const dialog=useRef<HTMLDialogElement>(null);
  const titleId=useId();
  const [question,setQuestion]=useState<ReturnType<typeof makeQuestion>|null>(null);
  const [picked,setPicked]=useState<string|null>(null);
  const [showCompletion,setShowCompletion]=useState(false);
  const correct=question!==null&&picked===question.answer.id;
  const allLearned=patterns.every(pattern=>learned.includes(pattern.id));
  const [imageX,imageY]=motifOffsets[question?.answer.id??'']??[0,0];

  function next(previous?:Pattern){
    setPicked(null);
    setQuestion(makeQuestion(learned,previous));
  }

  useEffect(()=>{
    if((question||showCompletion)&&!dialog.current?.open)dialog.current?.showModal();
  },[question,showCompletion]);

  return <>
    <button className="pattern-quiz-trigger" type="button" aria-haspopup="dialog" onClick={()=>allLearned?setShowCompletion(true):next()}>纹样小问答</button>
    <dialog ref={dialog} className="pattern-card pattern-quiz" aria-labelledby={titleId}
      onClose={()=>{setQuestion(null);setShowCompletion(false)}} onClick={event=>{if(event.target===event.currentTarget)event.currentTarget.close()}}>
      {showCompletion?<div className="pattern-card-content">
        <RoundClose type="button" className="pattern-card-close" aria-label="关闭闯关提示" onClick={()=>dialog.current?.close()}/>
        <h3 id={titleId} role="status">你已经熟悉了所有纹样，开始探索闯关吧！</h3>
        <button className="portal-cta onward-button" type="button" onClick={()=>{dialog.current?.close();onExplore()}}>前往{sheepGuideTitle} →</button>
      </div>:question&&<div className="pattern-card-content">
        <RoundClose type="button" className="pattern-card-close" aria-label="关闭纹样问答" onClick={()=>dialog.current?.close()}/>
        <h3 id={titleId}>这是什么纹样？</h3>
        <img className="pattern-quiz-image" src={question.answer.image} alt="待识别的纹样"
          style={{transform:`translate(${imageX}%, ${imageY}%)`}}/>
        <div className="pattern-quiz-options" role="group" aria-label="纹样名称选项">
          {question.options.map(option=><button key={option.id} type="button"
            disabled={correct||picked===option.id}
            onClick={()=>{
              setPicked(option.id);
              if(option.id===question.answer.id){
                onLearn(option.id);
                if(patterns.every(pattern=>pattern.id===option.id||learned.includes(pattern.id))){
                  setShowCompletion(true);
                }
              }
            }}>{answerLabel(option)}</button>)}
        </div>
        <p className="pattern-quiz-result" role="status">{picked&&(correct?<span className="pattern-quiz-correct">答对了！</span>:'再仔细看看，可以选另一个答案。')}</p>
        {correct&&<button className="portal-cta" type="button" onClick={()=>next(question.answer)}>下一题</button>}
      </div>}
    </dialog>
  </>;
}
