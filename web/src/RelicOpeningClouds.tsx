import {useId} from 'react';
import IntroCloud from './IntroCloud';

export function OpeningFlightClouds(){
  return <svg className="relic-opening-fly-clouds" viewBox="0 0 1000 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <g className="relic-opening-fly-left">
      <IntroCloud x={173} y={265} s={1.21} fill="#f3f3df" edge="#d2dac9" line="#fffdf1"/>
      <IntroCloud x={107} y={426} s={1.72} fill="#e2ece0" edge="#cbd9ce" line="#f8fbef"/>
      <IntroCloud x={232} y={513} s={1.41} fill="#f9f6e6" edge="#dadfca" line="#fffdf2"/>
    </g>
    <g className="relic-opening-fly-right">
      <IntroCloud x={805} y={223} s={1.5} fill="#f4f6e8" edge="#d7decd" line="#fffdf4"/>
      <IntroCloud x={903} y={394} s={1.82} fill="#e8efe1" edge="#cbd9cf" line="#fbfcf0"/>
      <IntroCloud x={753} y={548} s={1.47} fill="#f7f4e4" edge="#d9dfcd" line="#fffdf4"/>
    </g>
  </svg>;
}

const passingBanks=[
  {left:392,right:613,y:290,scale:1.08,fill:'#e5efe2',edge:'#c9d8cd'},
  {left:415,right:584,y:355,scale:1.32,fill:'#f5f3df',edge:'#d4dfcc'},
  {left:402,right:593,y:281,scale:1.54,fill:'#f3f8ea',edge:'#ccdcd0'},
  {left:425,right:584,y:320,scale:1.65,fill:'#e8f0e4',edge:'#cbd9cf'},
  {left:400,right:613,y:285,scale:1.82,fill:'#f8f7e8',edge:'#d6dfcd'},
];

export function OpeningBurstClouds(){
  return <svg className="relic-opening-burst-clouds" viewBox="0 0 1000 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    {passingBanks.map(({left,right,y,scale,fill,edge},index)=><g key={index} className={`relic-opening-burst-bank relic-opening-burst-bank-${index+1}`}>
      <g className="relic-opening-burst-left">
        <IntroCloud x={left} y={y} s={scale} fill={fill} edge={edge} line="#fffdf0"/>
        <IntroCloud x={left-71} y={y+94} s={scale*1.07} fill={fill} edge={edge} line="#fafcf1"/>
      </g>
      <g className="relic-opening-burst-right">
        <IntroCloud x={right} y={y+30} s={scale*1.04} fill={fill} edge={edge} line="#fffdf1"/>
        <IntroCloud x={right+68} y={y-74} s={scale*.84} fill={fill} edge={edge} line="#fafdf1"/>
      </g>
    </g>)}
  </svg>;
}

export default function RelicOpeningClouds(){
  const id=useId().replace(/[^a-zA-Z0-9_-]/g,'');
  const rim=`url(#${id}-rim)`;
  const pale=`url(#${id}-pale)`;
  const edge='#cbd7c7';
  return <>
    <div className="relic-opening-cloud-veil" aria-hidden="true"/>
    <svg className="relic-opening-cloud-gate" viewBox="0 0 1000 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-rim`} x2="15%" y2="100%">
          <stop stopColor="#fbf9eb"/>
          <stop offset="1" stopColor="#dce8db"/>
        </linearGradient>
        <linearGradient id={`${id}-pale`} x2="0%" y2="100%">
          <stop stopColor="#fffdf1"/>
          <stop offset="1" stopColor="#e9eddb"/>
        </linearGradient>
      </defs>
      <g className="relic-opening-gate-left">
        <IntroCloud x={153} y={89} s={2.28} fill={rim} edge={edge}/>
        <IntroCloud x={255} y={198} s={2.05} fill={pale} edge={edge}/>
        <IntroCloud x={110} y={354} s={2.75} fill={rim} edge={edge}/>
        <IntroCloud x={251} y={436} s={2.19} fill={pale} edge={edge}/>
      </g>
      <g className="relic-opening-gate-right">
        <IntroCloud x={877} y={81} s={2.62} fill={pale} edge={edge}/>
        <IntroCloud x={743} y={235} s={2.28} fill={rim} edge={edge}/>
        <IntroCloud x={924} y={393} s={2.71} fill={pale} edge={edge}/>
        <IntroCloud x={776} y={499} s={2.11} fill={rim} edge={edge}/>
      </g>
      <g className="relic-opening-gate-lower">
        <IntroCloud x={258} y={595} s={2.02} fill={rim} edge={edge}/>
        <IntroCloud x={545} y={604} s={2.51} fill={pale} edge={edge}/>
        <IntroCloud x={797} y={598} s={1.74} fill={pale} edge={edge}/>
      </g>
    </svg>
  </>;
}
