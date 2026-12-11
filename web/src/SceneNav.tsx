import {prefetchSceneSheep} from './sceneSheepImages';
import {worlds} from './worldProgress';
import './scene-nav.css';

export default function SceneNav({current}:{current:string}){
  return <nav className="scene-nav" aria-label="场景切换">
    {worlds.map(([id,title])=>{
      const active=current===id;
      const prefetch=()=>prefetchSceneSheep(id);
      return <a key={id} href={`?scene=${id}`} className={active?'active':undefined}
        aria-current={active?'page':undefined} onPointerEnter={prefetch} onPointerDown={prefetch} onFocus={prefetch}>
        {title}
      </a>;
    })}
  </nav>;
}
