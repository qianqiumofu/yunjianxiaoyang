import {useMemo,useRef,useEffect} from 'react';
import * as T from 'three';
import FallingLeaves,{type LeafBurst} from './FallingLeaves';
import {mapleLeaf} from './MapleTree';
import {random} from '../landscape/layout';
export default function SceneLeaves(){const leaf=useMemo(mapleLeaf,[]),burst=useRef<LeafBurst>({start:-Infinity,until:-Infinity,count:0});const sources=useMemo(()=>Array.from({length:800},(_,i)=>{const u=(random(i*7+71)-.5)*8.2,v=(random(i*13+81)-.5)*7.4;return new T.Vector3(v,1.4+random(i+27)*2.8,-u)}),[]);useEffect(()=>()=>leaf.dispose(),[leaf]);return <FallingLeaves geometry={leaf} sources={sources} root={[0,0,0]} seed={421} burst={burst} normalCount={78} extraCount={0}/>}
