import type { HeyiRoute } from '../engine/heyiLight';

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
