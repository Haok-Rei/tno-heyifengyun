import { useLayoutEffect, useRef, useState } from 'react';
import { Camera, X } from 'lucide-react';
import { CAMPUS_CAPTIONS, CAMPUS_PANORAMAS, type CampusPhotoId } from '../config/campusPanoramas';
import type { GameState } from '../types';

type Photos = NonNullable<GameState['campusPhotos']>;

export default function CampusPhotoAlbum({ photos, onRead }: { photos: Photos; onRead: (id: CampusPhotoId) => void }) {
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
    <button className="heyi-photo-trigger" type="button" aria-haspopup="dialog" onClick={() => {
      select((fresh[0] ?? photos[photos.length - 1]).id);
    }}><Camera size={16} aria-hidden="true" /><span aria-live="polite">{fresh.length ? '新照片 · ' + fresh.length : '场景相册'}</span></button>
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
      </article>}
    </dialog>
  </>;
}
