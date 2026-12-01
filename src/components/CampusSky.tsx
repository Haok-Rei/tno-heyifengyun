import { useId } from 'react';
import type { CampusChapter, CampusBranch } from '../engine/campusArt';
import type { HeyiMood, HeyiRoute } from '../engine/heyiLight';

const horizons = { bright:'#405656', restless:'#34494e', weary:'#354046', ruin:'#3b383b' };
type Silhouette = 'aerial'|'tower'|'banner'|'mast';
const skyline:Record<HeyiRoute,Silhouette> = { opening:'aerial',uprising:'banner',democracy:'mast',revolution:'banner',despair:'tower',reform:'mast',haobang:'mast',yang:'aerial',jidi:'tower',jidi_riot:'tower',gouxiong:'aerial',wu:'tower' };

function Roofline({ kind }: {kind:Silhouette}) {
  switch(kind) {
    case 'tower': return <g><path d="M0 0l7-30h14l7 30m-23-8h19M5-9l17-14M22-9L8-23M3-32h22v-11H3zM0-44l14-6 14 6z" /></g>;
    case 'banner': return <g><path d="M3 0v-42"/><path d="M4-40q9-5 17 0t16-1l-1 14q-9 4-16-1t-16 0z" fill="#573c3a" stroke="#ad9180"/></g>;
    case 'mast': return <g><path d="M1 0l5-34 5 34m-8-11h6M6-36v-9m0 12 23 9 20-3"/><path d="M19-28v7l5-4m9 1v6l5-6" fill="#84978c"/></g>;
    case 'aerial': return <g><path d="M8 0v-40m-13 8 29-8m-24 4 2 6m5-9 2 7m6-9 2 7m-8 10 15-4M8-19l-12 18"/></g>;
  }
}
export default function CampusSky({ mood, route, branch, chapter }: { mood: HeyiMood; route: HeyiRoute; branch: CampusBranch; chapter: CampusChapter }) {
  const id = useId();
  const cold = mood === 'ruin' || route === 'despair' || route === 'jidi_riot';
  const kind = branch === 'spring' ? 'mast' : branch === 'coup' || branch === 'nkpd' ? 'tower' : skyline[route];
  return <g pointerEvents="none" aria-hidden="true">
    <defs>
      <linearGradient id="campus-wall-sun" x2=".9" y2="1"><stop stopColor="#526464"/><stop offset=".46" stopColor="#273c40"/><stop offset="1" stopColor="#152629"/></linearGradient>
      <linearGradient id="campus-wall-shade" x2=".2" y2="1"><stop stopColor="#2b4148"/><stop offset="1" stopColor="#101c22"/></linearGradient>
      <linearGradient id="campus-road-tone" x2=".3" y2="1"><stop stopColor="#253335"/><stop offset="1" stopColor="#101d21"/></linearGradient>
      <linearGradient id={id+'sky'} x2="0" y2="1"><stop stopColor="#152e40"/><stop offset=".6" stopColor={horizons[mood]}/><stop offset="1" stopColor="#283c40"/></linearGradient>
      <pattern id={id+'etch'} width="9" height="6" patternUnits="userSpaceOnUse"><path d="M0 5l5-2" stroke="#82958b" strokeWidth=".55" opacity=".46"/></pattern>
      <pattern id={id+'windows'} width="11" height="9" patternUnits="userSpaceOnUse"><path d="M2 3h5v3H2z" fill="#253a40"/><path d="M2 6V3h5" fill="none" stroke="#768581" strokeWidth=".65"/></pattern>
    </defs>
    <rect width="1200" height="440" fill={'url(#'+id+'sky)'}/>
    <g fill="none" stroke={cold?'#908881':'#c0baa0'} strokeWidth=".85" opacity=".72">
      <circle cx="249" cy={cold?130:89} r="13"/><path d={cold?'M226 132h42m-37 4h30':'M238 84h22m-24 4h25m-22 5h20'}/>
    </g>
    <g className="campus-high-cloud" fill="none" stroke="#899b97" strokeWidth=".8" opacity={cold?.67:.45}>
      {[0,1,2,3].slice(0,cold?4:3).map(i=><g key={i} transform={'translate('+ (i*315-50)+' '+(38+i%2*42)+')'}>
        <path d="M0 18l39-4 19 1 21-7 22 2 18-5 29 4 28-1 32 6-60-1-33 5-45-1-29 3z" fill="#273a40"/>
        <path d="M17 23l54-4 31 1m7-7 27-3 21 2m10 7 46-2m-125 9 22-2"/>
      </g>)}
    </g>
    <path d="M0 224l65-21 44 6 87-35 37 13 46-6 55 22 86-34 45 10 37-19 64 13 38 20 84-22 65 17 72-29 63 19 69-26 73 18 90-21 100 21v178H0z" fill="#24383e" stroke="#657975" strokeWidth="1"/>
    <path d="M0 253l84-19 38 8 76-31 83 19 64-9 56 11 104-36 87 20 58-9 87 24 85-33 68 16 60-24 79 15 79-22 92 19v146H0z" fill="#182b31" stroke="#748681" strokeWidth=".85"/>
    <path d="M0 253l84-19 38 8 76-31 83 19 64-9 56 11 104-36 87 20 58-9 87 24 85-33 68 16 60-24 79 15 79-22 92 19v146H0z" fill={'url(#'+id+'etch)'}/>
    {Array.from({length:21},(_,i)=>{
      const x=i*62-20, y=214+((i*37+chapter*8)%61), w=32+(i*17)%24;
      return <g key={x} transform={'translate('+x+' '+y+')'} stroke="#72827d" strokeWidth=".8" fill="#122329">
        <path d={`M0 0h${w}v150H0z`}/><path d={`M${w} 0l9 4v146h-9z`} fill="#0c1c21"/>
        <rect x="2" y="6" width={w-4} height="140" stroke="none" fill={'url(#'+id+'windows)'}/>
        <path d={`M-2 0v-3h${w+3}v3zM4-3v-5h11v5`}/>
        {i%(chapter===2?3:5)===1 && <Roofline kind={kind}/>}
      </g>;
    })}
    {!cold && <g className="campus-swifts" fill="none" stroke="#a1ada0" strokeWidth="1.1"><path d="M124 121q6-3 10 2 3-5 9-5m10 9q5-2 8 2 2-4 7-4"/></g>}
    <path d="M0 221q110 34 224 11t209-7" fill="none" stroke="#415456" strokeWidth="1.2"/>
  </g>;
}
