import { useState } from 'react';
import type { GameEvent } from '../types';
import { getEventArtwork } from '../config/eventArtwork';

const scenes: Record<string,string> = {
  yang_desk_alumni_donation: new URL("../assets/event-scenes/yang_desk_alumni_donation.webp", import.meta.url).href,
  yang_desk_anonymous_note: new URL("../assets/event-scenes/yang_desk_anonymous_note.webp", import.meta.url).href,
  yang_desk_buy_exams: new URL("../assets/event-scenes/yang_desk_buy_exams.webp", import.meta.url).href,
  yang_desk_contraband_list: new URL("../assets/event-scenes/yang_desk_contraband_list.webp", import.meta.url).href,
  yang_desk_destroy_books: new URL("../assets/event-scenes/yang_desk_destroy_books.webp", import.meta.url).href,
  yang_desk_health_scare: new URL("../assets/event-scenes/yang_desk_health_scare.webp", import.meta.url).href,
  yang_desk_informant_report: new URL("../assets/event-scenes/yang_desk_informant_report.webp", import.meta.url).href,
  yang_desk_mocking_letter: new URL("../assets/event-scenes/yang_desk_mocking_letter.webp", import.meta.url).href,
  yang_desk_oath_rally: new URL("../assets/event-scenes/yang_desk_oath_rally.webp", import.meta.url).href,
  yang_desk_paper_authorship: new URL("../assets/event-scenes/yang_desk_paper_authorship.webp", import.meta.url).href,
  yang_desk_parent_petition: new URL("../assets/event-scenes/yang_desk_parent_petition.webp", import.meta.url).href,
  yang_desk_pe_cancellation: new URL("../assets/event-scenes/yang_desk_pe_cancellation.webp", import.meta.url).href,
  yang_desk_standing_reading: new URL("../assets/event-scenes/yang_desk_standing_reading.webp", import.meta.url).href,
  yang_desk_textbook_scandal: new URL("../assets/event-scenes/yang_desk_textbook_scandal.webp", import.meta.url).href,
  yang_desk_tutoring_center: new URL("../assets/event-scenes/yang_desk_tutoring_center.webp", import.meta.url).href,
  yang_desk_young_teacher_quit: new URL("../assets/event-scenes/yang_desk_young_teacher_quit.webp", import.meta.url).href,
};

export default function EventIllustration({event,legacyImage,fallback}:{event:GameEvent;legacyImage:string;fallback:string}) {
  const [archiveId, setArchiveId] = useState<string>();
  const scene = scenes[event.id];
  const archive = getEventArtwork(event)?.src ?? legacyImage;
  const showArchive = archiveId === event.id;
  return <>
    <img key={event.id + String(showArchive)} data-event-art-main src={scene && !showArchive ? scene : archive} alt={event.title+'配图'} decoding="async" draggable={false}
      onError={e=>{if(!e.currentTarget.dataset.fallback){e.currentTarget.dataset.fallback='true';e.currentTarget.src=fallback;}}}/>
    {scene && <button type="button" className="event-photo-switch" onClick={() => setArchiveId(showArchive ? undefined : event.id)}>
      {showArchive ? '查看现场插画' : '查看原始档案图'}
    </button>}
  </>;
}
