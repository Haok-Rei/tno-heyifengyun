import { createPortal } from 'react-dom';
import { useLayoutEffect, useRef, useState } from 'react';
import { Camera, X } from 'lucide-react';
import { FIELD_PHOTOS, CAMPUS_CAPTIONS, CAMPUS_PANORAMAS, type CampusPhotoId } from '../config/campusPanoramas';
import type { GameState } from '../types';

type Photos = NonNullable<GameState['campusPhotos']>;

export default function CampusPhotoAlbum({ photos: collected, onRead, markerLayer }: { markerLayer: SVGGElement | null; photos: Photos; onRead: (id: CampusPhotoId) => void }) {
  const photos = [...collected].sort((a,b) => a.date.localeCompare(b.date, 'zh-CN', {numeric:true}));
  const anchors = {gate:[650,440], guard:[220,430], building:[720,230], students:[562,548], teachers:[835,524], road:[610,635], trees:[1095,310], sign:[605,354]};
  const zoneOf = (id: CampusPhotoId) => id in FIELD_PHOTOS ? FIELD_PHOTOS[id as keyof typeof FIELD_PHOTOS][0] : 'gate';
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<CampusPhotoId | null>(null);
  const fresh = photos.filter(photo => !photo.seen);
  const index = photos.findIndex(photo => photo.id === selected);
  const photo = photos[index];
  useLayoutEffect(() => {
    if (selected && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [selected]);
  function select(id: CampusPhotoId) {
    setSelected(id);
    if (photos.some(item => item.id === id && !item.seen)) onRead(id);
  }
  if (!photos.length) return null;
  return <>
    {markerLayer && createPortal(Object.entries(anchors).map(([zone,[x,y]]) => {
      const item = fresh.find(p => zoneOf(p.id) === zone);
      if (!item) return null;
      return <g key={zone} className="heyi-photo-pin" role="button" tabIndex={0} aria-label={'查看新照片：' + CAMPUS_CAPTIONS[item.id]}
        transform={'translate(' + x + ' ' + y + ')'} onClick={() => select(item.id)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); select(item.id); } }}>
        <g className="pin-face"><circle r="27" fill="transparent"/><circle className="pin-ring" r="19"/><circle r="16" fill="#172a2c" stroke="#ecd399" strokeWidth="2"/>
        <g transform="translate(-10 -10)" stroke="#f9deb0"><Camera size={20}/></g></g>
      </g>;
    }),markerLayer)}
    <button className="heyi-photo-trigger" type="button" aria-haspopup="dialog" onClick={() => {
      select((fresh[0] ?? photos[photos.length - 1]).id);
    }}><Camera size={16} aria-hidden="true" /><span aria-live="polite">{'场景相册' + (fresh.length ? ' · '+fresh.length+' 新' : '')}</span></button>
    <dialog ref={dialog} className="heyi-photo-dialog" aria-labelledby="campus-photo-title" onClose={() => setSelected(null)}
      onKeyDown={event => {
        event.stopPropagation();
        if (event.key === 'ArrowLeft' && index > 0) select(photos[index - 1].id);
        if (event.key === 'ArrowRight' && index + 1 < photos.length) select(photos[index + 1].id);
      }} onClick={event => { if (event.target === dialog.current) dialog.current?.close(); }}>
      {photo && <article>
        <header><span>滨湖校区 · 场景相册</span><button type="button" aria-label="关闭照片" onClick={() => dialog.current?.close()}><X size={18} /></button></header>
        <img src={CAMPUS_PANORAMAS[photo.id]} alt={CAMPUS_CAPTIONS[photo.id]} />
        <footer><div><small>{photo.date}</small><h3 id="campus-photo-title">{CAMPUS_CAPTIONS[photo.id]}</h3></div>
          <nav aria-label="翻阅照片"><button type="button" disabled={index < 1} onClick={() => select(photos[index - 1].id)}>上一张</button>
            <span>{index + 1} / {photos.length}</span><button type="button" disabled={index + 1 >= photos.length} onClick={() => select(photos[index + 1].id)}>下一张</button></nav>
        </footer>
        {photos.length > 1 && <nav className="heyi-contact-sheet" aria-label="按日期选择照片">{photos.map(item => <button type="button" key={item.id} aria-current={item.id === selected} aria-label={item.date + ' ' + CAMPUS_CAPTIONS[item.id]} onClick={() => select(item.id)}><img loading="lazy" src={CAMPUS_PANORAMAS[item.id]} alt=""/><small>{item.date}</small></button>)}</nav>}
      </article>}
    </dialog>
  </>;
}
