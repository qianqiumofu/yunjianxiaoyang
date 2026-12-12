import * as T from 'three';
import {catalogSheepProfiles,type RelicSheepId} from './catalogSheepProfiles';

const facesRight=new Set<RelicSheepId>(['r5','r6','r13','r27','r28']);
const stoneMeadowSheep=new Set<RelicSheepId>(['r21','r22','r23','r24','r25','r26','r27','r28']);
const turnedHeads:Partial<Record<RelicSheepId,{pivot:number;left:number;right:number;collar:number}>>={
  r11:{pivot:.295,left:0,right:.59,collar:.43},
  r16:{pivot:.243,left:0,right:.486,collar:.40},
  r13:{pivot:.735,left:.47,right:1,collar:.51},
};
const eyeLevels=[
  .77,.82,.89,.81,.85,.89,.87,.84,.83,.74,.73,.86,.82,.76,.84,
  .83,.81,.83,.85,.87,.83,.89,.80,.81,.87,.88,.84,.91,.79,
];
type HornProfile={center:number;height:number;length:number;rise:number;spread:number;curve?:readonly (readonly [along:number,up:number,lateral:number,radius:number])[]};
// Horn silhouettes sit behind the muzzle. Locations are measured in the
// forward-facing profile after correcting the head orientation.
const hornProfiles:Partial<Record<RelicSheepId,HornProfile>>={
  r0:{center:.72,height:.82,length:.19,rise:.20,spread:.25,curve:[
    [.746,.795,.064,.066],[.719,.861,.134,.076],[.650,.902,.188,.078],
    [.580,.888,.213,.073],[.539,.825,.228,.064],[.553,.759,.223,.055],
    [.627,.706,.208,.044],[.674,.752,.190,.036],[.657,.801,.178,.024],
  ]},
  r1:{center:.76,height:.83,length:.15,rise:.17,spread:.21,curve:[
    [.79,.835,.058,.060],[.765,.91,.113,.071],[.71,.94,.158,.068],
    [.646,.909,.186,.062],[.605,.846,.194,.053],[.633,.784,.182,.044],
    [.686,.769,.163,.036],[.710,.813,.150,.025],
  ]},
  r2:{center:.80,height:.86,length:.095,rise:.075,spread:.16,curve:[
    [.765,.913,.085,.041],[.716,.938,.125,.048],[.670,.954,.157,.050],
    [.628,.946,.170,.046],[.608,.915,.176,.036],[.625,.887,.169,.017],
  ]},
  r3:{center:.73,height:.85,length:.13,rise:.15,spread:.17},
  r4:{center:.77,height:.86,length:.16,rise:.15,spread:.22},
  r5:{center:.72,height:.83,length:.15,rise:.16,spread:.20},
  r6:{center:.75,height:.84,length:.14,rise:.17,spread:.20},
  r7:{center:.72,height:.82,length:.16,rise:.18,spread:.22},
  r8:{center:.65,height:.85,length:.16,rise:.15,spread:.17},
  r9:{center:.83,height:.79,length:.13,rise:.20,spread:.19},
  r10:{center:.74,height:.82,length:.16,rise:.16,spread:.18},
  r11:{center:.72,height:.78,length:.16,rise:.19,spread:.19},
  r12:{center:.72,height:.79,length:.16,rise:.20,spread:.18},
  r13:{center:.75,height:.81,length:.16,rise:.19,spread:.18},
  r14:{center:.74,height:.82,length:.17,rise:.20,spread:.22,curve:[
    [.735,.866,.057,.063],
    [.692,.907,.130,.072],
    [.611,.927,.196,.071],
    [.522,.906,.223,.070],
    [.467,.855,.234,.066],
    [.473,.801,.241,.059],
    [.545,.769,.243,.052],
    [.623,.790,.241,.042],
    [.645,.837,.239,.032],
    [.612,.875,.229,.020],
  ]},
  r15:{center:.74,height:.85,length:.15,rise:.16,spread:.18},
  r16:{center:.75,height:.86,length:.22,rise:.19,spread:.24},
  r17:{center:.77,height:.85,length:.14,rise:.16,spread:.19},
  r18:{center:.77,height:.86,length:.13,rise:.16,spread:.19},
  r19:{center:.75,height:.75,length:.17,rise:.24,spread:.22},
  r20:{center:.72,height:.83,length:.16,rise:.18,spread:.22},
  r21:{center:.77,height:.86,length:.13,rise:.15,spread:.16},
  r22:{center:.77,height:.82,length:.16,rise:.20,spread:.18},
  r23:{center:.75,height:.84,length:.14,rise:.17,spread:.16},
  r26:{center:.77,height:.85,length:.12,rise:.13,spread:.16},
  r28:{center:.77,height:.81,length:.16,rise:.21,spread:.18},
};
const corners=[[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]];
const edges=[[0,1],[0,2],[0,4],[1,3],[1,5],[2,3],[2,6],[3,7],[4,5],[4,6],[5,7],[6,7]];

function contourDistances(mask:Uint8Array,width:number,height:number){
  const distance=new Float32Array(mask.length);
  distance.fill(width+height);
  for(let y=1;y<height-1;y++)for(let x=1;x<width-1;x++){
    const i=y*width+x;
    if(mask[i]!==mask[i-1]||mask[i]!==mask[i+1]||mask[i]!==mask[i-width]||mask[i]!==mask[i+width])distance[i]=.5;
  }
  for(let y=1;y<height;y++)for(let x=1;x<width-1;x++){
    const i=y*width+x;
    distance[i]=Math.min(distance[i],distance[i-1]+1,distance[i-width]+1,
      distance[i-width-1]+Math.SQRT2,distance[i-width+1]+Math.SQRT2);
  }
  for(let y=height-2;y>=0;y--)for(let x=width-2;x>0;x--){
    const i=y*width+x;
    distance[i]=Math.min(distance[i],distance[i+1]+1,distance[i+width]+1,
      distance[i+width-1]+Math.SQRT2,distance[i+width+1]+Math.SQRT2);
  }
  return distance;
}

function referenceCanvas(){
  return typeof document==='undefined'?new OffscreenCanvas(1,1):document.createElement('canvas');
}

function referenceContext(canvas:ReturnType<typeof referenceCanvas>,settings?:CanvasRenderingContext2DSettings){
  const context=canvas.getContext('2d',settings) as CanvasRenderingContext2D|OffscreenCanvasRenderingContext2D|null;
  if(!context)throw new Error('Could not open the sheep reference canvas');
  return context;
}

function alphaBounds(canvas:ReturnType<typeof referenceCanvas>){
  const ctx=referenceContext(canvas,{willReadFrequently:true});
  const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;
  let x0=canvas.width,y0=canvas.height,x1=0,y1=0;
  for(let y=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++){
    if(pixels[(y*canvas.width+x)*4+3]<128)continue;
    x0=Math.min(x0,x);x1=Math.max(x1,x);
    y0=Math.min(y0,y);y1=Math.max(y1,y);
  }
  if(x1<=x0||y1<=y0)throw new Error('Empty sheep reference');
  return {canvas,x:x0,y:y0,width:x1-x0+1,height:y1-y0+1};
}

function cropReference(id:RelicSheepId,image:HTMLImageElement|ImageBitmap){
  const canvas=referenceCanvas();
  const width='naturalWidth' in image?image.naturalWidth:image.width;
  const height='naturalHeight' in image?image.naturalHeight:image.height;
  const scale=Math.min(1,640/Math.max(width,height));
  canvas.width=Math.round(width*scale);
  canvas.height=Math.round(height*scale);
  referenceContext(canvas,{willReadFrequently:true}).drawImage(image,0,0,canvas.width,canvas.height);
  const crop=alphaBounds(canvas);
  const head=turnedHeads[id];
  if(!head)return crop;

  // Reverse only the turned head. Feather the join at the collar before extracting the mesh.
  const padding=12;
  const corrected=referenceCanvas();
  corrected.width=crop.width+padding*2;
  corrected.height=crop.height;
  const context=referenceContext(corrected,{willReadFrequently:true});
  context.drawImage(canvas,crop.x,crop.y,crop.width,crop.height,padding,0,crop.width,crop.height);
  const pixels=context.getImageData(0,0,corrected.width,corrected.height);
  const source=pixels.data.slice();
  for(let y=0;y<Math.ceil(head.collar*corrected.height);y++){
    const collarWeight=1-T.MathUtils.smoothstep(y/corrected.height,head.collar-.10,head.collar);
    for(let x=0;x<corrected.width;x++){
      const u=(x-padding)/crop.width;
      if(u<head.left||u>head.right)continue;
      const mirrored=Math.round(padding+(2*head.pivot-u)*crop.width);
      if(mirrored<0||mirrored>=corrected.width)continue;
      const to=(y*corrected.width+x)*4,from=(y*corrected.width+mirrored)*4;
      const oldAlpha=source[to+3]*(1-collarWeight),newAlpha=source[from+3]*collarWeight;
      const alpha=oldAlpha+newAlpha;
      for(let channel=0;channel<3;channel++){
        pixels.data[to+channel]=alpha?(source[to+channel]*oldAlpha+source[from+channel]*newAlpha)/alpha:0;
      }
      pixels.data[to+3]=alpha;
    }
  }
  context.putImageData(pixels,0,0);
  return alphaBounds(corrected);
}

function endColors(crop:ReturnType<typeof alphaBounds>,flip:boolean,baseColor:string){
  const source=referenceContext(crop.canvas).getImageData(crop.x,crop.y,crop.width,crop.height).data;
  const atlas=referenceCanvas();
  atlas.width=2;atlas.height=crop.height;
  const context=referenceContext(atlas);
  context.fillStyle=baseColor;
  context.fillRect(0,0,atlas.width,atlas.height);
  const output=context.getImageData(0,0,atlas.width,atlas.height);
  for(let end=0;end<2;end++){
    const fromLeft=flip?end===1:end===0;
    const direction=fromLeft?1:-1;
    for(let y=0;y<crop.height;y++){
      let edge=fromLeft?0:crop.width-1;
      while(edge>=0&&edge<crop.width&&source[(y*crop.width+edge)*4+3]<160)edge+=direction;
      if(edge<0||edge>=crop.width)continue;
      const color=[0,0,0];
      let samples=0;
      for(let i=2;i<Math.max(6,Math.round(crop.width*.07));i++){
        const x=edge+i*direction;
        if(x<0||x>=crop.width)break;
        const offset=(y*crop.width+x)*4;
        if(source[offset+3]<160)continue;
        for(let channel=0;channel<3;channel++)color[channel]+=source[offset+channel];
        samples++;
      }
      if(samples)for(let channel=0;channel<3;channel++)output.data[(y*2+end)*4+channel]=color[channel]/samples;
    }
  }
  const raw=output.data.slice();
  const blur=Math.max(2,Math.round(crop.height*.11));
  for(let y=0;y<crop.height;y++)for(let end=0;end<2;end++){
    for(let channel=0;channel<3;channel++){
      let sum=0,weight=0;
      for(let i=-blur;i<=blur;i++){
        const offset=T.MathUtils.clamp(y+i,0,crop.height-1);
        const w=blur+1-Math.abs(i);
        sum+=raw[(offset*2+end)*4+channel]*w;
        weight+=w;
      }
      output.data[(y*2+end)*4+channel]=sum/weight;
    }
  }
  context.putImageData(output,0,0);
  const texture=new T.CanvasTexture(atlas);
  texture.colorSpace=T.SRGBColorSpace;
  return texture;
}

function maskReference(crop:ReturnType<typeof cropReference>,columns:number,rows:number,flip:boolean){
  const staging=referenceCanvas();
  const width=columns+4,height=rows+4;
  staging.width=width;staging.height=height;
  const ctx=referenceContext(staging,{willReadFrequently:true});
  if(flip){ctx.translate(width,0);ctx.scale(-1,1)}
  ctx.drawImage(crop.canvas,crop.x,crop.y,crop.width,crop.height,2,2,columns,rows);
  const data=ctx.getImageData(0,0,width,height).data;
  const mask=new Uint8Array(width*height);
  for(let y=0;y<height;y++)for(let z=0;z<width;z++){
    mask[y*width+z]=data[((height-1-y)*width+z)*4+3]>=112?1:0;
  }
  return {mask,width,height};
}

function toeSpans(mask:Uint8Array,width:number,rows:number){
  const heights=new Uint8Array(width);
  const limit=Math.max(4,Math.round(rows*.15));
  for(let z=0;z<width;z++)for(let y=2;y<limit;y++)heights[z]|=mask[y*width+z];
  const spans:number[]=[];
  let start=-1;
  for(let z=0;z<=width;z++){
    if(heights[z]&&start<0)start=z;
    if(!heights[z]&&start>=0){
      if(z-start>=2)spans.push((start+z-1)/2);
      start=-1;
    }
  }
  return spans;
}

function volumeGeometry(field:Float32Array,nx:number,ny:number,nz:number,spacing:number,flip:boolean){
  const index=(x:number,y:number,z:number)=>x+nx*(y+ny*z);
  const cells=new Int32Array(field.length).fill(-1);
  const vertices:number[]=[],uvs:number[]=[],indices:number[]=[];
  const offsets=corners.map(([x,y,z])=>index(x,y,z));
  const values=new Float32Array(8);
  const midX=(nx-1)/2,midZ=(nz-1)/2;

  for(let z=0;z<nz-1;z++)for(let y=0;y<ny-1;y++)for(let x=0;x<nx-1;x++){
    const origin=index(x,y,z);
    let inside=0;
    for(let i=0;i<8;i++){
      values[i]=field[origin+offsets[i]];
      if(values[i]>0)inside++;
    }
    if(inside===0||inside===8)continue;
    let sx=0,sy=0,sz=0,crossings=0;
    for(const [a,b] of edges){
      if((values[a]>0)===(values[b]>0))continue;
      const t=values[a]/(values[a]-values[b]),p=corners[a],q=corners[b];
      sx+=T.MathUtils.lerp(p[0],q[0],t);
      sy+=T.MathUtils.lerp(p[1],q[1],t);
      sz+=T.MathUtils.lerp(p[2],q[2],t);
      crossings++;
    }
    const py=y+sy/crossings,pz=z+sz/crossings;
    cells[origin]=vertices.length/3;
    // Narrow the whole surface about the centerline so the skull, horns and body stay joined.
    vertices.push((x+sx/crossings-midX)*spacing*.7614*.85,(py-1.5)*spacing,(pz-midZ)*spacing);
    const u=T.MathUtils.clamp((pz-1.5)/(nz-4),0,1);
    uvs.push(flip?1-u:u,T.MathUtils.clamp((py-1.5)/(ny-4),0,1));
  }

  const strides=[1,nx,nx*ny];
  for(let z=1;z<nz-1;z++)for(let y=1;y<ny-1;y++)for(let x=1;x<nx-1;x++){
    const i=index(x,y,z),positive=field[i]>0;
    for(let axis=0;axis<3;axis++){
      if(positive===(field[i+strides[axis]]>0))continue;
      const a=strides[(axis+1)%3],b=strides[(axis+2)%3];
      const p=cells[i],q=cells[i-a],r=cells[i-a-b],s=cells[i-b];
      if(Math.min(p,q,r,s)<0)continue;
      if(positive)indices.push(p,q,r,p,r,s);
      else indices.push(p,r,q,p,s,r);
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

type Volume={field:Float32Array;nx:number;ny:number;nz:number;spacing:number};
type Point=readonly [x:number,y:number,z:number];

function addHornSegment(volume:Volume,from:Point,to:Point,startRadius:number,endRadius:number){
  const {field,nx,ny,nz,spacing}=volume;
  const midX=(nx-1)/2;
  const radius=Math.max(startRadius,endRadius);
  const [dx,dy,dz]=to.map((value,axis)=>value-from[axis]);
  const lengthSquared=dx*dx+dy*dy+dz*dz;
  const minX=Math.max(1,Math.floor((Math.min(from[0],to[0])-radius)/spacing+midX));
  const maxX=Math.min(nx-2,Math.ceil((Math.max(from[0],to[0])+radius)/spacing+midX));
  const minY=Math.max(1,Math.floor((Math.min(from[1],to[1])-radius)/spacing));
  const maxY=Math.min(ny-2,Math.ceil((Math.max(from[1],to[1])+radius)/spacing));
  const minZ=Math.max(1,Math.floor((Math.min(from[2],to[2])-radius)/spacing));
  const maxZ=Math.min(nz-2,Math.ceil((Math.max(from[2],to[2])+radius)/spacing));
  for(let z=minZ;z<=maxZ;z++)for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){
    const px=(x-midX)*spacing-from[0],py=y*spacing-from[1],pz=z*spacing-from[2];
    const t=T.MathUtils.clamp((px*dx+py*dy+pz*dz)/lengthSquared,0,1);
    const distance=Math.hypot(px-t*dx,py-t*dy,pz-t*dz);
    const i=x+nx*(y+ny*z);
    field[i]=Math.max(field[i],T.MathUtils.lerp(startRadius,endRadius,t)-distance);
  }
}

function addHornPair(volume:Volume,horns:HornProfile,columns:number,rows:number,skullWidth:number,deepCurl:boolean){
  const {spacing}=volume;
  if(horns.curve){
    const controlPoints=horns.curve;
    const curve=new T.CatmullRomCurve3(controlPoints.map(([along,up,lateral])=>
      new T.Vector3(lateral,(up*rows+1.5)*spacing,(along*columns+1.5)*spacing)));
    for(const side of [-1,1]){
      let p=curve.getPoint(0),radius=controlPoints[0][3];
      for(let i=1;i<=36;i++){
        const t=i/36,segment=t*(controlPoints.length-1);
        const before=Math.min(controlPoints.length-2,Math.floor(segment));
        const nextRadius=T.MathUtils.lerp(controlPoints[before][3],controlPoints[before+1][3],segment-before);
        const next=curve.getPoint(t);
        addHornSegment(volume,[side*p.x,p.y,p.z],[side*next.x,next.y,next.z],radius,nextRadius);
        p=next;
        radius=nextRadius;
      }
    }
    return;
  }
  const span=columns*spacing,height=rows*spacing;
  const length=horns.length*span*(deepCurl?1.11:1);
  const rise=horns.rise*height;
  const rootRadius=Math.max(2.35*spacing,Math.min(.066,horns.spread*.34,rise*.39));
  const centerZ=(horns.center*columns+1.5)*spacing;
  const centerY=Math.min((horns.height*rows+1.5)*spacing,height-rise*.49-rootRadius*.68);
  const root:Point=[skullWidth*.43,centerY-rise*.26,centerZ+length*.46];
  const path=[new T.Vector3(...root)];
  for(let i=0;i<=14;i++){
    const t=i/14, angle=T.MathUtils.lerp(.72,5.63,t);
    const curl=T.MathUtils.lerp(1,deepCurl?.40:.52,t);
    path.push(new T.Vector3(
      T.MathUtils.lerp(horns.spread*.66,horns.spread*.94,Math.sin(t*Math.PI*.66)),
      centerY+Math.sin(angle)*rise*.72*curl,
      centerZ+Math.cos(angle)*length*.82*curl,
    ));
  }
  const curve=new T.CatmullRomCurve3(path);
  for(const side of [-1,1]){
    let previous:Point=[root[0]*side,root[1],root[2]];
    let radius=rootRadius;
    for(let i=1;i<=24;i++){
      const t=i/24,p=curve.getPoint(t);
      const point:Point=[p.x*side,p.y,p.z];
      const nextRadius=T.MathUtils.lerp(rootRadius,spacing*1.08,t);
      addHornSegment(volume,previous,point,radius,nextRadius);
      previous=point;
      radius=nextRadius;
    }
  }
}

function removeDetachedVolumes({field,nx,ny,nz}:Volume){
  const component=new Int32Array(field.length);
  const queue=new Int32Array(field.length);
  let label=0,largest=0,largestSize=0;
  const visit=(index:number,tail:number)=>{
    if(field[index]<=0||component[index])return tail;
    component[index]=label;
    queue[tail]=index;
    return tail+1;
  };
  for(let first=0;first<field.length;first++){
    if(field[first]<=0||component[first])continue;
    label++;
    let tail=visit(first,0);
    for(let head=0;head<tail;head++){
      const i=queue[head],x=i%nx,y=Math.floor(i/nx)%ny,z=Math.floor(i/(nx*ny));
      if(x>0)tail=visit(i-1,tail);
      if(x<nx-1)tail=visit(i+1,tail);
      if(y>0)tail=visit(i-nx,tail);
      if(y<ny-1)tail=visit(i+nx,tail);
      if(z>0)tail=visit(i-nx*ny,tail);
      if(z<nz-1)tail=visit(i+nx*ny,tail);
    }
    if(tail>largestSize){largest=label;largestSize=tail;}
  }
  for(let i=0;i<field.length;i++){
    if(component[i]&&component[i]!==largest)field[i]=-field[i];
  }
}

function sculptThreeJadeRams(volume:Volume,columns:number,rows:number){
  const {field,nx,ny,nz,spacing}=volume;
  const height=rows*spacing,length=columns*spacing;
  // Torso, haunch, chest, neck, head and tail, in reference-image proportions.
  const forms=[
    [.43,.49,.37,.34,.25],
    [.237,.54,.326,.197,.225],
    [.695,.49,.32,.19,.25],
    [.735,.666,.184,.138,.211],
    [.802,.823,.157,.166,.134],
    [.098,.501,.077,.08,.097],
  ] as const;
  field.fill(-spacing*3);
  for(let z=1;z<nz-1;z++)for(let y=1;y<ny-1;y++)for(let x=1;x<nx-1;x++){
    const along=(z-1.5)/columns,up=(y-1.5)/rows,lateral=(x-(nx-1)/2)*spacing;
    let surface=-spacing*3;
    for(const [centerZ,centerY,width,run,rise] of forms){
      const distance=Math.hypot(lateral/width,(along-centerZ)/run,(up-centerY)/rise);
      const part=Math.min(width,run*length,rise*height)*(1-distance);
      const blend=Math.max(0,.045-Math.abs(surface-part));
      surface=Math.max(surface,part)+blend*blend/.18;
    }
    field[x+nx*(y+ny*z)]=surface;
  }
  for(const side of [-1,1]){
    for(const [hip,hoof] of [[.225,.19],[.70,.74]]){
      const upper:Point=[side*.18,.39*height,(hip*columns+1.5)*spacing];
      const ankle:Point=[side*.18,.113*height,(hoof*columns+1.5)*spacing];
      const toe:Point=[side*.18,.058+1.5*spacing,(hoof*columns+1.5)*spacing+.026];
      addHornSegment(volume,upper,ankle,.108,.065);
      addHornSegment(volume,ankle,toe,.065,.061);
    }
  }
}

export function buildSheepReference(id:RelicSheepId,image:HTMLImageElement|ImageBitmap){
  const profile=catalogSheepProfiles[id],resting='resting' in profile;
  const bronzeHead=profile.finish==='bronze';
  const crop=cropReference(id,image),flip=!facesRight.has(id);
  const longest=Math.max(crop.width,crop.height);
  const columns=Math.round(crop.width/longest*92),rows=Math.round(crop.height/longest*92);
  const {mask,width:nz,height:ny}=maskReference(crop,columns,rows,flip);
  const distance=contourDistances(mask,nz,ny);
  const modelHeight=resting?Math.max(.67,profile.headHeight-.08):profile.headHeight+.27;
  const spacing=modelHeight/rows;
  // Keep the volume boundary outside the fullest torso and both horns.
  const bodyWidth=profile.width*.94;
  const maxTorsoDepth=.054+bodyWidth*1.09;
  const halfExtent=Math.max(.49,maxTorsoDepth,hornProfiles[id]?.spread??0)+spacing*3;
  const restoreOriginal=Number(id.slice(1))<=18;
  const ceramicSheep=profile.finish==='glaze';
  const nx=Math.ceil((restoreOriginal&&id!=='r9'&&!ceramicSheep?.49:halfExtent)/spacing)*2+1;
  const field=new Float32Array(nx*ny*nz);
  const spans=resting?[]:toeSpans(mask,nz,rows);
  // A side-view card may show its hooves staggered. Build two aligned pairs for the standing pose.
  let pairedHooves:number[]=[];
  if((!restoreOriginal||id==='r9')&&id!=='r24'&&spans.length>=3){
    let split=1;
    for(let i=2;i<spans.length;i++){
      if(spans[i]-spans[i-1]>spans[split]-spans[split-1])split=i;
    }
    pairedHooves=[spans.slice(0,split),spans.slice(split)].map(pair=>
      pair.reduce((sum,position)=>sum+position,0)/pair.length);
  }
  const eyeLevel=eyeLevels[Number(id.slice(1))];
  const horns=hornProfiles[id];
  const deepCurl=id==='r5'||id==='r7';
  const skullTop=Math.min(.991,horns?Math.max(eyeLevel+.075,horns.height+.055):eyeLevel+.105);
  const skullRise=resting?.175:.19;
  const skullCenter=horns?horns.center+horns.length*.36:.85;
  const skullLength=horns?Math.max(.112,horns.length*.85):.125;
  const skullWidth=horns?Math.max(.121,Math.min(.155,horns.spread*.69)):.116;
  const smoothNeck=stoneMeadowSheep.has(id);
  const thickerStoneNeck=id==='r22'||id==='r28';

  for(let z=0;z<nz;z++)for(let y=0;y<ny;y++){
    const i=y*nz+z,edge=(mask[i]?1:-1)*distance[i]*spacing;
    const across=(z-1.5)/columns,up=(y-1.5)/rows;
    const headZone=T.MathUtils.smoothstep(up,eyeLevel-.23,eyeLevel-.045)
      *T.MathUtils.smoothstep(across,.43,.74);
    const body=Math.exp(-(Math.abs((across-.40)/.43)**3)-(Math.abs((up-(resting?.42:.50))/.37)**3));
    const rounding=Math.sqrt(T.MathUtils.clamp(distance[i]/T.MathUtils.lerp(7.5,3.5,headZone),0,1));
    const muzzle=.105+.025*T.MathUtils.smoothstep(up,eyeLevel-.15,eyeLevel);
    const torsoFullness=.18
      *T.MathUtils.smoothstep(across,.12,.39)
      *(1-T.MathUtils.smoothstep(across,.48,.72))
      *T.MathUtils.smoothstep(up,resting?.12:.28,resting?.30:.44)
      *(1-T.MathUtils.smoothstep(up,resting?.55:.64,resting?.74:.80));
    const shoulderDepth=.054+body*bodyWidth*(.91+torsoFullness);
    const neckBlend=restoreOriginal?headZone:T.MathUtils.smoothstep(across,.47,.80)
      *T.MathUtils.smoothstep(up,.39,eyeLevel-.10);
    const neckFullness=id==='r22'
      ?T.MathUtils.smoothstep(across,.50,.70)
        *(1-T.MathUtils.smoothstep(across,.82,.96))
        *T.MathUtils.smoothstep(up,.33,.52)
        *(1-T.MathUtils.smoothstep(up,eyeLevel-.17,eyeLevel-.04))
      :0;
    const neckScale=1+.26*neckFullness;
    const half=T.MathUtils.lerp(shoulderDepth,muzzle,neckBlend)*rounding*neckScale;
    // Replace the rear horn silhouette with swept geometry instead of
    // extruding it through the center of the head.
    const behindHead=horns?1-T.MathUtils.smoothstep(across,skullCenter-skullLength*.8,skullCenter-skullLength*.25):0;
    const aboveNeck=horns?T.MathUtils.smoothstep(up,horns.height-horns.rise*.92,horns.height-horns.rise*.42):0;
    const napeBlend=smoothNeck||restoreOriginal?0:T.MathUtils.smoothstep(across,.49,.64)
      *(1-T.MathUtils.smoothstep(across,.70,.80))
      *T.MathUtils.smoothstep(up,eyeLevel-.26,eyeLevel-.13)
      *(1-T.MathUtils.smoothstep(up,eyeLevel-.07,eyeLevel+.01));
    const lampThroat=id==='r2'
      ?T.MathUtils.smoothstep(across,.76,.93)*T.MathUtils.smoothstep(up,.53,.66)
        *(1-T.MathUtils.smoothstep(up,.70,.79))
      :0;
    const silhouetteDepth=T.MathUtils.lerp(half*(1-.18*napeBlend),-spacing,behindHead*aboveNeck);
    const joins=resting?1:T.MathUtils.smoothstep(up,.22,.36);
    const hoofDistance=Math.min(...pairedHooves.map(hoof=>Math.abs(hoof-z)))*spacing;
    const legBlend=T.MathUtils.smoothstep(up,.22,smoothNeck||id==='r9'?.39:.32);
    const originalFoot=(!smoothNeck||id==='r24')&&spans.length>=3?spans.reduce((best,at,j)=>
      Math.abs(at-z)<Math.abs(spans[best]-z)?j:best,0):-1;
    for(let x=0;x<nx;x++){
      const cross=(x-(nx-1)/2)*spacing;
      const lateral=Math.abs(cross);
      const shell=silhouetteDepth-lateral;
      const legCenter=(.135+bodyWidth*.08)*(1-.32*joins);
      const offset=originalFoot<0?lateral-legCenter:cross-(originalFoot%2===0?legCenter:-legCenter);
      const limbs=.022+.075*rounding-Math.abs(offset);
      const hip=limbs-.13*T.MathUtils.smoothstep(up,.28,.47);
      const bodyAndLegs=resting?shell:Math.max(T.MathUtils.lerp(limbs,shell,joins),hip);
      const headCeiling=bronzeHead&&across>.57
        ?(Math.min(.92,eyeLevel+(id==='r0'?.043:.115))-up)*modelHeight
          -.30*((across-.84)**2+cross*cross)
          -(id==='r0'?.12*T.MathUtils.smoothstep(across,.86,1):0)
        :Infinity;
      const silhouette=Math.min(edge-.035*lampThroat,bodyAndLegs,headCeiling);
      if(pairedHooves.length&&legBlend<1){
        const hoofRadius=.058+.036*T.MathUtils.smoothstep(up,.04,.26);
        const pairedLegs=Math.min(hoofRadius-Math.hypot(lateral-legCenter,hoofDistance), (y-1.5)*spacing);
        field[x+nx*(y+ny*z)]=T.MathUtils.lerp(pairedLegs,silhouette,legBlend);
      }else{
        field[x+nx*(y+ny*z)]=silhouette;
      }
    }
  }

  if(id==='r28'){
    // Extend the neck in the side profile, in the space between the nape and shoulder.
    for(let z=1;z<nz-1;z++)for(let y=1;y<ny-1;y++){
      const along=((z-1.5)/columns-.735)/.158;
      const up=((y-1.5)/rows-.645)/.22;
      const section=1-along*along-up*up;
      if(section<=0)continue;
      for(let x=1;x<nx-1;x++){
        const lateral=(x-(nx-1)/2)*spacing/.105;
        const neck=.105*(1-Math.sqrt(1-section+lateral*lateral));
        const index=x+nx*(y+ny*z);
        field[index]=Math.max(field[index],neck);
      }
    }
  }

  // Seal the crown and back of the head with a solid that overlaps the neck.
  // A gap in the source side silhouette must not punch through this volume.
  for(let z=1;z<nz-1;z++)for(let y=1;y<ny-1;y++){
    const along=((z-1.5)/columns-skullCenter)/skullLength;
    const vertical=((y-1.5)/rows-skullTop+skullRise)/skullRise;
    const section=1-along**2-vertical**2;
    if(section<=0)continue;
    for(let x=1;x<nx-1;x++){
      const lateral=(x-(nx-1)/2)*spacing/skullWidth;
      const skull=skullWidth*(1-Math.sqrt(1-section+lateral*lateral));
      const index=x+nx*(y+ny*z);
      // Keep the crown fill inside the neck surface where it meets the throat.
      const crownWeight=restoreOriginal?1:T.MathUtils.smoothstep((y-1.5)/rows,eyeLevel-.13,eyeLevel+.03);
      field[index]=T.MathUtils.lerp(field[index],Math.max(field[index],skull),crownWeight);
    }
  }
  if(id==='r11')sculptThreeJadeRams({field,nx,ny,nz,spacing},columns,rows);

  if(id==='r16'){
    // Build a standing model from the card's proportions. The reference's
    // lifted legs and turned head are pose choices, so model the neutral stance.
    const forms=[
      [.445,.483,.2482,.338,.19,0],
      [.255,.494,.23715,.218,.188,-.09],
      [.681,.466,.1921,.158,.187,-.16],
      [.731,.627,.155,.105,.185,-.16],
      [.778,.813,.148,.115,.110,0],
      [.850,.776,.124,.105,.079,-.12],
      [.914,.788,.105,.058,.062,-.16],
      [.103,.548,.053,.058,.028,-.35],
      [.057,.575,.036,.036,.038,-.48],
    ] as const;
    const length=columns*spacing;
    field.fill(-spacing*3);
    for(let z=1;z<nz-1;z++)for(let y=1;y<ny-1;y++)for(let x=1;x<nx-1;x++){
      const along=(z-1.5)/columns,up=(y-1.5)/rows,lateral=(x-(nx-1)/2)*spacing;
      let shape=-spacing*3;
      for(const [centerZ,centerY,width,run,rise,pitch] of forms){
        const forward=along-centerZ;
        const distance=Math.hypot(lateral/width,forward/run,(up-centerY+pitch*forward)/rise);
        const part=Math.min(width,run*length,rise*modelHeight)*(1-distance);
        const overlap=Math.max(0,.051-Math.abs(shape-part));
        shape=Math.max(shape,part)+overlap*overlap/.204;
      }
      field[x+nx*(y+ny*z)]=shape;
    }
    const volume={field,nx,ny,nz,spacing};
    for(const side of [-1,1])for(const [hip,knee,foot] of [[.238,.216,.206],[.683,.686,.693]]){
      const upper:Point=[side*.159,.397*modelHeight,(hip*columns+1.5)*spacing];
      const middle:Point=[side*.151,.203*modelHeight,(knee*columns+1.5)*spacing];
      const hoof:Point=[side*.153,.054+1.5*spacing,(foot*columns+1.5)*spacing];
      const toe:Point=[hoof[0],hoof[1],hoof[2]+.038];
      addHornSegment(volume,upper,middle,.093,.054);
      addHornSegment(volume,middle,hoof,.054,.051);
      addHornSegment(volume,hoof,toe,.053,.049);
    }
  }

  if(id==='r9'){
    // Replace the thin projected throat with a rounded volume that reaches forward.
    for(let y=1;y<ny-1;y++){
      const up=(y-1.5)/rows;
      const weight=T.MathUtils.smoothstep(up,.36,.48)*(1-T.MathUtils.smoothstep(up,.60,.69));
      const center=T.MathUtils.lerp(.745,.816,T.MathUtils.smoothstep(up,.44,.70));
      const vertical=(up-.572)/.16;
      for(let z=1;z<nz-1;z++){
        const along=(z-1.5)/columns;
        const section=vertical*vertical+((along-center)/.131)**2;
        const muzzleUp=(up-.674)/.069;
        const muzzleAlong=(along-.944+.14*(up-.674))/.067;
        const muzzleSection=muzzleUp*muzzleUp+muzzleAlong*muzzleAlong;
        if(weight===0&&section>=1&&muzzleSection>=1)continue;
        for(let x=1;x<nx-1;x++){
          const i=x+nx*(y+ny*z);
          const lateral=(x-(nx-1)/2)*spacing;
          const trim=T.MathUtils.lerp(1.12,center+.075,weight);
          const original=Math.min(field[i],(trim-along)*columns*spacing);
          const neck=.207*(1-Math.sqrt(section+(lateral/.207)**2));
          const blend=Math.max(0,.026-Math.abs(neck-original));
          const muzzle=.078*(1-Math.sqrt(muzzleSection+(lateral/.103)**2));
          const neckAndHead=Math.max(original,neck)+blend*blend/.104;
          const muzzleBlend=Math.max(0,.032-Math.abs(neckAndHead-muzzle));
          field[i]=Math.max(neckAndHead,muzzle)+muzzleBlend*muzzleBlend/.128;
        }
      }
    }
  }

  if(restoreOriginal&&horns&&id!=='r11'&&id!=='r16'){
    const jadeNape=profile.finish==='jade';
    const [start,end]=id==='r0'?[.27,.62]:id==='r1'?[.49,.68]:id==='r2'?[.53,.74]
      :id==='r9'?[.61,.80]
        :id==='r15'?[.43,.72]:id==='r17'?[.46,.73]:id==='r18'?[.48,.74]
        :jadeNape?[Math.max(.43,horns.center-.28),horns.center+.035]
        :[Math.max(.46,horns.center-.23),horns.center-.025];
    // The lowest nearby silhouette sample gives the back-side anchor without
    // allowing a thin upward spike to set the height of the whole nape.
    let backHeight=1;
    for(const sample of [start-.065,start-.04,start-.015]){
      const z=Math.round(sample*columns+1.5);
      let y=ny-2;
      while(y>1&&!mask[y*nz+z])y--;
      if(y>1)backHeight=Math.min(backHeight,(y-1.5)/rows);
    }
    const low=id==='r0'?.635:id==='r1'?.66:id==='r2'?.64:id==='r9'?.755
      :id==='r15'?.637:id==='r17'?.67:id==='r18'?.71
      :Math.min(backHeight+.018,eyeLevel-.10);
    const high=id==='r0'?.77:id==='r1'?.81:id==='r2'?.83
      :Math.max(low+.04,eyeLevel+.015);
    for(let z=1;z<nz-1;z++){
      const along=(z-1.5)/columns;
      const weight=T.MathUtils.smoothstep(along,start-.05,start)
        *(1-T.MathUtils.smoothstep(along,end-.015,end+(jadeNape?.075:.035)));
      if(weight===0)continue;
      const t=T.MathUtils.clamp((along-start)/(end-start),0,1);
      const rise=jadeNape?t*t*t:t*t;
      const ceiling=T.MathUtils.lerp(1,T.MathUtils.lerp(low,high,rise),weight)*modelHeight;
      for(let y=1;y<ny-1;y++)for(let x=1;x<nx-1;x++){
        const i=x+nx*(y+ny*z);
        const lateral=(x-(nx-1)/2)*spacing;
        field[i]=Math.min(field[i],ceiling-(y-1.5)*spacing-.52*weight*lateral*lateral);
      }
    }
  }

  if(id==='r0'||id==='r2'){
    // Replace the card extrusion around the head, including its baked-in ear and horn silhouette.
    const forms=id==='r0'?[
      [.715,.628,.153,.128,.131,-.14],
      [.714,.739,.164,.119,.116,.12],
      [.796,.698,.153,.128,.099,.34],
      [.904,.661,.119,.087,.065,.29],
      [.896,.622,.112,.083,.036,.08],
    ] as const:[
      [.747,.706,.115,.100,.155,-.10],
      [.755,.848,.142,.121,.113,0],
      [.831,.823,.131,.119,.075,.30],
      [.925,.829,.097,.063,.048,.12],
      [.906,.803,.092,.069,.028,-.05],
    ] as const;
    for(let z=1;z<nz-1;z++)for(let y=1;y<ny-1;y++){
      const along=(z-1.5)/columns,up=(y-1.5)/rows;
      const crown=T.MathUtils.smoothstep(up,.78,.88);
      const headWeight=id==='r0'
        ?T.MathUtils.smoothstep(along,.48-.12*crown,.64-.18*crown)
        :T.MathUtils.smoothstep(along,.57-.07*crown,.66-.09*crown);
      const muzzleWeight=T.MathUtils.smoothstep(along,.83,.94);
      const faceWeight=headWeight*(id==='r0'
        ?T.MathUtils.smoothstep(up,.53-.035*muzzleWeight,.67-.075*muzzleWeight)
        :T.MathUtils.smoothstep(up,.58-.05*muzzleWeight,.75-.09*muzzleWeight));
      const weight=id==='r0'?Math.max(faceWeight,
        T.MathUtils.smoothstep(along,.19,.29)*T.MathUtils.smoothstep(up,.64,.73)):faceWeight;
      if(weight===0)continue;
      for(let x=1;x<nx-1;x++){
        const lateral=(x-(nx-1)/2)*spacing;
        let shape=-spacing*4;
        for(const [centerZ,centerY,width,run,rise,pitch] of forms){
          const forward=along-centerZ,vertical=up-centerY;
          const a=forward*Math.cos(pitch)-vertical*Math.sin(pitch);
          const b=forward*Math.sin(pitch)+vertical*Math.cos(pitch);
          const part=width*(1-Math.hypot(lateral/width,a/run,b/rise));
          const join=Math.max(0,.034-Math.abs(shape-part));
          shape=Math.max(shape,part)+join*join/.136;
        }
        const index=x+nx*(y+ny*z);
        field[index]=T.MathUtils.lerp(field[index],shape,weight);
      }
    }
  }

  if(id==='r1'||(ceramicSheep&&id!=='r16')||(profile.finish==='jade'&&id!=='r11')){
    // Restore the rounded cranium after shaping the nape, then attach the horns.
    const centerZ=bronzeHead?.83:skullCenter-(id==='r14'?.081:.065);
    const centerY=eyeLevel-(bronzeHead?.025:.044);
    const craniumRise=bronzeHead?.125:.145;
    const craniumLength=bronzeHead?.145:Math.max(.13,skullLength*.95)*(id==='r14'?1.10:1);
    const craniumWidth=bronzeHead?.158:Math.max(.148,skullWidth*1.1)*(id==='r14'?1.14:1);
    for(let z=1;z<nz-1;z++)for(let y=1;y<ny-1;y++){
      const along=((z-1.5)/columns-centerZ)/craniumLength;
      const up=((y-1.5)/rows-centerY)/craniumRise;
      const section=1-along*along-up*up;
      if(section<=0)continue;
      for(let x=1;x<nx-1;x++){
        const lateral=(x-(nx-1)/2)*spacing/craniumWidth;
        const i=x+nx*(y+ny*z);
        const skull=craniumWidth*(1-Math.sqrt(1-section+lateral*lateral));
        const overlap=bronzeHead?0:Math.max(0,.035-Math.abs(field[i]-skull));
        field[i]=Math.max(field[i],skull)+overlap*overlap/.14;
      }
    }
  }

  if(id==='r7'){
    // Round off the nape where the filled cranium meets the shoulder.
    // Apply this before the horns so their roots and curls stay intact.
    for(let z=1;z<nz-1;z++){
      const along=(z-1.5)/columns;
      const weight=T.MathUtils.smoothstep(along,.48,.55)*(1-T.MathUtils.smoothstep(along,.70,.77));
      if(weight===0)continue;
      const rise=T.MathUtils.clamp((along-.54)/.22,0,1);
      const ceiling=T.MathUtils.lerp(1,.651+.164*rise**2,weight)*modelHeight;
      for(let y=1;y<ny-1;y++)for(let x=1;x<nx-1;x++){
        const i=x+nx*(y+ny*z);
        const lateral=(x-(nx-1)/2)*spacing;
        field[i]=Math.min(field[i],ceiling-(y-1.5)*spacing-.32*weight*lateral*lateral);
      }
    }
  }

  if(id==='r11'){
    const volume={field,nx,ny,nz,spacing};
    const earZ=(.80*columns+1.5)*spacing;
    for(const side of [-1,1]){
      const root:Point=[side*.091,.785*modelHeight,earZ];
      const middle:Point=[side*.167,.77*modelHeight,earZ-.025];
      const tip:Point=[side*.227,.744*modelHeight,earZ-.057];
      addHornSegment(volume,root,middle,.045,.036);
      addHornSegment(volume,middle,tip,.036,.015);
    }
  }
  const headWithoutHorns=id==='r0'||id==='r2'||id==='r11'||id==='r14'||id==='r16'?field.slice():null;
  if(horns){
    // The water dropper's actual horns hug the cheeks; its lid is absent
    // from the character silhouette and should contribute no back volume.
    const hornShape=id==='r4'?{center:.74,height:.82,length:.095,rise:.105,spread:.135}:horns;
    const volume={field,nx,ny,nz,spacing};
    if(id==='r22'||id==='r28'){
      // The stone original has a broad, shallow spiral carved against each cheek.
      const center=id==='r28'?.625:.65;
      const height=id==='r28'?.815:.79;
      for(const side of [-1,1]){
        let previous:Point=[side*.055,(height+.095)*modelHeight,((center+.09)*columns+1.5)*spacing];
        let radius=.052;
        for(let i=0;i<=28;i++){
          const t=i/28,angle=.75+t*Math.PI*2.02;
          const curl=1-.78*t;
          const point:Point=[
            side*T.MathUtils.lerp(.105,.145,Math.sin(t*Math.PI)),
            (height+Math.sin(angle)*.145*curl)*modelHeight,
            ((center+Math.cos(angle)*.142*curl)*columns+1.5)*spacing,
          ];
          const nextRadius=T.MathUtils.lerp(.058,.024,t);
          addHornSegment(volume,previous,point,radius,nextRadius);
          previous=point;
          radius=nextRadius;
        }
      }
    }else{
      if((profile.finish==='jade'||ceramicSheep)&&!hornShape.curve){
        const height=rows*spacing,span=columns*spacing;
        const baseRadius=Math.max(.105,Math.min(.19,(hornShape.length*span+hornShape.rise*height)*.53));
        const radius=baseRadius*(id==='r18'?1.12:1);
        const thickness=Math.min(.054,baseRadius*.31)*(id==='r18'?1.15:1);
        const centerY=Math.min(hornShape.height,(height-radius-thickness-spacing*2)/height);
        const centerZ=Math.min(hornShape.center,skullCenter-radius*.60/span);
        const side=id==='r16'?.219:Math.max(skullWidth+.108,hornShape.spread*1.08);
        const anchor=id==='r16'
          ?[.775,.842,.055,thickness*.85] as const
          :[skullCenter-.065,eyeLevel-.044,.028,thickness*.78] as const;
        const root=id==='r16'
          ?[.755,.866,.121,thickness] as const
          :[skullCenter-.097,Math.min(eyeLevel+.094,.94),skullWidth*.73,thickness] as const;
        const spiral=Array.from({length:27},(_,i)=>{
          const t=i/26,angle=1.04+t*Math.PI*2.43;
          const ring=radius*T.MathUtils.lerp(1,.12,t);
          return [
            centerZ+Math.cos(angle)*ring/span-.007*(1-T.MathUtils.smoothstep(t,0,.16)),
            centerY+Math.sin(angle)*ring/height,
            side+thickness*.44*Math.sin(t*Math.PI*.85)+thickness*.78*t*t,
            T.MathUtils.lerp(thickness,Math.max(.017,spacing*1.45),t),
          ] as const;
        });
        addHornPair(volume,{...hornShape,curve:[anchor,root,...spiral]},columns,rows,skullWidth,deepCurl);
      }else{
        addHornPair(volume,hornShape,columns,rows,skullWidth,deepCurl);
      }
    }
  }

  const bronzeHorns=id==='r2'?field.slice():null;
  if(id==='r2'){
    const volume={field,nx,ny,nz,spacing};
    for(const side of [-1,1]){
      const root:Point=[side*.105,.851*modelHeight,(.742*columns+1.5)*spacing];
      const middle:Point=[side*.185,.846*modelHeight,(.671*columns+1.5)*spacing];
      const tip:Point=[side*.251,.867*modelHeight,(.601*columns+1.5)*spacing];
      addHornSegment(volume,root,middle,.038,.032);
      addHornSegment(volume,middle,tip,.032,.011);
    }
  }

  // Smooth the single volume before extracting its surface so the profile wraps
  // continuously over the back and muzzle, including where the silhouette bends.
  let surface=field;
  let filtered=new Float32Array(field.length);
  for(const stride of [1,nx,nx*ny,1,nx,nx*ny]){
    filtered.set(surface);
    for(let z=1;z<nz-1;z++)for(let y=1;y<ny-1;y++)for(let x=1;x<nx-1;x++){
      const i=x+nx*(y+ny*z);
      filtered[i]=surface[i]*.64+(surface[i-stride]+surface[i+stride])*.18;
    }
    [surface,filtered]=[filtered,surface];
  }
  if(ceramicSheep){
    // A diagonally alternating voxel face makes two extracted sheets share an edge.
    // Resolve the weakest sample on each such face before building the mesh.
    const strides=[1,nx,nx*ny];
    for(let pass=0;pass<6;pass++){
      let changed=false;
      for(let z=1;z<nz-2;z++)for(let y=1;y<ny-2;y++)for(let x=1;x<nx-2;x++){
        const origin=x+nx*(y+ny*z);
        for(let axis=0;axis<3;axis++){
          const a=strides[axis],b=strides[(axis+1)%3];
          const p=surface[origin]>0,q=surface[origin+a]>0;
          const r=surface[origin+b]>0,s=surface[origin+a+b]>0;
          if(p!==s||q!==r||p===q)continue;
          const corners=[origin,origin+a,origin+b,origin+a+b];
          const weakest=corners.reduce((best,i)=>Math.abs(surface[i])<Math.abs(surface[best])?i:best);
          surface[weakest]=surface[weakest]>0?-spacing*.12:spacing*.12;
          changed=true;
        }
      }
      if(!changed)break;
    }
  }
  removeDetachedVolumes({field:surface,nx,ny,nz,spacing});
  const geometry=volumeGeometry(surface,nx,ny,nz,spacing,flip);
  if(headWithoutHorns){
    const positions=geometry.attributes.position,uv=geometry.attributes.uv;
    const hornMask=bronzeHorns?new Float32Array(positions.count):null;
    for(let i=0;i<positions.count;i++){
      const x=T.MathUtils.clamp(Math.round(positions.getX(i)/(spacing*.7614*.85)+(nx-1)/2),0,nx-1);
      const y=T.MathUtils.clamp(Math.round(positions.getY(i)/spacing+1.5),0,ny-1);
      const z=T.MathUtils.clamp(Math.round(positions.getZ(i)/spacing+(nz-1)/2),0,nz-1);
      const sample=x+nx*(y+ny*z);
      const hornWeight=T.MathUtils.smoothstep(field[sample]-headWithoutHorns[sample],spacing*.4,spacing*1.7);
      if(id==='r0'){
        const u=uv.getX(i),v=uv.getY(i);
        const weight=T.MathUtils.smoothstep(field[sample]-headWithoutHorns[sample],spacing*.1,spacing*.95);
        const hornU=T.MathUtils.clamp(.46+(u-.28)*.76,.43,.64);
        const hornV=T.MathUtils.clamp(.78+(v-.70)*.46,.78,.895);
        const eyeWeight=T.MathUtils.smoothstep(u,.12,.21)*(1-T.MathUtils.smoothstep(u,.29,.35))
          *T.MathUtils.smoothstep(v,.64,.68)*(1-T.MathUtils.smoothstep(v,.73,.78));
        uv.setXY(i,T.MathUtils.lerp(u+.058*eyeWeight,hornU,weight),T.MathUtils.lerp(v,hornV,weight));
        continue;
      }
      if(id==='r2'){
        const u=uv.getX(i),v=uv.getY(i);
        const appendageWeight=hornWeight*T.MathUtils.smoothstep(v,.80,.84)
          *(1-T.MathUtils.smoothstep(u,.43,.49));
        // Sample the solid cheek patina so the back of each curved appendage
        // never picks up the transparent gaps in the side card.
        uv.setXY(i,T.MathUtils.lerp(u,.184+u*.20,appendageWeight),
          T.MathUtils.lerp(v,.770+(v-.84)*.35,appendageWeight));
        if(hornMask&&bronzeHorns){
          hornMask[i]=T.MathUtils.smoothstep(bronzeHorns[sample]-headWithoutHorns[sample],spacing*.05,spacing*.82);
        }
        continue;
      }
      if(id==='r16'){
        const u=uv.getX(i),v=uv.getY(i);
        const leg=1-T.MathUtils.smoothstep(v,.20,.38);
        const legU=u<.5?.080+(u-.307)*.68:.875+(u-.794)*.70;
        const bodyU=T.MathUtils.lerp(u,T.MathUtils.clamp(legU,0,1),leg);
        const back=T.MathUtils.smoothstep(u,.25,.37)*(1-T.MathUtils.smoothstep(u,.92,.99));
        const backHeight=T.MathUtils.lerp(.563,.622,T.MathUtils.smoothstep(u,.44,.76));
        const bodyV=T.MathUtils.lerp(v,.45+(backHeight-.45)*T.MathUtils.smoothstep(v,.45,.71),
          back*T.MathUtils.smoothstep(v,.45,.52));
        const face=(1-T.MathUtils.smoothstep(u,.25,.32))*T.MathUtils.smoothstep(v,.64,.73);
        const eyeArea=T.MathUtils.smoothstep(u,.075,.145)*(1-T.MathUtils.smoothstep(u,.19,.25))
          *T.MathUtils.smoothstep(v,.75,.79)*(1-T.MathUtils.smoothstep(v,.83,.88));
        const faceU=T.MathUtils.lerp(.030,.255,T.MathUtils.clamp(u/.26,0,1))+.045*eyeArea;
        const noseWeight=1-T.MathUtils.smoothstep(u,.06,.18);
        const faceV=T.MathUtils.clamp(v-.044-.074*noseWeight,.64,.86);
        const hornU=.28+(u-.25)*.39;
        const hornV=T.MathUtils.clamp(v,.865,.971);
        uv.setXY(i,T.MathUtils.lerp(T.MathUtils.lerp(bodyU,faceU,face),hornU,hornWeight),
          T.MathUtils.lerp(T.MathUtils.lerp(bodyV,faceV,face),hornV,hornWeight));
        continue;
      }
      if(id==='r14'){
        const along=(z-1.5)/columns,up=(y-1.5)/rows;
        const headWeight=T.MathUtils.smoothstep(along,.63,.79)
          *T.MathUtils.smoothstep(up,.61,.79)*(1-hornWeight);
        const scale=1-.09*headWeight;
        const centerY=.80*modelHeight,centerZ=(.76-.5)*columns*spacing;
        positions.setXYZ(i,positions.getX(i)*scale,
          centerY+(positions.getY(i)-centerY)*scale,
          centerZ+(positions.getZ(i)-centerZ)*scale);
        continue;
      }
      if(hornWeight===0)continue;
      const hornU=T.MathUtils.clamp(.43+(uv.getX(i)-.32)*.42,.375,.50);
      const hornV=T.MathUtils.clamp(uv.getY(i),.755,.90);
      uv.setXY(i,T.MathUtils.lerp(uv.getX(i),hornU,hornWeight),
        T.MathUtils.lerp(uv.getY(i),hornV,hornWeight));
    }
    if(hornMask)geometry.setAttribute('bronzeHornMask',new T.BufferAttribute(hornMask,1));
    if(id==='r14'){
      geometry.computeVertexNormals();
      geometry.computeBoundingSphere();
    }
  }
  if(id==='r9'){
    const positions=geometry.attributes.position;
    const bodyLength=columns*spacing;
    for(let i=0;i<positions.count;i++){
      const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i);
      const along=z/bodyLength+.5;
      const torso=T.MathUtils.smoothstep(y/modelHeight,.22,.36)
        *(1-T.MathUtils.smoothstep(along,.64,.82));
      const upperBack=torso*T.MathUtils.smoothstep(y/modelHeight,.43,.76);
      const side=x/.32;
      const curvedY=y+upperBack*(.024-.074*(1-Math.exp(-side*side)));
      const shortenedZ=z+(.40-along)*bodyLength*.12*torso;
      positions.setXYZ(i,x*(1-.16*torso),curvedY,shortenedZ);
    }
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
  }
  if(thickerStoneNeck||(!smoothNeck&&!restoreOriginal)){
    const positions=geometry.attributes.position;
    const headY=modelHeight*(eyeLevel-.05);
    const headZ=(skullCenter-.5)*columns*spacing;
    const headGrowth=thickerStoneNeck?.18:.13;
    for(let i=0;i<positions.count;i++){
      const y=positions.getY(i),z=positions.getZ(i);
      const along=z/(columns*spacing)+.5;
      const weight=T.MathUtils.smoothstep(along,.55,.77)
        *T.MathUtils.smoothstep(y/modelHeight,eyeLevel-.32,eyeLevel-.13);
      const scale=1+headGrowth*weight;
      positions.setXYZ(i,positions.getX(i)*scale,headY+(y-headY)*scale,headZ+(z-headZ)*scale);
    }
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
  }
  if(!geometry.index?.count){
    geometry.dispose();
    throw new Error('Empty reconstructed sheep geometry');
  }
  const canvas=referenceCanvas();
  canvas.width=crop.width;canvas.height=crop.height;
  const ctx=referenceContext(canvas);
  ctx.fillStyle=profile.body;
  ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(crop.canvas,crop.x,crop.y,crop.width,crop.height,0,0,canvas.width,canvas.height);
  if(id==='r2'){
    const bronze=ctx.getImageData(0,0,canvas.width,canvas.height);
    const source=bronze.data.slice();
    const alpha=referenceContext(crop.canvas).getImageData(crop.x,crop.y,crop.width,crop.height).data;
    const luminance=(i:number)=>.2126*source[i]+.7152*source[i+1]+.0722*source[i+2];
    const radius=Math.max(2,Math.round(canvas.width*.009));
    const row=canvas.width*4;
    const offsets=[radius*4,row*radius,row*radius+radius*4,row*radius-radius*4];
    for(let y=radius;y<canvas.height-radius;y++)for(let x=radius;x<canvas.width-radius;x++){
      const u=x/canvas.width,v=1-y/canvas.height;
      const eye=Math.hypot((u-.205)/.042,(v-.885)/.031);
      const mouth=Math.hypot((u-.057)/.058,(v-.824)/.015);
      const i=y*row+x*4,light=luminance(i);
      if(alpha[i+3]<245||light>105||Math.min(eye,mouth)<1.12)continue;
      // A speck is dark on all sides. Preserve contour shading and dark seams.
      let contrast=Infinity;
      const neighbors=[];
      for(const offset of offsets){
        const a=i-offset,b=i+offset;
        if(alpha[a+3]<245||alpha[b+3]<245){contrast=0;break}
        contrast=Math.min(contrast,Math.max(luminance(a),luminance(b))-light);
        neighbors.push(a,b);
      }
      const weight=T.MathUtils.smoothstep(contrast,22,43)*(1-T.MathUtils.smoothstep(light,76,105));
      if(weight===0)continue;
      neighbors.sort((a,b)=>luminance(a)-luminance(b));
      for(let channel=0;channel<3;channel++){
        const nearby=(source[neighbors[4]+channel]+source[neighbors[5]+channel])/2;
        bronze.data[i+channel]=T.MathUtils.lerp(source[i+channel],nearby,weight);
      }
    }
    ctx.putImageData(bronze,0,0);
  }
  if(id==='r11'||id==='r9'){
    // The reconstructed throat extends beyond the card silhouette. Carry the
    // neighboring jade texture into that area to avoid a solid-color patch.
    const source=referenceContext(crop.canvas).getImageData(crop.x,crop.y,crop.width,crop.height).data;
    const texturePixels=ctx.getImageData(0,0,canvas.width,canvas.height);
    const nextOpaque=new Int32Array(canvas.width);
    for(let y=0;y<canvas.height;y++){
      const row=y*canvas.width;
      const vertical=T.MathUtils.smoothstep(y/canvas.height,id==='r9'?.30:.12,id==='r9'?.38:.20)
        *(1-T.MathUtils.smoothstep(y/canvas.height,.44,.52));
      if(vertical===0)continue;
      let right=-1;
      for(let x=canvas.width-1;x>=0;x--){
        if(source[(row+x)*4+3]>=245)right=x;
        nextOpaque[x]=right;
      }
      let left=-1;
      for(let x=0;x<canvas.width;x++){
        const to=(row+x)*4,alpha=source[to+3];
        if(alpha>=245){left=x;continue}
        const weight=vertical*(1-T.MathUtils.smoothstep(x/canvas.width,.27,.38));
        if(weight===0)continue;
        right=nextOpaque[x];
        if(left<0&&right<0)continue;
        const edge=right<0||(left>=0&&x-left<right-x)?left:right;
        const inside=T.MathUtils.clamp(edge+Math.sign(edge-x)*4,0,canvas.width-1);
        const sample=(row+inside)*4;
        const from=source[sample+3]>=245?sample:(row+edge)*4;
        for(let channel=0;channel<3;channel++){
          const color=T.MathUtils.lerp(source[from+channel],source[to+channel],alpha/255);
          texturePixels.data[to+channel]=T.MathUtils.lerp(texturePixels.data[to+channel],color,weight);
        }
      }
    }
    ctx.putImageData(texturePixels,0,0);
  }
  if(id==='r0'){
    // The side reference still contains a painted horn above the exposed forehead.
    const texturePixels=ctx.getImageData(0,0,canvas.width,canvas.height);
    const source=texturePixels.data.slice();
    for(let y=0;y<canvas.height*.31;y++)for(let x=0;x<canvas.width*.46;x++){
      const weight=(1-T.MathUtils.smoothstep(y/canvas.height,.19,.31))
        *(1-T.MathUtils.smoothstep(x/canvas.width,.32,.46));
      const fromY=Math.round(canvas.height*.28+y*.25);
      const to=(y*canvas.width+x)*4,from=(fromY*canvas.width+x)*4;
      for(let channel=0;channel<3;channel++){
        texturePixels.data[to+channel]=T.MathUtils.lerp(source[to+channel],source[from+channel],weight);
      }
    }
    ctx.putImageData(texturePixels,0,0);
  }
  if(id==='r9'){
    ctx.save();
    ctx.scale(canvas.width,canvas.height);
    ctx.strokeStyle='rgba(132,116,90,.46)';
    ctx.lineWidth=.0036;
    ctx.lineCap='round';
    ctx.beginPath();
    ctx.moveTo(.018,.344);
    ctx.bezierCurveTo(.041,.359,.086,.358,.120,.339);
    ctx.stroke();
    ctx.restore();
  }
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;
  texture.anisotropy=4;
  return {geometry,texture,ends:endColors(crop,flip,profile.body),modelHeight};
}
