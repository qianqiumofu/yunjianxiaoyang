import type {SceneCloseup} from '../SceneCloseups';
import CatalogFlock from '../landscape/CatalogFlock';
import type {SheepReaction} from '../landscape/WalkingSheep';
import {bronzeSheepNavigation} from '../landscape/worldSheepNavigation';
import {useEffect,useMemo,useRef,useState} from 'react';
import * as T from 'three';
import SceneStudy from '../scenes/SceneStudy';
import {Chimes,Ding,Gu} from './BronzeRelics';
import BronzeWeather from './BronzeWeather';
import BronzeGround from './BronzeGround';
import catalog from '../catalog.json';
import {sheepArt} from '../DiscoverCarousel';
import RoundClose from '../RoundClose';
import './bronze-story.css';

const chimePosition:[number,number,number]=[2.5,.04,-2.55];
const chimeCooldown=3000;
const stories={
  r0:'钟声一响，我就想起了制作我的工匠。你看我肩上的三只卷角羊首：工匠先铸好尊身，留出孔道，再把羊首铸到肩上。三只羊首看起来像是从我的肩上长出来的一样。',
  r1:'我把一小段话藏在鼎的内壁。上面刻着「作父丁。羊。」父丁是这件鼎祭祀的祖先，而「羊」是族名。你看，我把两件事都记在了肚子里。',
  r2:'听见钟声，我就想把背上的灯点起来。我的羊背是一只可以打开的灯盘，肚子里能盛油脂。古人把灯炷放进灯盘，点亮以后，我这只铜羊就能陪他们度过长夜。',
};
type StoryId=keyof typeof stories;
const storyIds=Object.keys(stories) as StoryId[];
const bronzeRelics=catalog.filter(relic=>storyIds.includes(relic.id as StoryId));

const snowDrifts=[
  {at:[-3.65,-3.84],size:[1.51,.115,.92],angle:.25},
  {at:[.10,-4.40],size:[1.62,.10,.68],angle:-.12},
  {at:[4.04,-2.37],size:[1.10,.105,1.32],angle:.38},
  {at:[-4.35,1.19],size:[.67,.085,1.65],angle:-.15},
  {at:[3.97,3.47],size:[.97,.11,1.18],angle:-.23},
  {at:[-2.45,4.43],size:[1.29,.085,.65],angle:.10},
] as const;

function GroundSnow(){
  const shapes=useMemo(()=>snowDrifts.map((_,variant)=>{
    const shape=new T.SphereGeometry(1,48,16);
    const positions=shape.attributes.position;
    for(let i=0;i<positions.count;i++){
      const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i);
      const angle=Math.atan2(z,x),radius=Math.hypot(x,z);
      const lobes=1+radius*(.21*Math.sin(3*angle+variant)+.10*Math.cos(5*angle-variant));
      positions.setXYZ(i,x*lobes,y*(1+.18*x-.16*z),z*lobes);
    }
    shape.computeVertexNormals();
    return shape;
  }),[]);
  useEffect(()=>()=>shapes.forEach(shape=>shape.dispose()),[shapes]);

  return <group name="GroundSnow">
    {snowDrifts.map(({at:[x,z],size:[width,height,depth],angle},i)=>
      <mesh key={i} geometry={shapes[i]} position={[x,.034,z]}
        rotation-y={angle} scale={[width,height,depth]} receiveShadow>
        <meshStandardMaterial color={i%3?'#edf3f0':'#e5eeeb'} roughness={1}/>
      </mesh>)}
  </group>;
}

function Block({at,size,color}:{at:[number,number,number];size:[number,number,number];color:string}){return <mesh position={at} castShadow receiveShadow><boxGeometry args={size}/><meshStandardMaterial color={color} roughness={.93}/></mesh>}
function Plinth({width=2,depth=1.8,height=.25}:{width?:number;depth?:number;height?:number}){return <group><Block at={[0,height/2,0]} size={[width,height,depth]} color="#8a9b85"/><Block at={[0,height+.035,0]} size={[width+.04,.07,depth+.04]} color="#edf3f0"/></group>}
function Ground(){return <group name="SnowSquareIsland">
  <Block at={[0,-1.58,0]} size={[11,.65,11]} color="#688471"/><Block at={[0,-.94,0]} size={[11,.63,11]} color="#d5d5bf"/><Block at={[0,-.37,0]} size={[11,.51,11]} color="#72917b"/><Block at={[0,-.07,0]} size={[11,.09,11]} color="#dce7e1"/>
  <BronzeGround/>
  <GroundSnow/>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,-1.93,0]} receiveShadow><planeGeometry args={[150,150]}/><shadowMaterial opacity={.1}/></mesh>
  </group>}

function WinterTufts(){return <group>{[[-4.6,-1],[-4.2,3.7],[4.6,1.5],[4.2,-3.7],[-.3,-4.6],[2.8,4.7],[-2.5,4.8]].map(([x,z],i)=><group key={i} position={[x,.04,z]}>{Array.from({length:7},(_,j)=><mesh key={j} position={[(j-3)*.05,.17,Math.sin(j)*.1]} rotation={[Math.sin(j)*.25,0,(j-3)*.13]}><cylinderGeometry args={[.009,.017,.37+j%3*.07,5]}/><meshStandardMaterial color="#bcad86" roughness={1}/></mesh>)}</group>)}</group>}
function World({motion,reaction,onStrike}:{motion:boolean;reaction?:SheepReaction;onStrike:(offset:number)=>void}){return <>
  <Ground/>
  <group position={[-2.35,.04,-2.1]}><Plinth width={4.1} depth={3.3} height={.43}/><group position={[0,.5,0]}><Ding/></group>
    {[0,1,2].map(i=><group key={i} position={[0,.04+i*.12,2.2-i*.27]}><Block at={[0,0,0]} size={[2.3,.12,.32]} color="#96a58f"/><Block at={[0,.075,0]} size={[2.32,.035,.30]} color="#eaf1eb"/></group>)}
  </group>
  <group position={chimePosition}><Plinth width={4.1} depth={1.35} height={.2}/><group position={[0,.27,0]}><Chimes motion={motion} onStrike={onStrike}/></group></group>
  <group position={[.35,.04,-3.55]}><Plinth width={.9} depth={.85} height={.3}/><group position={[0,.37,0]} scale={.65}><Gu/></group></group>
  <group position={[-3.45,.04,2.45]}><Plinth width={2} depth={1.8}/><group position={[0,.32,0]}><Ding small/></group></group>
  <group position={[3.25,.04,2.4]}><Plinth width={1.55} depth={1.5}/><group position={[0,.32,0]}><Gu/></group></group>
  <WinterTufts/><BronzeWeather motion={motion}/>
  <CatalogFlock category="青铜器" navigation={bronzeSheepNavigation} halfWidth={5} motion={motion} scale={.832} reaction={reaction}/>

  </>}
const closeups:SceneCloseup[]=[{label:'三足鼎',target:[-2.35,1.45,-2.1],fit:[4.6,4.2]},{label:'编钟',target:[2.5,1.2,-2.55],fit:[5,4]},{label:'铜觚',target:[3.25,1.1,2.4],fit:[3.2,3.1]}];
export default function BronzeStudy(){
  const [cue,setCue]=useState<{target:SheepReaction['target'];until:number;id:StoryId;pending:boolean}>();
  const [speaker,setSpeaker]=useState<StoryId|null>(null);
  const previous=useRef<StoryId|undefined>(undefined);
  const lastStrike=useRef(-Infinity);
  const candidate=bronzeRelics.find(relic=>relic.id===cue?.id);
  const portrait=bronzeRelics.find(relic=>relic.id===speaker);

  function ringChime(offset:number){
    const now=performance.now();
    if(now-lastStrike.current<chimeCooldown)return;
    lastStrike.current=now;
    const choices=storyIds.filter(id=>id!==previous.current);
    const id=choices[Math.floor(Math.random()*choices.length)];
    previous.current=id;
    setSpeaker(null);
    setCue({id,target:[chimePosition[0]+offset,chimePosition[2]],until:now+2300,pending:true});
  }

  function tellStory(){
    if(!cue?.pending)return;
    setSpeaker(cue.id);
    setCue({...cue,pending:false});
  }

  const reaction=cue&&{
    target:cue.target,
    until:cue.until,
    story:cue.pending&&candidate?{id:cue.id,name:candidate.name,open:tellStory}:undefined,
  };
  const overlay=speaker&&portrait&&<aside className="bronze-story-card" aria-label={`${portrait.name}的故事`}>
    <div className="bronze-story-portrait"><img src={sheepArt(speaker)} alt="" draggable={false}/></div>
    <div className="bronze-story-copy" role="status">
      <h2>{portrait.name}</h2>
      <p>{stories[speaker]}</p>
    </div>
    <RoundClose aria-label="关闭羊羊故事" onClick={()=>setSpeaker(null)}/>
  </aside>;
  return <SceneStudy closeups={closeups} season="bronze" title="吉金古墟" eyebrow="THE BRONZE SANCTUARY / 01"
    description={'雪压鼎耳，钟声越过千年。\n在一方青绿里，等一场慢雪。'} details="三足鼎 / 编钟 / 铜觚 / 雪阶" overlay={overlay}>
    {motion=><World motion={motion} reaction={reaction} onStrike={ringChime}/>}
  </SceneStudy>;
}
