import type { HeyiRoute } from '../engine/heyiLight';

import type { GameState } from '../types';
import { getHeyiRoute } from '../engine/heyiLight';
import { getCampusArtBranch } from '../engine/campusArt';

type PanoramaId = HeyiRoute | 'spring';
export const FIELD_PHOTOS = {
  phase1_wu_patrol: ['guard','校卫巡查'],
  phase1_before_charge: ['building','三楼走廊的临界点'],
  bill_student_welfare_passed: ['students','学生福利议案通过'],
  jidi_teacher_contracts_event: ['teachers','教师合同'],
  gx_maodun_street_ops_event: ['road','矛盾街行动'],
  campus_infrastructure_upgrade_event: ['trees','校园整修'],
  gx_anarchy_broadcast_slot_event: ['sign','校园广播时段'],
} as const;
export type CampusPhotoId = PanoramaId | keyof typeof FIELD_PHOTOS;
export function newCampusPhotos(state: GameState): CampusPhotoId[] {
  const events = (Object.keys(FIELD_PHOTOS) as (keyof typeof FIELD_PHOTOS)[]).filter(id => state.activeEvent?.id === id || state.flags['event_seen_' + id]);
  return [getCampusPhotoId(state), ...events].filter(id => !state.campusPhotos?.some(photo => photo.id === id));
}
export function getCampusPhotoId(state: GameState): PanoramaId {
  if (getCampusArtBranch(state) === 'spring') return 'spring';
  const route = getHeyiRoute(state);
  return route === 'revolution' && state.flags.reform_unlocked && state.reformState ? 'reform' : route;
}
export const CAMPUS_CAPTIONS: Record<CampusPhotoId, string> = {
  phase1_wu_patrol: '校卫巡查',
  phase1_before_charge: '三楼走廊的临界点',
  bill_student_welfare_passed: '学生福利议案通过',
  jidi_teacher_contracts_event: '教师合同',
  gx_maodun_street_ops_event: '矛盾街行动',
  campus_infrastructure_upgrade_event: '校园整修',
  gx_anarchy_broadcast_slot_event: '校园广播时段',
  opening: '七点，校门开启', uprising: '街垒后的校门', democracy: '告示栏前的选举',
  despair: '无人应答的铃声', haobang: '新告示覆盖旧告示', yang: '行政楼的灯',
  jidi: '榜单下的晨读', gouxiong: '弹幕告示牌', wu: '黄线以内',
  revolution: '红旗升起的地方', reform: '课表上的空白', jidi_riot: '警报越过教学楼', spring: '滨湖的春天',
};
export const CAMPUS_PANORAMAS: Record<CampusPhotoId, string> = {
  phase1_wu_patrol: new URL("../assets/event-features/phase1_wu_patrol.webp", import.meta.url).href,
  phase1_before_charge: new URL("../assets/event-features/phase1_before_charge.webp", import.meta.url).href,
  bill_student_welfare_passed: new URL("../assets/event-features/bill_student_welfare_passed.webp", import.meta.url).href,
  jidi_teacher_contracts_event: new URL("../assets/event-features/jidi_teacher_contracts_event.webp", import.meta.url).href,
  gx_maodun_street_ops_event: new URL("../assets/event-features/gx_maodun_street_ops_event.webp", import.meta.url).href,
  campus_infrastructure_upgrade_event: new URL("../assets/event-features/campus_infrastructure_upgrade_event.webp", import.meta.url).href,
  gx_anarchy_broadcast_slot_event: new URL("../assets/event-features/gx_anarchy_broadcast_slot_event.webp", import.meta.url).href,
  opening: new URL("../assets/campus-panorama/opening.webp", import.meta.url).href,
  uprising: new URL("../assets/campus-panorama/uprising.webp", import.meta.url).href,
  democracy: new URL("../assets/campus-panorama/democracy.webp", import.meta.url).href,
  despair: new URL("../assets/campus-panorama/despair.webp", import.meta.url).href,
  haobang: new URL("../assets/campus-panorama/haobang.webp", import.meta.url).href,
  yang: new URL("../assets/campus-panorama/yang.webp", import.meta.url).href,
  jidi: new URL("../assets/campus-panorama/jidi.webp", import.meta.url).href,
  gouxiong: new URL("../assets/campus-panorama/gouxiong.webp", import.meta.url).href,
  wu: new URL("../assets/campus-panorama/wu.webp", import.meta.url).href,
  revolution: new URL("../assets/campus-panorama/revolution.webp", import.meta.url).href,
  reform: new URL("../assets/campus-panorama/reform.webp", import.meta.url).href,
  jidi_riot: new URL("../assets/campus-panorama/jidi_riot.webp", import.meta.url).href,
  spring: new URL("../assets/campus-panorama/spring.webp", import.meta.url).href,
};
