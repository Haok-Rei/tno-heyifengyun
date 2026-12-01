import { useId } from 'react';
import type { HeyiMood } from '../engine/heyiLight';

const horizons = { bright:'#b3aaa0', restless:'#899a9a', weary:'#827f79', ruin:'#795952' };
export default function CampusSky({ mood }: { mood: HeyiMood }) {
  const id = useId();
  return <g pointerEvents="none" aria-hidden="true">
    <defs>
      <linearGradient id="campus-wall-sun" x2=".9" y2="1"><stop stopColor="#526464"/><stop offset=".46" stopColor="#273c40"/><stop offset="1" stopColor="#152629"/></linearGradient>
      <linearGradient id="campus-wall-shade" x2=".2" y2="1"><stop stopColor="#2b4148"/><stop offset="1" stopColor="#101c22"/></linearGradient>
      <linearGradient id="campus-road-tone" x2=".3" y2="1"><stop stopColor="#253335"/><stop offset="1" stopColor="#101d21"/></linearGradient>
      <linearGradient id={id+'sky'} x2="0" y2="1"><stop stopColor="#152e40"/><stop offset=".6" stopColor={horizons[mood]}/><stop offset="1" stopColor="#89938b"/></linearGradient>
      <radialGradient id={id+'sun'}><stop stopColor="#f6d49b" stopOpacity=".8"/><stop offset="1" stopColor="#f2cc96" stopOpacity="0"/></radialGradient>
      <pattern id={id+'windows'} width="14" height="12" patternUnits="userSpaceOnUse"><rect width="14" height="12" fill="#34474c"/><path d="M3 3h5v5H3z" fill="#789596"/></pattern>
    </defs>
    <rect width="1200" height="440" fill={'url(#'+id+'sky)'}/>
    <ellipse cx="270" cy="152" rx="160" ry="117" fill={'url(#'+id+'sun)'}/><circle cx="270" cy="152" r="13" fill="#edd6a8" opacity=".85"/>
    <g className="campus-high-cloud" fill="#d8d8c8" opacity=".25">
      <path d="M-70 96q95-18 150-9 70-29 135-13 63-8 138 12-121-6-204 9zM490 66q90-20 147-12 85-25 143-10 35-4 91 8-137 1-254 15z"/>
      <path d="M710 150q84-19 134-12 67-19 120-7 73-9 167 10-138-5-231 6z"/>
    </g>
    <path d="M0 272q85-45 174-23t161-8q93-43 187-11t175 7q146-54 240-20t263 4v170H0z" fill="#53686b" opacity=".72"/>
    {Array.from({length:23},(_,i)=>{
      const x=i*55-15, y=245+((i*37)%62), width=32+(i*17)%25;
      return <g key={x} opacity=".76"><rect x={x} y={y} width={width} height={400-y} fill={'url(#'+id+'windows)'}/><path d={`M${x-1} ${y}h${width+2}m-9 0v-6h-12v6`} fill="#53686a" stroke="#34474d" strokeWidth="2"/></g>;
    })}
    <g className="campus-swifts" fill="none" stroke="#364950" strokeWidth="1.6"><path d="M124 121q6-3 10 2 3-5 9-5m10 9q5-2 8 2 2-4 7-4m-5-11q4-2 7 1 2-4 6-4"/></g>
    <path d="M0 221q110 34 224 11t209-7" fill="none" stroke="#415456" strokeWidth="1.2"/>
  </g>;
}
