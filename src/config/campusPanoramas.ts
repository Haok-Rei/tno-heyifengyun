import type { HeyiRoute } from '../engine/heyiLight';

import type { GameState } from '../types';
import { getHeyiRoute } from '../engine/heyiLight';
import { getCampusArtBranch } from '../engine/campusArt';

export type CampusPhotoId = HeyiRoute | 'spring';
export function getCampusPhotoId(state: GameState): CampusPhotoId {
  if (getCampusArtBranch(state) === 'spring') return 'spring';
  const route = getHeyiRoute(state);
  return route === 'revolution' && state.flags.reform_unlocked && state.reformState ? 'reform' : route;
}
export const CAMPUS_CAPTIONS: Record<CampusPhotoId, string> = {
  opening: '七点，校门开启', uprising: '街垒后的校门', democracy: '告示栏前的选举',
  despair: '无人应答的铃声', haobang: '新告示覆盖旧告示', yang: '行政楼的灯',
  jidi: '榜单下的晨读', gouxiong: '弹幕告示牌', wu: '黄线以内',
  revolution: '红旗升起的地方', reform: '课表上的空白', jidi_riot: '警报越过教学楼', spring: '滨湖的春天',
};
export const CAMPUS_PANORAMAS: Record<HeyiRoute | 'spring', string> = {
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
