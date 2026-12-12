import {sceneOverviewRise} from '../scenes/sceneOverview';
import SheepFocusCamera from '../SheepFocusCamera';
import SceneCloseups,{type SceneCloseup} from '../SceneCloseups';
import WorldFirstFrame from '../WorldFirstFrame';
import {outline,borderStones,jadeMarkers,jadeRocks,jadeTrees,jadeShrubs,jadeGrassClumps} from './jadeLayout';
import CatalogFlock from '../landscape/CatalogFlock';
import type {RelicSheepId} from '../landscape/catalogSheepProfiles';
import type {SheepStop,SheepStoryCue} from '../landscape/WalkingSheep';
import GoldenStoryLeaf from './GoldenStoryLeaf';
import SheepStoryCard from '../SheepStoryCard';
import {WorldSheepContext} from '../worldSheepContext';
import catalog from '../catalog.json';
import {jadeSheepNavigation,jadeTerrainHeight as height} from '../landscape/worldSheepNavigation';
import RoundClose from '../RoundClose';
import SceneHeader from '../SceneHeader';
import FixedBackdrop from '../FixedBackdrop';
import JadeBackdrop from './JadeBackdrop';
import SceneLeaves from './SceneLeaves';
import {useContext,useMemo,useEffect,useLayoutEffect,useRef,useState} from 'react';
import {Canvas,useThree} from '@react-three/fiber';
import {OrbitControls} from '@react-three/drei';
import * as T from 'three';
import GreenTree from '../landscape/GreenTree';
import MapleTree from './MapleTree';
import {DetailedBi as Bi,DetailedCong as Cong,TracedMarker as Marker} from './JadeRelics';
import PlantInstances,{type PlantPart} from '../landscape/PlantInstances';
import {random} from '../landscape/layout';
import '../ceramic/ceramic.css';
const world=(u:number,v:number):[number,number]=>[v,-u];
function surfaceTexture(){const canvas=document.createElement('canvas');canvas.width=canvas.height=512;const ctx=canvas.getContext('2d')!,im=ctx.createImageData(512,512);for(let y=0;y<512;y++)for(let x=0;x<512;x++){const n=random(x+y*512),b=.5+.2*Math.sin(x*.018+y*.01)+.16*Math.cos(y*.026-x*.009),c=new T.Color('#bca546').lerp(new T.Color('#e0bd58'),b);c.convertLinearToSRGB();const k=.88+n*.23;const i=(y*512+x)*4;im.data[i]=c.r*255*k;im.data[i+1]=c.g*255*k;im.data[i+2]=c.b*255*k;im.data[i+3]=255}ctx.putImageData(im,0,0);const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t}
function Ground(){const data=useMemo(()=>{const shape=new T.Shape();for(let i=0;i<=128;i++){const [u,v]=outline(i/128*Math.PI*2);i?shape.lineTo(u,-v):shape.moveTo(u,-v)}const p:number[]=[],uv:number[]=[],ix:number[]=[];for(let j=0;j<=36;j++)for(let i=0;i<=128;i++){const [u,v]=outline(i/128*Math.PI*2,j/36);p.push(u,height(u,v),v);uv.push((u+4.5)/9,(v+4.1)/8.2);if(j<36&&i<128){const a=j*129+i;ix.push(a,a+129,a+1,a+1,a+129,a+130)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();const rp:number[]=[],ri:number[]=[];for(let i=0;i<=128;i++){const [u,v]=outline(i/128*Math.PI*2);rp.push(u,-.025,v,u,height(u,v),v);if(i<128){const a=i*2;ri.push(a,a+1,a+2,a+1,a+3,a+2)}}const rim=new T.BufferGeometry();rim.setAttribute("position",new T.Float32BufferAttribute(rp,3));rim.setIndex(ri);rim.computeVertexNormals();return {shape,g,rim,texture:surfaceTexture()}},[]);return <group rotation={[0,Math.PI/4,0]}>{[{y:-1.65,h:.49,c:'#967345'},{y:-1.16,h:.48,c:'#d8bc85'},{y:-.68,h:.66,c:'#b88c4b'}].map((l,i)=><mesh key={i} position={[0,l.y,0]} rotation={[-Math.PI/2,0,0]} receiveShadow><extrudeGeometry args={[data.shape,{depth:l.h,bevelEnabled:false,steps:1,curveSegments:1}]}/><meshStandardMaterial color={l.c} roughness={1} bumpMap={data.texture} bumpScale={.035}/></mesh>)}<mesh geometry={data.rim} receiveShadow><meshStandardMaterial color="#b6a04b" roughness={1} side={T.DoubleSide}/></mesh><mesh geometry={data.g} receiveShadow><meshStandardMaterial map={data.texture} bumpMap={data.texture} bumpScale={.028} roughness={.98} side={T.DoubleSide}/></mesh></group>}
function Rock({u,v,size=[.5,.3,.45]}:{u:number;v:number;size?:[number,number,number]}){const [x,z]=world(u,v);return <mesh position={[x,height(u,v)+size[1]*.35,z]} scale={size} castShadow receiveShadow rotation={[.1,u,0]}><dodecahedronGeometry args={[1,0]}/><meshStandardMaterial color="#c7b68b" roughness={.97} flatShading/></mesh>}
function Plants(){const leaf=useMemo(()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.025,0,0,.025,0,0,.015,.2,.035,0,.4,.07],3));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();return g},[]);const items=useMemo(()=>{const a:PlantPart[]=[];jadeGrassClumps().forEach(([u,v],k)=>{const pair=k>=8&&k<38?Math.floor((k-8)/2):k,clump=[.65,1.05,.8,1.3,.9,1.15][pair%6];for(let i=0;i<Math.round((k<8?28:34)*clump);i++){const angle=i*2.399,rad=Math.sqrt(random(k*91+i))*(k<8?.19:.17)*Math.sqrt(clump),du=Math.cos(angle)*rad,dv=Math.sin(angle)*rad,[x,z]=world(u+du,v+dv);a.push({position:new T.Vector3(x,height(u+du,v+dv),z),quaternion:new T.Quaternion().setFromEuler(new T.Euler(.14+random(i+k)*.30,angle,(random(i+51)-.5)*.65)),scale:new T.Vector3((k<8?1.05:1.02)*Math.sqrt(clump),((k<8?.55:.46)+random(i+k*7)*(k<8?.45:.34))*clump,1),color:['#c3a447','#b9a04a','#dfbb60'][i%3]})}});return a},[]);return <group>{jadeTrees.map(([u,v,h,spread],i)=>{const [x,z]=world(u,v);return <MapleTree key={i} position={[x,height(u,v),z]} height={h} spread={spread} crownScale={i===0?1.2:.85} seed={57+i}/>})}{jadeShrubs.map(([u,v],i)=>{const p=world(u,v);return <GreenTree key={'s'+i} config={{id:'shrub'+i,position:p,height:.3,spread:.65,seed:17+i,leaves:220,colors:['#ad7634','#c19143','#92984a'],bark:'#84733c'}} groundY={height(u,v)}/>})}<PlantInstances geometry={leaf} items={items}/></group>}
function World({stop,heard,storyCue,storyOpen,onArrive}:{
  stop:SheepStop;heard:ReadonlySet<RelicSheepId>;storyCue?:SheepStoryCue;storyOpen:boolean;
  onArrive:(id:RelicSheepId)=>void;
}){
 return <>
  <GoldenStoryLeaf enabled={!storyCue&&!storyOpen} stop={stop} heard={heard} onArrive={onArrive}/>
  <SceneLeaves/><Ground/>
  <CatalogFlock speedMultiplier={.8} category="玉石器" navigation={jadeSheepNavigation} halfWidth={6} scale={.52} stop={stop} storyCue={storyCue}/><Bi/><Cong/>{jadeMarkers.map(([u,v,h],i)=><Marker key={i} u={u} v={v} h={h} index={i}/>)}<Plants/>{jadeRocks.map(([u,v,w,h],i)=><Rock key={i} u={u} v={v} size={[w,h,w*.7]}/>)}{borderStones().map((s,i)=><Rock key={'rim'+i} u={s.u} v={s.v} size={[s.r,s.h,s.r*.8]}/>)}<mesh rotation={[-Math.PI/2,0,0]} position={[0,-1.68,0]} receiveShadow><planeGeometry args={[200,200]}/><shadowMaterial opacity={.13}/></mesh></>}
function jadeCloseup(label:string,u:number,v:number,lift:number,fit:SceneCloseup['fit']):SceneCloseup{
  const [x,z]=world(u,v);
  return {label,target:[x,height(u,v)+lift,z],fit};
}
const jadeCloseups=[
  jadeCloseup('玉环',-2.25,-1.9,1.6,[5,5]),
  jadeCloseup('白琮',2.45,-1.85,.65,[3.6,3.6]),
  jadeCloseup('枫树',jadeTrees[0][0],jadeTrees[0][1],1.6,[5.8,5.3]),
];

function Camera({reset,view}:{reset:number;view:SceneCloseup|null}){
  const {camera,size,controls}=useThree();
  useLayoutEffect(()=>{
    const c=camera as T.OrthographicCamera;
    const orbit=controls as {target:T.Vector3;update:()=>void}|null;
    const target=new T.Vector3(...(view?.target??[0,.65,0]));
    const [width,height]=view?.fit??[14.7,13];
    c.position.copy(target).add(new T.Vector3(17,view?10:sceneOverviewRise,0));
    c.lookAt(target);
    c.zoom=Math.min(size.width/width,size.height/height);
    c.updateProjectionMatrix();
    orbit?.target.copy(target);
    orbit?.update();
  },[reset,view,size,camera,controls]);
  return <><SheepFocusCamera/><WorldFirstFrame ready={Boolean(controls)&&size.width>0&&size.height>0}/></>;
}

export default function JadeStudy(){
  const setStoryFocus=useContext(WorldSheepContext)?.setStoryFocus;
  const stop=useRef<RelicSheepId|null>(null);
  const heard=useRef(new Set<RelicSheepId>());
  const [waiting,setWaiting]=useState<RelicSheepId|null>(null);
  const [speaker,setSpeaker]=useState<RelicSheepId|null>(null);
  useEffect(()=>{
    if(!waiting)return;
    const timer=window.setTimeout(()=>{
      stop.current=null;
      setStoryFocus?.(null);
      setWaiting(null);
    },8000);
    return ()=>window.clearTimeout(timer);
  },[setStoryFocus,waiting]);
  const narrator=catalog.find(relic=>relic.id===speaker);
  const waitingSheep=catalog.find(relic=>relic.id===waiting);
  const storyCue=waiting&&waitingSheep?{id:waiting,name:waitingSheep.name,open:()=>{
    heard.current.add(waiting);
    stop.current=null;
    setWaiting(null);
    setSpeaker(waiting);
  }}:undefined;
  const [reset,setReset]=useState(0),[view,setView]=useState<SceneCloseup|null>(null),[reference,setReference]=useState(false);useEffect(()=>{document.title='云间寻小羊 · 玉环牧场'},[]);return <div className="ceramic-study season-jade"><SceneHeader current="jade"/><main className="creek-main"><Canvas orthographic shadows dpr={[1,1.5]} camera={{position:[17,sceneOverviewRise+.65,0],zoom:60,near:.1,far:100}} gl={{antialias:true,stencil:true,toneMapping:T.ACESFilmicToneMapping,toneMappingExposure:1.05}}><color attach="background" args={['#faf0dc']}/><ambientLight intensity={.85}/><hemisphereLight args={['#fff0cf','#9b8d55',1]}/><directionalLight position={[-4,10,6]} intensity={1.7} color="#ffe1a6" castShadow shadow-mapSize={[2048,2048]} shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={9} shadow-camera-bottom={-9} shadow-normalBias={.012} shadow-radius={5}/><FixedBackdrop azimuth={Math.PI/2} polar={Math.atan2(17,10)} target={[0,.65,0]}><JadeBackdrop/></FixedBackdrop><World stop={stop} heard={heard.current} storyCue={storyCue} storyOpen={speaker!==null} onArrive={id=>{setStoryFocus?.(id);setWaiting(id)}}/><OrbitControls makeDefault enablePan={false} minPolarAngle={.25} maxPolarAngle={1.38} minAzimuthAngle={Math.PI/2-Math.PI/3} maxAzimuthAngle={Math.PI/2+Math.PI/3} minZoom={25} maxZoom={210}/><Camera reset={reset} view={view}/></Canvas><div className="creek-title"><span>THE JADE RING MEADOW / 02</span><h1>玉环牧场</h1><p>秋草铺金，温玉藏光。<br/>在一方古意里，慢慢看。</p><i>暖秋 · 玉境</i></div><SceneCloseups label="近看牧场" views={jadeCloseups} selected={view} onSelect={next=>{setView(next);setReset(n=>n+1)}}/><div className="creek-bottom"><div>玉璧 / 白琮 / 秋树 / 草坡</div><div className="creek-controls"><button onClick={()=>setReference(true)}>对照原图</button><button onClick={()=>{setView(null);setReset(n=>n+1)}}>复位视角 ↺</button></div></div><div className="creek-help">接住金色枫叶听故事 · 点击枫树唤起叶雨 · 点击羊羊对话 · 拖动羊羊移动 · 拖动空白处环顾 · 滚轮缩放</div>{speaker&&narrator&&<SheepStoryCard id={speaker} name={narrator.name} onClose={()=>{setStoryFocus?.(null);setSpeaker(null)}}/>}
    {reference&&<div className="creek-reference-backdrop" onClick={()=>setReference(false)}><section className="creek-reference"><RoundClose onClick={()=>setReference(false)}/><img src="./references/jade-reference.png?v=foundation-approved-20261117" alt="玉环牧场秋草玉环原图"/></section></div>}</main><footer className="creek-footer"><span>玉环牧场 · 玉石器组</span><span>一方小境，一段珍藏</span></footer></div>}
