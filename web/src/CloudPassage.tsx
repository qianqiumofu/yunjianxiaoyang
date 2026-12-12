import {useEffect,useRef} from 'react';
import {introCloudOutline,introCloudScroll} from './introCloudShapes';

const approachDuration=640;
const fastPassageDuration=1900;
const cloudPassageDuration=approachDuration+fastPassageDuration;
const approachDistance=1.55;
const bankCount=20;
const bankSpacing=5.9;
const farDepth=49;
const nearDepth=.55;
const flightLength=bankCount*bankSpacing+9;
const spriteWidth=256;
const spriteHeight=144;

type Cloud={
  x:number;y:number;z:number;width:number;opacity:number;sprite:number;
};

function random(seed:number){
  const n=Math.sin(seed*127.1+311.7)*43758.5453123;
  return n-Math.floor(n);
}

function smooth(low:number,high:number,value:number){
  const t=Math.max(0,Math.min(1,(value-low)/(high-low)));
  return t*t*(3-2*t);
}

function buildFlightClouds():Cloud[]{
  const clouds:Cloud[]=[
    {x:-1.9,y:.1,z:4.7,width:8.4,opacity:.94,sprite:0},
    {x:1.6,y:-.15,z:5.3,width:8.2,opacity:.95,sprite:1},
    {x:.3,y:-2.25,z:4.8,width:10.2,opacity:.96,sprite:2},
    {x:.5,y:2.2,z:5.8,width:9.1,opacity:.94,sprite:0},
  ];
  for(let index=0;index<bankCount;index++){
    const seed=index*43+77;
    const depth=8+index*bankSpacing;
    const drift=(random(seed+1)-.5)*2.2;
    const tilt=(random(seed+2)-.5)*1.9;
    const add=(x:number,y:number,z:number,width:number,offset:number)=>{
      clouds.push({x,y,z,width,opacity:.79+random(seed+offset)*.19,sprite:(index+offset)%3});
    };
    add(-3.25+drift,-.05+tilt,depth,8.8+random(seed+3)*2.8,3);
    add(3.3+drift,.36-tilt,depth+.75,8.5+random(seed+4)*2.8,4);
    add(-.25+drift,-2.72+tilt*.34,depth-1.1,9.5+random(seed+5)*2.9,5);
    add(.8-drift,2.81-tilt*.53,depth+1.65,8.7+random(seed+6)*2.8,6);
    add(-5.35+drift,2.53+tilt,depth+1,5.1,7);
    add(5.45+drift,-2.38-tilt,depth-1.35,5.7,8);
    const side=index%2===0?-1:1;
    add(side*(.8+random(seed+9)*.8),-.39+tilt*.51,depth+2.15,5.8+random(seed+10)*1.5,9);
    add(-side*1.9,1.34-tilt*.67,depth-1,6.7+random(seed+11),10);
  }
  return clouds.sort((a,b)=>b.z-a.z);
}

const cloudPalettes=[
  {light:'#fffdf0',paper:'#f3f1dc',shade:'#d8e5d7',edge:'#bfcfbe'},
  {light:'#f9fcf0',paper:'#e6eedf',shade:'#d1e2d7',edge:'#b4cbbb'},
  {light:'#fffbed',paper:'#f0edd8',shade:'#dee7d5',edge:'#c6d3ba'},
];

function cloudTexture(palette:(typeof cloudPalettes)[number]){
  const canvas=document.createElement('canvas');
  canvas.width=spriteWidth;
  canvas.height=spriteHeight;
  const context=canvas.getContext('2d')!;
  const outline=new Path2D(introCloudOutline);
  const scroll=new Path2D(introCloudScroll);
  context.translate(spriteWidth/2,spriteHeight*.48);
  context.scale(.665,.665);
  context.save();
  context.translate(0,5);
  context.fillStyle=palette.shade;
  context.globalAlpha=.45;
  context.fill(outline);
  context.restore();

  const wash=context.createLinearGradient(0,-60,0,63);
  wash.addColorStop(0,palette.light);
  wash.addColorStop(.58,palette.paper);
  wash.addColorStop(1,palette.shade);
  context.fillStyle=wash;
  context.fill(outline);
  context.strokeStyle=palette.edge;
  context.lineWidth=1.55;
  context.lineJoin='round';
  context.stroke(outline);
  context.strokeStyle='#fffaf0';
  context.lineWidth=3;
  context.lineCap='round';
  context.stroke(scroll);

  const soft=document.createElement('canvas');
  soft.width=spriteWidth;
  soft.height=spriteHeight;
  const blur=soft.getContext('2d')!;
  blur.filter='blur(5px)';
  blur.drawImage(canvas,0,0);
  return {canvas,soft};
}

export default function CloudPassage({onExit}:{onExit:()=>void}){
  const canvas=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const element=canvas.current;
    const context=element?.getContext('2d',{alpha:false});
    if(!element||!context){
      onExit();
      return;
    }
    const clouds=buildFlightClouds();
    const sprites=cloudPalettes.map(cloudTexture);
    const started=performance.now();
    let width=0,height=0,frame=0,exitSignalled=false;

    function draw(now:number){
      const ratio=Math.min(window.devicePixelRatio||1,1.15);
      const w=Math.min(1460,Math.round(element!.clientWidth*ratio));
      const h=Math.min(980,Math.round(element!.clientHeight*ratio));
      if(w&&h&&(w!==width||h!==height)){
        width=w;height=h;
        element!.width=w;element!.height=h;
      }
      const progress=Math.min(1,(now-started)/cloudPassageDuration);
      if(width&&height)drawFrame(context!,width,height,progress,clouds,sprites);
      if(progress===1&&!exitSignalled){
        exitSignalled=true;
        onExit();
      }
      if(progress<1)frame=requestAnimationFrame(draw);
    }

    draw(started);
    return ()=>cancelAnimationFrame(frame);
  },[onExit]);

  return <canvas ref={canvas} className="cloud-passage" aria-hidden="true"/>;
}

function drawFrame(context:CanvasRenderingContext2D,width:number,height:number,progress:number,clouds:Cloud[],sprites:ReturnType<typeof cloudTexture>[]){
  const elapsed=progress*cloudPassageDuration;
  const approach=Math.min(1,elapsed/approachDuration);
  const passage=Math.max(0,(elapsed-approachDuration)/fastPassageDuration);
  const travel=elapsed<approachDuration
    ?approachDistance*(.42*approach+.58*approach**2)
    :approachDistance+(flightLength-approachDistance)*(.06*passage+.94*smooth(0,1,passage));
  const speed=elapsed<approachDuration ? .018+.036*approach : .06+5.64*passage*(1-passage);
  const focal=Math.min(width,height)*.78;
  const centerX=width*.50,centerY=height*.48;
  const lightX=width*.57,lightY=height*.34;
  const breakout=smooth(.87,1,progress);
  const sky=context.createLinearGradient(0,0,0,height);
  sky.addColorStop(0,'#bacfc0');
  sky.addColorStop(.58,'#e3ede0');
  sky.addColorStop(1,'#f9f2dd');
  context.globalAlpha=1;
  context.fillStyle=sky;
  context.fillRect(0,0,width,height);

  const daylight=context.createRadialGradient(lightX,lightY,0,lightX,lightY,Math.hypot(width,height)*.6);
  daylight.addColorStop(0,'#fffdf0');
  daylight.addColorStop(.28,'#fff9e5b8');
  daylight.addColorStop(1,'#fff9e500');
  context.fillStyle=daylight;
  context.fillRect(0,0,width,height);
  const shaft=context.createLinearGradient(lightX,lightY,width*.82,height);
  shaft.addColorStop(0,'#ffffef52');
  shaft.addColorStop(1,'#fffef000');
  context.fillStyle=shaft;
  context.beginPath();
  context.moveTo(lightX,lightY);
  context.lineTo(width*.76,height);
  context.lineTo(width*.91,height);
  context.closePath();
  context.moveTo(lightX,lightY);
  context.lineTo(width*.19,height);
  context.lineTo(width*.04,height);
  context.closePath();
  context.fill();

  for(const cloud of clouds){
    const depth=cloud.z-travel;
    if(depth<=nearDepth||depth>=farDepth)continue;
    const perspective=focal/depth;
    const dx=cloud.x*perspective,dy=cloud.y*perspective;
    const x=centerX+dx,y=centerY+dy;
    const w=cloud.width*perspective,h=w*spriteHeight/spriteWidth;
    if(x+w*.8<0||x-w*.8>width||y+h*.8<0||y-h*.8>height)continue;
    const close=1-smooth(2.5,11,depth);
    const opacity=cloud.opacity*smooth(nearDepth,2.1,depth)*(1-smooth(27,farDepth,depth));
    const sprite=sprites[cloud.sprite];
    if(close>.1){
      const smear=.17*close*(.46+speed*.62);
      context.globalAlpha=opacity*close*.35;
      context.drawImage(sprite.soft,x-w/2-dx*smear,y-h/2-dy*smear,w*(1+smear),h*(1+smear));
    }
    const source=depth<6?sprite.soft:sprite.canvas;
    context.globalAlpha=opacity;
    context.drawImage(source,x-w/2,y-h/2,w,h);
  }
  context.globalAlpha=breakout*.82;
  context.fillStyle='#fffbee';
  context.fillRect(0,0,width,height);
  context.globalAlpha=1;
}
