import {sheepArt} from './DiscoverCarousel';
import RoundClose from './RoundClose';
import {sheepStories} from './sheepStories';
import type {RelicSheepId} from './landscape/catalogSheepProfiles';
import './bronze/bronze-story.css';

export default function SheepStoryCard({id,name,onClose}:{id:RelicSheepId;name:string;onClose:()=>void}){
  return <aside className="bronze-story-card" aria-label={`${name}的故事`}>
    <div className="bronze-story-portrait"><img src={sheepArt(id)} alt="" draggable={false}/></div>
    <div className="bronze-story-copy" role="status">
      <h2>{name}</h2>
      <p>{sheepStories[id]}</p>
    </div>
    <RoundClose aria-label="关闭羊羊故事" onClick={onClose}/>
  </aside>;
}
