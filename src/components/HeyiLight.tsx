import { Preview } from './FocusHoverCard';
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { X } from 'lucide-react';
import type { GameState } from '../types';
import { getHeyiLightSnapshot, type HeyiZone } from '../engine/heyiLight';
import HeyiLightSpirit from './HeyiLightSpirit';
import CampusPhotoAlbum from './CampusPhotoAlbum';
import { CAMPUS_PANORAMAS, getCampusPhotoId, type CampusPhotoId } from '../config/campusPanoramas';
import './heyiLight.css';
import {CampusBuilding,CampusEntrance,CampusGatehouse,getStructureProfile} from './CampusStructures';
import './campusStructures.css';
import { getCampusArtChapter, getCampusArtBranch, getCampusArtScene, type CampusChapter, type CampusBranch } from '../engine/campusArt';
import { CampusGround, CampusTrees, StreetFurniture, CampusRouteObjects, CampusEdges } from './CampusEnvironment';

interface Props { state: GameState; onClose: () => void; onReadPhoto: (id: CampusPhotoId) => void }
type Snapshot = ReturnType<typeof getHeyiLightSnapshot>;
const OBSERVATION_ORDER: HeyiZone[] = ['gate', 'sign', 'building', 'road', 'trees', 'guard', 'students', 'teachers'];
type Point = { x: number; y: number };
function Person({ x, y, teacher = false, tired = false, stride = 0, active, snapshot, onZone, onPointer }: { x: number; y: number; teacher?: boolean; tired?: boolean; stride?: number; active: HeyiZone | null; snapshot: Snapshot; onZone: (zone: HeyiZone | null, anchor?: Point) => void; onPointer: (event: PointerEvent<SVGElement>, zone: HeyiZone) => void }) {
  const zone: HeyiZone = teacher ? 'teachers' : 'students';
  const accent = teacher ? '#c6c8ae' : stride === 2 ? '#b9b393' : stride === 3 ? '#8da9b6' : '#8bbfbe';
  return <g transform={'translate(' + x + ' ' + y + ') scale(.80 1.08)'} className={'heyi-person ' + (active === zone ? 'is-observed ' : '') + (stride ? 'heyi-person--walking' : 'heyi-person--standing')} style={{ animationDelay: '-' + (stride * 1.13) + 's' }}>
    <ellipse cx="2" cy="27" rx="24" ry="4" fill="#111d22" opacity=".8" stroke="none" />
    <g transform={tired ? 'rotate(7 0 -20)' : undefined}>
      <path className="heyi-person__leg heyi-person__leg--left" d="M-8-3L-14 19L-18 24L-10 26L-5 20L2 4Z" fill="#15242a" stroke={accent} strokeWidth="1.45" strokeLinejoin="round" />
      <path className="heyi-person__leg heyi-person__leg--right" d="M7-3L13 20L19 24L12 26L6 22L-1 5Z" fill="#101f26" stroke={accent} strokeWidth="1.45" strokeLinejoin="round" />
      <path d="M-17 25l12 1m19-1 10 1" stroke="#c1d1c9" strokeWidth="1.8" />
      <path d="M-12-38Q0-43 12-37L13-4Q0 1-13-4Z" fill={teacher ? '#101819' : '#091318'} stroke={accent} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M-10-36L-5-12H6L11-36M-12-19h25M-8-9h16" fill="none" stroke="#477a83" strokeWidth=".8" />
      {teacher ? <g><path d="M-8-39L0-25L8-39M-6-26L0-20L5-26" fill="#13232a" stroke="#d6d6c4" strokeWidth="1.25" /><path d="M2-25v14" stroke="#ab9c87" strokeWidth="1.2" /></g> : <g><path d="M-7-38L0-29L7-38" fill="none" stroke="#e1e3d6" strokeWidth="1.25" /><path d="M-10-31l-6 6v23l10 2" fill="none" stroke="#6d9ca3" strokeWidth="1.2" /><path d="M-8-19h16" stroke="#acc9c3" strokeWidth=".8" /><path d="M-3-19h6v7h-6Z" fill={stride === 2 ? '#b59a6b' : '#7d999a'} stroke="#d3d1b8" strokeWidth=".6" /></g>}
      <path d={tired ? 'M-12-34L-24-13L-20-8L-7-20M12-34L19-13L15-8L8-21' : 'M-12-34L-20-15L-17-5L-12-7L-15-16L-6-26M12-34L19-14L24-9L20-6L12-15L7-26'} fill="#0b2027" stroke={accent} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M-22-8l5 3m33-3 5 3" stroke="#d0c9ae" strokeWidth="2.5" strokeLinecap="round" />
      <g transform="translate(0 -55) scale(.80 .92) translate(0 55)">
      <path d="M-3-42v-7h7v7" fill="#18282b" stroke="#b1bcb1" strokeWidth="1.1" />
      <path d="M-9-54Q-7-64 0-64Q9-63 10-53L8-44Q0-39-8-45Z" fill="#102126" stroke="#bad0c5" strokeWidth="1.45" />
      <path d={stride === 2 ? 'M-11-54Q-16-68-6-70Q8-74 12-59L12-52Q7-57 4-62Q0-55-5-56Q-8-52-11-54Z' : stride === 3 ? 'M-10-55Q-12-68-3-70Q10-70 12-57L13-49Q8-50 8-57Q0-54-10-55Z' : 'M-9-54Q-13-65-5-69Q3-72 10-64L12-55Q6-60-2-60Q-5-55-9-54Z'} fill="#111917" stroke={teacher ? '#bdbba7' : '#a0bbb9'} strokeWidth="1.2" />
      {stride === 3 && <path d="M-11-56q-7 13-1 20m21-19q9 10 5 22" stroke="#b8b29f" strokeWidth="1.3" fill="none" />}
      <path d="M-4-50l2 1m6-1 2 1M-2-44q3 1 6 0" stroke="#b9baae" strokeWidth=".8" />
      </g>
      {teacher ? <g><path d="M17-7h17v24H17Z" fill="#0d2026" stroke="#c7ccb9" strokeWidth="1.35" /><path d="M21-7v-4h10v4M20 0h11m-11 5h8" stroke="#8faeaa" strokeWidth="1" /></g> : <g><path d="M-14-34L-31-29L-27 1L-13 2Z" fill="#071216" stroke={accent} strokeWidth="1.5" /><path d="M-27-26l14-1m-13 10 12-2m-10 11 11-2" stroke="#698884" strokeWidth=".9" /><path d="M-15-29l5 5" stroke="#d5c6a5" strokeWidth="1.2" /><circle cx="-21" cy="-14" r="2" fill="#c6bb8e" stroke="none" /></g>}
      {!teacher && snapshot.route === 'uprising' && <g><path d="M-17-27l7-4 3 5-8 4Z" fill="#713e35" stroke="#ce9379" strokeWidth=".8"/><path d="M20-10l13-3 3 12-13 3Z" fill="#101719" stroke="#c5b79b"/><path d="M24-8l7-2m-6 5 7-2m-6 5 6-2" stroke="#a99d87" strokeWidth=".65"/></g>}
      {stride === 2 && <g><path d="M19-6l13-5 5 18-16 3Z" fill="#192a2d" stroke="#c0cbbd" strokeWidth="1.2" /><path d="M22-3l10-3m-9 7 10-3m-9 7 10-3" stroke="#8fa8a8" strokeWidth=".8" /></g>}
    </g>
    <path className="heyi-person__hit" d="M-12-70Q0-77 13-68L16-41L25-17L38-10V22L12 31L0 15L-12 31L-22 28L-35 4L-36-34L-15-42Z"
      role="button" tabIndex={0} aria-label={'观察'+snapshot.zones[zone].label}
      onPointerEnter={e=>onPointer(e,zone)} onPointerMove={e=>onPointer(e,zone)} onPointerLeave={()=>onZone(null)}
      onFocus={()=>onZone(zone,{x,y:y-35})} onBlur={()=>onZone(null)}
      onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();onZone(zone,{x,y:y-35});}}} />
  </g>;
}
function Scene({ snapshot, chapter, branch, month, viewBox, active, onZone, onPointer }: {
  snapshot: Snapshot; chapter: CampusChapter; branch: CampusBranch; month: number; viewBox: string; active: HeyiZone | null;
  onZone: (zone: HeyiZone | null, anchor?: Point) => void;
  onPointer: (event: PointerEvent<SVGElement>, zone: HeyiZone) => void;
}) {
  const {route,mood}=snapshot;
  const profile=getStructureProfile(route,chapter,branch);
  const observation={snapshot,active,onZone,onPointer};
  return <svg className="heyi-light-v2__scene" viewBox={viewBox} preserveAspectRatio="xMidYMid meet" role="img" aria-label={'合肥一中校门：'+snapshot.headline}>
    <rect x="-500" width="2200" height="700" fill="#020b10" />
    <CampusGround observation={observation}/>
    <CampusBuilding profile={profile} observation={observation}/>
    <CampusEdges observation={observation}/>
    <CampusGatehouse profile={profile} observation={observation}/>
    <CampusEntrance profile={profile} observation={observation}/>
    <CampusTrees observation={observation} month={month}/>
    <StreetFurniture observation={observation}/>
    <CampusRouteObjects observation={observation} chapter={chapter} branch={branch}/>
    <Person x={route==='despair'?595:477} y={572} tired={mood==='weary'||mood==='ruin'||route==='wu'} stride={route==='despair'?0:1} active={active} snapshot={snapshot} onZone={onZone} onPointer={onPointer}/>
    {route!=='despair'&&<Person x={562} y={586} tired={mood==='ruin'||route==='jidi'||route==='wu'} stride={2} active={active} snapshot={snapshot} onZone={onZone} onPointer={onPointer}/>}
    {route!=='despair'&&<Person x={680} y={600} tired={mood==='weary'||mood==='ruin'||route==='jidi'||route==='wu'} stride={3} active={active} snapshot={snapshot} onZone={onZone} onPointer={onPointer}/>}
    {route!=='despair'&&<Person x={835} y={570} teacher tired={route==='jidi_riot'||route==='wu'} active={active} snapshot={snapshot} onZone={onZone} onPointer={onPointer}/>}
  </svg>;
}
export default function HeyiLight({ state, onClose, onReadPhoto }: Props) {
  const snapshot = getHeyiLightSnapshot(state);
  const artScene = getCampusArtScene(state,snapshot);
  const chapter = getCampusArtChapter(state, artScene);
  const branch = getCampusArtBranch(state);
  const panorama = CAMPUS_PANORAMAS[getCampusPhotoId(state)];
  const [sceneMode, setSceneMode] = useState<'panorama' | 'map'>('panorama');
  const [selectedZone, setSelectedZone] = useState<HeyiZone>('gate');
  const [active, setActive] = useState<HeyiZone | null>(null);
  const [point, setPoint] = useState<Point>({ x: 0, y: 0 });
  const [viewBox, setViewBox] = useState('0 0 1200 700');
  const sceneRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    const update = () => {
      const { width, height } = scene.getBoundingClientRect();
      if (width < 1 || height < 1) return;
      const worldWidth = Math.round(700 * width / height);
      setViewBox(((1200 - worldWidth) / 2) + ' 0 ' + worldWidth + ' 700');
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(scene);
    return () => observer.disconnect();
  }, []);
  const onZone = (zone: HeyiZone | null, anchor?: Point) => {
    setActive(zone);
    const bounds = sceneRef.current?.getBoundingClientRect();
    if (bounds && anchor) {
      const svg = sceneRef.current?.querySelector('svg');
      const matrix = svg?.getScreenCTM();
      if (svg && matrix) {
        const screenPoint = svg.createSVGPoint();
        screenPoint.x = anchor.x;
        screenPoint.y = anchor.y;
        const transformed = screenPoint.matrixTransform(matrix);
        setPoint({ x: transformed.x - bounds.left, y: transformed.y - bounds.top });
      }
    }
  };
  const onPointer = (event: PointerEvent<SVGElement>, zone: HeyiZone) => {
    const bounds = sceneRef.current?.getBoundingClientRect();
    if (bounds) setPoint({ x: event.clientX - bounds.left, y: event.clientY - bounds.top });
    setActive(zone);
  };
  useEffect(() => {
    const keydown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      const album = sceneRef.current?.querySelector<HTMLDialogElement>('.heyi-photo-dialog[open]');
      if (!album && document.querySelector('dialog[open]')) return;
      event.stopImmediatePropagation();
      event.preventDefault();
      if (album) album.close();
      else onClose();
    };
    document.addEventListener('keydown', keydown, true);
    return () => document.removeEventListener('keydown', keydown, true);
  }, [onClose]);
  const zone = snapshot.zones[selectedZone];
  const observationDate = String(state.date.getFullYear()) + '年' + (state.date.getMonth() + 1) + '月' + state.date.getDate() + '日';
  const trend = snapshot.target > snapshot.value + 1 ? '↗' : snapshot.target < snapshot.value - 1 ? '↘' : '→';
  const trendText = trend === '↗' ? '缓慢回升' : trend === '↘' ? '持续下行' : '基本平稳';
  const history = state.heyiLightHistory ?? [];
  const low = Math.min(...history), high = Math.max(...history);
  const range = Math.max(2, high - low);
  const points = history.map((v, i) => (3 + 114 * i / Math.max(1, history.length - 1)) + ',' + (17 - (v - (high + low) / 2) * 24 / range)).join(' ');
  const delta = history.length > 1 ? history[history.length - 1] - history[0] : 0;
  const gaugeColor = snapshot.value < 25 ? '#c56f63' : snapshot.value < 48 ? '#c4a079' : snapshot.value < 72 ? '#89c2c5' : '#a9d2b1';
  const toneColor = active ? snapshot.zones[active].tone === 'danger' ? '#d47870' : snapshot.zones[active].tone === 'strained' ? '#d2a77f' : snapshot.zones[active].tone === 'good' ? '#a8d3b0' : '#81c9d4' : '#81c9d4';
  return <section className={"heyi-light-v2 heyi-light-v2--"+snapshot.route} role="region" aria-labelledby="heyi-light-title">
    <header className="heyi-light-v2__header">
      <div className="heyi-light-v2__title">
        <HeyiLightSpirit state={state} />
        <div><span>{observationDate}</span><h2 id="heyi-light-title">合一之光</h2></div>
      </div>
      <div className="heyi-light-v2__value" role="meter" aria-label="合一值" aria-valuemin={0} aria-valuemax={100} aria-valuenow={snapshot.value} aria-valuetext={snapshot.value + '，' + trendText} style={{ '--heyi-gauge': gaugeColor } as CSSProperties}>
        <div className="heyi-light-v2__readout"><span>合一值 <small>HE YI INDEX</small></span><strong>{snapshot.value.toString().padStart(2, '0')}</strong><div className="heyi-light-v2__trend">
          <em>{trend} 趋向 {snapshot.target.toFixed(1)}</em></div></div>
        <div className="heyi-light-v2__instrument">
          <div className="heyi-light-v2__ticks">{Array.from({length: 21}, (_, i) => <i key={i} className={i % 5 === 0 ? 'major' : ''} />)}</div>
          <div className="heyi-light-v2__scale"><i style={{ width: snapshot.value + '%' }} /><b style={{ left: snapshot.value + '%' }} /><span style={{ left: snapshot.target + '%' }} title="长期趋向位置" /></div>
        </div>
      </div>
      <button type="button" className="heyi-light-v2__close" onClick={onClose} aria-label="关闭合一之光"><X size={18} /></button>
    </header>
    <div className="heyi-observation-layout">
      <div ref={sceneRef} className="heyi-light-v2__scene-wrap">
        {sceneMode === 'panorama' && <div className="heyi-diorama" onPointerMove={e => {
          if (e.pointerType !== 'mouse') return;
          const el = e.currentTarget, box = el.getBoundingClientRect();
          el.style.setProperty('--yaw', ((e.clientX - box.left) / box.width - .5) * 4 + 'deg');
          el.style.setProperty('--pitch', (.5 - (e.clientY - box.top) / box.height) * 2 + 'deg');
        }} onPointerLeave={e => { e.currentTarget.style.removeProperty('--yaw'); e.currentTarget.style.removeProperty('--pitch'); }}>
          <div className="heyi-diorama__stage"><img className="heyi-panorama" src={panorama} alt={snapshot.headline} data-mood={snapshot.mood} />
            <img className="heyi-panorama heyi-panorama--foreground" src={panorama} alt="" aria-hidden="true" data-mood={snapshot.mood} />
            <div className="heyi-diorama__mat" aria-hidden="true" /></div>
        </div>}
        <CampusPhotoAlbum photos={state.campusPhotos ?? []} onRead={onReadPhoto} />
        <div className="heyi-view-mode" role="group" aria-label="校园视图">
          <button type="button" aria-pressed={sceneMode === 'panorama'} onClick={() => { setSceneMode('panorama'); setActive(null); }}>校园画卷</button>
          <button type="button" aria-pressed={sceneMode === 'map'} onClick={() => setSceneMode('map')}>互动示意</button>
        </div>
        {sceneMode === 'map' && <Scene snapshot={artScene} chapter={chapter} branch={branch} month={state.date.getMonth()} viewBox={viewBox} active={active} onZone={onZone} onPointer={onPointer} />}
        {active && sceneRef.current && <Preview anchor={sceneRef.current} point={point} dismiss={()=>setActive(null)}><div className="heyi-light-v2__tooltip" role="status" style={{
          left: Math.min(point.x + 18, Math.max(8, (sceneRef.current?.clientWidth ?? 600) - 284)),
          top: Math.min(point.y + 18, Math.max(8, (sceneRef.current?.clientHeight ?? 400) - 118)),
          '--heyi-status': toneColor,
        } as CSSProperties}><span>观察 / {snapshot.zones[active].label} <b>{snapshot.zones[active].status}</b></span><p>{snapshot.zones[active].description}</p></div></Preview>}
      </div>
      <aside className="heyi-observation">
        <div className="heyi-observation__summary">
          <h3>{snapshot.headline}</h3><p>{snapshot.overview}</p>
          <div className="heyi-history">
            <div><span>{history.length > 1 ? '近' + (history.length - 1) + '日实测' : '逐日观测'}</span>
              <strong>{history.length > 1 ? (delta > 0 ? '+' : '') + delta.toFixed(2) : '等待次日记录'}</strong></div>
            {history.length > 1 && <svg viewBox="0 0 120 34" preserveAspectRatio="none" role="img" aria-label={'每日合一值 ' + history.join('、')}>
              <path d="M0 5H120 M0 17H120 M0 29H120" stroke="#34494b" strokeDasharray="2 3" />
              <polyline points={points} fill="none" stroke="currentColor" strokeWidth="1.8" vectorEffect="non-scaling-stroke" />
            </svg>}
          </div>
        </div>
        <div className="heyi-observation__zones" role="group" aria-label="校园观察点">
          {OBSERVATION_ORDER.map(id => <button key={id} type="button" aria-pressed={selectedZone === id}
            onClick={() => setSelectedZone(id)} data-tone={snapshot.zones[id].tone}>
            <span>{snapshot.zones[id].label}</span><small>{snapshot.zones[id].status}</small>
          </button>)}
        </div>
        <div className="heyi-observation__detail" aria-live="polite" data-tone={zone.tone}>
          <h4>{zone.label}<span>{zone.status}</span></h4><p>{zone.description}</p>
        </div>
      </aside>
    </div>
  </section>;
}
