import {wetlandIslands as islands} from './meadowWetlandLayout';
import {useEffect,useMemo,useRef,type RefObject} from 'react';
import {useFrame} from '@react-three/fiber';
import * as T from 'three';
import Grass,{type GrassBlade} from '../landscape/Grass';
import type {Point2} from '../landscape/config';
import {random} from '../landscape/layout';
import {wetlandBank,wetlandRippleDirection,wetlandWater} from './meadowWetlandLayout';
import type {WaterImpact} from './MeadowStoneThrow';
import {wetlandWaterHeight} from './stoneLanding';

function surface(outline:Point2[]){
  const shape=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)));
  return new T.ShapeGeometry(shape).rotateX(-Math.PI/2);
}

function bankSurface(){
  const positions:number[]=[],colors:number[]=[],indices:number[]=[];
  const count=wetlandWater.length;
  const bands=[
    {offset:-.16,color:'#849568',alpha:1},
    {offset:.36,color:'#ada36a',alpha:.82},
    {offset:1,color:'#b5a465',alpha:0},
  ];
  bands.forEach(({offset,color,alpha},row)=>{
    const tint=new T.Color(color);
    wetlandWater.forEach(([x,z],i)=>{
      const [bx,bz]=wetlandBank[i];
      positions.push(T.MathUtils.lerp(x,bx,offset),0,T.MathUtils.lerp(z,bz,offset));
      colors.push(tint.r,tint.g,tint.b,alpha);
      if(row>0){
        const a=(row-1)*count+i,b=(row-1)*count+(i+1)%count;
        indices.push(a,b,a+count,b,b+count,a+count);
      }
    });
  });
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,4));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}


function islandGeometry(seed:number){
  const geometry=new T.SphereGeometry(1,40,20);
  const positions=geometry.attributes.position;
  const colors:number[]=[];
  const soil=new T.Color('#a5a04e'),moss=new T.Color('#7f8c54'),tint=new T.Color();
  for(let i=0;i<positions.count;i++){
    const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i);
    const angle=Math.atan2(z,x),radius=Math.hypot(x,z);
    const edge=1+radius*(.11*Math.sin(angle*3+seed)+.06*Math.cos(angle*5-seed));
    positions.setXYZ(i,x*edge,y,z*edge);
    const pattern=Math.sin(x*6+seed)*Math.cos(z*7-seed)+.38*Math.sin(x*13+z*10);
    const mottling=T.MathUtils.smoothstep(pattern,-.38,.68);
    const cover=T.MathUtils.smoothstep(y,-.12,.09)*(.68+mottling*.14);
    tint.copy(soil).lerp(moss,cover);
    colors.push(tint.r,tint.g,tint.b);
  }
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  return geometry;
}

function islandBump(){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=128;
  const ctx=canvas.getContext('2d')!;
  ctx.fillStyle='#808080';
  ctx.fillRect(0,0,128,128);
  for(let i=0;i<640;i++){
    const x=random(i*11+5)*128,y=random(i*17+9)*128;
    const radius=1.3+random(i*19+3)*2.6;
    const grain=ctx.createRadialGradient(x,y,0,x,y,radius);
    grain.addColorStop(0,i%3?'#eeeeee':'#292929');
    grain.addColorStop(1,'#80808000');
    ctx.fillStyle=grain;
    ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
  }
  return new T.CanvasTexture(canvas);
}
const reedColors=['#9d974a','#b6a458','#c7b875'];
const waterFragment=`
  varying vec2 point;
  uniform float time;
  uniform vec2 rippleDirection;
  uniform vec2 impactPoint;
  uniform float impactAge;
  void main(){
    vec2 ripplePoint=vec2(dot(point,vec2(-rippleDirection.y,rippleDirection.x)),-dot(point,rippleDirection));
    float wave=sin(ripplePoint.y*26.6+sin(ripplePoint.x*7.0)+time*2.1);
    float streak=sin(ripplePoint.y*40.6+sin(ripplePoint.x*13.0)*1.3-time*1.4);
    float glint=pow(max(0.0,wave*.65+streak*.35),6.0);
    float lightPath=(point.x+.85+(point.y+2.0)*.32)*1.55;
    float reflection=exp(-lightPath*lightPath);
    vec3 water=mix(vec3(.26,.51,.48),vec3(.46,.68,.61),wave*.13+.38);
    water=mix(water,vec3(.91,.65,.36),reflection*(.24+glint*.36));
    water+=glint*vec3(.17,.15,.10);
    float distanceToImpact=distance(point,impactPoint);
    float ripples=0.0;
    for(int i=0;i<3;i++){
      float age=impactAge-float(i)*.155;
      float front=abs(distanceToImpact-(.065+age*.86));
      ripples+=(1.0-smoothstep(.013,.056,front))*step(0.0,age)*max(0.0,1.0-age/1.35);
    }
    water=mix(water,vec3(.81,.96,.85),min(.7,ripples*.64));
    gl_FragColor=vec4(water,1.0);
    #include <colorspace_fragment>
  }
`;

export default function MeadowWetland({motion,waterImpact}:{motion:boolean;waterImpact:RefObject<WaterImpact|null>}){
  const material=useRef<T.ShaderMaterial>(null);
  const uniforms=useMemo(()=>({
    time:{value:0},rippleDirection:{value:new T.Vector2(...wetlandRippleDirection)},
    impactPoint:{value:new T.Vector2()},impactAge:{value:5},
  }),[]);
  const bank=useMemo(bankSurface,[]);
  const water=useMemo(()=>surface(wetlandWater),[]);
  const islandBumpMap=useMemo(islandBump,[]);
  const islandShapes=useMemo(()=>islands.map((_,index)=>islandGeometry(index*2.3)),[]);
  const {reeds,flowers}=useMemo(()=>{
    const blades:GrassBlade[]=[];
    const shorePatches=wetlandWater.flatMap((_,i)=>{
      if(i%7!==0||random(i+2)<=.24)return [];
      // Centre the middle clump on the small promontory.
      const shoreIndex=i===63?67:i;
      const [x,z]=wetlandWater[shoreIndex];
      const [bankX,bankZ]=wetlandBank[shoreIndex];
      return [[T.MathUtils.lerp(x,bankX,.68),T.MathUtils.lerp(z,bankZ,.68),.018]];
    });
    shorePatches.forEach(([x,z,y],i)=>{
      if(i%3!==1)return;
      const tuftCount=8;
      for(let tuft=0;tuft<tuftCount;tuft++){
        const bearing=i*2.4+tuft*2*Math.PI/tuftCount;
        const rootOffset=.035+random(i*53+tuft*19+5)*.03;
        const rootX=x+Math.cos(bearing)*rootOffset,rootZ=z+Math.sin(bearing)*rootOffset;
        const heightScale=.74+random(i*41+tuft*17+11)*.3;
        for(let j=0;j<8;j++){
          const seed=i*401+tuft*101+j*13;
          const angle=bearing+(random(seed+7)-.5)*.75;
          const radius=Math.sqrt(random(seed+17))*.012;
          blades.push({
            position:[rootX+Math.cos(angle)*radius,y,rootZ+Math.sin(angle)*radius],
            yaw:angle,height:(.16+random(seed+3)*.31)*heightScale,
            width:.017+random(seed+8)*.023,lean:.19+random(seed+28)*.23,
            color:reedColors[j%reedColors.length],
          });
        }
      }
    });
    const blooms=shorePatches.flatMap(([x,z,y],i)=>i%3===1
      ?Array.from({length:2+i%2},(_,j)=>({
        x:x+(random(i*31+j*7+81)-.5)*.15,
        z:z+(random(i*31+j*7+93)-.5)*.15,
        y,
        height:.17+random(i*19+j*13+17)*.13,
        color:j%2?'#f5dda0':'#fff1ce',
      }))
      :[]);
    return {reeds:blades,flowers:blooms};
  },[]);
  useEffect(()=>()=>{bank.dispose();water.dispose()},[bank,water]);
  useEffect(()=>()=>{islandBumpMap.dispose();islandShapes.forEach(shape=>shape.dispose())},[islandBumpMap,islandShapes]);
  useFrame((_,dt)=>{
    if(motion&&material.current)uniforms.time.value+=Math.min(dt,.06);
    const impact=waterImpact.current;
    if(impact){
      uniforms.impactPoint.value.set(...impact.point);
      uniforms.impactAge.value=performance.now()/1000-impact.time;
    }
  });

  return <group name="MeadowWetland">
    <mesh geometry={bank} position-y={.025} receiveShadow>
      <meshStandardMaterial vertexColors transparent depthWrite={false} side={T.DoubleSide} roughness={.97}/>
    </mesh>
    <mesh geometry={water} position-y={wetlandWaterHeight}>
      <shaderMaterial ref={material} uniforms={uniforms}
        vertexShader="varying vec2 point;void main(){point=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
        fragmentShader={waterFragment}/>
    </mesh>
    <mesh geometry={water} position-y={.036} receiveShadow>
      <shadowMaterial transparent opacity={.2} depthWrite={false}/>
    </mesh>
    {islands.map(({x,z,rx,rz},index)=><mesh key={x} geometry={islandShapes[index]} position={[x,wetlandWaterHeight,z]} scale={[rx,.10,rz]} castShadow receiveShadow>
      <meshStandardMaterial vertexColors bumpMap={islandBumpMap} bumpScale={.075} roughness={1}/>
    </mesh>)}
    <Grass blades={reeds}/>
    {flowers.map(({x,y,z,height,color},i)=><group key={i} position={[x,y,z]}>
      <mesh position-y={height/2}>
        <cylinderGeometry args={[.004,.005,height,5]}/>
        <meshStandardMaterial color="#777d45" roughness={1}/>
      </mesh>
      <mesh position-y={height} scale={[1,.46,1]}>
        <sphereGeometry args={[.025,8,5]}/>
        <meshStandardMaterial color={color} roughness={.9}/>
      </mesh>
    </group>)}
  </group>;
}
