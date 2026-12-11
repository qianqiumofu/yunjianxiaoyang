import InteractionMarker from '../InteractionMarker';
import {useEffect,useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import * as T from 'three';

const patina='#688c79',edge='#a5ac7d',snow='#f1f5f3';
function Metal({color=patina}:{color?:string}){return <meshStandardMaterial color={color} metalness={.48} roughness={.63}/>}
function Tube({points,r=.035,color=edge}:{points:[number,number,number][];r?:number;color?:string}){
  const g=useMemo(()=>new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),32,r,7,false),[points,r]);
  useEffect(()=>()=>g.dispose(),[g]);
  return <mesh geometry={g} castShadow><Metal color={color}/></mesh>;
}
function Ring({radius,y,thickness=.045,color=edge}:{radius:number;y:number;thickness?:number;color?:string}){return <mesh position={[0,y,0]} rotation={[Math.PI/2,0,0]} castShadow><torusGeometry args={[radius,thickness,8,64]}/><Metal color={color}/></mesh>}
function SnowRing({radius,y,thickness=.1}:{radius:number;y:number;thickness?:number}){return <mesh position={[0,y,0]} rotation={[Math.PI/2,0,0]} scale={[1,1,.55]} receiveShadow><torusGeometry args={[radius,thickness,10,64]}/><meshStandardMaterial color={snow} roughness={1}/></mesh>}
function Bowl({radius,height}:{radius:number;height:number}){
  const g=useMemo(()=>{
    const outer=[[0,.05],[.12,.05],[.59,.07],[.75,.12],[.86,.22],[.91,.36],[.95,.55],[1,.9],[1,1]]
      .map(([r,y])=>new T.Vector2(r,y));
    const inner=new T.Path().moveTo(.9,1)
      .bezierCurveTo(.884,.88,.85,.70,.82,.57)
      .bezierCurveTo(.79,.44,.743,.35,.66,.30)
      .bezierCurveTo(.527,.22,.35,.20,0,.20);
    const profile=[...outer,...inner.getPoints(16)];
    return new T.LatheGeometry(profile.map(({x,y})=>new T.Vector2(x*radius,y*height)),96);
  },[radius,height]);
  useEffect(()=>()=>g.dispose(),[g]);
  return <mesh geometry={g} castShadow receiveShadow><Metal/></mesh>;
}
/** Symmetric raised masks and scrolls, interpreted decoration rather than a replica. */
function Mask({radius,y,angle,scale=1,heightScale=1}:{radius:number;y:number;angle:number;scale?:number;heightScale?:number}){
  return <group rotation={[0,angle,0]}><group position={[0,y,radius]} scale={[scale,scale*heightScale,scale]}>
    {[-1,1].map(side=><group key={side}>
      <Tube points={[[side*.04,.12,0],[side*.17,.21,.015],[side*.42,.20,0],[side*.45,.04,0],[side*.30,-.02,.015],[side*.16,.05,.02],[side*.25,.12,.025]]} r={.035}/>
      <mesh position={[side*.22,.055,.03]}><sphereGeometry args={[.065,12,8]}/><Metal color="#b0b38b"/></mesh>
      <Tube points={[[side*.07,-.04,0],[side*.10,-.23,.01],[side*.33,-.25,0],[side*.37,-.17,0]]} r={.027}/>
    </group>)}
    <mesh position={[0,-.04,.015]}><boxGeometry args={[.065,.42,.065]}/><Metal color={edge}/></mesh>
  </group></group>;
}
export function Ding({small=false}:{small?:boolean}){
  const r=small?.68:1.6,h=small?.69:1.56,legs=small?.28:.8;
  const bowlBase=legs-.08;
  const footBottom=legs*.02;
  // The tapered join stays inside the shell at the feet's radial offset.
  const footTop=bowlBase+h*.205;
  return <group name={small?'SmallRitualDing':'GreatBronzeDing'}>
    {[0,Math.PI*2/3,Math.PI*4/3].map((a,i)=><group key={i} position={[Math.sin(a)*r*.66,0,Math.cos(a)*r*.66]} rotation={[0,a,0]}>
      <mesh position={[0,(footBottom+footTop)/2,0]} castShadow><cylinderGeometry args={[r*.17,r*.13,footTop-footBottom,8]}/><Metal/></mesh>
      <mesh position={[0,.07,0]} scale={[1,.4,1]} receiveShadow><sphereGeometry args={[r*.17,12,8]}/><Metal color={edge}/></mesh>
      {!small&&<Mask radius={.22} y={legs*.65} angle={0} scale={.55}/>}
    </group>)}
    <group position={[0,bowlBase,0]}><Bowl radius={r} height={h}/>
      <Ring radius={r*(small?.96:.984)} y={h*(small?.84:.78)}/>
      <Ring radius={r*(small?.88:.913)} y={h*(small?.28:.37)}/>
      {Array.from({length:small?6:9},(_,i)=><Mask key={i} radius={r*.94} y={h*.59} angle={i*Math.PI*2/(small?6:9)} scale={small?.48:.95} heightScale={small?1:.84}/>)}
      <SnowRing radius={r*.96} y={h+.055} thickness={small?.09:.14}/>
      {[-1,1].map(side=><group key={side} position={[side*r*.72,h,0]}>
        <Tube points={[[0,-.03,0],[0,small?.45:.85,0],[0,small?.5:.92,-.25],[0,small?.04:.05,-.42]]} r={small?.07:.12} color={patina}/>
        <mesh position={[0,small?.47:.86,-.2]} scale={[1,.5,1]}><sphereGeometry args={[small?.13:.22,12,8]}/><meshStandardMaterial color={snow}/></mesh>
      </group>)}
    </group>
  </group>;
}

export function Gu(){
  const geometry=useMemo(()=>new T.LatheGeometry([[.38,0],[.44,.1],[.32,.3],[.24,.55],[.27,.86],[.38,1.12],[.55,1.44],[.57,1.5],[.48,1.5],[.44,1.37],[.3,1.12],[.20,.85],[.17,.55],[.24,.2],[.28,.13],[.28,0]].map(([x,y])=>new T.Vector2(x,y)),48),[]);
  useEffect(()=>()=>geometry.dispose(),[geometry]);
  return <group name="BronzeGu"><mesh geometry={geometry} castShadow receiveShadow><Metal/></mesh><Ring radius={.29} y={.7}/><Ring radius={.37} y={.16}/><SnowRing radius={.54} y={1.51} thickness={.09}/>{[0,1,2,3].map(i=><Mask key={i} radius={.27} y={.55} angle={i*Math.PI/2} scale={.43}/>)}</group>;
}

function chime(audio:AudioContext,frequency:number){
  const now=audio.currentTime;
  [1,2.76,5.4].forEach((ratio,i)=>{const oscillator=audio.createOscillator(),gain=audio.createGain();oscillator.type='sine';oscillator.frequency.value=frequency*ratio;gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.13/(i+1),now+.012);gain.gain.exponentialRampToValueAtTime(.0001,now+2.3);oscillator.connect(gain).connect(audio.destination);oscillator.start();oscillator.stop(now+2.4)});
}
const chimeBeamY=1.9;
const chimeBeamHeight=.26;
const chimeBeamUnderside=chimeBeamY-chimeBeamHeight/2;
const chimeHangerY=chimeBeamUnderside+.02;
const bellTopY=1.36;

function Bell({index,motion,onStrike}:{index:number;motion:boolean;onStrike:(offset:number,index:number)=>void}){
  const ref=useRef<T.Group>(null),swing=useRef(0);
  const size=1-index*.12;
  const offset=-1.25+index*.61;
  const ropeLength=chimeHangerY-bellTopY+.015;
  const geometry=useMemo(()=>new T.LatheGeometry([[.36,0],[.38,.06],[.30,.15],[.27,.67],[.18,.78],[.08,.82],[.08,.74],[.12,.7],[.21,.62],[.24,.12],[.29,.05],[.29,0]].map(([r,y])=>new T.Vector2(r,y)),32),[]);
  useEffect(()=>()=>geometry.dispose(),[geometry]);
  useFrame((_,dt)=>{if(!motion)return;swing.current=Math.max(0,swing.current-dt);if(ref.current)ref.current.rotation.z=Math.sin(swing.current*18)*Math.min(.15,swing.current*.13)});
  return <group position={[offset,chimeHangerY,0]}>
    <mesh position={[0,chimeBeamUnderside-chimeHangerY,0]} castShadow>
      <cylinderGeometry args={[.044,.033,.045,10]}/><Metal color={edge}/>
    </mesh>
    <group ref={ref} onClick={event=>{
      event.stopPropagation();
      if(event.delta>5||!motion)return;
      swing.current=1.8;
      onStrike(offset,index);
    }}>
      <mesh position={[0,-ropeLength/2,0]} castShadow>
        <cylinderGeometry args={[.018,.018,ropeLength,8]}/><Metal color={edge}/>
      </mesh>
      <group position={[0,bellTopY-chimeHangerY-.82*size,0]} scale={[size,size,size*.72]}><mesh geometry={geometry} castShadow><Metal/></mesh><Ring radius={.30} y={.17} thickness={.023}/><Ring radius={.27} y={.6} thickness={.022}/>{[0,1,2].flatMap(row=>Array.from({length:9},(_,i)=>{const a=i*Math.PI*2/9;return <mesh key={`${row}-${i}`} position={[Math.sin(a)*.28,.27+row*.12,Math.cos(a)*.28]}><sphereGeometry args={[.025,6,5]}/><Metal color={edge}/></mesh>}))}</group>
    </group>
  </group>;
}
export function Chimes({motion,onStrike}:{motion:boolean;onStrike:(offset:number)=>void}){
  const audio=useRef<AudioContext|null>(null);
  useEffect(()=>()=>{
    const context=audio.current;
    audio.current=null;
    if(context&&context.state!=='closed')void context.close().catch(()=>{});
  },[]);

  function strike(offset:number,index:number){
    onStrike(offset);
    if(typeof AudioContext==='undefined')return;
    const context=audio.current??(audio.current=new AudioContext());
    if(context.state==='suspended')void context.resume().catch(()=>{});
    chime(context,220*Math.pow(2,index/5));
  }

  return <group name="BronzeChimes">
    <InteractionMarker height={2.85} foreground/>
    {[-1,1].map(side=><group key={side} position={[side*1.7,0,0]}>
      <mesh position={[0,.88,0]} castShadow><boxGeometry args={[.22,1.76,.29]}/><Metal/></mesh>
      <mesh position={[0,.11,0]} receiveShadow><boxGeometry args={[.6,.22,.65]}/><Metal/></mesh>
      <mesh position={[0,.25,0]}><boxGeometry args={[.62,.09,.67]}/><meshStandardMaterial color={snow}/></mesh>
      <Mask radius={.17} y={1.64} angle={0} scale={.45}/>
    </group>)}
    <mesh position={[0,chimeBeamY,0]} castShadow><boxGeometry args={[3.9,chimeBeamHeight,.32]}/><Metal/></mesh>
    <mesh position={[0,2.06,0]} receiveShadow><boxGeometry args={[4.03,.13,.43]}/><meshStandardMaterial color={snow} roughness={1}/></mesh>
    {[0,1,2,3,4].map(i=><Bell key={i} index={i} motion={motion} onStrike={strike}/>)}
  </group>;
}
