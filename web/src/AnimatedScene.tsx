import IntroWater from './IntroWater';
import IntroCloud from './IntroCloud';
import {useId} from 'react';
const river='M194 167C329 118 474 159 408 217S278 294 419 323 568 241 654 244 716 349 832 328';

// Traced in the reference image's 1536 x 1024 coordinate system.
function SheepLine(){return <g transform="translate(-768 -512)" fill="currentColor" stroke="none">
 <path d="M507 751L484 849Q480 872 504 874H531Q545 873 550 854L579 759ZM622 766L606 851Q602 875 626 876H650Q666 876 672 854L690 794ZM846 775L826 850Q821 872 845 873H870Q885 873 890 854L916 765ZM956 766L958 849Q949 876 976 876H1001Q1015 877 1019 856L1025 750Z"/>
 <path d="M570 211C525 194 490 214 474 256C425 247 379 287 409 340C381 360 352 380 339 404C316 450 356 493 429 494C389 531 378 583 404 626C415 645 430 656 453 661C446 724 519 780 591 754C645 810 724 808 779 759C819 796 874 793 923 757C986 795 1045 774 1057 722C1106 713 1125 672 1118 619C1169 614 1205 565 1190 524C1175 487 1149 483 1126 505C1108 454 1080 415 1020 420C986 351 919 331 833 365" fill="#fffaf0" stroke="currentColor" strokeWidth="19" strokeLinecap="round" strokeLinejoin="round"/>
 <path d="M523 293C539 205 593 152 677 149C774 145 837 215 847 291C859 371 809 438 746 440C688 441 641 414 633 365C621 322 650 279 685 278C720 277 748 306 735 330C731 339 721 347 718 336C719 321 710 313 698 314C676 315 670 341 678 357C693 387 735 380 755 354C784 320 778 281 746 253C708 220 657 231 629 258C611 276 603 298 597 314C592 326 555 306 523 298Z"/>
 <path d="M552 352C590 345 630 366 651 395C674 428 658 456 627 455C588 455 553 430 544 394" fill="#fffaf0" stroke="currentColor" strokeWidth="16" strokeLinecap="round"/>
 <circle cx="466" cy="391" r="15"/><path d="M338 419Q351 434 365 421" fill="none" stroke="currentColor" strokeWidth="10" strokeLinecap="round"/>
 <path d="M861 474C878 438 925 430 953 456C982 482 974 515 950 528C928 540 900 525 903 505C905 490 916 485 922 490C910 502 922 516 937 510C960 500 952 474 935 464C912 450 885 461 872 489C845 477 823 490 823 512C822 540 855 555 880 543C916 566 947 548 977 526C1012 500 1047 502 1074 536C1040 517 1022 523 999 540C960 573 923 579 887 560C850 575 809 557 806 526C799 493 824 465 861 474Z"/>
 <path d="M612 605C631 569 679 563 710 586C743 612 731 650 707 659C684 670 655 656 657 638C658 623 670 618 676 623C664 635 677 648 691 642C720 629 713 606 695 596C671 583 643 591 622 623C593 610 572 625 572 648C572 674 604 687 639 674C674 697 703 683 739 658C771 633 802 637 827 658C798 650 780 656 759 672C717 702 678 715 642 692C601 707 560 689 554 660C546 630 573 597 612 605Z"/>
 </g>}
export default function AnimatedScene({index}:{index:number}){
 const uid=useId().replace(/:/g,'');const id=(n:string)=>uid+n;const fill=(n:string)=>`url(#${id(n)})`;
 return <svg className={'animated-scene refined-scene refined-'+index} viewBox="0 0 1000 500" aria-hidden="true"><defs><linearGradient id={id('paper')} x2=".8" y2="1"><stop stopColor="#fffaf0"/><stop offset="1" stopColor="#eee2c5"/></linearGradient><linearGradient id={id('water')} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#b9d8ca"/><stop offset=".5" stopColor="#86b8ae"/><stop offset="1" stopColor="#d1e4d8"/></linearGradient><linearGradient id={id('clay')} x2="1" y2="1"><stop stopColor="#e9d7b7"/><stop offset="1" stopColor="#cbb38c"/></linearGradient><radialGradient id={id('halo')}><stop stopColor="#f0dba5" stopOpacity=".36"/><stop offset="1" stopColor="#f0dba5" stopOpacity="0"/></radialGradient><radialGradient id={id('fireglow')}><stop stopColor="#ffc979" stopOpacity=".6"/><stop offset="1" stopColor="#ffc979" stopOpacity="0"/></radialGradient><clipPath id={id('riverclip')}><path d={river} fill="none" stroke="white" strokeWidth="31" strokeLinecap="round"/></clipPath><mask id={id('riverreveal')}><path className="refined-water-reveal" d={river} pathLength="1" fill="none" stroke="white" strokeWidth="44" strokeLinecap="round"/></mask></defs><ellipse cx="500" cy="248" rx="365" ry="240" fill={fill('halo')}/><g className="fine-dust" fill="#c5aa69">{[[223,94],[744,103],[281,352],[769,355],[620,65],[353,85]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r={i%2?2:3} style={{animationDelay:`${i*.4}s`}}/>)}</g><g opacity=".5" color="#e4e7d7"><IntroCloud x={180} y={364} s={.7}/><IntroCloud x={824} y={157} s={.55}/></g>
 {index<2&&<><ellipse cx="500" cy="418" rx="115" ry="9" fill="#a1ad8b" opacity=".12"/><g className="fine-card-stack" fill="#ede4cc" stroke="#c2bd96" strokeWidth="1.5"><rect x="383" y="82" width="234" height="316" rx="20" transform="rotate(-9 500 240)"/><rect x="383" y="82" width="234" height="316" rx="20" transform="rotate(7 500 240)"/></g><g className="fine-card"><defs><g id={id('card-face')}><rect x="383" y="82" width="234" height="316" rx="20" fill={fill('paper')} stroke="#9aa577" strokeWidth="2"/><rect x="394" y="93" width="212" height="294" rx="14" fill="none" stroke="#c6b887"/><path d="M407 131v-24h24m138 0h24v24M407 348v24h24m138 0h24v-24" fill="none" stroke="#bca56a" strokeWidth="2"/><ellipse cx="500" cy="238" rx="85" ry="99" fill="none" stroke="#c5c9a4" strokeDasharray="2 7"/><g transform="translate(500 238) scale(.165)" color="#798b58"><SheepLine/></g><g fill="none" stroke="#b49d68" strokeWidth="1.5"><path d="M454 139q22-19 38-4 8 9-2 12-12 3-12-7m68-1q-22-19-38-4-8 9 2 12 12 3 12-7M454 340q22 19 38 4 8-9-2-12-12-3-12 7m68 1q-22 19-38 4-8-9 2-12 12-3 12 7"/><path d="m500 117 5 6-5 6-5-6Zm0 236 5 6-5 6-5-6Z" fill="#c2ac75"/></g></g></defs>{index===1&&<use className="fine-card-back" href={'#'+id('card-face')} transform="translate(1000 0) scale(-1 1)"/>}<use className="fine-card-front" href={'#'+id('card-face')}/></g></>}
 {index===0&&<><g className="fine-cloud-left" color="#e8e4d3"><IntroCloud x={210} y={155} s={1.65}/><IntroCloud x={217} y={280} s={1.9}/></g><g className="fine-cloud-right" color="#efdfc5"><IntroCloud x={774} y={182} s={1.75}/><IntroCloud x={787} y={318} s={1.8}/></g><g className="fine-cloud-front" color="#f5ecd9"><IntroCloud x={450} y={360} s={1.4}/></g></>}
 {index===2&&<IntroWater/>}
 {index===3&&<g>
   <defs><clipPath id={id("lens")}><circle r="60"/></clipPath></defs>
   <ellipse cx="500" cy="361" rx="103" ry="11" fill="#a1ad8b" opacity=".16"/>
   {[{x:376,y:344,scale:.8,color:'#dfbb97'},{x:624,y:347,scale:.62,color:'#c99d7e'}].map(jar=>
     <g key={jar.x} transform={`translate(${jar.x} ${jar.y}) scale(${jar.scale})`} stroke="#97705a" strokeWidth="3" strokeLinejoin="round">
       <ellipse cy="4" rx="32" ry="5" fill="#a1ad8b" opacity=".16" stroke="none"/>
       <path d="M-13-63h26l-1 14c0 8 18 12 20 28 3 17-8 24-32 24s-35-7-32-24c2-16 20-20 20-28Z" fill={jar.color}/>
       <ellipse cy="-63" rx="14" ry="4.5" fill="#a67d63"/>
     </g>)}
   <g id={id("relic")} transform="translate(500 242) scale(.70)" stroke="#8f614b" strokeWidth="4" strokeLinejoin="round">
     <path d="M-54-119q54 16 108 0l-7 36c0 15 14 25 34 45 51 50 42 121 4 157-41 30-129 30-170 0-38-36-47-107 4-157 20-20 34-30 34-45Z" fill="#e5b48a"/>
     <ellipse cy="-119" rx="56" ry="10" fill="#ae7759"/>
     <ellipse cy="-119" rx="43" ry="4" fill="#79503f" stroke="none"/>
     <path d="M-80-39q80 22 160 0M-102 9q102 22 204 0M-97 83q97 26 194 0" fill="none" stroke="#ad7356"/>
     {[-64,0,64].map(x=><path key={x} transform={`translate(${x} 45)`}
       d="M-23 11q12-24 24 0 12-17 23-3M-19 17q12 4 19-6 8 10 19 6M0 9C-10 0-9-10 0-18 9-10 10 0 0 9Z"
       fill="none" stroke="#855847" strokeLinecap="round"/>)}
     <path d="M-39-70q39 10 78 0M-65 112q65 14 130 0" fill="none" stroke="#f5d9ad" strokeLinecap="round"/>
   </g>
   <g transform="translate(500 272)">
     <g className="intro-lens-sweep">
       <path d="M46 46L95 101" stroke="#75593f" strokeWidth="18" strokeLinecap="round"/>
       <circle r="63" fill="#f7f1df"/>
       <g clipPath={fill("lens")}>
         <g className="intro-lens-image">
           <use href={"#"+id("relic")} transform="scale(1.4) translate(-500 -272)"/>
         </g>
       </g>
       <circle r="63" fill="none" stroke="#8a704d" strokeWidth="8"/>
       <circle r="58" fill="none" stroke="#d5c198" strokeWidth="2"/>
       <path d="M-46 -23Q-38 -42 -20 -48" fill="none" stroke="#fffdf4" strokeOpacity=".72" strokeWidth="4" strokeLinecap="round"/>
     </g>
   </g>
 </g>}
 </svg>
}



