import {Canvas, useFrame, useThree} from '@react-three/fiber';
import {Html, OrbitControls} from '@react-three/drei';
import {useLayoutEffect, useMemo, useRef, useState} from 'react';
import {CatmullRomCurve3, Group, Shape, Vector3} from 'three';
import {worlds} from './worldProgress';
import {prefetchSceneSheep} from './sceneSheepImages';
import WorldFirstFrame from './WorldFirstFrame';
import {WorldFirstFrameContext} from './worldFirstFrameContext';

type Point = [number,number,number];

const regions: {position: Point; ground: string; edge: string; leaves: string}[] = [
  {position:[-3.95,0,-2.15],ground:'#a6bbc0',edge:'#637d82',leaves:'#4e7774'},
  {position:[0,0,-2.55],ground:'#c8a17d',edge:'#a28469',leaves:'#be6546'},
  {position:[3.65,0,-2.15],ground:'#a8cbaa',edge:'#628c74',leaves:'#619582'},
  {position:[2.9,0,1.86],ground:'#c9b99c',edge:'#9b7e68',leaves:'#c57d95'},
  {position:[-2.9,0,1.86],ground:'#d6c18a',edge:'#a18a60',leaves:'#8f9558'},
];

// Adjacent regions reuse the same boundary vertices.
const westSeam: [number,number] = [-2.08,-.38];
const centerSeam: [number,number] = [.12,.28];
const eastSeam: [number,number] = [1.8,-.51];
const westEdge: [number,number] = [-6.06,.17];
const eastEdge: [number,number] = [6.06,.12];
const northWest: [number,number] = [-1.86,-4.37];
const northEast: [number,number] = [1.72,-4.49];
const southSeam: [number,number] = [-.23,4.04];
const southBend: [number,number] = [.36,2.03];

const outlines: [number,number][][] = [
  [northWest,westSeam,[-4.03,-.06],westEdge,[-6.2,-2.46],[-4.92,-4.14]],
  [northWest,[-.25,-4.84],northEast,eastSeam,centerSeam,westSeam],
  [northEast,[4.94,-4.09],[6.18,-2.55],eastEdge,[4.13,.08],eastSeam],
  [centerSeam,eastSeam,[4.13,.08],eastEdge,[5.33,2.77],[3.88,3.94],[1.45,4.25],southSeam,southBend],
  [westEdge,[-4.03,-.06],westSeam,centerSeam,southBend,southSeam,[-2.46,4.39],[-4.81,3.73],[-5.92,2.42]],
];

const shoreline: [number,number][] = [
  [-6.2,-2.46],[-4.92,-4.14],northWest,[-.25,-4.84],northEast,[4.94,-4.09],
  [6.18,-2.55],eastEdge,[5.33,2.77],[3.88,3.94],[1.45,4.25],southSeam,
  [-2.46,4.39],[-4.81,3.73],[-5.92,2.42],westEdge,
];

function ClayBase() {
  const shape=useMemo(()=>{
    const outline=new Shape();
    shoreline.forEach(([x,z],index)=>{
      if(index===0)outline.moveTo(x,-z);
      else outline.lineTo(x,-z);
    });
    outline.closePath();
    return outline;
  },[]);
  return <mesh rotation-x={-Math.PI/2} position-y={-.53} receiveShadow>
    <extrudeGeometry args={[shape,{depth:.43,bevelThickness:.15,bevelSize:.13,bevelSegments:4}]}/>
    <meshStandardMaterial color="#b49976" roughness={.94}/>
  </mesh>;
}

const cloudLayerVertex = `
  varying vec2 cloudUv;
  varying vec2 cloudScreen;
  void main() {
    cloudUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    cloudScreen = gl_Position.xy / gl_Position.w;
  }
`;

const cloudLayerFragment = `
  varying vec2 cloudUv;
  varying vec2 cloudScreen;
  void main() {
    vec2 p = cloudUv * 2.0 - 1.0;
    float ripples = sin(p.x * 10.0 + p.y * 4.0) * cos(p.y * 9.0 - p.x * 3.0);
    float wisps = sin(p.x * 22.0 + p.y * 15.0) * cos(p.y * 18.0);
    float edge = length(p) + ripples * 0.07 + wisps * 0.025;
    float density = (1.0 - smoothstep(0.64, 0.99, edge)) * (0.69 + ripples * 0.13);
    float underBase = 1.0 - smoothstep(0.28, 0.78, length(p));
    float light = clamp(0.76 + ripples * 0.24 - underBase * 0.33, 0.0, 1.0);
    vec3 cloudColor = mix(vec3(0.73,0.76,0.81), vec3(1.0), light);
    vec2 fade = 1.0 - smoothstep(vec2(0.90), vec2(1.0), abs(cloudScreen));
    gl_FragColor = vec4(cloudColor, density * fade.x * fade.y);
  }
`;

function FloatingClouds() {
  return <group>
    {[-3.02,-2.68,-2.35,-2.02,-1.7,-1.4,-1.1,-.83].map((y,index)=><mesh key={y} position={[(index-6)*.15,y,-.18]}
      rotation={[-Math.PI/2,0,(index-5)*.07]} renderOrder={index}>
      <planeGeometry args={[19.4-Math.abs(index-5)*.46,14.8-Math.abs(index-5)*.4]}/>
      <shaderMaterial vertexShader={cloudLayerVertex} fragmentShader={cloudLayerFragment}
        transparent depthWrite={false}/>
    </mesh>)}
  </group>;
}

function Terrain({index}:{index:number}) {
  const outline=useMemo(()=>{
    const shape=new Shape();
    const [originX,,originZ]=regions[index].position;
    const [[firstX,firstZ],...vertices]=outlines[index];
    shape.moveTo(firstX-originX,originZ-firstZ);
    for(const [x,z] of vertices)shape.lineTo(x-originX,originZ-z);
    shape.closePath();
    return shape;
  },[index]);
  const {ground,edge}=regions[index];
  return <mesh rotation-x={-Math.PI/2} position-y={.015} receiveShadow={index!==3}>
    <extrudeGeometry args={[outline,{depth:.045,bevelEnabled:false}]}/>
    <meshStandardMaterial attach="material-0" color={ground} roughness={.95}/>
    <meshStandardMaterial attach="material-1" color={edge} roughness={.95}/>
  </mesh>;
}

function Tree({position,color,pine,maple,scale}:{position:Point;color:string;pine:boolean;maple:boolean;scale:number}) {
  return <group position={position} scale={scale}>
    <mesh position-y={.25} castShadow><cylinderGeometry args={[.045,.075,.5,6]}/><meshStandardMaterial color="#796753"/></mesh>
    {pine ? [0,.23,.46].map((height,index)=><mesh key={height} position-y={.46+height} castShadow>
      <coneGeometry args={[.34-index*.065,.48,7]}/><meshStandardMaterial color={color} flatShading/>
    </mesh>) : maple ? <>
      {[-1,1].map(side=><mesh key={side} position={[side*.11,.44,0]} rotation-z={-side*.68}>
        <cylinderGeometry args={[.023,.038,.31,7]}/><meshStandardMaterial color="#796753"/>
      </mesh>)}
      {([-1,0,1] as const).map(side=><mesh key={side} position={[side*.23,side===0?.74:.61,side*.06]} scale={[1,.74,1]} castShadow>
        <icosahedronGeometry args={[side===0?.31:.25,2]}/>
        <meshStandardMaterial color={side===0?color:side<0?'#da864a':'#cd7347'} roughness={.94}/>
      </mesh>)}
    </> : <mesh position-y={.58} scale={[1,.83,1]} castShadow>
      <icosahedronGeometry args={[.38,2]}/><meshStandardMaterial color={color} roughness={.9}/>
    </mesh>}
  </group>;
}

function Bamboo({position}:{position:Point}) {
  return <group position={position}>
    {[-.17,0,.18].map((x,index)=>{
      const height=[.85,1.27,1.04][index];
      return <group key={x} position={[x,0,index%2*.12]} rotation-z={-x*.72}>
        <mesh position-y={height/2} castShadow>
          <cylinderGeometry args={[.022,.047,height,10]}/>
          <meshStandardMaterial color={['#81994d','#a0af60','#728c4c'][index]} roughness={.9}/>
        </mesh>
        {[.2,.4,.6,.8].map(level=><mesh key={level} position-y={height*level}>
          <cylinderGeometry args={[.049-level*.022,.05-level*.022,.026,10]}/>
          <meshStandardMaterial color="#b4bd76" roughness={.92}/>
        </mesh>)}
        {[.58,.79,.96].map((level,branch)=><group key={level} position-y={height*level} rotation-y={branch*2.4+index}>
          <mesh position={[.093,.033,0]} rotation-z={-1.22}>
            <cylinderGeometry args={[.007,.013,.2,6]}/><meshStandardMaterial color="#82964d"/>
          </mesh>
          {[-1,0,1].map(leaf=><mesh key={leaf} position={[.19+(.03*(1-Math.abs(leaf))),.032+leaf*.035,leaf*.057]} rotation={[leaf*.42,leaf*.62,-1.09-leaf*.24]} scale={[.036,.13,.014]} castShadow>
            <sphereGeometry args={[1,10,8]}/><meshStandardMaterial color={leaf===0?'#99aa59':'#718e49'} roughness={.88}/>
          </mesh>)}
        </group>)}
      </group>;
    })}
  </group>;
}

function Roof({position}:{position:Point}) {
  return <group position={position}>
    {[-.43,.43].flatMap(x=>[-.43,.43].map(z=><mesh key={x+':'+z} position={[x,.425,z]} castShadow>
      <cylinderGeometry args={[.045,.062,.53,8]}/><meshStandardMaterial color="#a46252"/>
    </mesh>))}
    <mesh position-y={.73} castShadow>
      <boxGeometry args={[1.17,.08,1.17]}/><meshStandardMaterial color="#a46252"/>
    </mesh>
    {/* Sink the roof cap into its trim so their faces do not share a plane. */}
    <mesh position-y={.98} rotation-y={Math.PI/4} castShadow>
      <coneGeometry args={[.93,.46,4]}/><meshStandardMaterial color="#396f66" flatShading/>
    </mesh>
    <mesh position-y={.07}><boxGeometry args={[1.09,.18,1.09]}/><meshStandardMaterial color="#e3cfaa"/></mesh>
  </group>;
}

function Scenery({index}:{index:number}) {
  return <>
    {index===0&&[0,1,2,3].map(i=><mesh key={i} position={[0,.105+i*.045,.18-i*.18]} receiveShadow>
      <boxGeometry args={[1.53,.11,.33]}/><meshStandardMaterial color="#c6b59d" roughness={.94}/>
    </mesh>)}
    {index===1&&([-1.11,.35,1.18]).map((x,i)=><group key={x} position={[x,.28,i===1?-.96:.02]} rotation-y={i*.75-.4}>
      {[[-.13,0,0],[.13,0,0],[0,.12,0],[0,.02,-.12],[0,.02,.12]].map(([dx,y,z],j)=>
        <mesh key={j} position={[dx,y,z]} scale={[.19,.16,.19]} castShadow>
          <sphereGeometry args={[1,12,8]}/><meshStandardMaterial color="#fff0d4"/>
        </mesh>)}
      <mesh position={[.27,.03,0]} scale={[.13,.11,.12]}><sphereGeometry args={[1,12,8]}/><meshStandardMaterial color="#dabb93"/></mesh>
      {[-.15,.15].map(dx=><mesh key={dx} position={[dx,-.16,0]} scale={[.055,.11,.10]}><sphereGeometry args={[1,8,8]}/><meshStandardMaterial color="#b79169"/></mesh>)}
    </group>)}
    {index===2&&[0,1,2,3].map(i=><mesh key={i} position={[.27+i*.25,.103,.25-i*.13]} scale={[.14,.042,.115]} castShadow>
      <sphereGeometry args={[1,12,8]}/><meshStandardMaterial color="#ded0aa" roughness={.9}/>
    </mesh>)}
    {index===3&&[-1.35,-.86,.87,1.32].map((x,i)=><group key={x} position={[x,.15,i%2?.22:-.2]}>
      {Array.from({length:12},(_,j)=>{
        const angle=j*Math.PI/3;
        const radius=j<6?.22:.12;
        return <mesh key={j} position={[Math.cos(angle)*radius,j<6?.06:.14,Math.sin(angle)*radius]} rotation-y={-angle} scale={[.145,.07,.09]} castShadow>
          <sphereGeometry args={[1,12,8]}/><meshStandardMaterial color={j<6?'#dc8292':'#ef9ba5'}/>
        </mesh>;
      })}
      <mesh position-y={.16}><sphereGeometry args={[.07,12,8]}/><meshStandardMaterial color="#efbf68"/></mesh>
    </group>)}
    {index===4&&<mesh position={[-.9,.071,.31]} rotation-x={-Math.PI/2} scale={[.78,.41,1]}>
      <circleGeometry args={[1,32]}/><meshStandardMaterial color="#8cb2a1" roughness={.48}/>
    </mesh>}
    {index!==2&&([[-1.42,.07,-.53],[1.36,.07,-.51],[-1.36,.07,.40],[.98,.07,.02]] as Point[]).map((position,i)=>
      <Tree key={i} position={position} color={regions[index].leaves} pine={index===0} maple={index===1} scale={[.88,.76,.52,.58][i]}/>)}
    {index===0&&<group position={[0,.25,-.52]}>
      <mesh position-y={.18} castShadow><cylinderGeometry args={[.52,.36,.52,10]}/><meshStandardMaterial color="#507d73" metalness={.42} roughness={.4}/></mesh>
      <mesh position-y={.45} rotation-x={Math.PI/2}><torusGeometry args={[.49,.055,8,20]}/><meshStandardMaterial color="#9eb9a1"/></mesh>
      {[-.31,.31].map(x=><mesh key={x} position={[x,-.04,0]}><boxGeometry args={[.14,.37,.18]}/><meshStandardMaterial color="#537d70"/></mesh>)}
    </group>}
    {index===1&&<group position={[0,.63,-.51]}>
      <mesh castShadow><torusGeometry args={[.5,.125,10,26]}/><meshStandardMaterial color="#75ad88" roughness={.32}/></mesh>
      <mesh position-y={-.51}><cylinderGeometry args={[.67,.75,.17,10]}/><meshStandardMaterial color="#d2c2a7"/></mesh>
    </group>}
    {index===2&&<>
      <mesh position={[.55,.075,.04]} rotation-x={-Math.PI/2} scale={[1,.56,1]}>
        <circleGeometry args={[1.1,25]}/><meshStandardMaterial color="#699daa" roughness={.22}/>
      </mesh>
      {[155,120,82,44].map(degrees=>{
        const angle=degrees*Math.PI/180;
        return <Bamboo key={degrees} position={[.55+1.38*Math.cos(angle),.07,.04-.88*Math.sin(angle)]}/>;
      })}
    </>}
    {index===3&&<><Roof position={[.05,.06,-.58]}/>
      {Array.from({length:12},(_,i)=><mesh key={i} position={[Math.cos(i*2.4)*(1+i%3*.14),.14,Math.sin(i*2.4)*.69]} scale={[1,.65,1]}>
        <icosahedronGeometry args={[.11,0]}/><meshStandardMaterial color={i%2?'#e48caa':'#fae1b9'}/>
      </mesh>)}
    </>}
    {index===4&&<group position={[0,.24,-.44]}>
      {([[-.54,.02,.16],[.39,.08,-.18],[.07,.08,.03]] as Point[]).map((position,i)=><mesh key={i} position={position} rotation-z={i*.44} scale={[1,.65+i*.34,.79]} castShadow>
        <dodecahedronGeometry args={[.46-i*.07,0]}/><meshStandardMaterial color={i===1?'#9f9781':'#b9ae92'} flatShading/>
      </mesh>)}
      {Array.from({length:15},(_,i)=><mesh key={i} position={[Math.cos(i*2.4)*1.4,-.04,Math.sin(i*2.4)*.82]} rotation-z={Math.sin(i)*.26}><coneGeometry args={[.045,.3+(i%3)*.08,4]}/><meshStandardMaterial color="#b19350"/></mesh>)}
    </group>}
  </>;
}

function WorldPortal({index,world,reducedMotion}:{index:number;world:typeof worlds[number];reducedMotion:boolean}) {
  const [scene]=world;
  const [hovered,setHovered]=useState(false);
  const [focused,setFocused]=useState(false);
  const active=hovered||focused;
  const ring=useRef<Group>(null);
  useFrame(({clock},delta)=>{
    if(!ring.current||reducedMotion)return;
    const height=.45+Math.sin(clock.elapsedTime*1.8+index)*.065+(active?.16:0);
    ring.current.position.y+=(height-ring.current.position.y)*(1-Math.exp(-14*delta));
  });
  return <group position={[0,.07,.62]} onPointerOver={()=>{setHovered(true);prefetchSceneSheep(scene)}}
    onPointerOut={()=>setHovered(false)}
    onPointerDown={()=>prefetchSceneSheep(scene)} onClick={event=>{
    event.stopPropagation();
    if(event.delta>5)return;
    window.location.assign(`?scene=${scene}`);
  }}>
    <mesh><cylinderGeometry args={[.37,.43,.14,18]}/><meshStandardMaterial color="#f0d39e"/></mesh>
    <group ref={ring} position-y={.45}>
      <mesh><torusGeometry args={[.29,.048,10,28]}/><meshStandardMaterial color="#fff5cb" emissive="#ffbe64" emissiveIntensity={active?1.85:.65}/></mesh>
      <mesh rotation-z={Math.PI/4}><octahedronGeometry args={[.14]}/><meshStandardMaterial color="#ddfcf0" emissive="#7fdbc1" emissiveIntensity={active?1.35:.5}/></mesh>
      <pointLight color="#ffca7d" intensity={active?2.1:0} distance={1.8}/>
    </group>
    <Html position={[0,.45,0]} center><PortalLink world={world} onHover={setHovered} onFocusChange={setFocused}/></Html>
  </group>;
}

const mapCameraOffsetY=-.4;

function MapCamera() {
  const width=useThree(state=>state.size.width);
  const height=useThree(state=>state.size.height);
  const camera=useThree(state=>state.camera);
  const fitZoom=Math.min(width/19.4,height/12.8);
  const initialZoom=fitZoom*1.21;
  useLayoutEffect(()=>{
    camera.zoom=initialZoom;
    camera.updateProjectionMatrix();
  },[camera,initialZoom]);
  return <OrbitControls target={[0,mapCameraOffsetY,-.1]} enablePan={false} enableDamping
    minPolarAngle={.26} maxPolarAngle={1.24} minZoom={fitZoom*.72} maxZoom={fitZoom*2.2}/>;
}

function PortalLink({world,onHover,onFocusChange}:{world:typeof worlds[number];onHover?:(active:boolean)=>void;onFocusChange?:(active:boolean)=>void}) {
  const [id,name]=world;
  return <a className="sheep-map-portal" aria-label={`传送至${name}`} href={`?scene=${id}`}
    onPointerEnter={()=>{onHover?.(true);prefetchSceneSheep(id)}} onPointerLeave={()=>onHover?.(false)}
    onPointerDown={()=>prefetchSceneSheep(id)}
    onFocus={()=>{onFocusChange?.(true);prefetchSceneSheep(id)}} onBlur={()=>onFocusChange?.(false)}/>;
}

export default function SheepWorldMap(){
  const [firstFrame,setFirstFrame]=useState(false);
  const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const routes=useMemo(()=>{
    const stops=regions.map(({position:[x,,z]})=>new Vector3(x,0,z+.62));
    const junction=new Vector3(-.3,0,.42);
    return [
      [stops[0],new Vector3(-2.7,0,-.63),stops[1],new Vector3(2,0,-.63),stops[2]],
      [stops[1],junction,new Vector3(.9,0,2.94),stops[3]],
      [junction,new Vector3(-1.48,0,2.91),stops[4]],
    ].map(points=>new CatmullRomCurve3(points));
  },[]);
  return <section className={`sheep-world-map ${firstFrame?'sheep-world-map-ready':''}`} aria-label="羊羊世界立体地图">
    <Canvas className="sheep-map-stage" style={{visibility:firstFrame||reducedMotion?'visible':'hidden'}}
      orthographic camera={{position:[0,15+mapCameraOffsetY,13],near:.1,far:60}} dpr={[1,1.5]} frameloop={reducedMotion?'demand':'always'} shadows
      fallback={<div className="sheep-map-fallback">{worlds.map(([id,name])=><a key={id} href={`?scene=${id}`}>{name}</a>)}</div>}>
      <MapCamera/>
      <WorldFirstFrameContext.Provider value={()=>setFirstFrame(true)}>
        <WorldFirstFrame ready frames={reducedMotion?1:3}/>
      </WorldFirstFrameContext.Provider>
      <hemisphereLight args={['#fff9eb','#a78c72',1.85]}/>
      <directionalLight position={[-6,10,5]} intensity={2.05} castShadow shadow-mapSize={[1024,1024]} shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={9} shadow-camera-bottom={-9} shadow-normalBias={.025}/>
      <FloatingClouds/>
      <ClayBase/>
      {routes.map((route,index)=><mesh key={index} position-y={.071} scale-y={.14} receiveShadow>
        <tubeGeometry args={[route,72,.15,8,false]}/><meshStandardMaterial color="#dcb882" roughness={.96}/>
      </mesh>)}
      {worlds.map((world,index)=><group key={world[0]} position={regions[index].position}>
        <Terrain index={index}/>
        <Scenery index={index}/>
        <WorldPortal index={index} world={world} reducedMotion={reducedMotion}/>
      </group>)}
    </Canvas>
  </section>;
}
