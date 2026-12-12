import {introCloudOutline,introCloudScroll} from './introCloudShapes';

export default function IntroCloud({x,y,s=1,fill='currentColor',line='#fffaf0',edge}:{
  x:number;y:number;s?:number;fill?:string;line?:string;edge?:string;
}){
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d={introCloudOutline}
      fill={fill} stroke={edge} strokeWidth={edge?1:undefined} strokeLinejoin="round"/>
    <path d={introCloudScroll}
      fill="none" stroke={line} strokeWidth="3" strokeLinecap="round"/>
  </g>;
}
