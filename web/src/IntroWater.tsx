import {useId} from 'react';
const routes=['M130 258C235 225 289 281 365 242S491 165 578 200 686 270 759 247 830 244 878 252','M130 258C235 225 289 281 365 295S503 361 592 325 686 270 759 247 830 244 878 252'];
function Grass({x,y,s=1}:{x:number;y:number;s?:number}){return <g transform={`translate(${x} ${y}) scale(${s})`}><g className="creek-grass" fill="#95ac78"><path d="M0 0Q-20-11-23-35Q-5-24 0 0M3 0Q-3-28 8-44Q13-23 3 0M7 0Q13-24 30-31Q23-10 7 0"/></g></g>}
function Rock({x,y,s=1}:{x:number;y:number;s?:number}){return <g transform={'translate('+x+' '+y+') scale('+s+')'}><path d="M-44 10Q-40-14-18-30Q0-47 20-28Q43-7 45 10Q25 23-17 20Q-45 20-44 10" fill="#968e7e"/><path d="M-39-2Q-28-22-13-32Q2-43 20-28L34-10Q13-3 1-9Q-19-17-39-2" fill="#d3c5ad"/></g>}
const riverWidth=60;

export default function IntroWater(){
  const uid=useId();
  const waterMask=`${uid}-water`;
  const landMask=`${uid}-land`;
  return <g>
    <defs>
      <mask id={waterMask} maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="500">
        <g fill="none" stroke="white" strokeWidth={riverWidth} strokeLinecap="round">
          {routes.map(d=><path key={d} d={d}/>)}
        </g>
      </mask>
      <mask id={landMask} maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="500">
        <rect width="1000" height="500" fill="white"/>
        <g fill="none" stroke="black" strokeWidth={riverWidth+6} strokeLinecap="round">
          {routes.map(d=><path key={d} d={d}/>)}
        </g>
      </mask>
    </defs>
    <g fill="none" stroke="#79ac9d" strokeWidth={riverWidth} strokeLinecap="round">
      {routes.map(d=><path key={d} d={d}/>)}
    </g>
    <g mask={`url(#${waterMask})`} fill="none" stroke="#fffaf0" strokeWidth="3.5" strokeLinecap="round">
      {routes.map((d,i)=><path key={d} className="creek-current" d={d} pathLength="1"
        strokeDasharray=".045 .19" style={{animationDelay:`-${i*3}s`}}/>)}
    </g>
    <g mask={`url(#${landMask})`}>
      <path d="M430 271Q447 250 485 248Q529 244 563 260Q585 273 553 282Q493 295 447 284Q424 282 430 271Z"
        fill="#a8bc85"/>
      <Grass x={524} y={272} s={.64}/>
    </g>
    <Rock x={282} y={217} s={.86}/>
    <Rock x={358} y={370} s={.95}/>
    <Rock x={790} y={302} s={.65}/>
    <Grass x={243} y={359}/>
    <Grass x={738} y={369}/>
  </g>;
}
