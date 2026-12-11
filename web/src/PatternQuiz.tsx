import RoundClose from './RoundClose';
import {useEffect,useId,useRef,useState} from 'react';
import {motifOffsets,patternStickers as patterns} from './patternStickers';

type Pattern=(typeof patterns)[number];
const categories=new Set(patterns.map(pattern=>pattern.parent));

function answerLabel(pattern:Pattern){
  return pattern.name.split('·')[0];
}

function recognizedCategories(learned:readonly string[]){
  return new Set(patterns.filter(pattern=>learned.includes(pattern.id)).map(pattern=>pattern.parent));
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
  const recognized=recognizedCategories(learned);
  const pool=patterns.filter(pattern=>pattern.id!==previous?.id);
  const unrecognized=pool.filter(pattern=>!recognized.has(pattern.parent));
  const unlearned=pool.filter(pattern=>!learned.includes(pattern.id));
  const practice=unlearned.length?unlearned:pool;
  const answer=shuffled(unrecognized.length?unrecognized:practice)[0];
  const other=shuffled(patterns.filter(pattern=>pattern.parent!==answer.parent));
  const unique=new Map(other.map(pattern=>[pattern.parent,pattern]));
  const distractors=[...unique.values()].slice(0,2);
  return {answer,options:shuffled([answer,...distractors])};
}

export default function PatternQuiz({learned,onLearn}:{learned:string[];onLearn:(id:string)=>void}){
  const dialog=useRef<HTMLDialogElement>(null);
  const titleId=useId();
  const [question,setQuestion]=useState<ReturnType<typeof makeQuestion>|null>(null);
  const [picked,setPicked]=useState<string|null>(null);
  const correct=question!==null&&picked===question.answer.id;
  const recognized=recognizedCategories(learned).size;
  const allLearned=recognized===categories.size;
  const [imageX,imageY]=motifOffsets[question?.answer.id??'']??[0,0];

  function next(previous?:Pattern){
    setPicked(null);
    setQuestion(makeQuestion(learned,previous));
  }

  useEffect(()=>{
    if(question&&!dialog.current?.open)dialog.current?.showModal();
  },[question]);

  return <>
    <button className="pattern-quiz-trigger" type="button" aria-haspopup="dialog" onClick={()=>next()}>纹样小问答</button>
    <dialog ref={dialog} className="pattern-card pattern-quiz" aria-labelledby={titleId}
      onClose={()=>setQuestion(null)} onClick={event=>{if(event.target===event.currentTarget)event.currentTarget.close()}}>
      {question&&<div className="pattern-card-content">
        <RoundClose type="button" className="pattern-card-close" aria-label="关闭纹样问答" onClick={()=>dialog.current?.close()}/>
        <div className="pattern-quiz-progress">
          <label htmlFor={`${titleId}-progress`}>纹样识别进度</label>
          <span aria-live="polite">{recognized} / {categories.size} 类</span>
          <progress id={`${titleId}-progress`} value={recognized} max={categories.size}/>
        </div>
        <h3 id={titleId}>这是什么纹样？</h3>
        <img className="pattern-quiz-image" src={question.answer.image} alt="待识别的纹样"
          style={{transform:`translate(${imageX}%, ${imageY}%)`}}/>
        <div className="pattern-quiz-options" role="group" aria-label="纹样名称选项">
          {question.options.map(option=><button key={option.id} type="button"
            disabled={correct||picked===option.id}
            onClick={()=>{
              setPicked(option.id);
              if(option.id===question.answer.id)onLearn(option.id);
            }}>{answerLabel(option)}</button>)}
        </div>
        <p className="pattern-quiz-result" role="status">{picked&&(correct?<span className="pattern-quiz-correct">答对了！</span>:'再仔细看看，可以选另一个答案。')}</p>
        {allLearned&&<p className="pattern-quiz-completion" role="status">你已经认识所有纹样啦，去探索其他区域吧</p>}
        {correct&&<button className="portal-cta" type="button" onClick={()=>next(question.answer)}>下一题</button>}
      </div>}
    </dialog>
  </>;
}
