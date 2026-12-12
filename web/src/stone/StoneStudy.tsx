import type {SceneCloseup} from '../SceneCloseups';
import {useContext,useEffect,useRef,useState} from 'react';
import {Vector3} from 'three';
import SheepStoryCard from '../SheepStoryCard';
import catalog from '../catalog.json';
import {WorldSheepContext} from '../worldSheepContext';
import type {RelicSheepId} from '../landscape/catalogSheepProfiles';
import type {SheepReaction,SheepStoryCue} from '../landscape/WalkingSheep';
import type {Point2} from '../landscape/config';
import MeadowStoneThrow,{type WaterImpact} from './MeadowStoneThrow';
import {stoneHearingRadius} from './stoneLanding';
import CatalogFlock from '../landscape/CatalogFlock';
import {stoneSheepNavigation} from '../landscape/worldSheepNavigation';
import MeadowWetland from './MeadowWetland';
import {GoldenGround,Wheat,SmoothRock} from './StoneDetails';
import Tree from './MeadowTree';
import {MeadowGrass} from './MeadowSurface';
import SceneStudy from '../scenes/SceneStudy';
import '../ceramic/ceramic.css';
// Adjacent foundation layers meet at their edges to avoid coplanar side faces.
function World({motion,speaker,onStory}:{
  motion:boolean;speaker:RelicSheepId|null;onStory:(id:RelicSheepId)=>void;
}){
  const sheep=useContext(WorldSheepContext)?.sheepObjects;
  const waterImpact=useRef<WaterImpact|null>(null);
  const previous=useRef<RelicSheepId|null>(null);
  const heard=useRef(new Set<RelicSheepId>());
  const [reaction,setReaction]=useState<SheepReaction>();
  const [prompt,setPrompt]=useState<{id:RelicSheepId}>();
  useEffect(()=>{
    if(!prompt)return;
    const timer=window.setTimeout(()=>setPrompt(undefined),8000);
    return ()=>window.clearTimeout(timer);
  },[prompt]);

  function landed(point:Point2,water:boolean){
    const radius=water?undefined:stoneHearingRadius;
    setReaction({target:point,until:performance.now()+1350,radius});
    const location=new Vector3();
    const nearby=[...(sheep??[])].filter(([,sheep])=>{
      const {x,z}=sheep.object.getWorldPosition(location);
      return radius===undefined||Math.hypot(x-point[0],z-point[1])<=radius;
    });
    const alternatives=nearby.filter(([id])=>id!==previous.current);
    const eligible=alternatives.length?alternatives:nearby;
    const unheard=eligible.filter(([id])=>!heard.current.has(id));
    const pool=unheard.length?unheard:eligible;
    const id=pool[Math.floor(Math.random()*pool.length)]?.[0];
    if(id)previous.current=id;
    setPrompt(id?{id}:undefined);
  }

  const relic=catalog.find(item=>item.id===prompt?.id);
  const storyCue:SheepStoryCue|undefined=prompt&&relic?{id:prompt.id,name:relic.name,open:()=>{
    heard.current.add(prompt.id);
    setPrompt(undefined);
    onStory(prompt.id);
  }}:undefined;
  return <><group><mesh position={[0,-1.6125,0]} receiveShadow><boxGeometry args={[11,.625,11]}/><meshStandardMaterial color="#a58a66" roughness={1}/></mesh><mesh position={[0,-.8225,0]} receiveShadow><boxGeometry args={[11,.955,11]}/><meshStandardMaterial color="#dbc08d" roughness={1}/></mesh><mesh position={[0,-.1805,0]} receiveShadow><boxGeometry args={[11,.329,11]}/><meshStandardMaterial color="#b8ac58" roughness={1}/></mesh><GoldenGround/><MeadowWetland motion={motion} waterImpact={waterImpact}/><MeadowStoneThrow waterImpact={waterImpact} onImpact={landed}/><MeadowGrass/><Wheat motion={motion}/><SmoothRock greenPatches variant={0} position={[2.6,.7,-2.6]} scale={[1.65,1.15,1.2]}/><SmoothRock variant={1} position={[3.6,.4,-1.9]} scale={[.9,.7,.85]}/><SmoothRock variant={2} position={[-3.1,.45,2.6]} scale={[1.15,.75,.9]}/><SmoothRock variant={3} position={[3.6,.28,2.8]} scale={[.8,.45,.65]}/><Tree motion={motion} position={[2.8,.012,-3.8]} scale={1.1}/><Tree motion={motion} variant={1} position={[-3.7,0,-3.3]} scale={.6} small/><Tree motion={motion} variant={2} position={[4.2,0,-3.5]} scale={.48}/><CatalogFlock speedMultiplier={.8} category="雕塑" navigation={stoneSheepNavigation} halfWidth={5} motion={motion} scale={.767} reaction={reaction} storyCue={speaker?undefined:storyCue}/></group><mesh rotation={[-Math.PI/2,0,0]} position={[0,-2.3,0]} receiveShadow><planeGeometry args={[200,200]}/><shadowMaterial transparent opacity={.09}/></mesh></>}
const closeups:SceneCloseup[]=[{label:'湿地',target:[-1.15,.2,-.65],fit:[6.6,6.8]},{label:'圆石',target:[2.8,1,-2.6],fit:[4.8,4.4]},{label:'金麦',target:[1.6,.5,4.78],fit:[4.8,3.7]}];
export default function StoneStudy(){
  const [speaker,setSpeaker]=useState<RelicSheepId|null>(null);
  const narrator=catalog.find(relic=>relic.id===speaker);
  const overlay=speaker&&narrator&&<SheepStoryCard id={speaker} name={narrator.name} onClose={()=>setSpeaker(null)}/>;
  return <SceneStudy closeups={closeups} season="stone" title="朴石郊原" eyebrow="THE QUIET MEADOW / 05" description={'暖草拥着圆石，树影轻轻铺开。\n在软软的郊原，慢一点也很好。'} details="圆石 / 湿地 / 伞树 / 金麦" overlay={overlay}>{motion=><World motion={motion} speaker={speaker} onStory={setSpeaker}/>}</SceneStudy>;
}
