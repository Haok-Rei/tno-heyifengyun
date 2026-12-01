import { getExpandedNewsArt } from './expandedNewsArtwork';
import { FLAVOR_EVENTS } from '../data/flavorEvents';
import { STORY_EVENTS } from '../data/storyEvents';
import { LOCAL_GOUXIONG_PORTRAIT, LOCAL_PORTRAIT_URLS } from './localPortraits';
import { LOADING_ART, LOADING_ART_URLS } from './loadingArtwork';
import { NEWS_ARTWORK, getSimpleNewsArt } from './newsArtwork';
import { ENDING_ARTWORK } from './endingArtwork';
export { LOADING_ART_URLS } from './loadingArtwork';

type AssetDomain = 'leader' | 'advisor' | 'faction' | 'ending' | 'superevent' | 'news' | 'storyevent' | 'mechanic' | 'ui' | 'placeholder';

export type AssetKey =
  | `leader_${string}`
  | `advisor_${string}`
  | `faction_${string}`
  | `ending_${string}`
  | `superevent_${string}`
  | `news_${string}`
  | `storyevent_${string}`
  | `mechanic_${string}`
  | `ui_${string}`
  | `placeholder_${string}`;

const ABSOLUTE_URL_RE = /^(?:https?:)?\/\//i;

const loadingArt = (name: string): string => LOADING_ART[name] || LOADING_ART_URLS[0];

const NEWS_EVENT_ASSET_URLS: Partial<Record<AssetKey, string>> = Object.keys(FLAVOR_EVENTS).reduce((acc, eventId) => {
  acc[`news_${eventId}` as AssetKey] = getExpandedNewsArt(eventId) ?? getExpandedNewsArt(eventId) ?? getExpandedNewsArt(eventId) ?? getSimpleNewsArt(eventId) ?? loadingArt('行政楼');
  return acc;
}, {} as Partial<Record<AssetKey, string>>);

const storyIllustration = (id: string): string => {
  const expanded = getExpandedNewsArt(id);
  if (expanded) return expanded;
  const simple = getSimpleNewsArt(id);
  if (simple) return simple;
  if (/^(yang_|yy_|enter_treeB)/.test(id)) return loadingArt('保温杯与红批');
  if (/^(jidi_|enter_treeD)/.test(id)) return loadingArt('企业学校的黄昏');
  if (/^(gx_|gouxiong_|enter_treeC)/.test(id)) return loadingArt('银幕仍亮');
  if (/^(negotiate_|support_bill|oppose_bill|pan_|democratic_|expand_assembly|reclaim_democracy)/.test(id)) return loadingArt('议场初开');
  if (/^lu_/.test(id)) return loadingArt('名单之外');
  if (/^wu_/.test(id)) return loadingArt('熄灯后的脚步');
  if (/^haobang_/.test(id)) return loadingArt('公社的长桌');
  if (/leaflet|print_network/.test(id)) return loadingArt('油印机之夜');
  if (/^(committee_|strike_b3)/.test(id)) return loadingArt('街垒黎明');
  return loadingArt('B3夜读');
};
const STORY_EVENT_ASSET_URLS: Partial<Record<AssetKey, string>> = [...Object.keys(STORY_EVENTS), ...Object.keys(FLAVOR_EVENTS)].reduce((acc, eventId) => {
  acc[`storyevent_${eventId}` as AssetKey] = storyIllustration(eventId);
  return acc;
}, {} as Partial<Record<AssetKey, string>>);

export const ASSET_URLS: Record<AssetKey, string> = {
  placeholder_default: loadingArt('校道晨修'),

  news_default: NEWS_ARTWORK.schoolOpening,
  storyevent_default: loadingArt('B3夜读'),




  ending_game_over_pan: ENDING_ARTWORK['game_over_pan'],
  ending_game_over_wang: ENDING_ARTWORK['game_over_wang'],
  ending_game_over_bear: ENDING_ARTWORK['game_over_bear'],
  ending_game_over_xu: ENDING_ARTWORK['game_over_xu'],
  ending_game_over_juanhao: ENDING_ARTWORK['game_over_juanhao'],
  ending_true_left_good: ENDING_ARTWORK['true_left_good'],
  ending_great_awakening: ENDING_ARTWORK['great_awakening'],
  ending_pleasure_of_mediocrity: ENDING_ARTWORK['pleasure_of_mediocrity'],
  ending_gouxiong_usurpation: ENDING_ARTWORK['gouxiong_usurpation'],
  ending_compromise: ENDING_ARTWORK['compromise'],
  ending_game_over_victory: ENDING_ARTWORK['game_over_victory'],
  ending_game_over_yang_yule_success: ENDING_ARTWORK['game_over_yang_yule_success'],
  ending_game_over_school: ENDING_ARTWORK['game_over_school'],
  ending_game_over_anarchy: ENDING_ARTWORK['game_over_anarchy'],
  ending_game_over_jidi_1: ENDING_ARTWORK['game_over_jidi_1'],
  ending_game_over_jidi_2: ENDING_ARTWORK['game_over_jidi_2'],
  ending_game_over_gouxiong: ENDING_ARTWORK['game_over_gouxiong'],
  ending_game_over_gouxiong_embarrass: ENDING_ARTWORK['game_over_gouxiong_embarrass'],
  ending_game_over_gouxiong_redeem: ENDING_ARTWORK['game_over_gouxiong_redeem'],
  ending_game_over_despair: ENDING_ARTWORK['game_over_despair'],
  ending_game_over_midnight: ENDING_ARTWORK['game_over_midnight'],
  ending_game_over_lu_sole_helmsman: ENDING_ARTWORK['game_over_lu_sole_helmsman'],
  ending_game_over_haobang: ENDING_ARTWORK['game_over_haobang'],
  ending_game_over_feng_millennium: ENDING_ARTWORK['game_over_feng_millennium'],
  ending_game_over_hefei_spring: ENDING_ARTWORK['game_over_hefei_spring'],
  ending_game_over_wu_coup: ENDING_ARTWORK['game_over_wu_coup'],
  ending_unknown: loadingArt('最后一间教室'),

  superevent_default: loadingArt('行政楼'),
  superevent_game_over_school: loadingArt('封安宝时代'),
  superevent_game_over_anarchy: loadingArt('合一陨落'),
  superevent_b3_uprising: loadingArt('B3革命'),
  superevent_jidi_empire_super: loadingArt('及第之梦'),
  superevent_jidi_riot_super: loadingArt('价格牌下的风暴'),
  superevent_true_left_reform_super: loadingArt('合一文革'),
  superevent_lu_authoritarian_super: loadingArt('合一文革2'),
  superevent_haobang_rise_super: loadingArt('春回滨湖'),
  superevent_gx_auditorium_split_super: loadingArt('裤熊逢春'),
  superevent_gx_redeem_super: loadingArt('合一之春2'),
  superevent_gx_embarrass_super: loadingArt('校园涂鸦2'),
  superevent_gx_ruin_super: loadingArt('校园涂鸦1'),
  superevent_first_democratic_election_super: loadingArt('六十日之约'),
  superevent_yang_yule_death: loadingArt('特级教师'),
  superevent_yang_yule_success: loadingArt('特级'),
  superevent_yang_yule_fail: loadingArt('特级0'),
  superevent_despair_corridor: loadingArt('B3三层'),
  superevent_wu_crackdown: loadingArt('总攻前夜'),

  mechanic_jidi_rnd_product_1: new URL("../assets/event-features/jidi_rnd_product_1.webp", import.meta.url).href,
  mechanic_jidi_rnd_product_2: new URL("../assets/event-features/jidi_rnd_product_2.webp", import.meta.url).href,
  mechanic_jidi_rnd_product_3: new URL("../assets/event-features/jidi_rnd_product_3.webp", import.meta.url).href,
  mechanic_newOriental_rnd_product_1: new URL("../assets/event-features/newOriental_rnd_product_1.webp", import.meta.url).href,
  mechanic_newOriental_rnd_product_2: new URL("../assets/event-features/newOriental_rnd_product_2.webp", import.meta.url).href,
  mechanic_newOriental_rnd_product_3: new URL("../assets/event-features/newOriental_rnd_product_3.webp", import.meta.url).href,
  mechanic_teachers_rnd_product_1: new URL("../assets/event-features/teachers_rnd_product_1.webp", import.meta.url).href,
  mechanic_teachers_rnd_product_2: new URL("../assets/event-features/teachers_rnd_product_2.webp", import.meta.url).href,
  mechanic_teachers_rnd_product_3: new URL("../assets/event-features/teachers_rnd_product_3.webp", import.meta.url).href,
  mechanic_cyber_deconstruction_cover: new URL("../assets/gouxiong-art/projection.webp", import.meta.url).href,
  mechanic_yang_desk_wood_pattern: new URL("../assets/ui/desk-wood.webp", import.meta.url).href,
  mechanic_yang_desk_diagmonds_pattern: new URL("../assets/ui/desk-paper.webp", import.meta.url).href,

  ui_main_background: loadingArt('及第之梦'),
  ui_thumbnail_1: loadingArt('B3革命'),
  ui_thumbnail_2: loadingArt('合一之春'),
  ui_thumbnail_3: loadingArt('特级教师'),
  ui_thumbnail_4: loadingArt('合一陨落'),
  ui_game_logo: new URL('../assets/ui/game-logo.webp', import.meta.url).href,
  ui_studio_logo: new URL('../assets/ui/studio-logo.webp', import.meta.url).href,
  ui_loading_bg_1: loadingArt('及第之梦'),
  ui_loading_bg_2: loadingArt('B3革命'),
  ui_loading_bg_3: loadingArt('军训'),
  ui_loading_bg_4: loadingArt('合一陨落'),
  ui_loading_bg_5: loadingArt('行政楼'),
  ui_loading_bg_6: loadingArt('封安宝时代'),

  ...LOCAL_PORTRAIT_URLS,

  ...(NEWS_EVENT_ASSET_URLS as Record<AssetKey, string>),
  ...(STORY_EVENT_ASSET_URLS as Record<AssetKey, string>),

  news_school_starts: NEWS_ARTWORK.schoolOpening,
  news_enter_treeA: NEWS_ARTWORK.committeeFounded,
  news_enter_treeB: loadingArt('保温杯与红批'),
  news_enter_treeC: NEWS_ARTWORK.entertainmentInauguration,
  news_enter_treeD: loadingArt('及第之梦'),
  news_bill_passed: NEWS_ARTWORK.assemblyVote,
  news_bill_failed: loadingArt('议场初开'),
  news_broadcast_seized: NEWS_ARTWORK.broadcastSeized,
  news_march_on_admin: loadingArt('街垒黎明'),
  news_jidi_profit_event: NEWS_ARTWORK.commercialCampus,
  news_jidi_suppress_event: loadingArt('清场'),
  news_jidi_feng_anbao_event: loadingArt('封安宝时代'),
  news_gx_start_event: NEWS_ARTWORK.entertainmentInauguration,
  news_gx_anime_event: loadingArt('裤熊逢春'),

  // Event illustrations are matched to their authored scenes.
  storyevent_phase1_returned_petition: loadingArt('退回的联名信'),
  storyevent_phase1_recess_dispute: loadingArt('课间的争执'),
  storyevent_yang_desk_snow_day: loadingArt('雪中的来函'),
  storyevent_secret_compromise: loadingArt('灯下的协议'),
  storyevent_start_democratic_election_event: loadingArt('六十日之约'),
  news_expand_assembly_event: loadingArt('议场初开'),
  storyevent_expand_assembly_event: loadingArt('议场初开'),
  storyevent_election_outcome_event: loadingArt('第一张选票'),
  storyevent_haobang_commune_pilot_event: loadingArt('公社的长桌'),
  storyevent_jidi_rnd_department_event: loadingArt('密卷流水线'),
  storyevent_yang_yule_desk_unlocked: loadingArt('保温杯与红批'),
};

export const GOUXIONG_AVATAR_ASSETS = {
  gx: LOCAL_GOUXIONG_PORTRAIT,
  dabi: new URL("../assets/gouxiong-art/dabi.webp", import.meta.url).href,
  maodun: new URL("../assets/gouxiong-art/maodun.webp", import.meta.url).href,
  lante: new URL("../assets/gouxiong-art/lante.webp", import.meta.url).href,
  wushuo: new URL("../assets/gouxiong-art/wushuo.webp", import.meta.url).href,
} as const;

export const GOUXIONG_CYBER_POSTER_ASSETS: Record<string, string> = {
  demon_slayer: new URL("../assets/gouxiong-art/demon_slayer.webp", import.meta.url).href,
  aot: new URL("../assets/gouxiong-art/aot.webp", import.meta.url).href,
  takagi: new URL("../assets/gouxiong-art/takagi.webp", import.meta.url).href,
  mygo: new URL("../assets/gouxiong-art/mygo.webp", import.meta.url).href,
  frieren: new URL("../assets/gouxiong-art/frieren.webp", import.meta.url).href,
  bochi: new URL("../assets/gouxiong-art/bochi.webp", import.meta.url).href,
  eva: new URL("../assets/gouxiong-art/eva.webp", import.meta.url).href,
};

export const GOUXIONG_GAL_PHOTO_ASSETS: Record<string, { src: string; caption: string }> = {
  dabi_1: { src: new URL("../assets/gouxiong-art/dabi_1.webp", import.meta.url).href, caption: '窗边的侧影，配文：别再说空话。' },
  maodun_1: { src: new URL("../assets/gouxiong-art/maodun_1.webp", import.meta.url).href, caption: '训练场手套照，配文：明天按清单执行。' },
  lante_1: { src: new URL("../assets/gouxiong-art/lante_1.webp", import.meta.url).href, caption: '游戏截图，配文：今晚通关，心情+1。' },
  wushuo_1: { src: new URL("../assets/gouxiong-art/wushuo_1.webp", import.meta.url).href, caption: '手稿边角，配文：这一段终于像话了。' },
};

const ENDING_IMAGE_KEY_BY_ID: Record<string, AssetKey> = {
  game_over_pan: 'ending_game_over_pan',
  game_over_wang: 'ending_game_over_wang',
  game_over_bear: 'ending_game_over_bear',
  game_over_xu: 'ending_game_over_xu',
  game_over_juanhao: 'ending_game_over_juanhao',
  true_left_good: 'ending_true_left_good',
  great_awakening: 'ending_great_awakening',
  pleasure_of_mediocrity: 'ending_pleasure_of_mediocrity',
  gouxiong_usurpation: 'ending_gouxiong_usurpation',
  compromise: 'ending_compromise',
  game_over_victory: 'ending_game_over_victory',
  game_over_yang_yule_success: 'ending_game_over_yang_yule_success',
  game_over_school: 'ending_game_over_school',
  game_over_anarchy: 'ending_game_over_anarchy',
  game_over_jidi_1: 'ending_game_over_jidi_1',
  game_over_jidi_2: 'ending_game_over_jidi_2',
  game_over_gouxiong: 'ending_game_over_gouxiong',
  game_over_gouxiong_embarrass: 'ending_game_over_gouxiong_embarrass',
  game_over_gouxiong_redeem: 'ending_game_over_gouxiong_redeem',
  game_over_despair: 'ending_game_over_despair',
  game_over_midnight: 'ending_game_over_midnight',
  game_over_lu_sole_helmsman: 'ending_game_over_lu_sole_helmsman',
  game_over_haobang: 'ending_game_over_haobang',
  game_over_feng_millennium: 'ending_game_over_feng_millennium',
  game_over_hefei_spring: 'ending_game_over_hefei_spring',
  game_over_wu_coup: 'ending_game_over_wu_coup',
};

const SUPER_EVENT_IMAGE_KEY_BY_ID: Record<string, AssetKey> = {
  game_over_school: 'superevent_game_over_school',
  game_over_anarchy: 'superevent_game_over_anarchy',
  b3_uprising: 'superevent_b3_uprising',
  jidi_empire_super: 'superevent_jidi_empire_super',
  jidi_riot_super: 'superevent_jidi_riot_super',
  true_left_reform_super: 'superevent_true_left_reform_super',
  lu_authoritarian_super: 'superevent_lu_authoritarian_super',
  haobang_rise_super: 'superevent_haobang_rise_super',
  gx_auditorium_split_super: 'superevent_gx_auditorium_split_super',
  gx_redeem_super: 'superevent_gx_redeem_super',
  gx_embarrass_super: 'superevent_gx_embarrass_super',
  gx_ruin_super: 'superevent_gx_ruin_super',
  first_democratic_election_super: 'superevent_first_democratic_election_super',
  yang_yule_death: 'superevent_yang_yule_death',
  yang_yule_success: 'superevent_yang_yule_success',
  yang_yule_fail: 'superevent_yang_yule_fail',
  wu_crackdown: 'superevent_wu_crackdown',
  despair_corridor_super: 'superevent_despair_corridor',
};

function withDomain(domain: AssetDomain, keyOrId: string): AssetKey {
  return (keyOrId.startsWith(`${domain}_`) ? keyOrId : `${domain}_${keyOrId}`) as AssetKey;
}

function isAbsoluteUrl(input: string): boolean {
  return ABSOLUTE_URL_RE.test(input);
}

export function getAssetUrl(
  keyOrValue: string | null | undefined,
  options?: {
    domain?: AssetDomain;
    fallbackKey?: AssetKey;
    warn?: boolean;
  }
): string {
  const fallbackKey = options?.fallbackKey || 'placeholder_default';
  const fallbackUrl = ASSET_URLS[fallbackKey] || ASSET_URLS.placeholder_default;

  if (!keyOrValue) {
    return fallbackUrl;
  }

  if (isAbsoluteUrl(keyOrValue)) {
    return keyOrValue;
  }

  const key = options?.domain ? withDomain(options.domain, keyOrValue) : (keyOrValue as AssetKey);
  const url = ASSET_URLS[key];

  if (url) {
    return url;
  }

  if (options?.warn) {
    console.warn(`[assets] missing asset key: ${key}`);
  }

  return fallbackUrl;
}

export function getLeaderPortraitUrl(portrait: string | null | undefined): string {
  return getAssetUrl(portrait, { domain: 'leader', fallbackKey: 'leader_vacant' });
}

export function getAdvisorPortraitUrl(portrait: string | null | undefined, advisorId: string | null | undefined): string {
  return getAssetUrl(portrait || advisorId, { domain: 'advisor', fallbackKey: 'advisor_default' });
}

export function getFactionPortraitUrl(portrait: string | null | undefined, factionId: string | null | undefined): string {
  return getAssetUrl(portrait || factionId, { domain: 'faction', fallbackKey: 'faction_default' });
}

export function getEndingImageUrl(endingId: string | null | undefined): string {
  const key = (endingId && ENDING_IMAGE_KEY_BY_ID[endingId]) || 'ending_unknown';
  return getAssetUrl(key, { fallbackKey: 'ending_unknown' });
}

export function getSuperEventImageUrl(eventId?: string | null): string {
  const key = (eventId && SUPER_EVENT_IMAGE_KEY_BY_ID[eventId]) || 'superevent_default';
  return getAssetUrl(key, { fallbackKey: 'superevent_default' });
}

export function getJidiProductImageUrl(productImageKeyOrUrl: string | null | undefined): string {
  return getAssetUrl(productImageKeyOrUrl, { domain: 'mechanic', fallbackKey: 'placeholder_default' });
}

export function getNewsEventImageUrl(eventId: string | null | undefined): string {
  if (!eventId) {
    return getAssetUrl('news_default', { fallbackKey: 'news_default' });
  }
  const key = `news_${eventId}` as AssetKey;
  return getAssetUrl(key, { fallbackKey: 'news_default' });
}

export function getStoryEventImageUrl(eventId: string | null | undefined): string {
  if (!eventId) {
    return getAssetUrl('storyevent_default', { fallbackKey: 'storyevent_default' });
  }
  const key = `storyevent_${eventId}` as AssetKey;
  return getAssetUrl(key, { fallbackKey: 'storyevent_default' });
}

export function getMechanicImageUrl(imageKeyOrUrl: string | null | undefined): string {
  return getAssetUrl(imageKeyOrUrl, { domain: 'mechanic', fallbackKey: 'placeholder_default' });
}
