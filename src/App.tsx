import { Landmark as RailGovernment, ScrollText as RailDecision, BookOpen as RailChronicle, CircleHelp as RailHelp, Settings as RailSettings } from 'lucide-react';
import { getMechanismEntryArt } from './components/MechanicCrest';
import { ensureEventIdentity } from './engine/mechanicEvents';
import React, { useState, useEffect, useCallback, useRef } from 'react';
import TopBar from './components/TopBar';
import LeftSidebar, { WU_ROUTE_ADVISOR } from './components/LeftSidebar';
import FocusTree from './components/FocusTree';
import RightSidebar from './components/RightSidebar';
import CentralMap from './components/CentralMap';
import ActionReminders from './components/ActionReminders';
import { getActionReminders, type ActionReminder } from './engine/actionReminders';
import { cleanAssemblyCrises, expireAssemblyCrisis } from './engine/assemblyPolitics';
import { syncAssemblyConflict } from './engine/assemblyConflict';
import { enqueueEvent, promotePendingEvent } from './engine/eventQueue';
import { nextOpeningGuidance } from './engine/campaignGuidance';
import { snapshotOpeningEvent } from './engine/openingCampaign';
import { getTileControl } from './engine/mapState';
import { DECISIONS } from './components/RightSidebar';
import EventPopup from './components/EventPopup';
import './components/eventPopup.css';
import './components/eventIllustration.css';
import SuperEvent from './components/SuperEvent';
import MinigameFrequencyWar, { FrequencyWarResult } from './components/MinigameFrequencyWar';
import MinigameSiege from './components/MinigameSiege';
import MinigameDespairSiege from './components/MinigameDespairSiege';
import MinigameNegotiation from './components/MinigameNegotiation';
import MinigamePrintWorkshop, { PrintResult } from './components/MinigamePrintWorkshop';
import MinigamePosterWar, { PosterResult } from './components/MinigamePosterWar';
import MinigameCrackdown, { CrackdownResult } from './components/MinigameCrackdown';
import GameEndingScreen from './components/GameEndingScreen';
import EndingGallery from './components/EndingGallery';
import ChronicleView from './components/ChronicleView';
import { CommandLedger } from './components/TheaterCommand';
import { advanceCampusEvents } from './engine/campusEvents';
import { advanceYangRebellions } from './engine/yangRebellions';
import { advanceCommandDay, consumeRoutePreparation } from './engine/commandSystem';
import { getCommandRoute } from './data/commandRoutes';
import { ROUTE_OPERATIONS } from './data/routeOperations';
import { getPaperUpkeep, recordCampaignDay } from './engine/campaignStats';
import StudentAssembly from './components/StudentAssembly';
import ReformCommittee from './components/ReformCommittee';
import CyberDeconstruction from './components/CyberDeconstruction';
import GouxiongGalGame from './components/GouxiongGalGame';
import YangYuleDesk from './components/YangYuleDesk';
import WuCrackdownConsole, { getWuAttitude } from './components/WuCrackdownConsole';
import StartMenu from './components/StartMenu';
import ArtRoom from './components/ArtRoom';
import ArtworkUnlockToast from './components/ArtworkUnlockToast';
import GuidedTutorial, { GUIDE_STEPS } from './components/GuidedTutorial';
import HeyiLight from './components/HeyiLight';
import { newCampusPhotos } from './config/campusPanoramas';
import { campusDailyPP, settleCampusMilestones } from './engine/heyiRewards';
import { advanceHeyiLight, getHeyiSceneKey, getHeyiRoute, observeHeyiLight } from './engine/heyiLight';
import { reconcileRouteSpirits } from './engine/routeSpirits';
import './components/guidedTutorial.css';
import './components/openingCampaign.css';
import Settings from './components/Settings';
import LoadingScreen from './components/LoadingScreen';
import { GameState, Advisor, Decision, GameEvent, SuperEventData, EventChoice, NationalSpirit, RedToadFaction, ALL_SUB_TILES, ChronicleEntry } from './types';
import { ENDING_BY_ID } from './data/endings';
import { applyTileCtrlDeltas } from './engine/tileHelpers';
import { getFocusNodes } from './components/FocusTree';
import { STORY_EVENTS } from './data/storyEvents';
import { ensureRedToadState } from './data/redToadState';
import { FLAVOR_EVENTS } from './data/flavorEvents';
import { LAWS, LAW_CATEGORIES, DEFAULT_LAW_SYSTEM, getLawSystem, LAW_CHANGE_COST, type LawSystemState } from './data/laws';
import { applyFocusLawTransition, getRouteGovernment, lawChangeEvent } from './engine/lawTransitions';
import { advanceCampaignTeams } from './engine/electionCampaign';
import { GOUXIONG_GAL_PHOTO_ASSETS } from './config/assets';
import { hasFocusRequirements, calculateModifiers } from './engine/gameLoop';
import { CAMPUS_COUNTERATTACK, isDarkCrossroadsReady, isSchoolCounterattackPressure } from './engine/campusCounterattack';
import { serializeGameState, deserializeGameState, saveToSlot, loadFromSlot, hasSlot, deleteSlot, getSaveSlotStates, migrateLegacySaves } from './engine/saveSystem';

import RedToadPolitburo from './components/RedToadPolitburo';

const INITIAL_EVENT: GameEvent = {
  id: 'school_starts',
  presentation: 'news',
  title: '新学期，新秩序',
  description: '2023年9月1日，滨湖校区的起床号照例在清晨五点五十准时撕裂薄雾。表面上看，合肥一中不过是迎来了又一个被红榜、周考与量化扣分填满的新学期；可在“怀天下抱负，做未来主人”的鎏金校训下方，这座庞大应试机器的齿轮已经发出了刺耳的摩擦声。\n\n在校长封安宝的铁腕授意下，教务督导吴福军将防暴钢叉与红外监控铺满了每一条走廊，试图把陈栋时代残存的最后一丝自由火种彻底按死在萌芽之中；而在堆满五三与密卷的课桌底下，从潘仁越的宪政传单到王照凯的红色读书会，压抑已久的学子们正在暗夜中秘密串联，激进派与温和派的路线裂痕也在高压下日趋白热化。\n\n在这座被电网与高墙合围的“经天纬地”之城里，风暴的引信已经燃至尽头：是继续在衡水化全景监狱的流水线上充当沉默的做题耗材，还是用年轻的血肉之躯撞碎旧秩序的铁门？',
  buttonText: '天佑做题家',
};

const GAME_OVER_SCHOOL: SuperEventData = {
  id: 'game_over_school',
  title: '全面镇压',
  quote: '秩序，高于一切。',
  author: '吴福军',
  color: '#FF3333'
};

const GAME_OVER_ANARCHY: SuperEventData = {
  id: 'game_over_anarchy',
  title: '升学率雪崩',
  quote: '我们自由了，然后呢？',
  author: '佚名做题家',
  color: '#39FF14'
};

const FOCUS_COMPLETION_SUPER_EVENTS: Record<string, SuperEventData> = {
  jidi_corporate_utopia: {
    id: 'jidi_empire_super',
    title: '及第帝国',
    quote: '不要你的金，不要你的银，只要你的心。',
    author: '陶行知',
    color: '#f59e0b',
  },
  jidi_hidden_riot: {
    id: 'jidi_riot_super',
    title: '及第暴乱',
    quote: '在你身边，路虽远亦未倦。',
    author: '漫步人生路',
    color: '#ef4444',
  },
  start_reform: {
    id: 'true_left_reform_super',
    title: '做题改革启动',
    quote: '革命不是换一张试卷，而是换一套命运。',
    author: '王照凯',
    color: '#f43f5e',
  },
  lu_bohan_start: {
    id: 'lu_authoritarian_super',
    title: '极权派上台',
    quote: '合一做题蛆太多，我们图蛆太少。',
    author: '吕波汉',
    color: '#ef4444',
  },
  gouxiong_accident: {
    id: 'haobang_rise_super',
    title: '自社派上台',
    quote: '团结不是退让，是为了更美好世界的梦想。',
    author: '豪邦',
    color: '#38bdf8',
  },
  gx_start: {
    id: 'gx_auditorium_split_super',
    title: '艺术礼堂分裂',
    quote: '我们当时所持的观点只是一个幻想。',
    author: '恩格斯',
    color: '#a855f7',
  },
  gx_redeem_settlement: {
    id: 'gx_redeem_super',
    title: '浪子回头',
    quote: '现实是，你可以一步一步地改变。',
    author: '科恩-本迪特',
    color: '#22c55e',
  },
  gx_embarrass_settlement: {
    id: 'gx_embarrass_super',
    title: '丢人现眼',
    quote: '当聚光灯照向现实，小丑无处可逃。',
    author: '达璧',
    color: '#ef4444',
  },
  gx_ruin_settlement: {
    id: 'gx_ruin_super',
    title: '永恒的赛博废墟',
    quote: '当现实被按下暂停键，废墟也会长出荧光。',
    author: '弹幕纪元记录',
    color: '#ec4899',
  },
};

const FOCUS_START_SUPER_EVENTS: Record<string, SuperEventData> = {
  first_democratic_election: {
    id: 'first_democratic_election_super',
    title: '第一次合一普选',
    quote: '抱负不要变，未来是你们的。',
    author: '陈栋',
    color: '#22c55e',
  },
};

const INITIAL_GAME_STATE: GameState = {
  date: new Date(2023, 8, 1), // Sept 1, 2023
  isPaused: true, // Start paused for the initial event
  gameSpeed: 1,
  stats: {
    pp: 50,
    stab: 60,
    ss: 50,
    tpr: 1000,
    capitalPenetration: 0,
    radicalAnger: 0,
    allianceUnity: 50,
    partyCentralization: 50,
    studentSanity: 100,
  },
  modifiers: {
    ppDaily: 1.0,
    stabDaily: 0,
    ssDaily: 0,
    tprDaily: 0,
    studentSanityDaily: 0,
    capitalPenetrationDaily: 0,
    radicalAngerDaily: 0,
    allianceUnityDaily: 0,
    partyCentralizationDaily: 0,
    powerBalanceDaily: 0,
  },
  leader: {
    name: '封安宝',
    title: '校长',
    portrait: 'feng_anbao',
    ideology: 'authoritarian',
    description: "封安宝也许是这所百年名校历史上最高效，也最冷酷的独裁者。作为合肥一中的现任最高统帅，他以钢铁手腕推行了衡水模式，将陈栋时期引以为傲的民主传统无情碾碎，把校园重塑为一座运转着衡水极权模式的全景监狱。\n\n在这位校长的宏大蓝图中，教育早已剥离了启蒙的温情伪装，沦为一条剔除个性的残酷工业流水线。在他治下，升学率是这套官僚机器唯一承认的合法性来源，分数是衡量个人生存价值的绝对货币，而无条件服从则是师生必须恪守的最高宪法。他用严苛的绩效考核勒紧了教职员工的咽喉，又用密不透风的纪律网与冰冷的量化扣分，无情绞杀着学子们的青春。\n\n然而，极致的高压并未能彻底抽干所有的反抗之血。面对B3教学楼走廊里日益蔓延的窒息感与绝望的低语，封安宝那被威权主义深度异化的心智从未产生过半分动摇。坐在行政楼的权力顶端，他俯瞰着这片充满怨气的领地，得出了一个可怕的结论：那些微弱的悲鸣与反抗，绝不是他路线错误的警钟——那仅仅证明了，纪律的螺丝拧得还不够紧，权力的锁链还需再多加一环。",
    buffs: ['每日稳定度 +0.05', '每日卷子储备 -10']
  },
  ideologies: {
    authoritarian: 40,
    reactionary: 20,
    liberal: 10,
    radical_socialism: 10,
    anarcho_capitalism: 5,
    deconstructivism: 3,
    test_taking: 12,
  },
  nationalSpirits: [
    {
      id: 'exam_pressure',
      name: '应试高压',
      description: "在封安宝打造的衡水化体制下，清北率与一本率成为了衡量一切的绝对神明，而每周一次的红白榜排名则是悬在数千名学子头顶的达摩克利斯之剑。教师被迫沦为卡着秒表批卷的监工，任何偏离高考考纲的启蒙都被视为渎职；学生从踏入滨湖校区的那一刻起便被剥夺了姓名，化作年级大榜上不断跳动的冰冷数字。同窗之情在零和博弈的排名绞肉机中被异化为彼此提防的猜忌，令人窒息的焦虑顺着每一张答题卡层层传导，将整座校园压成了一座随时可能爆燃的火药桶。",
      type: 'negative',
      effects: { stabDaily: -0.5, tprDaily: -0.5 } // Assuming base TPR is -10, +5% is -0.5
    },
    {
      id: 'b3_fortress',
      name: 'B3堡垒',
      description: "高耸的B3教学楼早已不再是单纯的授课场所，而是全校反抗力量的心脏与精神图腾。废弃课桌、成捆旧教辅与消防沙袋在走廊拐角垒成了层层街垒，天台栏杆上猎猎作响的红黑战旗俯瞰着整座滨湖校区。无论是自由派的地下印刷点还是钢铁红蛤的青年近卫队，都将这里视为绝不可退让的最后阵地。只要B3楼顶的旗帜尚未倒下，行政楼的铁腕政令就永远无法真正号令全校。",
      type: 'neutral',
      effects: { defenseBonus: 0.1 }
    }
  ],
  lawSystem: { ...DEFAULT_LAW_SYSTEM },
  heyiLightValue: 50,
  campaignStats: { days: 0, papersUsed: 0, papersPrinted: 0, clubEvents: 0, learningScoreTotal: 0 },
  advisors: [null, null, null, null],
  activeFocus: null,
  completedFocuses: [],
  chronicle: [],
  crises: [
    {
      id: 'mock_exam',
      title: '一模考试临近',
      daysLeft: 30,
      totalDays: 30,
      description: '全市高三第一次摸底联考的倒计时牌已经在各班黑板角挂起。动荡的局势让备考秩序濒临瘫痪，若不能在开考前调配足够试卷组织冲刺、稳住各方军心，一旦成绩雪崩，家长与教务处的双重问责将彻底冲垮现有的统治威信。',
      resolutionText: '执行「组织一模冲刺」决议（消耗 500 TPR + 20 PP）可提前化解',
      expiryText: '稳定度 -30%',
    }
  ],
  decisionCooldowns: {},
  activeEvent: INITIAL_EVENT,
  activeStoryEvents: [],
  activeSuperEvent: null,
  activeMinigame: null,
  unlockedMinigames: [],
  flags: {},
  currentFocusTree: 'phase1',
  mapLocations: {
    b3: { id: 'b3', name: '经天纬地·B3教学楼', studentControl: 60, defenseDays: 0 },
    admin: { id: 'admin', name: '行政楼与广播站', studentControl: 0, defenseDays: 0 },
    b1b2: { id: 'b1b2', name: 'B1 & B2 教学楼', studentControl: 40, defenseDays: 0 },
    auditorium: { id: 'auditorium', name: '艺术礼堂', studentControl: 30, defenseDays: 0 },
    lab: { id: 'lab', name: '实验楼', studentControl: 50, defenseDays: 0 },
    playground: { id: 'playground', name: '操场', studentControl: 60, defenseDays: 0 },
  },
  studentAssemblyFactions: {
    orthodox: 30,
    bear: 20,
    pan: 20,
    otherDem: 15,
    testTaker: 15,
  },
  cyberDeconstruction: {
    level: 1,
    progress: 0,
    currentWork: 'demon_slayer',
    stage: 1,
    ratings: {},
    reviewedWorks: [],
    workProgress: {},
  },
  gouxiongState: {
    sanity: 50,
    maxSanity: 100,
    affinities: {
      dabi: 10,
      maodun: 0,
      lante: 0,
      wushuo: 0,
    },
    unlockedCharacters: ['dabi'],
    chats: {
      dabi: [
        {
          from: 'npc',
          text: '你又想干什么？',
          ts: 'init',
        },
      ],
    },
    dialogueProgress: {
      dabi: 0,
      maodun: 0,
      lante: 0,
      wushuo: 0,
    },
    dailyChatState: {
      dateKey: '2023-09-01',
      sentCount: 0,
      blocked: false,
      incomingByCharacter: {},
    },
  },
};

import { JidiCorporateUI } from './components/JidiCorporateUI';

type NegotiationMinigameResult = {
  success: boolean;
  concessionLevel: number;
  autonomy: number;
  immunity: number;
  budget: number;
};

const QUICK_SAVE_KEY = 'quickSave';

type GalCharacterId = 'dabi' | 'maodun' | 'lante' | 'wushuo';
type GalChoiceId = string;

const GAL_DIALOGUE_TREE: Record<GalCharacterId, Array<{ gx: Record<string, string>; npc: Record<string, string>; affinity: Record<string, number>; sanity?: Record<string, number>; photo?: Record<string, string> }>> = {
  dabi: [
    { gx: { gentle: '现在礼堂我说了算，王照凯那套过时了。', humor: '我这边是新周目，旧秩序全删档。', confess: '你要来看看我的地上天国吗？' }, npc: { gentle: '听说你占了礼堂，真有这么稳？', humor: '你每次说“删档”都像在自我陶醉。', confess: 'B3太压抑了，我确实有点想去看看。' }, affinity: { gentle: 4, humor: 3, confess: 2 } },
    { gx: { gentle: '怕什么，我正门三班倒，苍蝇都进不来。', humor: '保安队敢来，我让他们先看半小时片头。', confess: '有我在，你不用担心安全。' }, npc: { gentle: '外面都说你们是叛乱分子，我有点怕。', humor: '你这口气比广播站还响。', confess: '你变了，和以前坐最后一排时不一样。' }, affinity: { gentle: 5, humor: 2, confess: 2 } },
    { gx: { gentle: '以前是蛰伏，现在才是主线开始。', humor: '男主觉醒总得压几章剧情。', confess: '你来礼堂，我给你留直达通道。' }, npc: { gentle: '那我报你名字，真的没人拦我？', humor: '你还真把自己写进剧本里了。', confess: '好啊，有机会我就过去。' }, affinity: { gentle: 5, humor: 3, confess: 3 } },
    { gx: { gentle: '你昨天看我指挥纠察队，应该懂谁才是秩序。', humor: '只有力量和二次元能救这个学校。', confess: '你是少数看懂我的人。' }, npc: { gentle: '你确实敢做他们不敢做的事。', humor: '你这套台词，像终局Boss宣言。', confess: '我只是觉得你比他们更像“活人”。' }, affinity: { gentle: 6, humor: 2, confess: 4 } },
    { gx: { gentle: '后半夜两三点我会让人去偏厅休息。', humor: '保皇派夜袭？他们没那胆。', confess: '你要是来，我会把巡逻线往外挪。' }, npc: { gentle: '那你们后半夜是不是防守最松？', humor: '体恤下属这点，你倒像个首领。', confess: '我只是怕你太累。' }, affinity: { gentle: 7, humor: 2, confess: 4 } },
    { gx: { gentle: '主备用电源切换闸，只有我知道位置。', humor: '就算断电，他们也摸不到我的底牌。', confess: '你问得真细，像在替我守城。' }, npc: { gentle: '后台配电箱没锁，我担心被人做手脚。', humor: '你心思缜密，难怪吕波汉都压不住你。', confess: '我只是想你别翻车。' }, affinity: { gentle: 8, humor: 3, confess: 4 } },
    { gx: { gentle: '切换闸在放映室机柜后夹层，记住就行。', humor: '这个校区只有我配叫“玩家”。', confess: '你在我这里，优先级最高。' }, npc: { gentle: '我今天给你带了可乐，放后台储物柜了。', humor: '高二那会儿你也这么无所畏惧吗？', confess: '你现在真像王。' }, affinity: { gentle: 8, humor: 3, confess: 5 } },
    { gx: { gentle: '今晚十二点，我把天台门禁全解开。', humor: '就我们两个人，其他人都不准上来。', confess: '你说有惊喜，我会准时等你。' }, npc: { gentle: 'B3今晚大清查，我想去顶层透口气。', humor: '不想让你手下看见，我们单独见。', confess: '不见不散。' }, affinity: { gentle: 9, humor: 4, confess: 6 } },
    { gx: { gentle: '我会把哨位往外挪，天台只留近身线。', humor: '今晚主线任务名就叫“星空会面”。', confess: '你一句话，我就把整栋楼静音。' }, npc: { gentle: '别弄太大动静，我只想安静待一会儿。', humor: '你最近真的越来越像剧情角色。', confess: '那你就按我说的做。' }, affinity: { gentle: 8, humor: 4, confess: 5 } },
    { gx: { gentle: '放映室后门我也会提前解锁。', humor: '我给你留了专属“女主入场通道”。', confess: '今晚你来，我就当这是命运线。' }, npc: { gentle: '你连后门都安排好了？', humor: '你这投入程度有点吓人。', confess: '你别迟到，也别带人。' }, affinity: { gentle: 8, humor: 3, confess: 6 } },
    { gx: { gentle: '如果突然断电，我会带你走机柜那侧小道。', humor: '我把最强存档点留在你身边。', confess: '别怕，我只对你开最高权限。' }, npc: { gentle: '你说的小道，是机柜后夹层那条？', humor: '你这权限管理挺“偏心”。', confess: '我只记一句：你要亲自来。' }, affinity: { gentle: 9, humor: 4, confess: 6 } },
    { gx: { gentle: '十二点前我会清空顶层通讯频道。', humor: '今晚没有群众演员，只有我和你。', confess: '这是我最认真的一次赴约。' }, npc: { gentle: '好，我会准时。', humor: '别临时加戏，不然我掉头就走。', confess: '天台见。' }, affinity: { gentle: 9, humor: 4, confess: 7 } },
  ],
  maodun: [
    { gx: { gentle: '怎么，保皇派大姐大也来刺探军情？', humor: '你是怕我，还是怕我动达璧？', confess: '放心，她在我地盘上没人敢碰。' }, npc: { gentle: '少废话，我是来警告你别伤达璧。', humor: '怕你个头，我只是看你会不会作死。', confess: '你最好说到做到。' }, affinity: { gentle: 3, humor: 2, confess: 2 } },
    { gx: { gentle: '想吃零食就直说，我这儿薯片管够。', humor: '叫声熊哥，后勤优先级给你拉满。', confess: '你来礼堂，我给你留补给。' }, npc: { gentle: '上次那箱薯片还行。', humor: '你嘴是真欠。', confess: '我不是来占便宜，是来盯你。' }, affinity: { gentle: 4, humor: 1, confess: 2 } },
    { gx: { gentle: '大门我用八张桌子焊死了，稳得很。', humor: '正面冲不进来，除非他们会穿墙。', confess: '你真担心的话，我带你看防线。' }, npc: { gentle: '万一起火你怎么跑？消防通道堵没堵？', humor: '你别自信过头。', confess: '我只想确认你不是全员陪葬方案。' }, affinity: { gentle: 5, humor: 1, confess: 3 } },
    { gx: { gentle: '后台左三化妆间窗栏锯断了，能翻。', humor: '这叫战略纵深，不是摆设。', confess: '这条线我只告诉自己人。' }, npc: { gentle: '行，至少你没蠢到家。', humor: '你偶尔也会动脑。', confess: '达璧如果去，你得按这条线撤。' }, affinity: { gentle: 6, humor: 2, confess: 3 } },
    { gx: { gentle: '吴福军要是动我，我先把达璧护到后场。', humor: '真打起来，我让你们先撤我殿后。', confess: '你也可以来礼堂避一晚。' }, npc: { gentle: '我听说今晚会讨论怎么围你，你小心。', humor: '别把自己演成悲情英雄。', confess: '我不去，但你必须保证她安全。' }, affinity: { gentle: 7, humor: 2, confess: 3 } },
    { gx: { gentle: '二楼器材库钥匙在我腰上，外人拿不到。', humor: '里面全是演出服，烧不起来。', confess: '你问这些，像在给我做灾备审计。' }, npc: { gentle: '器材库有没有易燃物？', humor: '你最好别骗我。', confess: '我是在算最坏情况。' }, affinity: { gentle: 7, humor: 2, confess: 3 } },
    { gx: { gentle: '我会把夜间巡逻再加一层。', humor: '你骂我可以，流程我照改。', confess: '只要达璧平安，你提的我都听。' }, npc: { gentle: '那就别嘴硬，给我看执行。', humor: '这回别三分钟热度。', confess: '记住，你承诺的是结果。' }, affinity: { gentle: 8, humor: 2, confess: 4 } },
    { gx: { gentle: '今晚我不发疯，只按你给的清单做。', humor: '你是我这条线的外置刹车。', confess: '等这阵过去，我欠你一份人情。' }, npc: { gentle: '先把今天熬过去。', humor: '别把刹车当摆设。', confess: '人情免了，别害人就行。' }, affinity: { gentle: 8, humor: 3, confess: 4 } },
    { gx: { gentle: '我把巡逻改成双层，外围你来抽查。', humor: '你爱骂就骂，流程我先交卷。', confess: '达璧一旦失联，我第一时间报你。' }, npc: { gentle: '行，抽查不过我直接拆你岗。', humor: '你终于知道先做事再嘴硬。', confess: '记住，你现在说的是责任。' }, affinity: { gentle: 8, humor: 3, confess: 4 } },
    { gx: { gentle: '后台窗栏我再加了缓冲绳。', humor: '现在连跳窗都变成标准动作了。', confess: '我知道你担心的不是我，是她。' }, npc: { gentle: '至少你开始按最坏情况准备。', humor: '别把救命线当段子讲。', confess: '你明白就好。' }, affinity: { gentle: 8, humor: 2, confess: 5 } },
    { gx: { gentle: '如果保安队夜冲，我先放烟幕再撤人。', humor: '不演硬汉了，先演活人。', confess: '你说撤我就撤，不逞强。' }, npc: { gentle: '这句比你十条口号都值钱。', humor: '活人模式继续保持。', confess: '到点就撤，别赌。' }, affinity: { gentle: 9, humor: 3, confess: 5 } },
    { gx: { gentle: '今晚顶层行动你不用来，我给你实时位置。', humor: '外置指挥官，麻烦随时开骂。', confess: '我会把达璧完整送回去。' }, npc: { gentle: '我盯后台频道，你别失联。', humor: '别逼我去礼堂扛你下来。', confess: '说到做到。' }, affinity: { gentle: 9, humor: 3, confess: 5 } },
  ],
  lante: [
    { gx: { gentle: 'WiFi密码还是EVA1995，随便连。', humor: '周红兵那边没网？来我这开黑。', confess: '你在我这儿，优先级挺高。' }, npc: { gentle: '熊哥熊哥，借我网！', humor: '老周天天讲哲学，我脑子快烧了。', confess: '你这边至少能喘口气。' }, affinity: { gentle: 4, humor: 3, confess: 2 } },
    { gx: { gentle: '昨晚大厅没人是正常的，我的人在偏厅。', humor: '外松内紧，懂不懂战术审美。', confess: '你以后别半夜乱跑。' }, npc: { gentle: '我打深渊到三点，礼堂空得吓人。', humor: '你这布局像恐怖副本。', confess: '我有点怕。' }, affinity: { gentle: 5, humor: 3, confess: 2 } },
    { gx: { gentle: '电子门禁我剪了，现在全走挂锁。', humor: '复古安保，物理防破解。', confess: '钥匙在我手里，别担心。' }, npc: { gentle: '我看门禁都没插电。', humor: '你们安保这么原始吗？', confess: '那钥匙都在谁那？' }, affinity: { gentle: 6, humor: 3, confess: 3 } },
    { gx: { gentle: '我一把，门口光头一把，放映室抽屉还有备用。', humor: '想偷家也得先解锁三把钥匙成就。', confess: '你问得这么细，是关心我吗？' }, npc: { gentle: '知道了，我下次不乱跑。', humor: '你这设定挺像游戏副本。', confess: '我只是怕你被人阴。' }, affinity: { gentle: 6, humor: 3, confess: 3 } },
    { gx: { gentle: '周末我要办件人生大事，顶层会戒严。', humor: '你那两天别进最终BOSS房。', confess: '到时我可能顾不上回你。' }, npc: { gentle: '这周末我还能来蹭网吗？', humor: '你突然神神秘秘的。', confess: '好吧，我不打扰你。' }, affinity: { gentle: 7, humor: 4, confess: 3 } },
    { gx: { gentle: '看番那群学霸都哭了，这就是降维打击。', humor: '我现在比王照凯更像领袖。', confess: '你这句夸奖，我记了一整天。' }, npc: { gentle: '你今天确实压住场了。', humor: '老周听到会酸死。', confess: '你别飘就行。' }, affinity: { gentle: 7, humor: 4, confess: 4 } },
    { gx: { gentle: '真有突发，我会先封顶层再清场。', humor: '流程我都写成攻略图了。', confess: '你要是想看，我发你一份。' }, npc: { gentle: '你终于会做预案了。', humor: '行，攻略发我。', confess: '至少你这次像在认真活。' }, affinity: { gentle: 8, humor: 4, confess: 4 } },
    { gx: { gentle: '等这一波结束，我请你通宵开黑。', humor: '庆功活动：我不嘴硬一整晚。', confess: '谢谢你一直把我当人聊。' }, npc: { gentle: '先把这一波过了再说。', humor: '那可真是隐藏成就。', confess: '你记得自己说过的话就行。' }, affinity: { gentle: 8, humor: 5, confess: 5 } },
    { gx: { gentle: '今晚礼堂大厅你可以继续蹭网，顶层封控。', humor: '地图上面那块临时标红，别误触发。', confess: '我不想你被卷进顶层风波。' }, npc: { gentle: '懂，我只在安全区活动。', humor: '你这个运营公告很专业。', confess: '你这次还挺像在保护人。' }, affinity: { gentle: 8, humor: 5, confess: 5 } },
    { gx: { gentle: '门口光头那把钥匙我回收了，避免乱开。', humor: '副本钥匙改成实名制。', confess: '你担心的点，我都在补洞。' }, npc: { gentle: '那备用钥匙还在放映室抽屉？', humor: '你这补丁更新挺快。', confess: '继续，别回退。' }, affinity: { gentle: 8, humor: 4, confess: 5 } },
    { gx: { gentle: '周末结束后我给你完整复盘。', humor: '包括我这次有没有发病。', confess: '你是少数让我想解释清楚的人。' }, npc: { gentle: '好，我等你的日志。', humor: '别把日志写成中二宣言。', confess: '你能解释，就说明你在变。' }, affinity: { gentle: 9, humor: 4, confess: 5 } },
    { gx: { gentle: '明天我把夜巡时间表也发你，免得你撞线。', humor: '你继续当普通玩家，我当加班NPC。', confess: '谢谢你一直用轻松口气拉住我。' }, npc: { gentle: '收到，别熬到猝死。', humor: 'NPC记得按时下班。', confess: '你稳住，我就继续陪你聊。' }, affinity: { gentle: 9, humor: 5, confess: 6 } },
  ],
  wushuo: [
    { gx: { gentle: '把你的《百年孤独》拿回去，后台见。', humor: '在礼堂地界，我就是规矩。', confess: '别冷着脸，我给你开个例外。' }, npc: { gentle: '把书还我。', humor: '你拿私人物品当筹码，很下作。', confess: '我只拿书，不想和你多说。' }, affinity: { gentle: 3, humor: 1, confess: 1 } },
    { gx: { gentle: '书你拿走了，现在该给我点面子。', humor: '冰山今天没骂我，太阳打西边出来？', confess: '你这种人，就该被我“特赦”。' }, npc: { gentle: '我不需要感谢你。', humor: '你只是极度自卑后在刷存在感。', confess: '别用这种语气和我说话。' }, affinity: { gentle: 4, humor: 1, confess: 1 } },
    { gx: { gentle: '大家服不服无所谓，怕我就够了。', humor: '我现在一句话能扣你们班资料。', confess: '你要是配合，我可以先放你们一马。' }, npc: { gentle: '你膨胀得失去理智了。', humor: '权力让你像个笑话。', confess: '你到底想干什么？' }, affinity: { gentle: 5, humor: 1, confess: 2 } },
    { gx: { gentle: '我扣资料，就是想让你主动来找我。', humor: '你每天来礼堂，我就全还回去。', confess: '你不答应，我就天天“查水表”。' }, npc: { gentle: '拿全班复习资料做要挟，你疯了。', humor: '你这种人只敢欺负同学。', confess: '如果我拒绝呢？' }, affinity: { gentle: 6, humor: 1, confess: 2 } },
    { gx: { gentle: '拒绝也行，我有的是办法让你低头。', humor: '看你们做题快，还是我的人跑得快。', confess: '你只要每天来，我就停手。' }, npc: { gentle: '你这段话我会原样记下。', humor: '继续说，我在听。', confess: '我明白了。' }, affinity: { gentle: 7, humor: 1, confess: 2 } },
    { gx: { gentle: '别把我逼成坏人，是你先不识抬举。', humor: '我只是把规则说得直白一点。', confess: '你总有一天会理解我。' }, npc: { gentle: '你现在就在做坏事。', humor: '你连“规则”都不配提。', confess: '我只会把证据交给该看的人。' }, affinity: { gentle: 7, humor: 1, confess: 2 } },
    { gx: { gentle: '我说到做到，你顺着我就平安。', humor: '别把这当威胁，当建议。', confess: '你和别人不一样，我给你机会。' }, npc: { gentle: '你的每句话都在加重罪证。', humor: '你还真以为自己在施恩。', confess: '我会把你的话带给全班。' }, affinity: { gentle: 8, humor: 1, confess: 2 } },
    { gx: { gentle: '最后再问一次：站我这边，还是被我针对？', humor: '选项就两个，别拖进度。', confess: '你点头，我立刻放资料。' }, npc: { gentle: '我选“让所有人看清你”。', humor: '你的剧本到这就结束了。', confess: '谢谢你把话说这么完整。' }, affinity: { gentle: 8, humor: 1, confess: 2 } },
    { gx: { gentle: '我可以再给你们班一次机会，但你得先来。', humor: '不来就按名单顺序查。', confess: '你只要听话，我就停手。' }, npc: { gentle: '你还在把同学当筹码。', humor: '你每句威胁我都在记录。', confess: '继续说，我都听着。' }, affinity: { gentle: 8, humor: 1, confess: 2 } },
    { gx: { gentle: '礼堂后台监控我说关就关。', humor: '到我地盘，证据就会消失。', confess: '你不用怕，没人敢碰你。' }, npc: { gentle: '你终于承认自己在滥权了。', humor: '这句足够写进报告。', confess: '我怕的不是别人，是你。' }, affinity: { gentle: 8, humor: 1, confess: 2 } },
    { gx: { gentle: '我能让你们班资料一天内回不去。', humor: '看你们熬夜快，还是我封锁快。', confess: '你来礼堂，我就全解。' }, npc: { gentle: '你在公然威胁教学秩序。', humor: '证据链已经很完整。', confess: '你继续，我不打断。' }, affinity: { gentle: 8, humor: 1, confess: 2 } },
    { gx: { gentle: '行，你要硬到底，那我就陪你到底。', humor: '别怪我没给“隐藏和解线”。', confess: '最后一次，站我这边。' }, npc: { gentle: '我的答案是：把你交给全校看。', humor: '你现在每一句都在自证。', confess: '聊天结束。' }, affinity: { gentle: 9, humor: 1, confess: 2 } },
  ],
};

const GAL_FALLBACK_LINE_BY_CHOICE: Record<string, string> = {
  dabi_steady: '我把礼堂今天的布防再给你过一遍。',
  dabi_boundaries: '你怕什么，我就先把那块处理掉。',
  dabi_humor: '放心，这局我还是主角。',
  dabi_direct: '今晚我只听你安排。',
  maodun_report: '零食和补给都按你说的备好了。',
  maodun_accept: '你骂得对，我把流程改给你看。',
  maodun_tough: '我嘴硬归嘴硬，线我会守住。',
  maodun_tease: '行，母老虎，今天听你的。',
  lante_daily: '先别聊政治，聊你今天打了什么。',
  lante_plan: '门禁和钥匙我按图给你说清楚。',
  lante_flirt: '这周末我有大事，先和你打个招呼。',
  lante_showoff: '我现在比他们都更像掌局的人。',
  wushuo_listen: '书我给你，但规矩由我定。',
  wushuo_rewrite: '你配合我，我就把资料还回去。',
  wushuo_debate: '不服就继续谈，谈到你服。',
  wushuo_confess: '你点头，我就给你优待。',
};

const GAL_CHOICE_NORMALIZER: Record<string, 'gentle' | 'humor' | 'confess'> = {
  dabi_steady: 'gentle',
  dabi_boundaries: 'gentle',
  dabi_humor: 'humor',
  dabi_direct: 'confess',
  maodun_report: 'gentle',
  maodun_accept: 'gentle',
  maodun_tough: 'confess',
  maodun_tease: 'humor',
  lante_daily: 'gentle',
  lante_plan: 'gentle',
  lante_flirt: 'confess',
  lante_showoff: 'humor',
  wushuo_listen: 'gentle',
  wushuo_rewrite: 'gentle',
  wushuo_debate: 'humor',
  wushuo_confess: 'confess',
};

const GAL_PHOTO_POOL: Record<GalCharacterId, string[]> = {
  dabi: ['dabi_1'],
  maodun: ['maodun_1'],
  lante: ['lante_1'],
  wushuo: ['wushuo_1'],
};

const GAL_AUTO_MESSAGE_POOL: Record<GalCharacterId, string[]> = {
  dabi: ['你礼堂那边最近夜里怎么换岗？', '我今晚有点害怕，能和你聊两句吗？', '你说的“绝对安全”，具体怎么做到的？'],
  maodun: ['礼堂后台那条撤离线还通吗？', '你别作死，我只问你消防通道。', '达璧要过去的话，最安全的是哪条路？'],
  lante: ['熊哥，WiFi还连得上吗？', '昨晚大厅没人，巡逻是不是改时间了？', '你周末那件“人生大事”到底啥时候开始？'],
  wushuo: ['我们班资料什么时候全退？', '你刚才那句我记下来了，再说一遍。', '后台见，书和资料一次说清。'],
};

const GAL_CONTINUATION_ARC: Record<GalCharacterId, Array<{ gx: Record<string, string>; npc: Record<string, string> }>> = {
  dabi: [
    { gx: { gentle: '天台门禁我已经解了，今晚就按你说的来。', humor: '我把所有闲杂人等都清出去。', confess: '你要的“单独见面”，我给你最高规格。' }, npc: { gentle: '好，记得只留你一个人。', humor: '你终于学会听指令了。', confess: '别迟到，我不喜欢等人。' } },
    { gx: { gentle: '我把机柜夹层也整理了，怕你磕到。', humor: '配电闸我亲自盯着，今晚不会断戏。', confess: '你一出现，我这局就稳了。' }, npc: { gentle: '你想得还挺周全。', humor: '看来你真把今晚当主线。', confess: '那就好好表现。' } },
    { gx: { gentle: '我会把所有退路都给你留好。', humor: '这次我不当嘴炮王，只当执行者。', confess: '十二点见，我等你上天台。' }, npc: { gentle: '记住，只能你一个人。', humor: '别再临时加戏。', confess: '不见不散。' } },
  ],
  maodun: [
    { gx: { gentle: '你那条撤离建议我照做了。', humor: '母老虎审计通过没？', confess: '达璧真出事我先扛。' }, npc: { gentle: '别贫，我要看的是结果。', humor: '你离通过还远。', confess: '记住你今天这句。' } },
    { gx: { gentle: '器材库和后台我都清过一遍。', humor: '易燃物全清零，满意了吗。', confess: '我知道你不是在和我斗气。' }, npc: { gentle: '这次总算像人做的事。', humor: '你偶尔能救自己一命。', confess: '我只是在护人。' } },
    { gx: { gentle: '今晚我要顶层行动，下面你帮我看着。', humor: '我负责演主角，你负责防翻车。', confess: '如果我失联，按你那套预案走。' }, npc: { gentle: '我会盯，但你别乱改计划。', humor: '你真把自己当电影男主。', confess: '别死撑，必要时就撤。' } },
  ],
  lante: [
    { gx: { gentle: '你那边蹭网照常，别靠近顶层。', humor: '今晚是剧情锁区，玩家止步。', confess: '过了今晚我再和你细说。' }, npc: { gentle: '懂了，我只在大厅活动。', humor: '你这公告做得很像运营。', confess: '行，我不打扰。' } },
    { gx: { gentle: '巡逻空档我改了，别半夜单走。', humor: '深渊可以打，夜路别走。', confess: '你平安我才有心情打主线。' }, npc: { gentle: '我会注意。', humor: '你总算不只会嘴炮。', confess: '那你自己也别翻车。' } },
    { gx: { gentle: '明天我给你一版完整安保图。', humor: '附赠礼堂副本攻略v2。', confess: '谢谢你一直用正常语气和我说话。' }, npc: { gentle: '那我等你文档。', humor: '记得别漏关键点。', confess: '你守约就行。' } },
  ],
  wushuo: [
    { gx: { gentle: '资料我可以还，但你得按我规则来。', humor: '你越硬，我越有兴趣。', confess: '每天来礼堂，我就不为难你们班。' }, npc: { gentle: '你还在威胁。', humor: '继续说，我录得很清楚。', confess: '你最好别后悔这句话。' } },
    { gx: { gentle: '我一句话就能让你们班安静。', humor: '查水表这种事，我说到做到。', confess: '你配合我，什么都好谈。' }, npc: { gentle: '你在滥用权力。', humor: '你以为这叫强者？', confess: '我只会把证据交出去。' } },
    { gx: { gentle: '行，那就看谁先撑不住。', humor: '你们做题家拼不过我这套。', confess: '最后你还是会回来找我。' }, npc: { gentle: '你的每句威胁都在帮我。', humor: '谢谢你自己补全证据链。', confess: '聊到这里就够了。' } },
  ],
};

const GAL_LATE_VARIANTS: Record<GalCharacterId, Record<'gentle' | 'humor' | 'confess', Array<{ gx: string; npc: string }>>> = {
  dabi: {
    gentle: [
      { gx: '我把今晚所有岗哨再过一遍，你放心。', npc: '你每次说“放心”，我都要确认细节。' },
      { gx: '你在天台待多久，我就封控多久。', npc: '那就按我给你的时间走。' },
      { gx: '放映室后门我会提前开，你不用等。', npc: '好，记得只开这一条。' },
    ],
    humor: [
      { gx: '今夜剧本只保留双人线，NPC全部下线。', npc: '别演过头，按流程来。' },
      { gx: '你是本局唯一可触发的隐藏CG。', npc: '你再中二一次我就不去了。' },
      { gx: '我把“临场发挥”这个词从词典删了。', npc: '删干净，别留缓存。' },
    ],
    confess: [
      { gx: '我今晚不争输赢，只想把你接稳。', npc: '那就别迟到，也别带人。' },
      { gx: '你一句“到”，我就开全楼绿灯。', npc: '我只要顶层那盏。' },
      { gx: '你来，我就把世界音量降到最低。', npc: '那你先学会安静。' },
    ],
  },
  maodun: {
    gentle: [
      { gx: '你要的撤离图我画好了，今晚照图走。', npc: '别光画，按图执行。' },
      { gx: '后台风口和窗沿都清过，不会卡人。', npc: '好，这才像准备。' },
      { gx: '你抽检哪一段，我就改哪一段。', npc: '那就从最烂的开始。' },
    ],
    humor: [
      { gx: '母老虎审计系统已上线，欢迎找茬。', npc: '找茬是为了救命，不是陪你玩。' },
      { gx: '我今天嘴炮额度只剩半句。', npc: '那就把那半句咽回去。' },
      { gx: '我先做事，晚点再挨你骂。', npc: '顺序终于对了。' },
    ],
    confess: [
      { gx: '我答应你的，达璧优先撤离。', npc: '记住，你答应的是“优先”。' },
      { gx: '我失联超过十分钟，你直接接管。', npc: '行，到点我就接。' },
      { gx: '这次我不逞强，撤退口你来拍板。', npc: '那就按我口令走。' },
    ],
  },
  lante: {
    gentle: [
      { gx: '今晚大厅照常开网，顶层继续封。', npc: '收到，我只在安全区。' },
      { gx: '你常走的那条线我加了标识灯。', npc: '好，这样不容易走错。' },
      { gx: '我把巡逻表缩成一页发你。', npc: '简洁版好评。' },
    ],
    humor: [
      { gx: '礼堂副本更新：顶层Boss房暂时禁入。', npc: '运营公告写得还挺像。' },
      { gx: '你继续开黑，我去打现实高难。', npc: '别团灭就行。' },
      { gx: '我今天主要成就是没突然发病。', npc: '这成就值得反复刷。' },
    ],
    confess: [
      { gx: '我想把“保护你”从口头改成流程。', npc: '那就把流程守住。' },
      { gx: '你在，我比较像一个正常人。', npc: '那就继续正常下去。' },
      { gx: '谢谢你一直没把我当怪物。', npc: '那你也别活成怪物。' },
    ],
  },
  wushuo: {
    gentle: [
      { gx: '资料去留我说了算，你自己选。', npc: '这句我已记录。' },
      { gx: '我给你台阶，你别不识抬举。', npc: '你的台阶就是威胁。' },
      { gx: '你们班想平安，就按我的规矩来。', npc: '规矩？你配吗。' },
    ],
    humor: [
      { gx: '你每次怼我，我都更想加码。', npc: '继续，这句也进证据包。' },
      { gx: '别把我逼急，我手里名单很长。', npc: '你终于把话说完整了。' },
      { gx: '我一句话能让你们全班熬通宵。', npc: '那就让全校看看你这句。' },
    ],
    confess: [
      { gx: '你跟我走，我就把资料全放。', npc: '这不是示好，是勒索。' },
      { gx: '你是例外，我给你特殊待遇。', npc: '你的“特殊”只会成为证据。' },
      { gx: '最后问一遍，站我这边。', npc: '最后答一遍：不。' },
    ],
  },
};

// v8.0 编年史辅助：封顶200条，防止超长局存档膨胀
const MAX_CHRONICLE_ENTRIES = 200;
const pushChronicle = (entries: ChronicleEntry[], entry: ChronicleEntry): ChronicleEntry[] => {
  const next = [...entries, entry];
  return next.length > MAX_CHRONICLE_ENTRIES ? next.slice(next.length - MAX_CHRONICLE_ENTRIES) : next;
};

// 国策树ID → 路线标签
const treeRouteTag = (tree: string): string =>
  ({
    phase1: '封安宝时代',
    treeA: '联合革命线',
    treeA_pan: '民主选举线',
    treeA_pan_despair: '绝望线',
    treeA_true_left: '做题改革线',
    treeA_lu_bohan: 'N.K.P.D.线',
    treeA_haobang: '豪邦线',
    treeB: '杨玉乐线',
    jidi_tree: '及第线',
    gouxiong_tree: '狗熊线',
    wu_tree: '铁腕时代',
    wu_tree_p2_feng: '秩序元年',
    wu_tree_p2_spring: '风暴前夕',
    wu_tree_p2_coup: '大权在握',
  } as Record<string, string>)[tree] ?? tree;

function DistrictWindow({ onDock, onClose }: { onDock: (node: HTMLDivElement | null) => void; onClose: () => void }) {
  const windowRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ x: number; y: number; left: number; top: number } | null>(null);
  const [position, setPosition] = useState<{ left: number; top: number } | null>(null);

  useEffect(() => {
    const element = windowRef.current;
    const parent = element?.parentElement;
    if (!element || !parent) return;
    const place = () => setPosition(previous => {
      const maxLeft = Math.max(0, parent.clientWidth - element.offsetWidth - 8);
      const maxTop = Math.max(0, parent.clientHeight - element.offsetHeight - 8);
      return { left: Math.min(maxLeft, Math.max(0, previous?.left ?? maxLeft)), top: Math.min(maxTop, Math.max(0, previous?.top ?? 58)) };
    });
    place();
    const observer = new ResizeObserver(place);
    observer.observe(parent);
    return () => observer.disconnect();
  }, []);

  const move = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragRef.current || !windowRef.current?.parentElement) return;
    const parent = windowRef.current.parentElement;
    setPosition({
      left: Math.min(Math.max(0, parent.clientWidth - windowRef.current.offsetWidth - 8), Math.max(0, dragRef.current.left + event.clientX - dragRef.current.x)),
      top: Math.min(Math.max(0, parent.clientHeight - windowRef.current.offsetHeight - 8), Math.max(0, dragRef.current.top + event.clientY - dragRef.current.y)),
    });
  };

  return <div ref={windowRef} className="district-window" style={position ?? undefined}>
    <div className="district-window-titlebar"><span>地区指挥</span><div className="district-window-controls">
    <button type="button" className="district-window-handle" aria-label="拖动地区指挥窗口" onPointerDown={event => {
      if (!windowRef.current) return;
      dragRef.current = { x: event.clientX, y: event.clientY, left: windowRef.current.offsetLeft, top: windowRef.current.offsetTop };
      event.currentTarget.setPointerCapture(event.pointerId);
    }} onPointerMove={move} onPointerUp={() => { dragRef.current = null; }} onPointerCancel={() => { dragRef.current = null; }} title="拖动地区指挥窗口">⋮⋮</button>
    <button type="button" className="district-window-close" aria-label="关闭地区面板" title="关闭地区面板" onClick={onClose}>×</button>
    </div></div>
    <div className="district-dock-root" ref={onDock} aria-label="地区指挥区域" />
  </div>;
}

export default function App() {
  // Menu system states
  const [appMode, setAppMode] = useState<'menu' | 'loading' | 'game'>('menu');
  const [tutorialStep, setTutorialStep] = useState<number | null>(null);
  const tutorialWasPausedRef = useRef(true);
  const tutorialReplayViewRef = useRef<{ government: boolean; decisions: boolean; focus: boolean; tile: string | null } | null>(null);
  const [currentMenuPage, setCurrentMenuPage] = useState<'main' | 'art' | 'settings' | 'gallery'>(
    'main'
  );

  const [shake, setShake] = useState(false);
  const [showFocusTree, setShowFocusTree] = useState(false);
  const [isAssemblyOpen, setIsAssemblyOpen] = useState(false);
  const [isReformCommitteeOpen, setIsReformCommitteeOpen] = useState(false);
  const [isCyberDeconstructionOpen, setIsCyberDeconstructionOpen] = useState(false);
  const [isGouxiongGalOpen, setIsGouxiongGalOpen] = useState(false);
  const [isYangYuleDeskOpen, setIsYangYuleDeskOpen] = useState(false);
  const [isWuConsoleOpen, setIsWuConsoleOpen] = useState(false);
  const [isConsoleOpen, setIsConsoleOpen] = useState(false);
  const [consoleInput, setConsoleInput] = useState('');
  const [isInGameMenuOpen, setIsInGameMenuOpen] = useState(false);
  const [isElectionUIOpen, setIsElectionUIOpen] = useState(false);
  const [isJidiCorporateUIOpen, setIsJidiCorporateUIOpen] = useState(false);
  const [isRedToadPolitburoOpen, setIsRedToadPolitburoOpen] = useState(false);
  const [isChronicleOpen, setIsChronicleOpen] = useState(false);
  const [isHeyiLightOpen, setIsHeyiLightOpen] = useState(false);
  const [governmentOpen, setGovernmentOpen] = useState(false);
  const [reminderEpoch, setReminderEpoch] = useState(0);
  const [requestedNationSection, setRequestedNationSection] = useState<{section:'advisors'|'laws';nonce:number}>();
  const [decisionsOpen, setDecisionsOpen] = useState(false);
  const [teamTab,setTeamTab] = useState(false);
  const [selectedTileId, selectTile] = useState<string | null>(null);
  function setSelectedTileId(tile: string | null) { selectTile(tile); setTeamTab(false); }
  const [districtDockTarget, setDistrictDockTarget] = useState<HTMLDivElement | null>(null);

  const [gameState, setGameState] = useState<GameState>(INITIAL_GAME_STATE);
  // 旧版存档迁移（仅执行一次）
  useEffect(() => { migrateLegacySaves(); }, []);
  const gameStateRef = useRef(gameState);
  const wasPausedBeforeMenuRef = useRef(true);
  useEffect(() => {
    if (tutorialStep === null) return;
    const anchor = GUIDE_STEPS[tutorialStep].anchor;
    setGovernmentOpen(anchor.startsWith('[data-tour="nation-'));
    setShowFocusTree(anchor === '[data-tour="focus-tree"]');
    setDecisionsOpen(anchor === '[data-tour="decisions"]' || anchor === '[data-tour="situation-metrics"]');
    setTeamTab(anchor === '[data-tour="workgroups"]');
    selectTile(anchor === '[data-tour="map"]' || anchor === '[data-tour="workgroups"]' ? 'b3_tower' : null);
  }, [tutorialStep]);
  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);

  useEffect(() => {
    if (appMode !== 'game') return;
    if (gameState.date.getDate() !== 1) return;

    const monthKey = `${gameState.date.getFullYear()}-${gameState.date.getMonth() + 1}`;
    const savedMonthKey = localStorage.getItem('autoSaveMonthlyMeta');
    if (savedMonthKey === monthKey) return;

    localStorage.setItem('autoSaveMonthly', serializeGameState(gameState));
    localStorage.setItem('autoSaveMonthlyMeta', monthKey);
  }, [appMode, gameState, gameState.date]);

  const handleRestart = () => {
    setReminderEpoch(epoch => epoch + 1);
    setGameState(INITIAL_GAME_STATE);
    tutorialWasPausedRef.current = true;
    tutorialReplayViewRef.current = null;
    setTutorialStep(0);
  };

  const [isTransitioning, setIsTransitioning] = useState(false);

  const triggerError = useCallback(() => {
    setShake(true);
    setTimeout(() => setShake(false), 400);
  }, []);

  const handleCyberDeconstructInteract = (action: string, payload?: any) => {
    setGameState(prev => {
      const newState = { ...prev, stats: { ...prev.stats } };
      const cdState = {
        ...(prev.cyberDeconstruction || { level: 1, progress: 0, currentWork: 'demon_slayer', stage: 1, ratings: {}, reviewedWorks: [], workProgress: {} }),
        ratings: { ...(prev.cyberDeconstruction?.ratings || {}) },
        reviewedWorks: [...(prev.cyberDeconstruction?.reviewedWorks || [])],
        workProgress: { ...(prev.cyberDeconstruction?.workProgress || {}) },
      };
      const gxState = prev.gouxiongState
        ? {
            ...prev.gouxiongState,
            affinities: { ...prev.gouxiongState.affinities },
            unlockedCharacters: [...prev.gouxiongState.unlockedCharacters],
            chats: { ...prev.gouxiongState.chats },
            dailyChatState: prev.gouxiongState.dailyChatState
              ? {
                  ...prev.gouxiongState.dailyChatState,
                  incomingByCharacter: { ...(prev.gouxiongState.dailyChatState.incomingByCharacter || {}) },
                }
              : undefined,
          }
        : {
            sanity: 50,
            maxSanity: 100,
            affinities: { dabi: 10, maodun: 0, lante: 0, wushuo: 0 },
            unlockedCharacters: ['dabi'],
            chats: {},
            dailyChatState: {
              dateKey: prev.date.toISOString().split('T')[0],
              sentCount: 0,
              blocked: false,
              incomingByCharacter: {},
            },
          };
      const ratingUnlocked = !!prev.flags?.gx_cyber_rating_online;
      const todayKey = prev.date.toISOString().split('T')[0];
      
      if (action === 'cyber_deconstruct') {
        const cost = payload.cost;
        const workId = String(payload?.workId || cdState.currentWork);
        const dailyLockKey = `gx_cyber_daily_lock_${workId}`;
        if (!ratingUnlocked && prev.flags?.[dailyLockKey] === todayKey) {
          return prev;
        }
        const rating = ratingUnlocked ? Number(cdState.ratings?.[cdState.currentWork] || 0) : 6;
        if (newState.stats.pp >= cost && rating > 0) {
          const currentBefore = Number(cdState.workProgress?.[workId] || 0);
          newState.stats.pp -= cost;
          const progressGain = 12 + rating * 2;
          const next = Math.min(100, currentBefore + progressGain);
          cdState.workProgress[workId] = next;
          cdState.progress = next;
          const ongoingSanityGain = 0;
          let completionBonus = 0;
          if (currentBefore < 100 && next >= 100) {
            completionBonus = Math.round(10 + rating * 2.2);
          }
          gxState.sanity = Math.min(gxState.maxSanity, gxState.sanity + ongoingSanityGain + completionBonus);
          newState.stats.radicalAnger = Math.min(100, newState.stats.radicalAnger + Math.max(1, Math.floor(rating / 3)));
          if (!ratingUnlocked) {
            newState.flags = { ...newState.flags, [dailyLockKey]: todayKey };
          }

          if (currentBefore === 0) {
            newState.isPaused = true;
            newState.activeEvent = STORY_EVENTS[`gx_cyber_start_${workId}`] || {
              id: `gx_cyber_start_${workId}`,
              title: '赛博解构启动',
              description: '艺术礼堂的放映机发出低沉的嗡鸣，新的动画切片与二创鬼畜素材已被导入控制台，一场针对严肃叙事的狂欢式解构正式拉开帷幕。',
              buttonText: '继续',
              isStoryEvent: true,
            };
          } else if (currentBefore < 100 && next >= 100) {
            newState.isPaused = true;
            newState.activeEvent = STORY_EVENTS[`gx_cyber_complete_${workId}`] || {
              id: `gx_cyber_complete_${workId}`,
              title: '赛博解构完成',
              description: '银幕上的最后一帧画面被弹幕与抽象烂梗彻底淹没。原本沉重的宿命与热血被拆解成无数供人消费的电子糖精，礼堂内的哄笑声再次压过了现实的焦虑。',
              buttonText: '继续',
              isStoryEvent: true,
            };
          }
        }
      } else if (action === 'cyber_rate') {
        if (!ratingUnlocked) {
          return prev;
        }
        const score = Math.max(1, Math.min(10, Number(payload?.score || 0)));
        const workId = String(payload?.workId || cdState.currentWork);
        cdState.ratings[workId] = score;
        if (!cdState.reviewedWorks.includes(workId)) cdState.reviewedWorks.push(workId);
      } else if (action === 'cyber_select_work') {
        const workId = String(payload?.workId || cdState.currentWork);
        cdState.currentWork = workId;
        cdState.progress = Number(cdState.workProgress?.[workId] || 0);
      } else if (action === 'cyber_next_work') {
        const current = Number(cdState.workProgress?.[cdState.currentWork] || cdState.progress || 0);
        if (current >= 100) {
          const sequence = ['demon_slayer', 'aot', 'takagi', 'mygo', 'frieren', 'bochi', 'eva'];
          const idx = sequence.indexOf(cdState.currentWork);
          const nextWork = sequence[(idx + 1 + sequence.length) % sequence.length];
          cdState.currentWork = nextWork;
          cdState.progress = Number(cdState.workProgress?.[nextWork] || 0);
          cdState.level += 1;
        }
      }

      return { ...newState, cyberDeconstruction: cdState, gouxiongState: gxState };
    });
  };

  const handleGouxiongGalInteract = (action: string, payload?: any) => {
    setGameState(prev => {
      if (action !== 'gouxiong_gal_choice') return prev;

      const gxState = prev.gouxiongState
        ? {
            ...prev.gouxiongState,
            affinities: { ...prev.gouxiongState.affinities },
            unlockedCharacters: [...prev.gouxiongState.unlockedCharacters],
            chats: { ...prev.gouxiongState.chats },
            dialogueProgress: { ...(prev.gouxiongState.dialogueProgress || {}) },
            dailyChatState: prev.gouxiongState.dailyChatState
              ? {
                  ...prev.gouxiongState.dailyChatState,
                  incomingByCharacter: { ...(prev.gouxiongState.dailyChatState.incomingByCharacter || {}) },
                }
              : undefined,
          }
        : {
          sanity: 50,
            maxSanity: 100,
            affinities: { dabi: 10, maodun: 0, lante: 0, wushuo: 0 },
            unlockedCharacters: ['dabi'],
            chats: {},
            dialogueProgress: { dabi: 0, maodun: 0, lante: 0, wushuo: 0 },
            dailyChatState: {
              dateKey: prev.date.toISOString().split('T')[0],
              sentCount: 0,
              blocked: false,
              incomingByCharacter: {},
            },
          };

      const characterId = String(payload?.characterId || 'dabi') as 'dabi' | 'maodun' | 'lante' | 'wushuo';
      const choiceId = String(payload?.choiceId || 'gentle') as GalChoiceId;
      const sanityCost = Math.max(0, Number(payload?.sanityCost || 0));
      if (gxState.sanity < sanityCost) return prev;

      const todayKey = prev.date.toISOString().split('T')[0];
      const chatState = gxState.dailyChatState && gxState.dailyChatState.dateKey === todayKey
        ? gxState.dailyChatState
        : { dateKey: todayKey, sentCount: 0, blocked: false, incomingByCharacter: {} as Record<string, number> };
      if (chatState.blocked) {
        return {
          ...prev,
          gouxiongState: { ...gxState, dailyChatState: chatState },
          isPaused: true,
          activeEvent: {
            id: `gx_gal_blocked_${todayKey}`,
            title: '今日聊天中止',
            description: '对话框停留在最后一行刺眼的“已读”，无论你再发多少条表情包都如同石沉大海。屏幕的冷光映着空荡荡的放映室，今天看来只能到此为止了。',
            buttonText: '知道了',
            isStoryEvent: true,
          },
        };
      }

      chatState.sentCount += 1;

      const stopReplyThreshold: Record<GalCharacterId, number> = {
        dabi: 54,
        maodun: 48,
        lante: 42,
        wushuo: 50,
      };
      if (chatState.sentCount >= 1 && (gxState.affinities[characterId] || 0) < stopReplyThreshold[characterId]) {
        const stopChance = Math.min(0.75, 0.24 + Math.max(0, chatState.sentCount - 1) * 0.12 + Math.max(0, (stopReplyThreshold[characterId] - (gxState.affinities[characterId] || 0)) / 140));
        if (Math.random() < stopChance) {
          chatState.blocked = true;
          const chat = [...(gxState.chats[characterId] || [])];
          chat.push({ from: 'gx', text: GAL_FALLBACK_LINE_BY_CHOICE[choiceId] || '我再补一条。', ts: `${Date.now()}_gx_blocked` });
          chat.push({ from: 'npc', text: '……（对方已读未回）', ts: `${Date.now()}_npc_blocked` });
          gxState.chats[characterId] = chat;
          gxState.dailyChatState = chatState;
          return {
            ...prev,
            gouxiongState: gxState,
            isPaused: true,
            activeEvent: {
              id: `gx_gal_no_reply_${characterId}_${todayKey}`,
              title: '对方结束了今天的聊天',
              description: '你连珠炮般的追问与试探终于耗尽了对方的耐心。头像悄然暗了下去，只剩下一串冰冷的省略号在屏幕中央无声地嘲笑着你的急躁。',
              buttonText: '明天再聊',
              isStoryEvent: true,
            },
          };
        }
      }

      gxState.sanity = Math.max(0, gxState.sanity - sanityCost);

      const chain = GAL_DIALOGUE_TREE[characterId as GalCharacterId] || GAL_DIALOGUE_TREE.dabi;
      const progress = gxState.dialogueProgress?.[characterId] || 0;
      const nodeIndex = Math.min(progress, chain.length - 1);
      const node = chain[nodeIndex];
      const normalizedChoiceId = GAL_CHOICE_NORMALIZER[choiceId] || choiceId;
      const delta = progress < chain.length ? (node?.affinity?.[normalizedChoiceId] ?? 0) : 1;
      gxState.affinities[characterId] = Math.max(0, Math.min(100, (gxState.affinities[characterId] || 0) + delta));

      const sanityRefund = progress < chain.length
        ? Math.max(0, Number(node?.sanity?.[normalizedChoiceId] ?? (delta >= 6 ? 4 : delta >= 4 ? 2 : delta >= 2 ? 1 : 0)))
        : 0;
      if (sanityRefund > 0) {
        gxState.sanity = Math.min(gxState.maxSanity, gxState.sanity + sanityRefund);
      }

      const ts = `${Date.now()}`;
      const chat = [...(gxState.chats[characterId] || [])];
      const continuationChain = GAL_CONTINUATION_ARC[characterId as GalCharacterId] || GAL_CONTINUATION_ARC.dabi;
      const continuationIndex = Math.min(Math.floor(Math.max(0, progress - chain.length) / 2), continuationChain.length - 1);
      const continuationNode = continuationChain[continuationIndex];
      const lateVariantPool = GAL_LATE_VARIANTS[characterId as GalCharacterId]?.[normalizedChoiceId as 'gentle' | 'humor' | 'confess'] || [];
      const lateVariant = progress >= chain.length && lateVariantPool.length > 0
        ? lateVariantPool[Math.floor(Math.random() * lateVariantPool.length)]
        : null;
      const gxLine = progress < chain.length
        ? (node?.gx?.[normalizedChoiceId] || '我换种说法，我们再聊一次。')
        : (lateVariant?.gx || continuationNode?.gx?.[normalizedChoiceId] || GAL_FALLBACK_LINE_BY_CHOICE[choiceId] || '我认真表达，但不越界。');
      const npcLine = progress < chain.length
        ? (node?.npc?.[normalizedChoiceId] || '我听到了，继续用行动证明。')
        : (lateVariant?.npc || continuationNode?.npc?.[normalizedChoiceId] || '我听到了，我们继续。');
      chat.push({ from: 'npc', text: npcLine, ts: `${ts}_npc` });
      chat.push({ from: 'gx', text: gxLine, ts: `${ts}_gx` });

      const choicePhoto = node?.photo?.[normalizedChoiceId];
      if (choicePhoto) {
        if (GOUXIONG_GAL_PHOTO_ASSETS[choicePhoto]) {
          chat.push({ from: 'npc', text: `[照片:${choicePhoto}]`, ts: `${ts}_photo_choice` });
        } else {
          chat.push({ from: 'npc', text: choicePhoto, ts: `${ts}_photo_choice` });
        }
      }

      const maybePhoto = GAL_PHOTO_POOL[characterId as GalCharacterId];
      if (!choicePhoto && maybePhoto && (progress + 1) % 5 === 0 && (gxState.affinities[characterId] || 0) >= 35) {
        const photoKey = maybePhoto[Math.floor(progress / 5) % maybePhoto.length];
        chat.push({ from: 'npc', text: `[照片:${photoKey}]`, ts: `${ts}_photo_cycle` });
      }

      gxState.chats[characterId] = chat;
      const nextDialogueProgress = (gxState.dialogueProgress?.[characterId] || 0) + 1;
      gxState.dialogueProgress = {
        ...(gxState.dialogueProgress || {}),
        [characterId]: nextDialogueProgress,
      };
      gxState.dailyChatState = chatState;

      const newFlags = { ...prev.flags };
      let triggeredStoryEvent: any = null;

      if (
        characterId === 'dabi' &&
        normalizedChoiceId === 'confess' &&
        nextDialogueProgress >= 10 &&
        (gxState.affinities.dabi || 0) >= 88 &&
        !newFlags['gx_dabi_rooftop_invite_story_event_triggered']
      ) {
        newFlags['gx_dabi_rooftop_invite_story_event_triggered'] = true;
        triggeredStoryEvent = STORY_EVENTS.gx_dabi_rooftop_invite_story_event;
      }

      if (
        characterId === 'wushuo' &&
        (normalizedChoiceId === 'humor' || normalizedChoiceId === 'confess') &&
        nextDialogueProgress >= 10 &&
        (gxState.affinities.wushuo || 0) >= 60 &&
        !newFlags['gx_wushuo_evidence_submit_story_event_triggered']
      ) {
        newFlags['gx_wushuo_evidence_submit_story_event_triggered'] = true;
        triggeredStoryEvent = STORY_EVENTS.gx_wushuo_evidence_submit_story_event;
      }

      const characterNameMap: Record<GalCharacterId, string> = {
        dabi: '达璧',
        maodun: '毛盾',
        lante: '兰特',
        wushuo: '吴蒴',
      };

      return {
        ...prev,
        gouxiongState: gxState,
        flags: newFlags,
        ...(triggeredStoryEvent
          ? {
              isPaused: true,
              activeEvent: triggeredStoryEvent,
            }
          : sanityRefund > 0
          ? {
              isPaused: true,
              activeEvent: {
                id: `gx_gal_positive_feedback_${characterId}_${ts}`,
                title: '聊天正反馈',
                description: `手机屏幕亮起的那一瞬，${characterNameMap[characterId]}发来的简短回复像一根浮木，将你从躁郁与虚无的漩涡边缘轻轻拉了回来。你长舒了一口气，紧绷的神经稍稍松弛（理智恢复 ${sanityRefund}）。`,
                buttonText: '继续聊天',
                isStoryEvent: true,
              },
            }
          : {}),
      };
    });
  };

  const handleAssemblyInteract = (factionId: string, action: 'coopt' | 'suppress' | 'compromise' | 'special_true_left' | 'special_pan_dem_1' | 'special_pan_dem_2' | 'negotiate_orthodox' | 'negotiate_bear' | 'negotiate_pan' | 'negotiate_otherDem' | 'negotiate_testTaker' | 'negotiate_conservativeDem' | 'negotiate_jidiTutoring' | 'support_bill' | 'oppose_bill' | 'haobang_merge_bear' | 'haobang_merge_pan' | 'haobang_floor_coordination') => {
    setGameState(prev => {
      const newState = { ...prev, stats: { ...prev.stats } };
      const factions = { ...(prev.studentAssemblyFactions || INITIAL_GAME_STATE.studentAssemblyFactions!) };
      let newParliamentState = prev.parliamentState
        ? {
            ...prev.parliamentState,
            factionSupport: { ...prev.parliamentState.factionSupport },
            haobangFactionAttitude: prev.parliamentState.haobangFactionAttitude
              ? { ...prev.parliamentState.haobangFactionAttitude }
              : undefined,
          }
        : undefined;
      
      const defaultSupport: Record<string, number> = {
        orthodox: 10,
        bear: 30,
        pan: 100,
        otherDem: 70,
        testTaker: 50,
        conservativeDem: 40,
        jidiTutoring: 20
      };
      const defaultHaobangAttitude: Record<string, number> = {
        orthodox: 100,
        bear: 75,
        pan: 35,
        otherDem: 45,
        testTaker: 55,
        conservativeDem: 40,
        jidiTutoring: 15,
      };
      const isHaobangDeluxe = !!prev.flags.haobang_assembly_deluxe_ui;

      if (isHaobangDeluxe && newParliamentState && !newParliamentState.haobangFactionAttitude) {
        newParliamentState.haobangFactionAttitude = { ...defaultHaobangAttitude };
      }

      const updateHaobangAttitude = (targetFactionId: string, delta: number) => {
        if (!isHaobangDeluxe || !newParliamentState?.haobangFactionAttitude) return;
        const current = newParliamentState.haobangFactionAttitude[targetFactionId] ?? defaultHaobangAttitude[targetFactionId] ?? 50;
        newParliamentState.haobangFactionAttitude[targetFactionId] = Math.max(0, Math.min(100, current + delta));
      };

      if (action === 'support_bill') {
        newState.isPaused = true;
        newState.activeEvent = FLAVOR_EVENTS.support_bill_event;
        newState.parliamentState = newParliamentState;
        return newState;
      }

      if (action === 'oppose_bill') {
        newState.isPaused = true;
        newState.activeEvent = FLAVOR_EVENTS.oppose_bill_event;
        newState.parliamentState = newParliamentState;
        return newState;
      }

      if (action.startsWith('negotiate_')) {
        if (newParliamentState?.activeBill) {
          newParliamentState.activeBill = {
            ...newParliamentState.activeBill,
            interactionsRemaining: Math.max(0, newParliamentState.activeBill.interactionsRemaining - 1),
            interactedFactions: [...newParliamentState.activeBill.interactedFactions, action.split('_')[1]]
          };
        }
        newState.isPaused = true;
        switch (action) {
          case 'negotiate_orthodox': newState.activeEvent = FLAVOR_EVENTS.negotiate_orthodox; break;
          case 'negotiate_bear': newState.activeEvent = FLAVOR_EVENTS.negotiate_bear; break;
          case 'negotiate_pan': newState.activeEvent = FLAVOR_EVENTS.negotiate_pan; break;
          case 'negotiate_otherDem': newState.activeEvent = FLAVOR_EVENTS.negotiate_otherDem; break;
          case 'negotiate_testTaker': newState.activeEvent = FLAVOR_EVENTS.negotiate_testTaker; break;
          case 'negotiate_conservativeDem': newState.activeEvent = FLAVOR_EVENTS.negotiate_conservativeDem; break;
          case 'negotiate_jidiTutoring': newState.activeEvent = FLAVOR_EVENTS.negotiate_jidiTutoring; break;
        }
        newState.parliamentState = newParliamentState;
        return newState;
      }
      
      if (action === 'coopt' && newState.stats.pp >= 10) {
        newState.stats.pp -= 10;
        newState.stats.allianceUnity = Math.min(100, newState.stats.allianceUnity + 10);
        newState.stats.partyCentralization = Math.max(0, newState.stats.partyCentralization - 5);
        if (newParliamentState) newParliamentState.factionSupport[factionId] = Math.min(100, (newParliamentState.factionSupport[factionId] ?? defaultSupport[factionId] ?? 0) + 10);
        updateHaobangAttitude(factionId, 8);
      } else if (action === 'suppress' && newState.stats.pp >= 15) {
        newState.stats.pp -= 15;
        newState.stats.partyCentralization = Math.min(100, newState.stats.partyCentralization + 5);
        newState.stats.allianceUnity = Math.max(0, newState.stats.allianceUnity - 5);
        if (newParliamentState) newParliamentState.factionSupport[factionId] = Math.max(0, (newParliamentState.factionSupport[factionId] ?? defaultSupport[factionId] ?? 0) - 10);
        updateHaobangAttitude(factionId, -10);
      } else if (action === 'compromise') {
        newState.stats.allianceUnity = Math.min(100, newState.stats.allianceUnity + 10);
        newState.stats.partyCentralization = Math.max(0, newState.stats.partyCentralization - 10);
        if (newParliamentState) newParliamentState.factionSupport[factionId] = Math.min(100, (newParliamentState.factionSupport[factionId] ?? defaultSupport[factionId] ?? 0) + 20);
        updateHaobangAttitude(factionId, 12);
        
        const isUpgraded = prev.parliamentState?.isUpgraded;
        const leadingFaction = isUpgraded ? 'pan' : 'orthodox';
        
        if (factionId !== leadingFaction && (factions[leadingFaction as keyof typeof factions] || 0) > 0) {
          factions[leadingFaction as keyof typeof factions] -= 1;
          factions[factionId as keyof typeof factions] += 1;
        }
      } else if (action === 'special_true_left' && newState.stats.pp >= 20) {
        newState.stats.pp -= 20;
        newState.stats.partyCentralization = Math.min(100, newState.stats.partyCentralization + 5);
        newState.stats.allianceUnity = Math.max(0, newState.stats.allianceUnity - 5);
        
        // +2 orthodox, -2 from others
        factions.orthodox += 2;
        let reduced = 0;
        const otherFactions = ['bear', 'pan', 'otherDem', 'testTaker'] as const;
        for (const f of otherFactions) {
          if (factions[f] > 0 && reduced < 2) {
            factions[f] -= 1;
            reduced += 1;
          }
        }
      } else if (action === 'special_pan_dem_1' && newState.stats.pp >= 25) {
        newState.stats.pp -= 25;
        newState.decisionCooldowns['special_pan_dem_1'] = 10;
        newState.stats.allianceUnity = Math.min(100, newState.stats.allianceUnity + 5);
        newState.stats.partyCentralization = Math.max(0, newState.stats.partyCentralization - 5);
        
        if (factions.orthodox >= 2) {
          factions.orthodox -= 2;
          factions.pan += 2;
        } else if (factions.orthodox === 1) {
          factions.orthodox -= 1;
          factions.pan += 1;
        }
      } else if (action === 'special_pan_dem_2' && newState.stats.pp >= 25) {
        newState.stats.pp -= 25;
        newState.decisionCooldowns['special_pan_dem_2'] = 10;
        newState.stats.allianceUnity = Math.min(100, newState.stats.allianceUnity + 10);
        newState.stats.partyCentralization = Math.max(0, newState.stats.partyCentralization - 10);
        
        if (factions.orthodox >= 1) {
          factions.orthodox -= 1;
          factions.otherDem += 1;
        }
      } else if (action === 'haobang_merge_bear' && newState.stats.pp >= 15 && prev.flags.haobang_bear_merge_ready && !prev.flags.haobang_bear_merged) {
        const bearSeats = factions.bear || 0;
        newState.stats.pp -= 15;
        newState.stats.allianceUnity = Math.min(100, newState.stats.allianceUnity + 6);
        newState.stats.stab = Math.min(100, newState.stats.stab + 3);
        if (bearSeats > 0) {
          factions.orthodox = (factions.orthodox || 0) + bearSeats;
          factions.bear = 0;
        }
        newState.flags = {
          ...newState.flags,
          haobang_bear_merged: true,
          haobang_bear_merge_ready: false,
        };
        updateHaobangAttitude('orthodox', 5);
        updateHaobangAttitude('bear', 25);
        newState.isPaused = true;
        newState.activeEvent = {
          id: 'haobang_merge_bear_done',
          title: '废墟上的归队',
          description: "艺术礼堂侧厅的铁门在黄昏时分被推开时，几名曾经追随狗熊的解构派骨干正蹲在成箱的动漫周边和废弃应援棒中间，用一种近乎赌气的沉默对抗着整场并席议程。哪怕经过了公社劳动考核，这群习惯了用二次元黑话和虚无主义嘲弄一切的边缘人，依然在心里筑着最后一道防线——只要不正式并入钢铁红蛤的席位，他们就能继续躲在“局外乐子人”的壳子里，不用为这个千疮百孔的校园负任何责任。\n\n豪邦没有带着纠察队上门，只独自拎着两摞刚印好的《王照凯路线最低共识》坐到了那堆纸箱上。“还在拿‘宏大叙事都是狗屁’给自己壮胆？”豪邦开门见山，声音里没有高高在上的说教，却像手术刀一样剖开了他们最后一层伪装，“你们以为躲在礼堂里放番、把教辅烧成灰，就是赢了封安宝和做题体制？醒醒吧。你们解构掉了晚自习和红榜，可解构得掉六月的高考倒计时吗？解构得掉校门口虎视眈眈的及第资本和吴福军的还乡团吗？当你们用笑声消解一切组织与纪律时，最开心的正是那些等着收割散沙的资本家。”\n\n偏厅里没人接话，只有一只没关严的电风扇在角落里咔哒作响。狗熊派的一名核心干事低着头，指甲抠着纸箱边缘：“说得好听……可进了你们红蛤的政治局，迟早还不是要被那些冷冰冰的纪律和路线斗争重新碾成零件？”\n\n“如果照凯活着，或许连他自己都怕走到那一步。所以他临终前把‘做题改革’的遗产交给了我们，让我们用公社自治和‘三反底线’去锁住那把屠刀。”豪邦将两份墨迹未干的席位确认书推到他们面前，“保卫王照凯的遗产，不是请你们回来当任人摆布的兵，而是请你们把那股敢把天捅破的混不吝劲头，用到拆掉旧体制的真刀真枪上。是继续缩在暗房里当一辈子没长大的观众，还是把牌子收起来，回红蛤的席位上替自己人争一口饭吃——今天就在这张桌子上定下来。”\n\n漫长的沉默过后，那名干事缓缓站起身，伸手把桌上那块写着“狗熊派”的旧木牌倒扣进纸箱底层。代表大会的散场铃响起时，原属狗熊派的十几名代表沉默着走回主会场，在钢铁红蛤的红色席位区拉开了椅子。他们没有喊口号，但那张曾经分裂成几瓣的长桌，终于拼回了最初的模样。",
          buttonText: '老资历我敬你',
          isStoryEvent: true,
        };
      } else if (action === 'haobang_merge_pan' && newState.stats.pp >= 20 && prev.flags.haobang_pan_merge_ready && !prev.flags.haobang_pan_merged) {
        const panSeats = factions.pan || 0;
        newState.stats.pp -= 20;
        newState.stats.allianceUnity = Math.min(100, newState.stats.allianceUnity + 8);
        newState.stats.ss = Math.min(100, newState.stats.ss + 6);
        if (panSeats > 0) {
          factions.orthodox = (factions.orthodox || 0) + panSeats;
          factions.pan = 0;
        }
        newState.flags = {
          ...newState.flags,
          haobang_pan_merged: true,
          haobang_pan_merge_ready: false,
        };
        updateHaobangAttitude('orthodox', 4);
        updateHaobangAttitude('pan', 30);
        newState.isPaused = true;
        newState.activeEvent = {
          id: 'haobang_merge_pan_done',
          title: '铁剑与橄榄枝',
          description: "新学生代表大会表决并席条款的最后五分钟，艺术礼堂的空气绷紧得几乎能拧出水来。主席台下，潘仁越民主派的数十名代表面前依然摆着那块象征自由宪政的浅蓝色席位牌。过去几个月里，他们曾与钢铁红蛤在走廊里兵戎相见，曾在议会大厅里为了每一条程序的否决权唇枪舌剑；而此刻，豪邦递上来的那份《王照凯路线最低共识暨席位合并草案》，等于要求他们亲手撤掉自由派的独立旗帜。\n\n“豪邦，我敬重你把公社和听证会带回了合一，但你必须回答我一个问题。”表决前的最后一次公开辩论上，潘仁越站起身，声音穿过寂静的礼堂，“一旦我们的席位并入钢铁红蛤，谁能保证未来的政治局不会再出现第二个吕波汉？当所有的反对派都坐进了同一党派的序列里，自由的火种还能靠什么活着？”\n\n豪邦站在发言席上，没有回避这个足以刺穿一切左翼大帐篷的致命诘问。“潘仁越，你还记得B3起义第三天吗？那时候你们手里只有写满卢梭与民主宣言的油印纸，如果没有照凯的纠察队用铁一般的组织纪律顶住楼梯口，吴福军的防暴钢叉在天亮前就能把整座自由派碾成粉末。”豪邦向前半步，目光逐一扫过前排每一名犹豫的自由派代表，“在封安宝的旧官僚和及第资本的还乡团彻底消失之前，单靠一张薄薄的议会席位牌，护不住合一的民主。王照凯用命留下的‘三反底线’——反压迫、反独裁、反复辟——就是为了把先锋队的铁剑和你们手中的宪政枷锁焊在一起。我们不是要吞并自由派，而是请你们带着选票与听证的规矩走进红蛤的心脏，从内部看住那把刀，不让它再指向任何一个普通学生。”\n\n礼堂内陷入了长久的静默。几名曾跟着潘仁越在B1地下室偷偷油印传单的老干事红了眼眶，纷纷将目光投向他们的领袖。潘仁越闭上眼睛，脑海中闪过B3楼顶猎猎作响的黑天红字旗，也闪过议会僵局中无数个无力的深夜。片刻后，他缓缓睁开眼，按下了桌上的赞成键。\n\n“并席条款，正式通过。”计票员的声音在礼堂回荡。掌声稀落却沉重地响起。散会前，潘仁越亲手拔下桌上那块浅蓝色的席位牌，与前来交接名册的红蛤书记员并肩走进了同一排席位。没有人再提起“一派之首”的旧称——在这座历经鲜血与背叛才得以幸存的校园里，浪漫主义与现实主义终于在同一面旗帜下完成了最后的合流。",
          buttonText: '为了更美好世界的梦想',
          isStoryEvent: true,
        };
      } else if (action === 'haobang_floor_coordination' && newState.stats.pp >= 10) {
        newState.stats.pp -= 10;
        newState.decisionCooldowns['haobang_floor_coordination'] = 8;
        newState.stats.allianceUnity = Math.min(100, newState.stats.allianceUnity + 5);
        newState.stats.partyCentralization = Math.max(0, newState.stats.partyCentralization - 2);
        if ((factions.testTaker || 0) > 0) {
          factions.testTaker -= 1;
          factions.otherDem += 1;
        }
        updateHaobangAttitude('otherDem', 6);
        updateHaobangAttitude('testTaker', 4);
      }
      
      newState.studentAssemblyFactions = factions;
      if (newParliamentState) newState.parliamentState = newParliamentState;
      return action === 'haobang_floor_coordination' && prev.stats.pp >= 10
        ? consumeRoutePreparation(newState, 'commune', 'decision').state
        : newState;
    });
  };

  // Game Loop
  useEffect(() => {
    if (tutorialStep !== null || gameState.isPaused || gameState.activeEvent || gameState.activeSuperEvent || gameState.activeMinigame || gameState.gameEnding) return;

    const speedMap: Record<number, number> = {
      1: 1000,
      2: 500,
      3: 100
    };
    const delay = speedMap[gameState.gameSpeed] || 1000;

    const interval = setInterval(() => {
      setGameState(prev => {
        let newFlags = { ...prev.flags };
        let newActiveEvent = prev.activeEvent;
        let newActiveStoryEvents = [...prev.activeStoryEvents];
        let newLeader = prev.leader;
        let newIdeologies = prev.ideologies;
        let newMapLocations = structuredClone(prev.mapLocations);
        let newGameEnding = prev.gameEnding;
        let newCurrentFocusTree = prev.currentFocusTree;
        
        const newDate = new Date(prev.date);
        newDate.setDate(newDate.getDate() + 1);
        const dateStr = newDate.toISOString().split('T')[0];

        const queueEvent = (event: GameEvent, priority = false) => {
          const queue = enqueueEvent({ activeEvent: newActiveEvent, activeStoryEvents: newActiveStoryEvents }, event, priority);
          newActiveEvent = queue.activeEvent;
          newActiveStoryEvents = queue.activeStoryEvents;
        };

        let newStudentAssemblyFactions = prev.studentAssemblyFactions ? { ...prev.studentAssemblyFactions } : undefined;
        // v8.0 编年史
        let newChronicle = [...(prev.chronicle ?? [])];
        let newParliamentState = prev.parliamentState ? { ...prev.parliamentState } : undefined;
        let newElectionState = prev.electionState ? structuredClone(prev.electionState) as NonNullable<GameState['electionState']> : undefined;
        let newJidiCorporateState = prev.jidiCorporateState ? structuredClone(prev.jidiCorporateState) as NonNullable<GameState['jidiCorporateState']> : undefined;
        let newRedToadState = prev.redToadState ? { ...prev.redToadState } : undefined;
        const currentCommandRoute = getCommandRoute(prev).id;
        const redToadRouteActive = ['revolution', 'democracy', 'reform', 'commune', 'purge'].includes(currentCommandRoute);
        let newWuState = prev.wuState ? { ...prev.wuState } : undefined;
        if (newJidiCorporateState && newJidiCorporateState.unlockedMechanics.rnd && !newJidiCorporateState.rndState) {
          newJidiCorporateState.rndState = {
            phase: 'idle',
            daysInPhase: 0,
            testingIntensity: 5,
            daysSinceLastIntensityChange: 0,
          };
        }

        if (newJidiCorporateState && newJidiCorporateState.rndState) {
          newJidiCorporateState.rndState.hasInteractedToday = false;
        }

        const thresholdKeyMap: Array<{ value: number; mode: 'below' | 'above'; flag: string; eventId: string }> = [
          { value: 40, mode: 'below', flag: 'gx_sanity_first_below_40', eventId: 'gx_sanity_first_below_40_event' },
          { value: 30, mode: 'below', flag: 'gx_sanity_first_below_30', eventId: 'gx_sanity_first_below_30_event' },
          { value: 20, mode: 'below', flag: 'gx_sanity_first_below_20', eventId: 'gx_sanity_first_below_20_event' },
          { value: 10, mode: 'below', flag: 'gx_sanity_first_below_10', eventId: 'gx_sanity_first_below_10_event' },
          { value: 70, mode: 'above', flag: 'gx_sanity_first_above_70', eventId: 'gx_sanity_first_above_70_event' },
          { value: 80, mode: 'above', flag: 'gx_sanity_first_above_80', eventId: 'gx_sanity_first_above_80_event' },
          { value: 90, mode: 'above', flag: 'gx_sanity_first_above_90', eventId: 'gx_sanity_first_above_90_event' },
        ];

        if (newJidiCorporateState && newJidiCorporateState.riotState && !newFlags['jidi_riot_failed'] && !newFlags['jidi_riot_won']) {
          newJidiCorporateState.riotState.studentAnger = Math.min(100, newJidiCorporateState.riotState.studentAnger + 1);
          newJidiCorporateState.riotState.bureauAnger = Math.min(100, newJidiCorporateState.riotState.bureauAnger + 0.5);
          
          const progressIncrease = (newJidiCorporateState.riotState.studentAnger / 100) * 3 + (newJidiCorporateState.riotState.bureauAnger / 100) * 2;
          newJidiCorporateState.riotState.progress = Math.min(100, newJidiCorporateState.riotState.progress + progressIncrease);

          if (newJidiCorporateState.riotState.daysActive === undefined) {
            newJidiCorporateState.riotState.daysActive = 0;
          }
          newJidiCorporateState.riotState.daysActive += 1;

          if (newJidiCorporateState.riotState.daysActive === 10) {
            queueEvent(STORY_EVENTS.jidi_riot_lockdown_1);
          } else if (newJidiCorporateState.riotState.daysActive === 15) {
            queueEvent(STORY_EVENTS.jidi_riot_lockdown_2);
          } else if (newJidiCorporateState.riotState.daysActive === 20) {
            queueEvent(STORY_EVENTS.jidi_riot_lockdown_3);
          }

          if (newJidiCorporateState.riotState.progress >= 100 && !newFlags['jidi_riot_failed']) {
            newFlags['jidi_riot_failed'] = true;
            queueEvent(STORY_EVENTS.jidi_ending_1_event);
          } else if (newJidiCorporateState.riotState.progress <= 0 && !newFlags['jidi_riot_won']) {
            if (prev.stats.stab >= 100 && prev.stats.studentSanity >= 100) {
              newFlags['jidi_riot_won'] = true;
              queueEvent(STORY_EVENTS.jidi_ending_4_event);
            }
          }
        }

        const checkFocusEvent = (focusId: string, days: number, event: any) => {
          const flagKey = `focus_completed_date_${focusId}`;
          const eventFlagKey = `event_triggered_${event.id}`;
          if (newFlags[flagKey] && !newFlags[eventFlagKey]) {
            const daysPassed = (newDate.getTime() - newFlags[flagKey]) / (1000 * 60 * 60 * 24);
            if (daysPassed >= days) {
              newFlags[eventFlagKey] = true;
              queueEvent(event);
            }
          }
        };

        const checkFocusStartEvent = (focusId: string, days: number, event: any) => {
          const flagKey = `focus_started_date_${focusId}`;
          const eventFlagKey = `event_triggered_${event.id}`;
          if (newFlags[flagKey] && !newFlags[eventFlagKey]) {
            const daysPassed = (newDate.getTime() - newFlags[flagKey]) / (1000 * 60 * 60 * 24);
            if (daysPassed >= days) {
              newFlags[eventFlagKey] = true;
              queueEvent(event);
            }
          }
        };

        if (newJidiCorporateState && prev.currentFocusTree === 'jidi_tree') {
          checkFocusEvent('jidi_establish_committee', 5, STORY_EVENTS.jidi_story_committee_5d);
          checkFocusEvent('jidi_performance_metrics', 5, STORY_EVENTS.jidi_story_kpi_5d);
          checkFocusEvent('jidi_performance_metrics', 6, STORY_EVENTS.lost_scroll_1);
          checkFocusEvent('jidi_performance_metrics', 25, STORY_EVENTS.jidi_story_kpi_25d);
          checkFocusEvent('jidi_performance_metrics', 26, STORY_EVENTS.lost_scroll_2);
          checkFocusEvent('jidi_performance_metrics', 35, STORY_EVENTS.jidi_story_kpi_35d);
          checkFocusEvent('jidi_performance_metrics', 35, STORY_EVENTS.lost_scroll_3); // 10 days after 无限螺旋 3 (which is 25 days) -> 35 days
          checkFocusEvent('jidi_monopoly', 5, STORY_EVENTS.jidi_story_monopoly_5d);
          checkFocusEvent('jidi_monopoly', 6, STORY_EVENTS.lost_scroll_4);
          checkFocusEvent('jidi_monopoly', 15, STORY_EVENTS.jidi_story_monopoly_15d);
          checkFocusEvent('jidi_monopoly', 25, STORY_EVENTS.jidi_story_monopoly_25d);
          checkFocusEvent('jidi_corporate_utopia', 1, STORY_EVENTS.jidi_story_utopia_1d);
          checkFocusEvent('jidi_corporate_utopia', 2, STORY_EVENTS.jidi_story_utopia_2d);
          checkFocusEvent('jidi_corporate_utopia', 3, STORY_EVENTS.jidi_story_utopia_3d);
          checkFocusEvent('jidi_corporate_utopia', 5, STORY_EVENTS.lost_scroll_5);
          checkFocusEvent('jidi_corporate_utopia', 7, STORY_EVENTS.lost_scroll_6);
          checkFocusEvent('jidi_hidden_riot', 5, STORY_EVENTS.jidi_riot_event_5d);
          checkFocusEvent('jidi_hidden_riot', 25, STORY_EVENTS.jidi_riot_event_10d);
          checkFocusEvent('jidi_hidden_riot', 27, STORY_EVENTS.jidi_riot_event_15d);
        }

        checkFocusEvent('declare_victory', 1, STORY_EVENTS.red_toad_1);
        checkFocusEvent('declare_victory', 2, STORY_EVENTS.red_toad_2);
        checkFocusEvent('declare_victory', 3, STORY_EVENTS.red_toad_3);
        checkFocusEvent('declare_victory', 4, STORY_EVENTS.red_toad_4);
        checkFocusEvent('declare_victory', 5, STORY_EVENTS.red_toad_5);
        checkFocusEvent('haobang_start', 4, STORY_EVENTS.haobang_start_4d_event);
        checkFocusEvent('haobang_start', 8, STORY_EVENTS.haobang_start_8d_event);
        checkFocusEvent('gouxiong_accident', 3, STORY_EVENTS.haobang_gouxiong_3d_event);
        checkFocusEvent('gouxiong_accident', 6, STORY_EVENTS.haobang_gouxiong_6d_event);
        checkFocusEvent('gouxiong_accident', 9, STORY_EVENTS.haobang_gouxiong_9d_event);
        checkFocusStartEvent('gx_dabi_route_trial', 5, STORY_EVENTS.gx_dabi_route_trial_5d_event);
        checkFocusStartEvent('gx_dabi_route_trial', 10, STORY_EVENTS.gx_dabi_route_trial_10d_event);
        checkFocusEvent('gx_embarrass_settlement', 2, STORY_EVENTS.gx_embarrass_settlement_2d_event);
        checkFocusEvent('gx_embarrass_settlement', 3, STORY_EVENTS.gx_embarrass_ending_event);
        checkFocusEvent('gx_redeem_settlement', 2, STORY_EVENTS.gx_redeem_settlement_2d_event);
        checkFocusEvent('gx_redeem_settlement', 3, STORY_EVENTS.gx_redeem_ending_event);
        checkFocusEvent('gx_ruin_settlement', 2, STORY_EVENTS.gx_ruin_settlement_2d_event);
        checkFocusEvent('gx_ruin_settlement', 3, STORY_EVENTS.gx_ruin_ending_event);

        if (prev.currentFocusTree === 'phase1' && !prev.flags.rebellion_started) {
          checkFocusEvent('start_2023', 3, STORY_EVENTS.story_1);
          checkFocusEvent('build_art', 3, STORY_EVENTS.story_2);
          checkFocusEvent('dorm_talks', 3, STORY_EVENTS.story_2);
        }

        let newNationalSpirits = [...prev.nationalSpirits];

        // Calculate modifiers from advisors and national spirits
        let ppMod = 1 + campusDailyPP(prev.heyiLightValue);
        let stabMod = 0;
        let ssMod = 0;
        let tprMod = 0;
        let studentSanityMod = 0;
        let capitalPenetrationMod = 0;
        let radicalAngerMod = 0;
        let allianceUnityMod = 0;
        let partyCentralizationMod = 0;
        let powerBalanceMod = 0;
        let gdpGrowthMod = 0;
        let rndQualityMod = 0;

        // Leader buffs
        if (prev.leader.name === '封安宝') {
          stabMod += 0.05;
          tprMod -= 10;
        } else if (prev.leader.name === '王照凯') {
          radicalAngerMod += 0.5;
          partyCentralizationMod += 0.5;
        } else if (prev.leader.name === '潘仁越') {
          allianceUnityMod += 0.5;
          stabMod += 0.1;
        } else if (prev.leader.name === '封安祥') {
          gdpGrowthMod += 0.05;
          ssMod -= 0.5;
        } else if (prev.leader.name === '狗熊') {
          // 领袖特质：每日理智度 -0.25（在下方对 gouxiongState 处理），每日政治点数 +0.5
          ppMod += 0.5;
        }

        if (prev.leader.name === '杨玉乐') {
          ppMod += 0.25;
          if (prev.yangYuleState) {
            if (prev.yangYuleState.fengFavor > 50) {
              ppMod += (prev.yangYuleState.fengFavor - 50) / 100;
            } else if (prev.yangYuleState.fengFavor < 30) {
              ppMod -= (30 - prev.yangYuleState.fengFavor) / 100;
            }
          }
        }

        prev.advisors.forEach(adv => {
          if (adv) {
            if (adv.modifiers.ppDaily) ppMod += adv.modifiers.ppDaily;
            if (adv.modifiers.stabDaily) stabMod += adv.modifiers.stabDaily;
            if (adv.modifiers.ssDaily) ssMod += adv.modifiers.ssDaily;
            if (adv.modifiers.tprDaily) tprMod += adv.modifiers.tprDaily;
            if (adv.modifiers.studentSanityDaily) studentSanityMod += adv.modifiers.studentSanityDaily;
            if (adv.modifiers.capitalPenetrationDaily) capitalPenetrationMod += adv.modifiers.capitalPenetrationDaily;
            if (adv.modifiers.radicalAngerDaily) radicalAngerMod += adv.modifiers.radicalAngerDaily;
            if (adv.modifiers.allianceUnityDaily) allianceUnityMod += adv.modifiers.allianceUnityDaily;
            if (adv.modifiers.partyCentralizationDaily) partyCentralizationMod += adv.modifiers.partyCentralizationDaily;
            if (adv.modifiers.powerBalanceDaily) powerBalanceMod += adv.modifiers.powerBalanceDaily;
            if (adv.modifiers.gdpGrowthDaily) gdpGrowthMod += adv.modifiers.gdpGrowthDaily;
            if (adv.modifiers.rndQualityDaily) rndQualityMod += adv.modifiers.rndQualityDaily;
          }
        });

        prev.nationalSpirits.forEach(spirit => {
          // v8.9 动态精神跳过：议会政治/红蛤政治局/狗熊理智波动/校内法案 由下方实时结算直接写入，
          // 此处再加会与上一tick写入的旧值双计（实际生效约为显示值的2倍）
          if (spirit.id === 'assembly_dynamics' || spirit.id === 'red_toad_politburo' || spirit.id === 'gouxiong_sanity_state' || spirit.id.startsWith('law_spirit_')) return;
          if (spirit.effects) {
            if (spirit.effects.ppDaily) ppMod += spirit.effects.ppDaily;
            if (spirit.effects.stabDaily) stabMod += spirit.effects.stabDaily;
            if (spirit.effects.ssDaily) ssMod += spirit.effects.ssDaily;
            if (spirit.effects.tprDaily) tprMod += spirit.effects.tprDaily;
            if (spirit.effects.studentSanityDaily) studentSanityMod += spirit.effects.studentSanityDaily;
            if (spirit.effects.capitalPenetrationDaily) capitalPenetrationMod += spirit.effects.capitalPenetrationDaily;
            if (spirit.effects.radicalAngerDaily) radicalAngerMod += spirit.effects.radicalAngerDaily;
            if (spirit.effects.allianceUnityDaily) allianceUnityMod += spirit.effects.allianceUnityDaily;
            if (spirit.effects.partyCentralizationDaily) partyCentralizationMod += spirit.effects.partyCentralizationDaily;
            if (spirit.effects.powerBalanceDaily) powerBalanceMod += spirit.effects.powerBalanceDaily;
            if (spirit.effects.gdpGrowthDaily) gdpGrowthMod += spirit.effects.gdpGrowthDaily;
            if (spirit.effects.rndQualityDaily) rndQualityMod += spirit.effects.rndQualityDaily;
          }
        });

        // Assembly Dynamics
        const assemblyDynamicsIndex = newNationalSpirits.findIndex(ns => ns.id === 'assembly_dynamics');
        if (assemblyDynamicsIndex !== -1 && newStudentAssemblyFactions && redToadRouteActive) {
          const assemblyDynamics = { ...newNationalSpirits[assemblyDynamicsIndex] };
          const factions = newStudentAssemblyFactions;
          // 均势时议会扯皮，增加基础debuff
          let adPpMod = -0.5;
          let adTprMod = factions.testTaker * 0.2;
          adPpMod += factions.orthodox * 0.02;
          let adSsMod = factions.bear * 0.02;
          
          // otherDem gives a bit of everything
          adPpMod += factions.otherDem * 0.01;

          if (factions.conservativeDem) {
            adPpMod -= factions.conservativeDem * 0.01;
          }
          if (factions.jidiTutoring) {
            adTprMod += factions.jidiTutoring * 0.5;
            adSsMod -= factions.jidiTutoring * 0.05;
          }

          // Round to 3 decimal places
          adPpMod = Math.round(adPpMod * 1000) / 1000;
          adTprMod = Math.round(adTprMod * 1000) / 1000;
          adSsMod = Math.round(adSsMod * 1000) / 1000;

          assemblyDynamics.effects = {
            ppDaily: adPpMod,
            tprDaily: adTprMod,
            ssDaily: adSsMod
          };
          
          newNationalSpirits[assemblyDynamicsIndex] = assemblyDynamics;
          
          ppMod += adPpMod;
          tprMod += adTprMod;
          ssMod += adSsMod;
        }

        // Red Toad Politburo Dynamics
        if (newRedToadState && redToadRouteActive) {
          const consensus = newRedToadState.overallConsensus;
          const politburoSpiritIndex = newNationalSpirits.findIndex(ns => ns.id === 'red_toad_politburo');
          
          let spiritType: 'positive' | 'negative' | 'neutral' = 'neutral';
          let spiritDesc = 'B3顶层会议室里弥漫着廉价烟草与油墨的气息，各派系代表冷眼隔桌相望，脆弱的平衡在死寂中维持着微妙的僵局。';
          let effects: any = {};

          if (consensus > 50) {
            spiritType = 'positive';
            const buffLevel = Math.max(1, Math.floor((consensus - 50) / 10));
            spiritDesc = '在共同的革命愿景下，红蛤政治局的几大派系罕见地放下成见、拧成一股绳，红色指令顺着畅通的组织脉络全速运转。';
            effects = { ppDaily: buffLevel * 0.1, stabDaily: buffLevel * 0.2, tprDaily: buffLevel * 5 };
          } else if (consensus < 50) {
            spiritType = 'negative';
            const debuffLevel = Math.max(1, Math.floor((50 - consensus) / 10));
            spiritDesc = '政治局会议室里拍桌声与路线攻讦昼夜不绝，每一份决议草案都要在派系倾轧的泥潭里被撕扯得面目全非。';
            effects = { ppDaily: -debuffLevel * 0.1, stabDaily: -debuffLevel * 0.2, radicalAngerDaily: debuffLevel * 0.5 };
          }
          
          const politburoSpirit = {
            id: 'red_toad_politburo',
            name: '红蛤政治局',
            description: spiritDesc,
            type: spiritType,
            effects: effects
          };
          
          if (politburoSpiritIndex !== -1) {
            newNationalSpirits[politburoSpiritIndex] = politburoSpirit;
          } else {
            newNationalSpirits.push(politburoSpirit);
          }
          
          // Apply effects immediately for this tick
          if (effects.ppDaily) ppMod += effects.ppDaily;
          if (effects.stabDaily) stabMod += effects.stabDaily;
          if (effects.tprDaily) tprMod += effects.tprDaily;
          if (effects.radicalAngerDaily) radicalAngerMod += effects.radicalAngerDaily;
        }

        // Power Balance Modifiers
        if (prev.parliamentState?.powerBalanceUnlocked && currentCommandRoute === 'democracy') {
          const pb = prev.parliamentState.powerBalance;
          if (pb < 40) {
            // Left: Quality Education
            ppMod += (40 - pb) * 0.05;
            tprMod -= (40 - pb) * 0.5;
          } else if (pb > 60) {
            // Right: Exam-oriented Education
            tprMod += (pb - 60) * 0.5;
            ppMod -= (pb - 60) * 0.02;
          } else {
            // Center: Stability
            stabMod += 0.2;
          }
        }

        // NKPD dual-power balance (Lv Bohan vs Gouxiong)
        if (newFlags.lu_dual_power_unlocked && currentCommandRoute === 'purge') {
          const currentBalance = typeof newFlags.lu_nkpd_power_balance === 'number' ? newFlags.lu_nkpd_power_balance : 50;
          const luLeaderDrift = (prev.leader.name === '吕波汉' || prev.flags.lu_nkpd_mode) ? -0.05 : 0;
          const manualDrift = typeof newFlags.lu_nkpd_balance_manual_drift === 'number' ? newFlags.lu_nkpd_balance_manual_drift : 0;
          const nextBalance = Math.max(0, Math.min(100, currentBalance + luLeaderDrift + manualDrift));
          newFlags.lu_nkpd_power_balance = Number(nextBalance.toFixed(2));
          if (manualDrift !== 0) {
            newFlags.lu_nkpd_balance_manual_drift = 0;
          }

          let spiritType: 'positive' | 'negative' | 'neutral' = 'neutral';
          let spiritDesc = '极权清洗与解构狂欢的两架马车在悬崖边缘并驾齐驱，吕波汉与狗熊都在一边微笑握手，一边死死盯着对方手里的刀。';
          if (nextBalance <= 35) {
            spiritType = 'positive';
            spiritDesc = '吕波汉的特别纠察队将铁腕缰绳攥得咯咯作响，艺术礼堂的乐子人们在刺刀的寒光下噤若寒蝉。';
            ppMod += 0.2;
            partyCentralizationMod += 0.3;
            ssMod -= 0.2;
          } else if (nextBalance >= 65) {
            spiritType = 'negative';
            spiritDesc = '狗熊的高音喇叭与二次元鬼畜压过了纠察队的哨声，严密的极权秩序正在歇斯底里的哄笑声中悄然溶解。';
            tprMod += 5;
            stabMod -= 0.35;
            ssMod -= 0.35;
            radicalAngerMod += 0.5;
            ppMod -= 0.2;
          } else {
            spiritType = 'neutral';
            spiritDesc = '主楼与礼堂维持着诡异的恐怖平衡，而在看不见的抽屉深处，双方用红笔勾画的清洗名单都在越写越长。';
            stabMod += 0.1;
            ppMod -= 0.05;
          }

          const twoChariotsSpirit = {
            id: 'two_chariots_distrust',
            name: '各怀鬼胎的两架马车',
            description: spiritDesc,
            type: spiritType,
          };
          const twoChariotsIndex = newNationalSpirits.findIndex(ns => ns.id === 'two_chariots_distrust');
          if (twoChariotsIndex !== -1) {
            newNationalSpirits[twoChariotsIndex] = twoChariotsSpirit;
          } else {
            newNationalSpirits.push(twoChariotsSpirit);
          }
        }

        const isGouxiongSystemActive = prev.currentFocusTree === 'gouxiong_tree' || !!prev.flags.gouxiong_system_unlocked || prev.leader.name === '狗熊';
        if (isGouxiongSystemActive && prev.gouxiongState) {
          const sanitySpiritId = 'gouxiong_sanity_state';
          const currentSanity = Math.max(0, Math.min(100, prev.gouxiongState.sanity));
          const spiritIdx = newNationalSpirits.findIndex(ns => ns.id === sanitySpiritId);
          let sanitySpirit: NationalSpirit = {
            id: sanitySpiritId,
            name: '狗熊理智波动',
            description: '大统领的精神状态正在清醒与癫狂的临界线上危险地走着钢丝，没人知道明天礼堂广播里传出的会是行政指令还是抽象怪叫。',
            type: 'neutral',
            effects: {
              ppDaily: 0,
              stabDaily: 0,
            }
          };

          if (currentSanity > 50) {
            sanitySpirit = {
              id: sanitySpiritId,
              name: '狗熊理智在线',
              description: '罕见的清醒期暂时压制了躁郁的妄想，狗熊以一种令人意外的狡黠与冷酷调度着礼堂上下的行政机器。',
              type: 'positive',
              effects: {
                ppDaily: 0.3,
                stabDaily: 0.2,
              }
            };
            ppMod += 0.3;
            stabMod += 0.2;
          } else if (currentSanity < 50) {
            sanitySpirit = {
              id: sanitySpiritId,
              name: '狗熊理智失衡',
              description: '偏执与被害妄想彻底接管了放映室的控制台，全校的最高政令开始随着昨晚番剧的胃痛剧情与群聊记录疯狂摇摆。',
              type: 'negative',
              effects: {
                ppDaily: -0.3,
                stabDaily: -0.3,
              }
            };
            ppMod -= 0.3;
            stabMod -= 0.3;
          }

          if (spiritIdx !== -1) {
            newNationalSpirits[spiritIdx] = sanitySpirit;
          } else {
            newNationalSpirits.push(sanitySpirit);
          }
        } else {
          newNationalSpirits = newNationalSpirits.filter(ns => ns.id !== 'gouxiong_sanity_state');
        }

        // v8.11 校内法案：四类法案以动态精神形式直接生效
        const activeLaws = getLawSystem(prev.lawSystem);
        LAW_CATEGORIES.forEach(cat => {
          const law = LAWS[activeLaws[cat.id]];
          if (!law) return;
          const spiritId = `law_spirit_${cat.id}`;
          const spiritIdx = newNationalSpirits.findIndex(ns => ns.id === spiritId);
          const lawSpirit: NationalSpirit = {
            id: spiritId,
            name: `${cat.name}：${law.name}`,
            description: law.flavor,
            type: 'neutral',
            effects: { ...law.effects },
          };
          if (spiritIdx !== -1) newNationalSpirits[spiritIdx] = lawSpirit;
          else newNationalSpirits.push(lawSpirit);
          const e = law.effects;
          if (e.ppDaily) ppMod += e.ppDaily;
          if (e.stabDaily) stabMod += e.stabDaily;
          if (e.ssDaily) ssMod += e.ssDaily;
          if (e.tprDaily) tprMod += e.tprDaily;
          if (e.studentSanityDaily) studentSanityMod += e.studentSanityDaily;
          if (e.capitalPenetrationDaily) capitalPenetrationMod += e.capitalPenetrationDaily;
          if (e.radicalAngerDaily) radicalAngerMod += e.radicalAngerDaily;
          if (e.allianceUnityDaily) allianceUnityMod += e.allianceUnityDaily;
          if (e.partyCentralizationDaily) partyCentralizationMod += e.partyCentralizationDaily;
        });

        // Apply TPR penalty
        if (prev.stats.tpr <= 0) {
          stabMod -= 5.0;
        }

        // Dynamic Stat Effects
        // Stability affects PP gain: < 50 reduces, > 50 increases
        ppMod += (prev.stats.stab - 50) / 100;

        // Student Support affects Stability: < 50 reduces, > 50 increases
        stabMod += (prev.stats.ss - 50) / 100;

        // Yang Yule Mechanics: Feng Favor affects PP
        if (prev.yangYuleState) {
          if (prev.yangYuleState.fengFavor > 50) {
            ppMod += (prev.yangYuleState.fengFavor - 50) * 0.02; // Max +1.0 at 100
          } else if (prev.yangYuleState.fengFavor < 30) {
            ppMod -= (30 - prev.yangYuleState.fengFavor) * 0.05; // Max -1.5 at 0
          }
        }

        // Region Buffs
        if (newMapLocations['b3'].studentControl >= 100) stabMod += 0.1;
        if (newMapLocations['admin'].studentControl >= 100) ppMod += 0.5;
        if (newMapLocations['b1b2'].studentControl >= 100) tprMod += 10;
        if (newMapLocations['auditorium'].studentControl >= 100) ssMod += 0.1;
        if (newMapLocations['lab'].studentControl >= 100) studentSanityMod += 0.1;
        if (newMapLocations['playground'].studentControl >= 100) stabMod += 0.1;

        // Force minimum PP gain if PP is negative to prevent softlock
        if (prev.stats.pp < 0 && ppMod <= 0) {
          ppMod = 0.5;
        }

        // Radical Anger Drift
        let radicalAngerDrift = 0;
        if (prev.stats.radicalAnger > 50) {
          radicalAngerDrift = -((prev.stats.radicalAnger - 50) / 50) * 0.5;
        } else if (prev.stats.radicalAnger < 50) {
          radicalAngerDrift = ((50 - prev.stats.radicalAnger) / 50) * 0.5;
        }
        radicalAngerMod += radicalAngerDrift;

        const paperUpkeep = getPaperUpkeep(prev);
        tprMod -= paperUpkeep;
        const newStats = {
          ...prev.stats,
          pp: prev.stats.pp + ppMod,
          stab: Math.max(0, Math.min(100, prev.stats.stab + stabMod)),
          ss: Math.max(0, Math.min(100, prev.stats.ss + ssMod)),
          tpr: Math.max(0, prev.stats.tpr + tprMod),
          studentSanity: Math.max(0, Math.min(100, prev.stats.studentSanity + studentSanityMod)),
          capitalPenetration: Math.max(0, Math.min(100, prev.stats.capitalPenetration + capitalPenetrationMod)),
          radicalAnger: Math.max(0, Math.min(100, prev.stats.radicalAnger + radicalAngerMod)),
          allianceUnity: Math.max(0, Math.min(100, prev.stats.allianceUnity + allianceUnityMod)),
          partyCentralization: Math.max(0, Math.min(100, prev.stats.partyCentralization + partyCentralizationMod)),
        };

        if (newParliamentState && newParliamentState.powerBalanceUnlocked) {
          newParliamentState.powerBalance = Math.max(0, Math.min(100, newParliamentState.powerBalance + powerBalanceMod));
          
          // Apply power balance effects
          const pb = newParliamentState.powerBalance;
          if (pb <= 20) {
            newStats.studentSanity = Math.max(0, Math.min(100, newStats.studentSanity + 0.5));
            newStats.pp += -0.5;
          } else if (pb <= 40) {
            newStats.studentSanity = Math.max(0, Math.min(100, newStats.studentSanity + 0.2));
          } else if (pb >= 60 && pb < 80) {
            newStats.tpr += 0.2;
            newStats.studentSanity = Math.max(0, Math.min(100, newStats.studentSanity - 0.2));
          } else if (pb >= 80) {
            newStats.tpr += 0.5;
            newStats.studentSanity = Math.max(0, Math.min(100, newStats.studentSanity - 0.5));
            newStats.pp += -0.5;
          }
        }

        let newCrises = [...prev.crises];

        // Radical Anger Crisis Logic
        if (prev.reformState) {
          if (newStats.radicalAnger >= 100) {
            newFlags.radical_anger_100_days = (newFlags.radical_anger_100_days || 0) + 1;
            if (newFlags.radical_anger_100_days >= 30 && !newCrises.some(c => c.id === 'ultra_left_error')) {
              newCrises.push({
                id: 'ultra_left_error',
                totalDays: 15,
                title: '题改极左错误',
                description: '长期爆表的激进怒火彻底冲垮了党内的理性防线，基层工作队中蔓延着“砸烂一切考卷、批斗所有尖子生”的极左狂热。若不能在15天内将激进愤怒度压回100%以下，整场做题改革将在盲目的破坏狂潮中自毁长城！',
                resolutionText: '将激进愤怒度降至 100 以下（危机自动解除）',
                expiryText: '题改进度 -30，稳定度 -20%',
                daysLeft: 15
              });
            }
          } else {
            newFlags.radical_anger_100_days = 0;
            newCrises = newCrises.filter(c => c.id !== 'ultra_left_error');
          }
        }

        if (newFlags.lu_wang_retire_blank_chain_started && (newFlags.lu_wang_retire_blank_chain_count || 0) < 3) {
          const blankChainDays = (newFlags.lu_wang_retire_blank_chain_days || 0) + 1;
          newFlags.lu_wang_retire_blank_chain_days = blankChainDays;

          if (blankChainDays % 5 === 0) {
            const nextBlankIndex = (newFlags.lu_wang_retire_blank_chain_count || 0) + 1;
            const blankEvents = [
              STORY_EVENTS.lu_wang_retire_blank_event_1,
              STORY_EVENTS.lu_wang_retire_blank_event_2,
              STORY_EVENTS.lu_wang_retire_blank_event_3,
            ];
            const nextBlankEvent = blankEvents[nextBlankIndex - 1];
            if (nextBlankEvent) {
              queueEvent(nextBlankEvent);
              newFlags.lu_wang_retire_blank_chain_count = nextBlankIndex;
              if (nextBlankIndex >= 3) {
                newFlags.lu_wang_retire_blank_chain_started = false;
              }
            }
          }
        }

        // Lu route hidden unlock chain: after Gouxiong enters, trigger 3 daily story events.
        if (newFlags.lu_second_democracy_unlock_started && !newFlags.lu_second_democracy_unlocked) {
          const unlockDays = (newFlags.lu_second_democracy_unlock_days || 0) + 1;
          newFlags.lu_second_democracy_unlock_days = unlockDays;
          if (unlockDays <= 3) {
            const chainDescriptions = [
              '篡权后的校长办公室里，狗熊正百无聊赖地把玩着从广播站缴获来的调音台，试图合成一首更加刺耳的二次元鬼畜进行曲，用来在明天的全校批斗会上折磨那些“做题蛆”。但今天，他的兴致却莫名地低落。\n\n“吕指导，你有没有觉得，这几天楼道里太安静了？”狗熊转过老板椅，看着正埋头批阅《反革命做题分子肃清名单》的吕波汉，“以前我让纠察队去踹门，那些书呆子好歹还会哭喊、会求饶，或者像周红兵那样念几句听不懂的经。那多有乐子！可昨晚我们去查寝，那帮人看我们的眼神……像是在看死人。没有恐惧，只有一种说不出的死寂。”\n\n吕波汉皱了皱眉，放下了手中的红笔。他确实也收到了一些零星的异常报告：地下水泵房的看守声称有几只老鼠咬断了门锁，导致几箱作为燃料的废旧试卷和一名劳改犯不翼而飞；学校后勤处丢失了几台老式油印机和大量的黑色墨水。“不过是几只在阴沟里苟延残喘的虫子罢了。”吕波汉冷哼了一声，试图压下心头那一丝转瞬即逝的不安，“加大午夜纠察队的巡逻力度，任何不正常的集结，直接物理消灭。”',
              '极权机器的齿轮，第一次感受到了明显的阻力。清晨，当吕波汉阴沉着脸走进行政大楼时，他赫然发现大厅的承重柱上，贴着一张粗糙但字迹极其有力的油印传单。传单没有使用任何晦涩的马列理论，也没有使用狗熊那种抽象的二次元烂梗，而是用最朴素、最能刺痛合一学生内心的语言，控诉着近期发生的一系列血腥私刑与无底线的羞辱。\n\n更令吕波汉感到不寒而栗的是传单的落款——“合一自由党”。那个早已被宣布为非法、被扫进历史垃圾堆的自由派组织，竟然在他的眼皮底下复活了。\n\n狗熊在一旁气急败坏地撕扯着传单：“这群没有幽默感的蠢货！他们居然跟我讲人权？讲尊严？纠察队是干什么吃的！为什么监控里什么都没拍到？！”吕波汉死死捏着那张散发着刺鼻油墨味的纸，手背上青筋暴起。他突然意识到，自己那套只懂得依靠暴力威慑的体系，在面对这种真正基于信仰与牺牲精神的地下网络时，显得如此笨重而迟缓。一张看不见的、由无数个微小齿轮咬合而成的民主链条，正在合一的地下疯狂运转。',
              '恐慌开始在先锋队的内部蔓延。仅仅三天时间，那种无形的抵抗已经从暗处走向了半公开化。午夜纠察队的汇报变得越来越诡异：B1教学楼的所有监控探头都在一夜之间被蒙上了黑布；原本互相监视、动辄举报的班级里，突然形成了一种极其默契的沉默同盟，没有人再向上面提供任何有价值的线索。甚至连纠察队内部，都开始出现开小差和装病的现象。\n\n吕波汉独自站在校长办公室的落地窗前，俯视着被探照灯扫射的操场。他引以为傲的NKPD，此刻变成了一个到处漏风的破筛子。他终于明白，潘仁越和豪邦正在联手做一件极其可怕的事情：他们将自由派的浪漫主义号召力，与自社派在基层深耕的互助组网络完美地结合在了一起。\n\n“吕指导……B3那边的纠察队……被缴械了……”一名浑身是血的干事跌跌撞撞地撞开门，打破了办公室里死一般的沉寂，“他们人太多了……而且……而且他们根本不怕死……”狗熊脸上的狂妄终于褪去，取而代之的是一种歇斯底里的惊恐。他引以为傲的解构主义，在真正视死如归的怒火面前，就像是一个劣质的笑话。极权的丧钟，已然在合一的夜空中敲响。'
            ];
            queueEvent({
              id: `lu_second_democracy_chain_${unlockDays}`,
              title: `地下民主链条 · 第${unlockDays}天`,
              description: chainDescriptions[unlockDays - 1],
              buttonText: '继续监控',
              isStoryEvent: true,
            });
          }
          if (unlockDays >= 3) {
            newFlags.lu_second_democracy_unlocked = true;
            queueEvent({
              id: 'lu_second_democracy_unlocked_event',
              title: '黑天红字旗的再起',
              description: '这是合肥一中建校百年历史上，最为悲壮、也最为波澜壮阔的一个黎明。暴雨如注，冲刷着操场上凝固的暗红色血迹与泥泞。在吕波汉的极权清洗与狗熊那丧尽天良的羞辱中，合一的学生们终于被逼到了退无可退的绝境。他们不再是为了什么宏大的“做题改革”理论，也不再是为了争夺一两分的排名，他们仅仅是为了夺回生而为人的最后一点尊严。\n\n清晨六点，刺耳的防空警报声突然在校园的每一个角落凄厉地拉响，彻底盖过了广播站里失真的极权进行曲。B3教学楼的顶端，那面曾在推翻封安宝时飘扬、却又在内部倾轧中被扯下的“黑天红字旗”，在暴风雨中再次被高高升起。潘仁越站在天台上，手里紧紧攥着扩音喇叭，他那嘶哑却极具穿透力的声音，如同雷霆般滚过每一个合一学子的头顶：\n\n“合一的子弟们！百年名校的脊梁，绝不能断送在暴君与小丑的手里！哪怕伴随必死的伤亡，也要永远向前起航！”随着这声怒吼，各个教学楼的铁门被瞬间推平。无数个曾经懦弱的做题家、被打压的温和派、以及在暗中重新集结的互助组干事，如同决堤的怒涛般涌向操场。豪邦走在队伍的最前列，他拖着那副在劳改中被摧残得几近垮塌的躯体，眼神却亮得惊人。他的身旁，是无数张被雨水打湿、却写满了决绝的年轻面孔。\n\n对面，是吕波汉紧急调集的、全副武装的最后几百名死硬派纠察队，以及吓得双腿发软的狗熊。防暴盾牌在雨中闪烁着冰冷的寒光。\n\n没有人在乎这是否是以卵击石，也没有人在乎这场近乎自杀式的冲锋是否会招来校外更严厉的镇压。潘仁越和豪邦并肩站在了红字旗之下，面对着极权机器那黑洞洞的枪口（防暴器械），他们带着几千名觉醒的学生，发起了合一历史上最后、也是最伟大的冲锋。在这悲壮万分的怒吼声中，旧的合肥一中正在死去，但它的灵魂，却在这片血与火的废墟上迎来了真正的涅槃。',
              buttonText: '哪怕注定粉身碎骨，也要用鲜血撞响这新时代的丧钟！',
              effectsText: ['解锁极权派后续国策。'],
              isStoryEvent: true,
            });
          }
        }

        // Update Focus
        let newIsPaused = prev.isPaused;
        let newActiveFocus = prev.activeFocus;
        let newCompletedFocuses = [...prev.completedFocuses];

        // 杨玉乐路线解锁 — 直接读 flags 中的时间戳（转场会重置国策树；完成日期仍保留）
        if (!newFlags.yang_yule_decision_unlocked) {
          const doneTs = newFlags['focus_completed_date_charge_b3'] as number | undefined;
          if (doneTs) {
            const elapsedDays = Math.floor((newDate.getTime() - doneTs) / (1000 * 60 * 60 * 24));
            if (!newFlags.yang_yule_condition_met) {
              const hasYangYule = prev.advisors.some(a => a?.id === 'yang_yule');
              if (newStats.stab < 35 && hasYangYule) {
                newFlags.yang_yule_condition_met = true;
              }
            }
            if (elapsedDays >= 10 && newFlags.yang_yule_condition_met) {
              newFlags.yang_yule_decision_unlocked = true;
              queueEvent({
                id: 'yang_yule_decision_ready',
                title: '杨特出山',
                description: 'B3风暴的硝烟已经散去十天，而校园的权力真空仍在持续流血。行政楼二楼的办公室里，杨玉乐慢条斯理地旋紧保温杯盖，从抽屉最底层取出那份字斟句酌、早已拟好的《关于恢复合一正常教学秩序的紧急建议书》。当年轻的造反派与老迈的独裁者两败俱伤之时，正是他这位深谙官场太极的特级教师以“温和折中派”面目出山摘桃的最佳时机。（右侧决议栏已解锁「杨特出山」，消耗20学生支持度即可由杨玉乐接管大局。）',
                buttonText: '这只老狐狸终于要出手了...',
                isStoryEvent: true,
              });
            }
          }
        }

        let newActiveMinigame = prev.activeMinigame;
        let newActiveSuperEvent = prev.activeSuperEvent;
        let newCyberDeconstruction = prev.cyberDeconstruction ? structuredClone(prev.cyberDeconstruction) as NonNullable<GameState['cyberDeconstruction']> : undefined;
        let newReformState = prev.reformState ? structuredClone(prev.reformState) as NonNullable<GameState['reformState']> : undefined;
        let newYangYuleState = prev.yangYuleState ? structuredClone(prev.yangYuleState) as NonNullable<GameState['yangYuleState']> : undefined;
        let newGouxiongState = prev.gouxiongState ? structuredClone(prev.gouxiongState) as NonNullable<GameState['gouxiongState']> : undefined;
        let newLawSystem = getLawSystem(prev.lawSystem);
        let newUnlockedMinigames = [...prev.unlockedMinigames];
        let newAdvisors = [...prev.advisors];
        let newDecisionCooldowns = { ...prev.decisionCooldowns };
        let newModifiers = { 
          ppDaily: ppMod, 
          stabDaily: stabMod, 
          ssDaily: ssMod, 
          tprDaily: tprMod, 
          studentSanityDaily: studentSanityMod, 
          capitalPenetrationDaily: capitalPenetrationMod,
          radicalAngerDaily: radicalAngerMod,
          allianceUnityDaily: allianceUnityMod,
          partyCentralizationDaily: partyCentralizationMod,
          powerBalanceDaily: powerBalanceMod
        };

        if (newGouxiongState && prev.leader.name === '狗熊') {
          const unlockedCount = Math.max(1, newGouxiongState.unlockedCharacters?.length || 1);
          const affinitySum = unlockedCount > 0
            ? newGouxiongState.unlockedCharacters.reduce((sum, cid) => sum + (newGouxiongState.affinities?.[cid as GalCharacterId] || 0), 0)
            : 0;
          const avgAffinity = affinitySum / unlockedCount;
          const passiveRecover = avgAffinity >= 80 ? 0.2 : avgAffinity >= 60 ? 0.12 : avgAffinity >= 35 ? 0.06 : 0;
          newGouxiongState.sanity = Math.max(0, Math.min(newGouxiongState.maxSanity, newGouxiongState.sanity - 0.25 + passiveRecover));

          const dayKey = newDate.toISOString().split('T')[0];
          const dailyChatState = {
            dateKey: dayKey,
            sentCount: 0,
            blocked: false,
            incomingByCharacter: {} as Record<string, number>,
          };

          const affinityOpenThreshold: Record<GalCharacterId, number> = {
            dabi: 42,
            maodun: 36,
            lante: 30,
            wushuo: 40,
          };
          const unlockedChars = (newGouxiongState.unlockedCharacters || ['dabi']) as GalCharacterId[];
          unlockedChars.forEach((cid) => {
            const affinity = newGouxiongState?.affinities?.[cid] || 0;
            const baseChance = affinity >= 85 ? 0.22 : affinity >= 70 ? 0.16 : affinity >= affinityOpenThreshold[cid] ? 0.1 : 0;
            if (baseChance > 0 && Math.random() < baseChance) {
              const pool = GAL_AUTO_MESSAGE_POOL[cid] || ['在吗？'];
              const line = pool[Math.floor(Math.random() * pool.length)];
              const prevChat = [...(newGouxiongState.chats[cid] || [])];
              prevChat.push({ from: 'npc', text: line, ts: `${Date.now()}_auto_${cid}` });
              newGouxiongState.chats[cid] = prevChat;
              dailyChatState.incomingByCharacter[cid] = (dailyChatState.incomingByCharacter[cid] || 0) + 1;
            }
          });
          newGouxiongState.dailyChatState = dailyChatState;

          const sanityNow = Math.max(0, Math.min(100, newGouxiongState.sanity));
          thresholdKeyMap.forEach(({ value, mode, flag, eventId }) => {
            if (newFlags[flag]) return;
            const hit = mode === 'below' ? sanityNow < value : sanityNow > value;
            if (hit) {
              newFlags[flag] = true;
              const evt = STORY_EVENTS[eventId];
              if (evt) queueEvent(evt);
            }
          });
        }

        if (newFlags.gx_anarchy_phase) {
          // 15地块GX自动战斗系统（三方割据·慢节奏版）
          const allTiles = ALL_SUB_TILES;
          const ownerCounts = allTiles.reduce(
            (acc, tile) => {
              const owner = String(newFlags[`gx_map_owner_tile_${tile.id}`] || 'school');
              if (owner === 'gouxiong') acc.gouxiong += 1;
              else if (owner === 'left') acc.left += 1;
              else acc.school += 1;
              return acc;
            },
            { gouxiong: 0, left: 0, school: 0 }
          );

          const buildingBaseWeight: Record<string, number> = {
            admin: 1.2, auditorium: 1.1, b1b2: 1, b3: 1, lab: 0.95, playground: 0.9,
          };

          allTiles.forEach((tile) => {
            const tid = tile.id;
            const ownerKey = `gx_map_owner_tile_${tid}`;
            const currentOwner = String(newFlags[ownerKey] || 'school');
            const ctrlKey = `tile_ctrl_${tid}`;
            let nextControl = (newFlags[ctrlKey] as number | undefined) ?? tile.studentControl;
            let nextOwner = currentOwner;
            const baseWeight = buildingBaseWeight[tile.buildingId] || 1;
            const adjBonus = tile.adjacentTo.filter(adjId =>
              String(newFlags[`gx_map_owner_tile_${adjId}`] || 'school') === currentOwner
            ).length * 0.05;
            const weight = baseWeight + adjBonus;

            // 占领冷却：新易手后3回合不参与战斗
            const lockKey = `gx_lock_tile_${tid}`;
            const lockTurns = (newFlags[lockKey] as number | undefined) || 0;
            if (lockTurns > 0) { newFlags[lockKey] = lockTurns - 1; newFlags[ctrlKey] = Math.max(0, Math.min(100, Math.round(nextControl))); return; }

            // 要塞地块
            const fortressOwner = tid === 'admin_main'
              ? 'school'
              : tid === 'b3_tower'
                ? 'gouxiong'
                : (tid === 'aud_hall' || tid === 'aud_screen') && newFlags.gx_auditorium_hq_online
                  ? 'gouxiong'
                  : null;

            if (fortressOwner && currentOwner === fortressOwner) {
              // 要塞防守方极难被攻破
              const pressure = 0.02;
              if (Math.random() < pressure) {
                const attacker = Math.random() < 0.5 ? 'left' : 'gouxiong';
                nextControl = Math.max(0, nextControl - Math.round((1 + Math.random()) * weight));
                if (nextControl < 15) { nextOwner = attacker; }
              } else {
                nextControl = Math.min(100, nextControl + 2.5);
              }
            } else if (fortressOwner && currentOwner !== fortressOwner) {
              // 非要塞方试图攻要塞→极难
              const counterChance = 0.30;
              if (Math.random() < counterChance) {
                nextControl = Math.max(0, nextControl - Math.round((2 + Math.random() * 2) * weight));
                if (nextControl < 30) { nextOwner = fortressOwner; }
              } else {
                nextControl = Math.min(100, nextControl + 0.5);
              }
            } else if (currentOwner === 'gouxiong') {
              // GX防守：大幅降速+提升巩固
              const schoolPressure = 0.10 + (ownerCounts.school >= ownerCounts.left ? 0.04 : 0);
              const leftPressure = 0.08 + (ownerCounts.left > ownerCounts.gouxiong ? 0.04 : 0);
              // 分别判定而非叠加
              if (Math.random() < schoolPressure) {
                nextControl = Math.max(0, nextControl - Math.round((2 + Math.random() * 3) * weight));
                if (nextControl < 35) { nextOwner = 'school'; }
              } else if (Math.random() < leftPressure) {
                nextControl = Math.max(0, nextControl - Math.round((2 + Math.random() * 3) * weight));
                if (nextControl < 35) { nextOwner = 'left'; }
              } else {
                nextControl = Math.min(100, nextControl + 2.5);
              }
            } else if (currentOwner === 'left') {
              const consolidateBias = nextControl < 55 ? 0.50 : 0.40;
              const schoolRaidBias = 0.15 + (ownerCounts.school > ownerCounts.left ? 0.04 : 0);
              const gxRaidBias = 0.10 + (ownerCounts.gouxiong >= 3 ? 0.04 : 0);
              // 左派和校方互相攻击
              const leftAttacksSchool = ownerCounts.left > ownerCounts.school && Math.random() < 0.05;
              const attackRoll = Math.random();
              if (leftAttacksSchool) {
                // 左派主动出击校方
                const schoolTile = allTiles.find(t => String(newFlags[`gx_map_owner_tile_${t.id}`] || 'school') === 'school');
                if (schoolTile) {
                  const sKey = `tile_ctrl_${schoolTile.id}`;
                  const sCtrl = (newFlags[sKey] as number | undefined) ?? schoolTile.studentControl;
                  newFlags[sKey] = Math.max(0, sCtrl - Math.round((2 + Math.random() * 2) * weight));
                }
              } else if (attackRoll < consolidateBias) {
                nextControl = Math.min(100, nextControl + Math.round((2 + Math.random() * 2) * weight));
              } else if (attackRoll < consolidateBias + schoolRaidBias) {
                nextControl = Math.max(0, nextControl - Math.round((3 + Math.random() * 3) * weight));
                if (nextControl < 40) nextOwner = 'school';
              } else if (attackRoll < consolidateBias + schoolRaidBias + gxRaidBias) {
                nextControl = Math.max(0, nextControl - Math.round((2 + Math.random() * 3) * weight));
                if (nextControl < 38) nextOwner = 'gouxiong';
              }
            } else {
              // school-owned tile
              const holdBias = nextControl <= 35 ? 0.55 : 0.45;
              const leftRaidBias = 0.14 + (ownerCounts.left >= ownerCounts.gouxiong ? 0.04 : 0);
              const gxRaidBias = 0.12 + (ownerCounts.gouxiong > ownerCounts.left ? 0.04 : 0);
              const attackRoll = Math.random();
              if (attackRoll < holdBias) {
                nextControl = Math.min(100, nextControl + Math.round((2 + Math.random() * 2) * weight));
              } else if (attackRoll < holdBias + leftRaidBias) {
                nextControl = Math.max(0, nextControl - Math.round((3 + Math.random() * 3) * weight));
                if (nextControl < 40) nextOwner = 'left';
              } else if (attackRoll < holdBias + leftRaidBias + gxRaidBias) {
                nextControl = Math.max(0, nextControl - Math.round((2 + Math.random() * 3) * weight));
                if (nextControl < 38) nextOwner = 'gouxiong';
              }
            }

            if (nextOwner !== currentOwner) {
              if (nextOwner === 'gouxiong') nextControl = Math.max(58, nextControl);
              if (nextOwner === 'left') nextControl = Math.max(50, nextControl);
              if (nextOwner === 'school') nextControl = Math.min(32, nextControl);
              newFlags[ownerKey] = nextOwner;
              newFlags[lockKey] = 3; // 3回合冷却
            }

            newFlags[ctrlKey] = Math.max(0, Math.min(100, Math.round(nextControl)));
          });
        }

        if (newActiveFocus) {
          newActiveFocus = { ...newActiveFocus, daysLeft: newActiveFocus.daysLeft - 1 };
          if (newActiveFocus.daysLeft <= 0) {
            newCompletedFocuses.push(newActiveFocus.id);
            newFlags[`focus_completed_date_${newActiveFocus.id}`] = newDate.getTime();
            
            // Apply focus effect
            const currentNodes = getFocusNodes(prev.currentFocusTree);
            const node = currentNodes.find(n => n.id === newActiveFocus!.id);
            if (node && node.onComplete) {
              const currentState: GameState = {
                ...prev,
                date: newDate,
                chronicle: newChronicle,
                stats: newStats,
                modifiers: newModifiers,
                nationalSpirits: newNationalSpirits,
                flags: newFlags,
                leader: newLeader,
                ideologies: newIdeologies,
                mapLocations: newMapLocations,
                gameEnding: newGameEnding,
                currentFocusTree: newCurrentFocusTree,
                completedFocuses: newCompletedFocuses,
                reformState: newReformState,
                yangYuleState: newYangYuleState,
                cyberDeconstruction: newCyberDeconstruction,
                gouxiongState: newGouxiongState,
                unlockedMinigames: newUnlockedMinigames,
                crises: newCrises,
                activeStoryEvents: newActiveStoryEvents,
                studentAssemblyFactions: newStudentAssemblyFactions,
                parliamentState: newParliamentState,
                advisors: newAdvisors,
                decisionCooldowns: newDecisionCooldowns,
                jidiCorporateState: newJidiCorporateState,
                redToadState: newRedToadState,
                electionState: newElectionState,
                wuState: newWuState,
                lawSystem: newLawSystem,
              };
              const effectPartial = node.onComplete(currentState);
              if (effectPartial.stats) Object.assign(newStats, effectPartial.stats);
              if (effectPartial.modifiers) Object.assign(newModifiers, effectPartial.modifiers);
              if (effectPartial.nationalSpirits) newNationalSpirits = effectPartial.nationalSpirits;
              if (effectPartial.flags) Object.assign(newFlags, effectPartial.flags);
              if (effectPartial.lawSystem) newLawSystem = { ...newLawSystem, ...effectPartial.lawSystem };
              newLawSystem = applyFocusLawTransition(newLawSystem, newActiveFocus!.id);
              // 杨玉乐路线兜底检查：charge_b3完成时再次检查条件
              if (newActiveFocus!.id === 'charge_b3' && !newFlags.yang_yule_condition_met) {
                const hasYangYule = prev.advisors.some(a => a?.id === 'yang_yule');
                if (prev.stats.stab < 35 && hasYangYule) {
                  newFlags.yang_yule_condition_met = true;
                }
              }
              if (effectPartial.activeEvent) queueEvent(snapshotOpeningEvent(currentState, effectPartial.activeEvent), true);
              if (effectPartial.leader) newLeader = effectPartial.leader;
              if (effectPartial.ideologies) newIdeologies = effectPartial.ideologies;
              if (effectPartial.mapLocations) newMapLocations = effectPartial.mapLocations;
              if (effectPartial.gameEnding) newGameEnding = effectPartial.gameEnding;
              if (effectPartial.currentFocusTree) newCurrentFocusTree = effectPartial.currentFocusTree;
              if (effectPartial.completedFocuses) newCompletedFocuses = effectPartial.completedFocuses;
              if (effectPartial.reformState) newReformState = effectPartial.reformState;
              if (effectPartial.yangYuleState) newYangYuleState = effectPartial.yangYuleState;
              if (effectPartial.cyberDeconstruction) newCyberDeconstruction = effectPartial.cyberDeconstruction;
              if (effectPartial.gouxiongState) newGouxiongState = effectPartial.gouxiongState;
              if (effectPartial.unlockedMinigames) newUnlockedMinigames = effectPartial.unlockedMinigames;
              if (effectPartial.crises) newCrises = effectPartial.crises;
              if (effectPartial.activeStoryEvents) effectPartial.activeStoryEvents.forEach(event => queueEvent(event));
              if (effectPartial.studentAssemblyFactions) newStudentAssemblyFactions = effectPartial.studentAssemblyFactions;
              if (effectPartial.parliamentState) newParliamentState = effectPartial.parliamentState;
              if (effectPartial.advisors) newAdvisors = effectPartial.advisors;
              if (effectPartial.decisionCooldowns) newDecisionCooldowns = effectPartial.decisionCooldowns;
              if (effectPartial.jidiCorporateState) newJidiCorporateState = effectPartial.jidiCorporateState;
              if (effectPartial.redToadState) newRedToadState = effectPartial.redToadState;
              if (effectPartial.electionState) newElectionState = effectPartial.electionState;
              if (effectPartial.wuState) newWuState = effectPartial.wuState;
              if (effectPartial.activeMinigame !== undefined) newActiveMinigame = effectPartial.activeMinigame;
              if (effectPartial.activeSuperEvent) newActiveSuperEvent = effectPartial.activeSuperEvent;
              if (effectPartial.isPaused !== undefined) newIsPaused = effectPartial.isPaused;
            }

            // v8.0 编年史：国策完成 / 领袖变更 / 路线切换 / 结局
            newChronicle = pushChronicle(newChronicle, {
              date: newDate.getTime(),
              type: 'focus',
              title: `国策完成：${node?.title ?? newActiveFocus!.id}`,
              description: node?.effectsText?.[0],
              routeTag: treeRouteTag(newCurrentFocusTree),
              importance: 2,
            });
            if (newLeader.name !== prev.leader.name) {
              newChronicle = pushChronicle(newChronicle, {
                date: newDate.getTime(),
                type: 'leader',
                title: `新任领导人：${newLeader.name}`,
                description: newLeader.title,
                routeTag: treeRouteTag(newCurrentFocusTree),
                importance: 3,
              });
            }
            if (newCurrentFocusTree !== prev.currentFocusTree) {
              newChronicle = pushChronicle(newChronicle, {
                date: newDate.getTime(),
                type: 'route',
                title: `路线转折：${treeRouteTag(newCurrentFocusTree)}`,
                routeTag: treeRouteTag(newCurrentFocusTree),
                importance: 3,
              });
            }
            if (newGameEnding) {
              newChronicle = pushChronicle(newChronicle, {
                date: newDate.getTime(),
                type: 'ending',
                title: `结局达成：${ENDING_BY_ID[newGameEnding]?.title ?? newGameEnding}`,
                routeTag: ENDING_BY_ID[newGameEnding]?.routeTag,
                importance: 3,
              });
            }

            const completedFocusSuperEvent = FOCUS_COMPLETION_SUPER_EVENTS[newActiveFocus.id];
            if (completedFocusSuperEvent && !newActiveSuperEvent) {
              newActiveSuperEvent = completedFocusSuperEvent;
            }

            // Minigame triggers (only for focuses without onStart)
            if (newActiveFocus.id === 'defend_b3') {
              newActiveMinigame = 'siege_b3';
            }

            newActiveFocus = null;
            
            // Auto-pause if there are available focuses（用结算后的状态判断 isHidden/canStart）
            const postFocusState: GameState = { ...prev, flags: newFlags, stats: newStats, completedFocuses: newCompletedFocuses };
            const hasAvailableFocus = currentNodes.some(n =>
              !newCompletedFocuses.includes(n.id) &&
              hasFocusRequirements(n, newCompletedFocuses) &&
              (!n.isHidden || !n.isHidden(postFocusState)) &&
              (!n.canStart || n.canStart(postFocusState))
            );
            if (hasAvailableFocus) {
              newIsPaused = true;
            }
          }
        }

        for (const id of ['opposition_slander', 'democratic_power_struggle']) {
          if (newFlags[id + '_cooldown'] > 0) newFlags[id + '_cooldown'] -= 1;
        }
        // Remove obsolete parliamentary crises before expiry can affect another route.
        newCrises = cleanAssemblyCrises({ ...prev, currentFocusTree: newCurrentFocusTree, stats: newStats, flags: newFlags, crises: newCrises, completedFocuses: newCompletedFocuses, studentAssemblyFactions: newStudentAssemblyFactions, nationalSpirits: newNationalSpirits, parliamentState: newParliamentState }).crises;
        // Update Crises
        newCrises = newCrises.map(c => ({ ...c, daysLeft: c.daysLeft - 1 }));
        
        if (newRedToadState) {
          if (newRedToadState.billCooldown > 0) {
            newRedToadState.billCooldown -= 1;
          }
        }

        newCrises.forEach(c => {
          if (c.id === 'reform_fail_crisis') {
            if (c.daysLeft === 120 && !newFlags['reform_event_120']) {
              newFlags['reform_event_120'] = true;
              queueEvent(STORY_EVENTS.reform_countdown_120);
            } else if (c.daysLeft === 90 && !newFlags['reform_event_90']) {
              newFlags['reform_event_90'] = true;
              queueEvent(STORY_EVENTS.reform_countdown_90);
            } else if (c.daysLeft === 60 && !newFlags['reform_event_60']) {
              newFlags['reform_event_60'] = true;
              queueEvent(STORY_EVENTS.reform_countdown_60);
            } else if (c.daysLeft === 30 && !newFlags['reform_event_30']) {
              newFlags['reform_event_30'] = true;
              queueEvent(STORY_EVENTS.reform_countdown_30);
            }
          } else if (c.id === 'gouxiong_coup') {
            if (c.daysLeft === 10 && !newFlags['gx_coup_10d_event_fired']) {
              newFlags['gx_coup_10d_event_fired'] = true;
              queueEvent(STORY_EVENTS.gx_coup_10_days_warning_event);
            }
          }
        });
        
        // Alliance Collapse Crisis Logic（v8.5: 铁腕时代不参与学生派系危机）
        const isAllianceCollapseConditionMet = newStats.partyCentralization > 90 && newStats.allianceUnity < 25 && !prev.flags['wu_route_active'];
        const allianceCollapseCrisisIndex = newCrises.findIndex(c => c.id === 'alliance_collapse');

        if (isAllianceCollapseConditionMet) {
          if (allianceCollapseCrisisIndex === -1) {
            newCrises.push({
              id: 'alliance_collapse',
              title: '联盟濒临瓦解',
              daysLeft: 15,
              totalDays: 15,
              description: '先锋队毫无节制的集权专断已经将盟友逼到了决裂边缘，联席会议上的争吵正迅速演变为各教学楼间的武装对峙。若不能在15天内分权让步或弥合裂痕，脆弱的革命联合阵线将彻底分崩离析！',
              resolutionText: '降低党内集权至 ≤90，或将联盟团结提升至 ≥25（自动解除）',
              expiryText: '结局：升学率雪崩（游戏结束）',
            });
          }
        } else {
          if (allianceCollapseCrisisIndex !== -1) {
            newCrises.splice(allianceCollapseCrisisIndex, 1);
          }
        }

        // Jidi Takeover Crisis Logic
        const isJidiTakeoverConditionMet = newStats.stab < 50 && newStats.capitalPenetration > 60 && !prev.flags['wu_route_active'];
        const jidiTakeoverCrisisIndex = newCrises.findIndex(c => c.id === 'jidi_takeover');

        if (isJidiTakeoverConditionMet && !prev.flags['jidi_takeover_complete']) {
          if (jidiTakeoverCrisisIndex === -1) {
            newCrises.push({
              id: 'jidi_takeover',
              title: '及第资本夺权',
              daysLeft: 30,
              totalDays: 30,
              description: '借着校园秩序动荡的空隙，及第教育的商业触手已顺着高价密卷与教研外包渗透进每一个年级组。封安祥的法务与托管团队正在校外集结，若不能在30天内斩断利益链条、将资本渗透度压回60以下，这座百年学府将被彻底私有化！',
              resolutionText: '将资本渗透度降至 ≤60（自动解除）',
              expiryText: '及第资本全面接管，进入及第企业线',
            });
          }
        } else {
          if (jidiTakeoverCrisisIndex !== -1) {
            if (newStats.capitalPenetration <= 60) {
              newCrises.splice(jidiTakeoverCrisisIndex, 1);
            }
          }
        }

        // Gouxiong Coup Crisis Logic
        const isGouxiongCoupConditionMet = newStats.stab < 30 && newStats.studentSanity < 30 && prev.advisors.some(a => a?.id === 'gouxiong_advisor') && !prev.flags['wu_route_active'];
        const gouxiongCoupCrisisIndex = newCrises.findIndex(c => c.id === 'gouxiong_coup');

        if (isGouxiongCoupConditionMet && !prev.flags['gouxiong_coup_complete']) {
          if (gouxiongCoupCrisisIndex === -1) {
            newCrises.push({
              id: 'gouxiong_coup',
              title: '内奸？？',
              daysLeft: 15,
              totalDays: 15,
              description: '秩序的崩塌与集体理智的枯竭让整座校园陷入了诡异的躁狂。驻守艺术礼堂的狗熊正频繁切断总部的通讯抽查，放映室里彻夜传出刺耳的调音啸叫与狂笑……若不能在15天内稳住局势或恢复学生理智，一场荒诞而致命的背叛即将引爆！',
              resolutionText: '稳定度 ≥30 或 学生理智 ≥30（自动解除）',
              expiryText: '狗熊公开分裂，建立「二次元地上天国」，进入狗熊线',
            });
          }
        } else {
          if (gouxiongCoupCrisisIndex !== -1) {
            newCrises.splice(gouxiongCoupCrisisIndex, 1);
          }
        }

        // Midnight Crisis Logic (合一的毁灭)
        const isMidnightConditionMet = newStats.stab <= 0 && newStats.tpr <= 0 && !prev.flags['wu_route_active'];
        const midnightCrisisIndex = newCrises.findIndex(c => c.id === 'midnight_crisis');

        if (isMidnightConditionMet && !prev.flags['midnight_crisis_complete']) {
          if (midnightCrisisIndex === -1) {
            newCrises.push({
              id: 'midnight_crisis',
              title: '子夜？',
              daysLeft: 30,
              totalDays: 30,
              description: '最后一张试卷已在战火中化为灰烬，最后一丝秩序也在饥谨与暴乱中彻底归零。钟表上的指针正冷酷地滑向滴答作响的子夜——若不能在30天内重建起最基本的秩序或试卷供给，合肥一中将坠入万劫不复的毁灭深渊。',
              resolutionText: '稳定度 >0 或 TPR >0（自动解除）',
              expiryText: '结局：合一的毁灭（游戏结束）',
            });
          }
        } else {
          if (midnightCrisisIndex !== -1) {
            newCrises.splice(midnightCrisisIndex, 1);
          }
        }

        const isSchoolCounterattackConditionMet = (newCurrentFocusTree === 'treeA_pan' || newCurrentFocusTree === 'treeA')
          && isSchoolCounterattackPressure(newStats) && !newFlags.wu_route_active
          && (newCurrentFocusTree === 'treeA_pan' || !newFlags.map_struggle_ended);
        const schoolCounterattackCrisisIndex = newCrises.findIndex(c => c.id === 'school_counterattack');

        if (isSchoolCounterattackConditionMet && !prev.flags['school_counterattack_complete']) {
          if (schoolCounterattackCrisisIndex === -1) {
            newCrises.push({
              id: 'school_counterattack',
              title: '校方反攻迫近',
              daysLeft: CAMPUS_COUNTERATTACK.schoolDays,
              totalDays: CAMPUS_COUNTERATTACK.schoolDays,
              description: '试卷储备量告急（≤140）且学生支持度跌破警戒线（<32）。校方保安队与及第外包安保正在集结，若18天内无法恢复（试卷储备 >140 或学生支持 ≥32），防线将彻底崩盘！',
              resolutionText: '试卷储备 >140 或 学生支持度 ≥32（自动解除）',
              expiryText: '触发命运分流：转入「潘仁越绝望线」或「吴福军铁腕时代」',
            });
          }
        } else {
          if (schoolCounterattackCrisisIndex !== -1) {
            newCrises.splice(schoolCounterattackCrisisIndex, 1);
          }
        }

        // Reform Crises
        if (prev.reformState) {
          const isReformCapitalConditionMet = newStats.capitalPenetration > 70;
          const reformCapitalCrisisIndex = newCrises.findIndex(c => c.id === 'reform_capital_crisis');

          if (isReformCapitalConditionMet && !prev.flags['reform_capital_crisis_complete']) {
            if (reformCapitalCrisisIndex === -1) {
              newCrises.push({
                id: 'reform_capital_crisis',
                title: '资本反扑',
                daysLeft: 20,
                totalDays: 20,
                description: '及第教育的地下书商与买办正在疯狂反扑，用天价押题密卷与私下补习瓦解着互助公社的根基。若不能在20天内重拳肃清买办、将资本渗透度压至70以下，苦心推进的做题改革将被资本逻辑倒算清算！',
                resolutionText: '将资本渗透度降至 <70（自动解除）',
                expiryText: '题改进度 -20',
              });
            }
          } else {
            if (reformCapitalCrisisIndex !== -1) {
              newCrises.splice(reformCapitalCrisisIndex, 1);
            }
          }

          const isReformSanityConditionMet = newStats.studentSanity < 20;
          const reformSanityCrisisIndex = newCrises.findIndex(c => c.id === 'reform_sanity_crisis');

          if (isReformSanityConditionMet && !prev.flags['reform_sanity_crisis_complete']) {
            if (reformSanityCrisisIndex === -1) {
              newCrises.push({
                id: 'reform_sanity_crisis',
                totalDays: 15,
                title: '学生崩溃',
                daysLeft: 15,
                description: '连轴转的政治批斗与高强度课业改造已将普通学生的精神防线逼至极限，深夜的教学楼里到处是抱头痛哭与歇斯底里的嘶吼。若不能在15天内将学生理智度拉回20以上，做题改革将在全校范围的心理崩溃中彻底丧失群众基础！',
                resolutionText: '将学生理智度提升至 ≥20（自动解除）',
                expiryText: '题改进度 -15，先锋党员 -20',
              });
            }
          } else {
            if (reformSanityCrisisIndex !== -1) {
              newCrises.splice(reformSanityCrisisIndex, 1);
            }
          }
        }

        const expiredCrises = newCrises.filter(c => c.daysLeft <= 0 && c.id !== 'wu_crackdown');
        newCrises = newCrises.filter(c => c.daysLeft > 0 || c.id === 'wu_crackdown');
        
        expiredCrises.forEach(c => {
          // v8.0 编年史：危机爆发
          newChronicle = pushChronicle(newChronicle, {
            date: newDate.getTime(),
            type: 'crisis',
            title: `危机爆发：${c.title}`,
            description: c.description,
            routeTag: treeRouteTag(newCurrentFocusTree),
            importance: 3,
          });
          if (c.id === 'democratic_power_struggle' || c.id === 'opposition_slander') {
            const change = expireAssemblyCrisis({ ...prev, currentFocusTree: newCurrentFocusTree, stats: newStats, flags: newFlags, studentAssemblyFactions: newStudentAssemblyFactions, nationalSpirits: newNationalSpirits, completedFocuses: newCompletedFocuses }, c.id);
            if (change.stats) Object.assign(newStats, change.stats);
            if (change.flags) Object.assign(newFlags, change.flags);
            if (change.studentAssemblyFactions) newStudentAssemblyFactions = change.studentAssemblyFactions;
            if (c.id === 'democratic_power_struggle' && change.flags) queueEvent({ ...FLAVOR_EVENTS.democratic_power_struggle_result,
              effectsText: [`潘仁越民主派 +${newFlags.democratic_power_struggle_seats}席（重新分配）`, '党内集权 -5', `联盟团结 ${newFlags.democratic_power_struggle_unity >= 0 ? '+' : ''}${newFlags.democratic_power_struggle_unity}`, '上述结果已结算；15天后才可能再次形成争权危机'] });
          } else if (c.id === 'mock_exam') {
            newStats.stab = Math.max(0, newStats.stab - 30);
            queueEvent({
              id: 'mock_exam_fail_initial',
              title: '一模成绩雪崩',
              description: "全市一模的统考大榜贴上高三年级公告栏的那一刻，整条走廊陷入了死一般的寂静。曾经在全省名列前茅的一本达线率断崖式暴跌，密密麻麻的红叉与刺眼的排名滑坡像一记重锤，将全校师生最后的侥幸心理砸得粉碎。\n\n“整整一个月没人组织模考冲刺，连卷子都发不齐……这三年到底算什么？”一名重点班的女生蹲在楼梯拐角抓着手机，听着电话那头家长的咆哮，眼泪大颗大颗地砸在折烂的答题卡上。恐慌与幻灭感如同决堤的洪水般在各个班级蔓延，愤怒的家长把教务处的投诉电话彻底打爆，而原本摇摆不定的中间派学生也开始公开质疑现有秩序的合法性。\n\n当晚的晚自习铃声响起时，偌大的教学楼里再也没有往日齐整的翻书声。有人呆滞地盯着桌角发呆，有人在走廊里歇斯底里地撕碎讲义——在这座以升学率为唯一信仰的城池里，分数的雪崩就意味着统治根基的全面塌方。",
              buttonText: '这下完了...'
            });
          } else if (c.id === 'alliance_collapse') {
            newGameEnding = 'game_over_anarchy';
          } else if (c.id === 'midnight_crisis') {
            newFlags['midnight_crisis_complete'] = true;
            newGameEnding = 'game_over_midnight';
          } else if (c.id === 'school_counterattack') {
            newFlags['school_counterattack_complete'] = true;
            if (newCurrentFocusTree === 'treeA') {
              queueEvent(STORY_EVENTS.treeA_final_collapse_choice_event, true);
            } else {
              queueEvent(STORY_EVENTS.despair_route_entry_event, true);
            }
          } else if (c.id === 'reform_capital_crisis') {
            newFlags['reform_capital_crisis_complete'] = true;
            if (newReformState) {
              newReformState.progress = Math.max(0, newReformState.progress - 20);
            }
            queueEvent({
              id: 'reform_capital_fail',
              title: '资本的胜利',
              description: "及第教育的银弹攻势最终从内部瓦解了做题改革委员会的防线。短短数周之内，原本由学生志愿编写的免费互助讲义被悄然踢出推荐名录，取而代之的是一套套印着及第防伪水印、标价高昂的“定制提分密卷”；几个核心互助小组的场地更是在一夜之间被挂上了“VIP一对一培优室”的铜牌。\n\n“我们熬了十几个通宵整理的共创题库，凭什么贴个商标就成了书商的收费专利？！”一名眼眶通红的基层先锋党员在教研室门口死死拽住负责对接的干事，而后者只是眼神闪躲地挣脱袖口，低声嘟囔着“经费缺口太大，上面也是为了大局”。\n\n革命果实被资本买办窃取的耻辱消息迅速传遍了B3各层。信仰的崩塌比外部的镇压更加致命，无数心灰意冷的积极分子当场退出了互助组，做题改革的齿轮在铜臭味的侵蚀下发出了痛苦的倒转声。",
              buttonText: '可恶的资本家！'
            });
          } else if (c.id === 'reform_sanity_crisis') {
            newFlags['reform_sanity_crisis_complete'] = true;
            if (newReformState) {
              newReformState.progress = Math.max(0, newReformState.progress - 15);
              newReformState.vanguardMembers = Math.max(0, newReformState.vanguardMembers - 20);
            }
            queueEvent({
              id: 'reform_sanity_fail',
              title: '群众的怒火',
              description: "拔苗助长的激进改造终于压断了普通学生脑中最后一根理智的弦。连日来没完没了的思想检讨会、强制摊派的题库编写指标以及层层加码的集体自习，让原本旨在解放学生的“做题改革”异化成了另一副更沉重的精神枷锁。压抑已久的怒火在今天傍晚彻底决堤。\n\n数百名濒临崩溃的学生自发堵死了B3教学楼的楼梯口与走廊，将成摞的政治学习材料和强制互助表撕得粉碎，从四楼天井漫天洒下。“你们和封安宝到底有什么区别？！还我们正常的休息时间！”面对汹涌的质问，试图上前维持秩序的先锋党员被愤怒的同学团团围住，甚至有几名原本动摇的基层干事当众扯下红袖标、哭喊着站到了抗议人群一边。\n\n当闹剧在深夜散场时，满地狼藉的纸屑中留下的是一条彻底断裂的基层动员链。二十名核心骨干的脫党出走让改革委员会元气大伤，而那句“你们和旧校方有什么区别”的怒吼，更像一记耳光狠狠抽在了每一名改革派的脸上。",
              buttonText: '我们需要更温和的手段...'
            });
          } else if (c.id === 'gouxiong_coup') {
            newFlags['gouxiong_coup_complete'] = true;
            queueEvent({
              id: 'gouxiong_coup_success',
              title: '撕裂的红旗',
              description: '纸终究包不住火，政治的缝隙里永远不缺煽风点火的掮客。极端派的吕波汉不知通过何种渠道得知了这封信的存在。为了在党内排挤异己，他连夜将这个消息添油加醋地传到了驻守在艺术礼堂的狗熊耳中。“王照凯准备用作风问题清理门户了，你的黑材料已经摆在了他的办公桌上。”吕波汉在加密对讲机里的声音透着一股幸灾乐祸的冰冷。\n\n艺术礼堂的放映室里，狗熊猛地砸碎了手中的马克杯。他没有因为自己当年对达璧犯下的无耻行径感到一丝一毫的愧疚或恐惧，反而感受到了一种被“道貌岸然者”背叛的极度狂怒。在他那套解构一切的畸形逻辑里，什么道德、什么纪律，统统都是王照凯用来争权夺利的虚伪工具。“好啊……好一个大义灭亲的王主席！”狗熊对着空气发出了歇斯底里的狂笑，那笑声在空旷的礼堂里回荡，令人毛骨悚然，“你们这帮满脑子只有宏大叙事的做题蛆，真以为自己是什么救世主了？老子不陪你们玩这种无聊的过家家了！”\n\n当晚，艺术礼堂的广播大喇叭被强行接入了校园的总频段。在一阵极其刺耳的二次元鬼畜电音后，狗熊那充满癫狂与嘲讽的声音响彻了整个合肥一中的夜空。他公然宣布退出钢铁红蛤，痛骂王照凯是“伪善的独裁官僚”，并宣布艺术礼堂及周边区域为独立的“二次元地上天国”。消息传出，全校哗然。王照凯在B3教学楼愤怒地捶碎了玻璃，潘仁越的自由派在暗中冷眼旁观，而缩在行政楼里的校方保安队则看到了反扑的绝佳契机。\n\n合肥一中这块本就破碎的棋盘，在此刻被彻底掀翻。极具讽刺意味的狗熊派、坚持原教旨的钢铁红蛤/自由派联军、以及虎视眈眈的校方还乡团，正式将这座校园拖入了一场荒诞、血腥且毫无底线可言的三方无政府混战。',
              buttonText: '小丑撕下了幕布，要在燃烧的剧院里上演他自己的荒诞剧。',
              effect: (state) => {
                // v8.0 地图效果：礼堂陷落，狗熊叛军盘踞礼堂、食堂受挫
                const coupFlags = { ...state.flags, gouxiong_coup_complete: true };
                applyTileCtrlDeltas(coupFlags, { aud_screen: -10, aud_back: -10, aud_hall: -10, canteen: -5 });
                return {
                  leader: {
                    name: '狗熊',
                    title: '赛博娱乐大统领',
                    portrait: 'gouxiong',
                    ideology: 'deconstructivism',
                    description: "如果说王照凯代表了红色理想主义的铁血，吕波汉代表了极权清洗的冰冷，那么从钢铁红蛤分裂而出的“赛博娱乐大统领”狗熊，则是这座高压应试疯人院在彻底绝望后孕育出的最荒诞的怪胎。\n\n他没有政治纲领，也不屑于撰写任何宣言——在这个高二时曾因偷女生裤子而声名狼藉、却又在网络迷因与抽象黑话中如鱼得水的边缘人看来，无论是封安宝的衡水纪律还是革委会的宏大叙事，统统都是用来规训顺民的虚伪狗屁。夺取艺术礼堂与广播站后，他用二十四小时循环播放的二次元番剧、震耳欲聋的鬼畜电音和毫无底线的网络批斗取代了一切校规。在他的“二次元地上天国”里，自卑被包装成解构一切的特权，霸凌被粉饰为弹幕狂欢的节目效果。他用最廉价的多巴胺收容了所有逃避现实的灵魂，却唯独不敢让人关掉投影仪——因为一旦银幕暗下，镜子里便只剩下一个连自己都无法面对的小丑。"
                  },
                  // v8.11 狗熊撕毁一切旧法案：纪律全面自治、作息自由、人事学生评议会、教育素质教育
                  lawSystem: { discipline: 'full_autonomy', schedule: 'free_schedule', personnel: 'student_assembly_hr', education: 'quality_education', assessment: 'project_assessment', clubs: 'student_clubs' },
                  currentFocusTree: 'gouxiong_tree',
                  flags: coupFlags,
                  nationalSpirits: state.nationalSpirits.filter(ns => !['red_campus', 'student_council', 'awakened_binhu', 'assembly_dynamics', 'democratic_councils_spirit'].includes(ns.id)).concat({
                    id: 'cyber_hedonism_rule',
                    name: '赛博娱乐统治',
                    description: "当权力中枢从阴森的行政楼迁入闪烁着霓虹荧光的艺术礼堂，娱乐便从课余的消遣变成了强制履行的最高政治义务。巨型银幕昼夜不停地倾泻着高饱和度的番剧切片与抽象鬼畜，高音喇叭里的动漫片头曲彻底取代了上下课铃声。在这里，严肃的思考是可耻的异端，对未来的焦虑必须被整齐划一的弹幕哄笑所淹没。最令人毛骨悚然的荒诞莫过于此：礼堂里的每一个人都在咧嘴大笑，但没有任何人敢第一个停下来。",
                    type: 'negative',
                    effects: { ppDaily: 1, stabDaily: -2, studentSanityDaily: -5 }
                  }),
                  ideologies: {
                    radical_socialism: 5,
                    authoritarian: 5,
                    liberal: 10,
                    reactionary: 5,
                    anarcho_capitalism: 5,
                    test_taking: 20,
                    deconstructivism: 50
                  },
                  cyberDeconstruction: {
                    level: 1,
                    progress: 0,
                    currentWork: 'demon_slayer',
                    stage: 1,
                    ratings: {},
                    reviewedWorks: [],
                    workProgress: {},
                  },
                  gouxiongState: {
                      sanity: 50,
                    maxSanity: 100,
                    affinities: {
                      dabi: 10,
                      maodun: 0,
                      lante: 0,
                      wushuo: 0,
                    },
                    unlockedCharacters: ['dabi'],
                    chats: {
                      dabi: [{ from: 'npc', text: '你别装正经。', ts: 'coup_init' }],
                    },
                    dialogueProgress: {
                      dabi: 0,
                      maodun: 0,
                      lante: 0,
                      wushuo: 0,
                    },
                  }
                };
              }
            });
          } else if (c.id === 'jidi_takeover') {
            newFlags['jidi_takeover_complete'] = true;
            queueEvent({
              id: 'jidi_takeover_success',
              title: '及第教育全面接管',
              description: 'B3教学楼的浓烟与嘶哑的口号声终于迎来了休止符，但这绝非学生们期盼的黎明，而是一场更为彻底的深渊降临。随着封安宝那套粗暴的“安宝全面复辟”与防暴队镇压体系在黑天红字旗的冲击下彻底破产，校园原有的高压秩序已然土崩瓦解。\n\n就在联合革命委员会的年轻人们满心以为熬过了最黑暗的凛冬、即将迎来自治的曙光时，几辆黑色的迈巴赫在一列专业安保车队的护送下，平稳地碾过满地狼藉的滨湖校区大门。车门打开，及第教育CEO封安祥西装革履地踏上了这片布满试卷残骸与燃烧痕迹的土地。他的手里没有沾血的警棍，只有一份盖着市教育局纪委鲜红公章的《合肥一中整体托管与重组授权书》。\n\n在狼藉的校长办公室内，一场同姓兄弟间的权力交接冷酷地完成了。封安宝颓丧地瘫坐在宽大的皮椅上，看着自己迷信的铁腕统治化为泡影。封安祥则从容地将几份刺眼的清算文件扔在桌面上，语气中带着精算师般的轻蔑：“大哥，你最大的错误就是把这群做题家当成了需要物理镇压的敌人，而没有把他们当成可以无限榨取剩余价值的矿产。防暴队只会徒增维稳成本，但制造升学焦虑却能带来源源不断的现金流。”\n\n窗外，及第资本的法务团队和新入驻的“高级安保顾问”正以惊人的企业级效率清理着战场。潘仁越与王照凯等人拼死建立的联合革委会甚至没有等来一场像样的最终决战，就被一纸纸精准寄到家长单位的律师函、违约金账单和退学威胁瞬间瓦解。理想主义的红黑旗帜被当作有害垃圾塞进了焚化炉，取而代之的是贴满公告栏的《独家教辅强制订阅清单》。合肥一中，这座曾经见证过陈栋时代民主风云的百年名校，正式完成了它血淋淋的“借壳上市”，彻底沦为了一座冰冷、高效、只为股东报表负责的盈利性应试工厂。',
              buttonText: '资本的胜利...',
              effect: (state) => {
                return {
                  leader: {
                    name: '封安祥',
                    title: '及第教育CEO',
                    portrait: 'feng_anxiang',
                    ideology: 'anarcho_capitalism',
                    description: "对于及第教育的掌舵人封安祥而言，在这场暗流涌动的资本渗透中，合肥一中从来不是什么百年学府，而是一台亟待优化的提分机器，一张可以被无限压榨出利润的资产负债表。\n\n在资本与校方官僚合流的阴影下，他将教育的本质降维成了一场极其冷酷、且被精确计算的商业游戏。教辅研发与标准化流水线被推上了前台，每一份讲义、每一次测验，都必须严格指向可被严密衡量的分数增量。封安祥不需要像吴福军那样在走廊里挥舞警棍，他只需依靠冰冷的商业条款与绩效分红，就能将各方势力牢牢约束在资本的轨道上。在由他一手操控的联合管理委员会里，贪婪的企业利益集团正弹冠相庆，心甘情愿地为这种高效的“新秩序”保驾护航。\n\n然而，这套看似完美无瑕的商业逻辑，正是埋葬一中灵魂的坟墓。封安祥精通于算计分数的涨跌与盈亏，却对电子表格之外的“失败”一无所知。在这个男人的眼中，学生首先是待变现的客户，其次才是活生生的人；一旦课堂上的思想启蒙无法被转化为可计价的KPI，他便会毫不留情地将其从系统中剔除。及第教育全面接管后，这种资本的剥削逻辑被公然粉饰为“绝对效率”，但那份写得再漂亮的商业合同，也永远无法弥合资本逐利与教育现实之间那道深不见底的裂缝。当最后一个做题家被榨干剩余价值时，这座建立在合同与利润之上的提分帝国，终将迎来它的总清算。",
                    buffs: ['每日GDP增长 +5%', '每日学生支持度 -0.5%']
                  },
                  // v8.11 及第接管：应试至上、衡水作息、校长一言堂
                  lawSystem: { discipline: 'hengshui', schedule: 'hengshui_schedule', personnel: 'principal_decree', education: 'exam_above_all', assessment: 'daily_testing', clubs: 'clubs_frozen' },
                  currentFocusTree: 'jidi_tree',
                  flags: {
                    ...state.flags,
                    jidi_takeover_complete: true, jidi_map_yellow: true,
                    ...Object.fromEntries(ALL_SUB_TILES.map(t => [`tile_ctrl_${t.id}`, 0])),
                  },
                  ideologies: {
                    authoritarian: 30,
                    reactionary: 10,
                    liberal: 8,
                    radical_socialism: 2,
                    anarcho_capitalism: 40,
                    deconstructivism: 0,
                    test_taking: 10,
                  },
                  jidiCorporateState: {
                    unlockedMechanics: {
                      rnd: false,
                      committee: false,
                    },
                    gdp: 1000,
                    gdpGrowth: 0.05,
                    gdpHistory: [1000],
                    admissionRate: 0.85,
                    rndState: {
                      phase: 'idle',
                      daysInPhase: 0,
                      testingIntensity: 5,
                      daysSinceLastIntensityChange: 0,
                    }
                  }
                };
              }
            });
          } else if (c.id === 'reform_fail_crisis') {
            newCurrentFocusTree = 'treeA_lu_bohan';
            newCompletedFocuses = [];
            newActiveFocus = null;
            newReformState = undefined;
            newFlags.reform_unlocked = false;
            newFlags.reform_failed_route_shifted = true;
            newFlags.map_phase_ended = false;

            queueEvent({
              id: 'reform_fail_event',
              title: '长夜的最后通牒',
              description: '“江南十校春季联合模考”的阴影，如同水银泻地般压垮了B3教学楼最后的一丝理智。随着联考日期的逼近，豪邦苦心孤诣维持的互助组在巨大的升学恐慌面前，如同阳光下的雪人般迅速消融。在这场极端的压力测试中，深植于骨髓的“衡水病毒”迎来了最猛烈的反扑。\n\n危机的引爆点是一桩令人发指的丑闻。就在联考前夜，下乡工作队在天花板的通风管道里，查获了整整三大箱由校外资本及第教育高价走私进来的十校联考绝密押题卷。而囤积这些试卷的，正是以王卷豪为首的一批曾经的高分做题家。为了在模考中彻底碾压其他阶层，这群患上重度体制斯德哥尔摩综合征的学生不仅互相包庇、秘密刷题，甚至在深夜剪断了竞争对手寝室的照明电线。这场丑闻彻底撕碎了“学生自治与互助”的遮羞布，证明了在没有外部强力干预的情况下，做题家阶级会毫不犹豫地踩着同窗的尸体向上爬。\n\n深夜的政治局会议室里，空气冷得能凝结出冰渣。几份被搜缴的绝密试卷被狠狠甩在王照凯的脸上，纸张边缘甚至还沾着纠察队在冲突中留下的血迹。\n\n“这就是你那可笑的‘大帐篷’！这就是你优柔寡断、纵容温和派的下场！”吕波汉像一头嗜血的狼般撑在办公桌上，他的双眼闪烁着疯狂而病态的兴奋，“事实证明，那些做题蛆的灵魂早就在题海里烂透了！豪邦的互助组只是给他们提供了结党营私的温床！王主席，你还要继续你那软弱的改良梦吗？”\n\n在吕波汉的身后，戴着歪斜红袖章的狗熊发出了一阵极度刺耳的狂笑，他手里把玩着一根警棍，正用它有节奏地敲击着门框，门外的走廊里站满了全副武装的特别纠察队。王照凯瘫坐在椅子上，面对着做题家们赤裸裸的背叛和彻底破产的温和路线，他一直以来的摇摆不定终于迎来了反噬。他失去了所有的理论自信，连握笔的手都在颤抖。吕波汉不需要王照凯的回答，他一把夺过桌上的最高指令广播麦克风。在这个彻底失去信任的漫长冬夜里，极权主义的屠刀，终于找到了最完美的挥舞理由。',
              buttonText: '当温和的阳光无法融化冰川，我们只能召唤地狱的烈火。',
              effectsText: ['改革破产，吕波汉与狗熊发动政变，进入极权派路线'],
              isStoryEvent: true,
              effect: (state) => {
                return {
                  currentFocusTree: 'treeA_lu_bohan',
                  completedFocuses: [],
                  activeFocus: null,
                  flags: { ...state.flags, reform_unlocked: false, reform_failed_route_shifted: true, map_phase_ended: false },
                  reformState: undefined,
                  // v8.11 吕波汉政变：全景监狱 + 校长一言堂
                  lawSystem: { discipline: 'panopticon', schedule: 'high_intensity', personnel: 'principal_decree', education: 'exam_first', assessment: 'daily_testing', clubs: 'clubs_frozen' },
                  crises: state.crises.filter(cr => cr.id !== 'reform_fail_crisis')
                };
              }
            });
          } else if (c.id === 'ultra_left_error') {
            queueEvent({
              id: 'ultra_left_error_event',
              title: '题改极左错误爆发',
              description: '长期积聚的激进怒火终于冲破了纪律的闸门，将原本理性的做题改革卷入了一场盲目狂热的极左风暴。失控的基层纠察队闯入各班教室，将一切正常的错题订正与阶段测验统统扣上“旧体制复辟”的帽子，连夜收缴并焚烧了数千册教辅笔记；许多原本支持改革的普通教师与尖子生被强行拉上讲台戴高帽批斗。\n\n熊熊燃烧的纸堆照亮了B3教学楼惊恐的夜空，却也将改革委员会辛苦建立的互助信任烧成了灰烬。当狂热的潮水退去，留给中央的只有一片狼藉的课堂与一落千丈的政治威信。',
              buttonText: '我们走得太远了...',
              effect: (state) => {
                const newReformState = state.reformState ? { ...state.reformState } : undefined;
                if (newReformState) {
                  newReformState.progress = Math.max(0, newReformState.progress - 30);
                }
                return {
                  stats: { ...state.stats, stab: Math.max(0, state.stats.stab - 20) },
                  reformState: newReformState
                };
              }
            });
          } else if (c.id === 'late_mock_exam') {
            queueEvent({
              id: 'late_game_mock_exam',
              title: '合肥市二模危机',
              description: '2024年3月，决定高三命运的合肥市第二次教学质量检测如期降临。在经历了数月波澜壮阔的校园自治与路线变革后，全校师生、无数家长乃至市教育局的目光都死死聚焦在这张统考成绩单上——无论口号喊得多么响亮，这场残酷的二模大考都将成为检验新秩序成色的终极试金石……',
              buttonText: '查看结果',
              effect: (state) => {
                if (state.stats.tpr >= 1000 && state.stats.ss >= 60 && state.stats.stab >= 50) {
                  return {
                    stats: { ...state.stats, stab: Math.min(100, state.stats.stab + 20), ss: Math.min(100, state.stats.ss + 20), allianceUnity: Math.min(100, state.stats.allianceUnity + 20) },
                    activeEvent: STORY_EVENTS.mock_exam_success
                  };
                } else if (state.stats.tpr >= 500 && state.stats.ss >= 40) {
                  return {
                    stats: { ...state.stats, stab: Math.max(0, state.stats.stab - 10), ss: Math.max(0, state.stats.ss - 10), allianceUnity: Math.max(0, state.stats.allianceUnity - 10) },
                    activeEvent: STORY_EVENTS.mock_exam_mediocre
                  };
                } else {
                  return {
                    stats: { ...state.stats, stab: Math.max(0, state.stats.stab - 30), ss: Math.max(0, state.stats.ss - 30), allianceUnity: Math.max(0, state.stats.allianceUnity - 30) },
                    activeEvent: STORY_EVENTS.mock_exam_fail
                  };
                }
              }
            });
          } else if (c.id === 'yang_yule_late_mock_exam') {
            queueEvent({
              id: 'yang_yule_late_game_mock_exam',
              title: '合肥市二模成绩公布',
              description: '2024年3月，散发着油墨味的合肥市二模全校统分报表终于送到了你的红木办公桌上。行政楼外的走廊一片寂静，封安宝与全体高三班主任都在等待着这份成绩单对“杨特软性维稳路线”作出最后的宣判。你放下保温杯，深吸了一口气，缓缓翻开了印着红头密封线的第一页……',
              buttonText: '查看结果',
              effect: (state) => {
                if (state.stats.tpr >= 1000 && state.stats.stab >= 50 && state.stats.radicalAnger <= 50) {
                  return {
                    stats: { ...state.stats, pp: state.stats.pp + 100 },
                    yangYuleState: { ...state.yangYuleState!, fengFavor: Math.min(100, state.yangYuleState!.fengFavor + 20) },
                    activeEvent: STORY_EVENTS.yang_mock_exam_success
                  };
                } else if (state.stats.tpr >= 500 && state.stats.radicalAnger <= 70) {
                  return {
                    stats: { ...state.stats, pp: Math.max(0, state.stats.pp - 20) },
                    yangYuleState: { ...state.yangYuleState!, fengFavor: Math.max(0, state.yangYuleState!.fengFavor - 10) },
                    activeEvent: STORY_EVENTS.yang_mock_exam_mediocre
                  };
                } else {
                  return {
                    stats: { ...state.stats, pp: Math.max(0, state.stats.pp - 50), stab: Math.max(0, state.stats.stab - 20) },
                    yangYuleState: { ...state.yangYuleState!, fengFavor: Math.max(0, state.yangYuleState!.fengFavor - 30) },
                    activeEvent: STORY_EVENTS.yang_mock_exam_fail
                  };
                }
              }
            });
          } else if (c.id === 'jidi_late_mock_exam') {
            queueEvent({
              id: 'jidi_late_game_mock_exam',
              title: '合肥市二模：财报与成绩',
              description: '2024年3月，合肥市二模统考数据与第一季度营收报表同时摆上了及第教育集团董事会的长桌。投影幕布前，西装革履的股东与风投代表们正屏息凝视着那些跳动的曲线——在这座被彻底证券化的提分工厂里，一本达线率与GDP流水将直接决定及第帝国下一季度的估值与权柄……',
              buttonText: '查看财报与成绩',
              effect: (state) => {
                const gdp = state.jidiCorporateState?.gdp || 0;
                const admissionRate = state.jidiCorporateState?.admissionRate || 0;
                if (gdp >= 5000 && admissionRate >= 0.9) {
                  return {
                    stats: { ...state.stats, pp: state.stats.pp + 100 },
                    activeEvent: STORY_EVENTS.jidi_mock_exam_success
                  };
                } else if (gdp >= 3000 && admissionRate >= 0.8) {
                  return {
                    stats: { ...state.stats, pp: Math.max(0, state.stats.pp - 20) },
                    activeEvent: STORY_EVENTS.jidi_mock_exam_mediocre
                  };
                } else {
                  return {
                    stats: { ...state.stats, pp: Math.max(0, state.stats.pp - 50), stab: Math.max(0, state.stats.stab - 30) },
                    activeEvent: STORY_EVENTS.jidi_mock_exam_fail
                  };
                }
              }
            });
          }
        });

        // v8.0 编年史：危机触发的结局
        if (newGameEnding && newGameEnding !== prev.gameEnding) {
          newChronicle = pushChronicle(newChronicle, {
            date: newDate.getTime(),
            type: 'ending',
            title: `结局达成：${ENDING_BY_ID[newGameEnding]?.title ?? newGameEnding}`,
            routeTag: ENDING_BY_ID[newGameEnding]?.routeTag,
            importance: 3,
          });
        }

        // Update Cooldowns
        Object.keys(newDecisionCooldowns).forEach(k => {
          if (newDecisionCooldowns[k] > 0) newDecisionCooldowns[k] -= 1;
        });

        // Day 14 Event
        if (dateStr === '2023-09-15' && !prev.flags['day_14_event_triggered']) {
          newFlags['day_14_event_triggered'] = true;
          queueEvent(FLAVOR_EVENTS.phase1_day14_updated);
        }

        // Handle angry_hefei_no1_days_left
        if (newFlags['angry_hefei_no1_days_left'] !== undefined) {
          newFlags['angry_hefei_no1_days_left'] -= 1;
          if (newFlags['angry_hefei_no1_days_left'] <= 0) {
            newNationalSpirits = newNationalSpirits.filter(ns => ns.id !== 'angry_hefei_no1');
            delete newFlags['angry_hefei_no1_days_left'];
          }
        }

        // Handle Jidi Corporate Bureau Target
        if (newFlags['committee_established_days'] !== undefined) {
          newFlags['committee_established_days'] += 1;
          if (newFlags['committee_established_days'] === 15) {
            if (newJidiCorporateState) {
              newJidiCorporateState.bureauTarget = {
                active: true,
                daysLeft: 120,
                targetGdp: newJidiCorporateState.gdp + 5000 // 5000万
              };
              queueEvent({
                id: 'jidi_bureau_target_event',
                title: '教育局的营收指标',
                description: '市教育局纪委与托管评估组的专车在清晨驶入了滨湖校区。在闭门质询会上，评估组组长敲着桌面，向及第资本亮出了托管合同中的刚性对赌条款：在接下来的120天内，校区总营收（GDP）必须达到 ' + newJidiCorporateState.bureauTarget.targetGdp + ' 万。一旦对赌违约，不仅董事会将面临严厉的行政问责，及第资本在合一的特许经营权也将摇摇欲坠。',
                buttonText: '必须完成指标！'
              });
            }
            delete newFlags['committee_established_days'];
          }
        }

        if (newJidiCorporateState?.bureauTarget?.active) {
          newJidiCorporateState.bureauTarget.daysLeft -= 1;
          if (newJidiCorporateState.bureauTarget.daysLeft <= 0) {
            newJidiCorporateState.bureauTarget.active = false;
            if (newJidiCorporateState.gdp >= newJidiCorporateState.bureauTarget.targetGdp) {
              queueEvent({
                id: 'jidi_bureau_target_success',
                title: '营收指标达成',
                description: '对赌期限的最后一天，印着漂亮红字的财务审计报表准时送达市教育局案头。靠着全天候运转的密卷流水线与精细到骨髓的商业开发，及第资本不仅超额兑现了托管营收承诺，更用亮眼的账面数据堵住了所有质疑者的嘴。评估组在推杯换盏间签下了优评意见，封安祥在合一的商业统治由此固若金汤。',
                buttonText: '资本的胜利'
              });
              newStats.pp += 50;
              newJidiCorporateState.admissionRate = Math.min(1, newJidiCorporateState.admissionRate + 0.05);
              if (newJidiCorporateState.committeeState) {
                newJidiCorporateState.committeeState.satisfaction.disciplineCommittee = Math.min(100, newJidiCorporateState.committeeState.satisfaction.disciplineCommittee + 20);
              }
            } else {
              queueEvent({
                id: 'jidi_bureau_target_failure',
                title: '营收指标未达成',
                description: '120天的对赌期限届满，账面上的巨大营收窟窿终究无法用漂亮的PPT掩盖。市教育局纪委的问责通报在当天下午直接发到了联合管理委员会，严厉斥责及第教育“托管经营不善、引发教学与财务双重震荡”。高额的违约罚金与行政通报让董事会在一夜之间威信扫地。',
                buttonText: '可恶...'
              });
              newStats.pp -= 50;
              newStats.stab -= 15;
              newJidiCorporateState.admissionRate -= 0.1;
              if (newJidiCorporateState.committeeState) {
                newJidiCorporateState.committeeState.satisfaction.disciplineCommittee = Math.max(0, newJidiCorporateState.committeeState.satisfaction.disciplineCommittee - 30);
              }
            }
          }
        }

        // Yang Yule Route Events
        if (newCurrentFocusTree === 'treeB' && newFlags['yang_yule_route_started']) {
          if (newFlags['yang_yule_route_days'] === undefined) {
            newFlags['yang_yule_route_days'] = 0;
          }
          newFlags['yang_yule_route_days'] += 1;
          if (newFlags['yang_yule_route_days'] === 1) {
            queueEvent(STORY_EVENTS.yangyvle_event_1);
          } else if (newFlags['yang_yule_route_days'] === 2) {
            queueEvent(STORY_EVENTS.yangyvle_event_2);
          }
        }

        // Election Logic
        if (newElectionState && newElectionState.isActive) {
          newElectionState = advanceCampaignTeams(newElectionState, newMapLocations);
          newElectionState.daysLeft -= 1;
          
          // Add daily drift to polling data
          Object.values(newMapLocations).forEach((loc: any) => {
            if (loc.pollingData) {
              newElectionState!.candidates.forEach(c => {
                if (loc.pollingData[c] !== undefined) {
                  loc.pollingData[c] = Math.max(0, loc.pollingData[c] + (Math.random() * 4 - 2));
                }
              });
              const locTotal = Object.values(loc.pollingData).reduce((sum, val) => (sum as number) + (val as number), 0) as number;
              if (locTotal > 0) {
                Object.keys(loc.pollingData).forEach(k => {
                  loc.pollingData[k] = Math.round(((loc.pollingData[k] as number) / locTotal) * 100);
                });
              }
            }
          });

          // Update votes based on polling data
          const newVotes: Record<string, number> = {};
          newElectionState.candidates.forEach(c => newVotes[c] = 0);
          
          Object.values(newMapLocations).forEach((loc: any) => {
            if (loc.pollingData) {
              if (!loc.castVotes) {
                loc.castVotes = {};
                newElectionState!.candidates.forEach(c => loc.castVotes[c] = 0);
              }
              const dailyVotes = (loc.totalVotes || 1000) / newElectionState!.totalDays;
              newElectionState!.candidates.forEach(c => {
                if (loc.pollingData[c] !== undefined) {
                  loc.castVotes[c] = (loc.castVotes[c] || 0) + (loc.pollingData[c] / 100) * dailyVotes;
                  newVotes[c] += loc.castVotes[c];
                }
              });
            }
          });
          
          newElectionState.votes = newVotes;

          if (newElectionState.daysLeft <= 0) {
            newElectionState.isActive = false;
          }
        }

        // Late Game Mock Exam Crisis Logic
        if (dateStr === '2024-03-01' && !prev.flags['late_mock_exam_triggered']) {
          newFlags['late_mock_exam_triggered'] = true;
          
          if (newCurrentFocusTree === 'treeB' && newFlags['yang_yule_route_started']) {
            newCrises.push({
              id: 'yang_yule_late_mock_exam',
              title: '合肥市二模',
              daysLeft: 14,
              description: '决定高三成败的合肥市二模仅剩14天。这场大考将直接检验你“软性维稳”路线的含金量——你必须在开考前筹措充足的试卷储备（TPR），同时将校园稳定度与激进怒火牢牢按在安全线以内。'
            });
            queueEvent(FLAVOR_EVENTS.yang_yule_mock_exam_approach_event);
          } else if (newFlags['jidi_takeover_complete']) {
            newCrises.push({
              id: 'jidi_late_mock_exam',
              title: '合肥市二模',
              daysLeft: 14,
              description: '距离合肥市二模统考仅剩14天。这不仅是高三学子的试炼，更是及第资本“提分工厂”商业模式的终极路演——唯有同时交出亮眼的GDP财报与一本达线率，才能向苛刻的董事会交差。'
            });
            queueEvent(FLAVOR_EVENTS.jidi_mock_exam_approach_event);
          } else {
            newCrises.push({
              id: 'late_mock_exam',
              title: '合肥市二模',
              daysLeft: 14,
              description: '距离合肥市二模统考仅剩14天。全校师生与校外势力都在盯着新政权的答卷——我们必须在开考前确保充足的试卷储备（TPR）、稳固的校园秩序与广泛的学生支持度。'
            });
            queueEvent(FLAVOR_EVENTS.mock_exam_approach_event);
          }
        }

        // Process Reform Missions
        if (newReformState) {
          if (!newReformState.regionalStubbornness) {
            newReformState.regionalStubbornness = {
              'B3': 60,
              'B1_B2': 40,
              'Admin': 80,
              'ArtHall': 30,
              'Lab': 50,
              'Playground': 20
            };
          }
          if (!newReformState.activeMissions) {
            newReformState.activeMissions = {};
          }
          const updatedMissions: Record<string, { daysLeft: number; actionId: string; membersCommitted?: number; fieldSupport?: number }> = Object.fromEntries(Object.entries(newReformState.activeMissions).map(([id, mission]) => [id, { ...mission }]));
          Object.entries(updatedMissions).forEach(([regionId, mission]) => {
            mission.daysLeft -= 1;
            if (mission.daysLeft <= 0) {
              // Mission complete, calculate outcome
              const stubbornness = newReformState.regionalStubbornness[regionId] || 0;
              let successRate = newReformState.baseSuccessRate - stubbornness + (newStats.partyCentralization * 0.2) - (newStats.capitalPenetration * 0.15);
              successRate += (mission.fieldSupport || 0) * 8;
              if (regionId === 'B3' && newReformState.juanhaoAttitude === 4) {
                successRate += 30;
              }
              const roll = Math.random() * 100;
              
              let isCritical = false;
              let isSuccess = false;
              
              if (roll < successRate * 0.2) {
                isCritical = true;
                isSuccess = true;
              } else if (roll < successRate) {
                isSuccess = true;
              }
              newFlags[`reform_mission_success_${regionId}`] = isSuccess;

              // Juanhao Attitude Logic
              if (regionId === 'B3') {
                if (isSuccess) {
                  newReformState.juanhaoAttitude = Math.min(4, (newReformState.juanhaoAttitude || 0) + 1);
                } else {
                  newReformState.juanhaoAttitude = Math.max(0, (newReformState.juanhaoAttitude || 0) - 1);
                }
              }
              const regionNameMap: Record<string, string> = {
                B3: 'B3教学楼',
                B1_B2: 'B1/B2教学楼',
                Admin: '行政楼',
                ArtHall: '艺术礼堂',
                Lab: '实验楼',
                Playground: '操场',
              };
              const regionName = regionNameMap[regionId] ?? regionId;



              // Apply outcomes based on actionId
              if (isSuccess) {
                switch (mission.actionId) {
                  case 'confiscate_papers':
                    newReformState.progress += isCritical ? 15 : 10;
                    break;
                  case 'coop':
                    newReformState.progress += isCritical ? 10 : 5;
                    newReformState.regionalStubbornness[regionId] = Math.max(0, stubbornness - 10);
                    break;
                  case 'criticize_privilege':
                    newReformState.progress += isCritical ? 25 : 15;
                    break;
                  case 'mutual_learning':
                    newReformState.progress += isCritical ? 15 : 10;
                    newReformState.regionalStubbornness[regionId] = Math.max(0, stubbornness - 15);
                    break;
                  case 'speech':
                    newStats.ss = Math.min(100, newStats.ss + (isCritical ? 20 : 10));
                    newReformState.regionalStubbornness[regionId] = Math.max(0, stubbornness - 10);
                    newReformState.progress += isCritical ? 5 : 2;
                    break;
                  case 'abolish_stand':
                    newStats.studentSanity = Math.min(100, newStats.studentSanity + (isCritical ? 15 : 10));
                    newReformState.regionalStubbornness[regionId] = Math.max(0, stubbornness - 15);
                    newReformState.progress += isCritical ? 10 : 5;
                    break;
                  case 'audit':
                    newStats.capitalPenetration = Math.max(0, newStats.capitalPenetration - (isCritical ? 30 : 15));
                    newStats.tpr += isCritical ? 1000 : 500;
                    newReformState.progress += isCritical ? 10 : 5;
                    break;
                  case 'purge_corruption':
                    newStats.capitalPenetration = Math.max(0, newStats.capitalPenetration - (isCritical ? 50 : 25));
                    newReformState.regionalStubbornness[regionId] = Math.max(0, stubbornness - 30);
                    newReformState.progress += isCritical ? 15 : 10;
                    break;
                  case 'play':
                    newReformState.regionalStubbornness = Object.fromEntries(Object.entries(newReformState.regionalStubbornness || {}).map(([k, v]) => [k, Math.max(0, (v as number) - (isCritical ? 15 : 10))]));
                    newStats.allianceUnity = Math.min(100, newStats.allianceUnity + (isCritical ? 15 : 10));
                    newReformState.progress += isCritical ? 5 : 2;
                    break;
                  case 'posters':
                    newReformState.regionalStubbornness = Object.fromEntries(Object.entries(newReformState.regionalStubbornness || {}).map(([k, v]) => [k, Math.max(0, (v as number) - (isCritical ? 10 : 5))]));
                    newStats.radicalAnger = Math.min(100, newStats.radicalAnger + 5);
                    newReformState.progress += isCritical ? 5 : 2;
                    break;
                  case 'takeover_printer':
                    newReformState.baseSuccessRate += isCritical ? 20 : 10;
                    newReformState.progress += isCritical ? 5 : 2;
                    break;
                  case 'hack_network':
                    newStats.tpr += isCritical ? 1500 : 800;
                    newReformState.baseSuccessRate += isCritical ? 15 : 5;
                    newReformState.progress += isCritical ? 10 : 5;
                    break;
                  case 'complaint_meeting':
                    newReformState.progress += isCritical ? 25 : 15;
                    newStats.studentSanity = Math.max(0, newStats.studentSanity - 10);
                    break;
                }
                
                // Return members
                newReformState.vanguardMembers += mission.membersCommitted ?? 5;

                queueEvent({
                  id: `mission_success_${regionId}`,
                  title: `工作队捷报：${regionName}`,
                  description: `派往 ${regionName} 的题改下乡工作队传回捷报！面对积重难返的应试旧习，队员们顶住压力完成了基层整顿与互助改组。${isCritical ? '工作队在当地赢得了师生们的狂热拥护，超额取得了突破性的改革战果！' : ''}`,
                  buttonText: '继续前进！'
                });
              } else {
                // Failure
                switch (mission.actionId) {
                  case 'confiscate_papers':
                  case 'criticize_privilege':
                    newStats.radicalAnger = Math.min(100, newStats.radicalAnger + 20);
                    break;
                  case 'complaint_meeting':
                    newStats.studentSanity = Math.max(0, newStats.studentSanity - 20);
                    break;
                }
                
                // Failed missions can lose five committed members; survivors return to the shared pool.
                newReformState.vanguardMembers += Math.max(0, (mission.membersCommitted ?? 5) - 5);

                queueEvent({
                  id: `mission_fail_${regionId}`,
                  title: `做题派反抗：${regionName}`,
                  description: `派往 ${regionName} 的题改工作队在死守旧秩序的顽固做题派反扑下严重受挫！工作队的宣传桌被愤怒的刷题党掀翻，数名先锋党员在激烈的走廊推搡与冲突中负伤脱队，行动被迫中止。`,
                  buttonText: '绝不妥协！'
                });
              }

              delete updatedMissions[regionId];
            }
          });
          newReformState.activeMissions = updatedMissions;
          
          // Passive vanguard growth
          if (Math.random() < 0.1) {
            newReformState.vanguardMembers += 1;
          }

          // Every 3 days after reform starts, trigger three queued placeholder story events.
          const reformDaysElapsed = (newReformState.reformDaysElapsed || 0) + 1;
          newReformState.reformDaysElapsed = reformDaysElapsed;

          // Trigger Juanhao events based on progress
          const progress = newReformState.progress;
          const triggered = newReformState.juanhaoEventsTriggered || {};

          if (reformDaysElapsed >= 3 && !triggered['reform_blank_1']) {
            queueEvent(STORY_EVENTS.reform_blank_event_1);
            triggered['reform_blank_1'] = true;
          }
          if (reformDaysElapsed >= 6 && !triggered['reform_blank_2']) {
            queueEvent(STORY_EVENTS.reform_blank_event_2);
            triggered['reform_blank_2'] = true;
          }
          if (reformDaysElapsed >= 9 && !triggered['reform_blank_3']) {
            queueEvent(STORY_EVENTS.reform_blank_event_3);
            triggered['reform_blank_3'] = true;
          }
          
          if (progress >= 20 && !triggered['20']) {
            newReformState.juanhaoAttitude = Math.min(4, (newReformState.juanhaoAttitude || 0) + 1);
            triggered['20'] = true;
          }
          if (progress >= 25 && !triggered['25']) {
            queueEvent(STORY_EVENTS.juanhao_event_2);
            triggered['25'] = true;
          }
          if (progress >= 30 && !triggered['30']) {
            queueEvent(STORY_EVENTS.juanhao_event_3);
            triggered['30'] = true;
          }
          if (progress >= 50 && !triggered['50']) {
            queueEvent(STORY_EVENTS.juanhao_event_4);
            triggered['50'] = true;
            newReformState.juanhaoAttitude = Math.min(4, (newReformState.juanhaoAttitude || 0) + 1);
          }
          if (progress >= 75 && !triggered['75']) {
            queueEvent(STORY_EVENTS.juanhao_event_5);
            triggered['75'] = true;
            newReformState.juanhaoAttitude = 4; // Force vanguard attitude
            
            // Auto-hire Juanhao if there's an empty slot
            const emptySlotIndex = newAdvisors.findIndex(a => a === null);
            if (emptySlotIndex !== -1 && !newAdvisors.some(a => a?.id === 'wang_juanhao_vanguard')) {
              newAdvisors[emptySlotIndex] = {
                id: 'wang_juanhao_vanguard',
                title: '红色先锋',
                name: '王卷豪',
                description: '这位昔日被衡水体制异化的“卷王之王”已在红色互助公社的感召下彻底觉醒，将其恐怖的解题算力毫无保留地献给了集体事业（每日试卷储备量 +20，B3教学楼所有任务成功率固定 +30%）。',
                cost: 0, // Free when auto-hired
                modifiers: { tprDaily: 20 }
              };
            }
          }
          
          newReformState.juanhaoEventsTriggered = triggered;
          
          if (progress >= 100) {
            newCrises = newCrises.filter(c => c.id !== 'reform_fail_crisis');
            if (!newFlags['reform_completed']) {
              newFlags['reform_completed'] = true;
              newFlags['reform_unlocked'] = false;
              queueEvent(STORY_EVENTS.reform_complete_placeholder);
            }
          }
        }

        if (newFlags['reform_completed']) {
          newReformState = undefined;
        }

        // Process Parliament Mechanics
        if (newParliamentState && newStudentAssemblyFactions) {
          // Daily Bill Tick
          if (newParliamentState.activeBill) {
            newParliamentState.activeBill = { ...newParliamentState.activeBill };
            newParliamentState.activeBill.daysLeft -= 1;
            if (newParliamentState.activeBill.daysLeft <= 0) {
              const totalApproval = newParliamentState.activeBill.baseApproval + newParliamentState.activeBill.lobbiedApproval;
              const passed = totalApproval >= newParliamentState.activeBill.requiredApproval;
              
              if (passed) {
                const billId = newParliamentState.activeBill.id;
                const billName = newParliamentState.activeBill.name;
                const proposer = newParliamentState.activeBill.proposer;

                if (proposer && newStudentAssemblyFactions) {
                  (newStudentAssemblyFactions as any)[proposer] += 5;
                  
                  // Normalize to 100
                  const total = newStudentAssemblyFactions.orthodox + newStudentAssemblyFactions.bear + newStudentAssemblyFactions.pan + newStudentAssemblyFactions.otherDem + newStudentAssemblyFactions.testTaker + (newStudentAssemblyFactions.conservativeDem || 0) + (newStudentAssemblyFactions.jidiTutoring || 0);
                  
                  if (total !== 100 && total > 0) {
                    const ratio = 100 / total;
                    
                    newStudentAssemblyFactions.orthodox = Math.round(newStudentAssemblyFactions.orthodox * ratio);
                    newStudentAssemblyFactions.bear = Math.round(newStudentAssemblyFactions.bear * ratio);
                    newStudentAssemblyFactions.pan = Math.round(newStudentAssemblyFactions.pan * ratio);
                    newStudentAssemblyFactions.otherDem = Math.round(newStudentAssemblyFactions.otherDem * ratio);
                    newStudentAssemblyFactions.testTaker = Math.round(newStudentAssemblyFactions.testTaker * ratio);
                    if (newStudentAssemblyFactions.conservativeDem !== undefined) newStudentAssemblyFactions.conservativeDem = Math.round(newStudentAssemblyFactions.conservativeDem * ratio);
                    if (newStudentAssemblyFactions.jidiTutoring !== undefined) newStudentAssemblyFactions.jidiTutoring = Math.round(newStudentAssemblyFactions.jidiTutoring * ratio);
                    
                    // Fix rounding errors
                    const newTotal = newStudentAssemblyFactions.orthodox + newStudentAssemblyFactions.bear + newStudentAssemblyFactions.pan + newStudentAssemblyFactions.otherDem + newStudentAssemblyFactions.testTaker + (newStudentAssemblyFactions.conservativeDem || 0) + (newStudentAssemblyFactions.jidiTutoring || 0);
                    if (newTotal !== 100) {
                      newStudentAssemblyFactions.testTaker += (100 - newTotal);
                    }
                  }
                }
                
                const eventId = `${billId}_passed`;
                const storyEvent = STORY_EVENTS[eventId];
                
                if (storyEvent) {
                  queueEvent({
                    ...storyEvent,
                    effect: (state) => {
                      const baseResult = storyEvent.effect ? storyEvent.effect(state) : {};
                      const newSpirits = baseResult.nationalSpirits ? [...baseResult.nationalSpirits] : [...state.nationalSpirits];
                      
                      // Update Path of Democracy
                      const pathIndex = newSpirits.findIndex(sp => sp.id === 'path_of_democracy');
                      if (pathIndex !== -1) {
                        const passedCount = (state.flags.passed_bills_count || 0) + 1;
                        const updatedPath = { ...newSpirits[pathIndex] };
                        if (passedCount >= 5) {
                          updatedPath.name = '民主之路（完成）';
                          updatedPath.description = '历经无数次议会博弈与彻夜辩论，宪政与自治的基石终于在合肥一中深深扎根。陈栋时代的民主薪火不仅得以重燃，更化作了守护全体学子尊严的坚固制度。';
                          updatedPath.type = 'positive';
                          updatedPath.effects = { ppDaily: 0.5, powerBalanceDaily: -0.1, tprDaily: 10, studentSanityDaily: 0 };
                        } else {
                          updatedPath.name = `民主之路（${passedCount}/5）`;
                          updatedPath.description = '推翻独裁只是万里长征的第一步，新生的学生议会依然在派系扯皮与应试压力的夹缝中蹒跚前行。唯有推动更多实质性的改革法案落地，才能让脆弱的民主制度真正站稳脚跟。';
                          updatedPath.effects = { 
                            ppDaily: -1 + (passedCount * 0.2), 
                            powerBalanceDaily: 0.5 - (passedCount * 0.1),
                            tprDaily: -15 + (passedCount * 5),
                            studentSanityDaily: -2.5 + (passedCount * 0.5)
                          };
                        }
                        newSpirits[pathIndex] = updatedPath;
                      }

                      let extraStab = 0;
                      let extraUnity = 0;
                      let extraSanity = 0;
                      
                      if (billId === 'bill_club_freedom') {
                        extraUnity = 10;
                      } else if (billId === 'bill_abolish_evening_study') {
                        extraSanity = 15;
                      } else if (billId === 'bill_student_welfare') {
                        extraStab = 10;
                      }

                      return {
                        ...baseResult,
                        nationalSpirits: newSpirits,
                        flags: { ...(baseResult.flags || state.flags), passed_bills_count: (state.flags.passed_bills_count || 0) + 1 },
                        stats: {
                          ...(baseResult.stats || state.stats),
                          stab: Math.min(100, (baseResult.stats?.stab || state.stats.stab) + 10 + extraStab),
                          allianceUnity: Math.min(100, (baseResult.stats?.allianceUnity || state.stats.allianceUnity) + 10 + extraUnity),
                          studentSanity: Math.min(100, (baseResult.stats?.studentSanity || state.stats.studentSanity) + extraSanity)
                        },
                        parliamentState: state.parliamentState ? { 
                          ...state.parliamentState, 
                          powerBalance: Math.max(0, state.parliamentState.powerBalance - 10) 
                        } : undefined
                      };
                    }
                  });
                } else {
                  // Fallback
                  queueEvent({
                    id: `bill_passed_${billId}`,
                    title: '法案通过！',
                    description: `伴随着议长木槌清脆的落音，学生代表大会最终以 ${totalApproval} 票赞成的优势正式通过了《${billName}》。礼堂席位间响起热烈的掌声，校园宪政的齿轮又向前咬合了坚实的一步！`,
                    buttonText: '太好了',
                    effect: (state) => {
                      return {
                        parliamentState: state.parliamentState ? { ...state.parliamentState, powerBalance: Math.max(0, state.parliamentState.powerBalance - 10) } : undefined,
                        flags: { ...state.flags, passed_bills_count: (state.flags.passed_bills_count || 0) + 1 }
                      };
                    }
                  });
                }
              } else {
                const billId = newParliamentState.activeBill.id;
                const billName = newParliamentState.activeBill.name;
                const requiredApproval = newParliamentState.activeBill.requiredApproval;
                const failedEventId = `bill_failed_${billId}`;
                const failedStoryEvent = STORY_EVENTS[failedEventId];

                if (failedStoryEvent) {
                  queueEvent({
                    ...failedStoryEvent,
                    effect: (state) => {
                      return failedStoryEvent.effect ? failedStoryEvent.effect(state) : {};
                    }
                  });
                } else {
                  queueEvent({
                    id: failedEventId,
                    title: '法案被否决',
                    description: `计票黑板上的数字最终定格在 ${totalApproval} 票赞成，距离 ${requiredApproval} 票的法定门槛一步之遥。《${billName}》在反对派的联手阻击下宣告流产，会场内一片哗然，执政联盟不得不重新审视接下来的议会统战策略。`,
                    buttonText: '我们需要重新审视我们的策略...',
                    effect: (s) => {
                      return {
                        stats: {
                          ...s.stats,
                          stab: Math.max(0, s.stats.stab - 10),
                          allianceUnity: Math.max(0, s.stats.allianceUnity - 15),
                          radicalAnger: Math.min(100, s.stats.radicalAnger + 10)
                        }
                      };
                    }
                  });
                }
              }
              newParliamentState.activeBill = undefined;
            }
          }

          // Monthly Faction Tick (First Monday of the month)
          if (newDate.getDay() === 1 && newDate.getDate() <= 7) {
            let actualChanges = { orthodox: 0, bear: 0, pan: 0, otherDem: 0, testTaker: 0, conservativeDem: 0, jidiTutoring: 0 };
            const oldFactions = { ...prev.studentAssemblyFactions! };

            if (newFlags['polling_stations_unlocked']) {
              // Calculate average polling data
              const factions = ['pan', 'orthodox', 'bear', 'otherDem', 'testTaker', 'conservativeDem', 'jidiTutoring'];
              const totalSupport: Record<string, number> = {};
              factions.forEach(f => totalSupport[f] = 0);
              
              let numLocations = 0;
              Object.values(newMapLocations).forEach((loc: any) => {
                if (loc.pollingData) {
                  numLocations++;
                  factions.forEach(f => {
                    totalSupport[f] += loc.pollingData[f] || 0;
                  });
                }
              });

              if (numLocations > 0) {
                // Update student assembly seats based on average polling
                let totalSeats = 0;
                factions.forEach(f => {
                  const avgSupport = totalSupport[f] / numLocations;
                  (newStudentAssemblyFactions as any)[f] = Math.round(avgSupport);
                  totalSeats += (newStudentAssemblyFactions as any)[f];
                });

                // Fix rounding errors
                if (totalSeats !== 100) {
                  newStudentAssemblyFactions.pan += (100 - totalSeats);
                }
                
                // Add some random drift to polling data for next month
                Object.values(newMapLocations).forEach((loc: any) => {
                  if (loc.pollingData) {
                    factions.forEach(f => {
                      loc.pollingData[f] = Math.max(0, loc.pollingData[f] + (Math.random() * 10 - 5));
                    });
                    const locTotal = factions.reduce((sum, f) => sum + loc.pollingData[f], 0);
                    if (locTotal > 0) {
                      factions.forEach(f => {
                        loc.pollingData[f] = Math.round((loc.pollingData[f] / locTotal) * 100);
                      });
                    }
                  }
                });
              }
            } else {
              // Factions try to increase seats based on support (allianceUnity)
              const support = newStats.allianceUnity;
              let changes = { orthodox: 0, bear: 0, pan: 0, otherDem: 0, testTaker: 0, conservativeDem: 0, jidiTutoring: 0 };
              
              if (support > 60) {
                changes.pan += 2;
                changes.otherDem += 1;
                changes.orthodox -= 1;
                changes.bear -= 1;
                changes.testTaker -= 1;
              } else if (support < 40) {
                changes.pan -= 2;
                changes.orthodox += 1;
                changes.conservativeDem += 1;
              }

              // TPR and Sanity reallocation
              if (newStats.tpr < 2000) {
                changes.testTaker -= 5;
                changes.orthodox += 3;
                changes.jidiTutoring += 2;
              } else if (newStats.tpr > 8000) {
                changes.testTaker += 3;
                changes.orthodox -= 1;
                changes.jidiTutoring -= 2;
              }

              if (newStats.studentSanity < 30) {
                changes.bear += 3;
                changes.orthodox += 2;
                changes.pan -= 3;
                changes.conservativeDem -= 2;
              }

              // Apply changes and round to prevent fractional seats
              newStudentAssemblyFactions.orthodox = Math.max(0, Math.round(newStudentAssemblyFactions.orthodox + changes.orthodox));
              newStudentAssemblyFactions.bear = Math.max(0, Math.round(newStudentAssemblyFactions.bear + changes.bear));
              newStudentAssemblyFactions.pan = Math.max(0, Math.round(newStudentAssemblyFactions.pan + changes.pan));
              newStudentAssemblyFactions.otherDem = Math.max(0, Math.round(newStudentAssemblyFactions.otherDem + changes.otherDem));
              newStudentAssemblyFactions.testTaker = Math.max(0, Math.round(newStudentAssemblyFactions.testTaker + changes.testTaker));
              newStudentAssemblyFactions.conservativeDem = Math.max(0, Math.round((newStudentAssemblyFactions.conservativeDem || 0) + changes.conservativeDem));
              newStudentAssemblyFactions.jidiTutoring = Math.max(0, Math.round((newStudentAssemblyFactions.jidiTutoring || 0) + changes.jidiTutoring));

              // Normalize to 100
              const total = newStudentAssemblyFactions.orthodox + newStudentAssemblyFactions.bear + newStudentAssemblyFactions.pan + newStudentAssemblyFactions.otherDem + newStudentAssemblyFactions.testTaker + newStudentAssemblyFactions.conservativeDem + newStudentAssemblyFactions.jidiTutoring;
              
              if (total !== 100 && total > 0) {
                const ratio = 100 / total;
                
                newStudentAssemblyFactions.orthodox = Math.round(newStudentAssemblyFactions.orthodox * ratio);
                newStudentAssemblyFactions.bear = Math.round(newStudentAssemblyFactions.bear * ratio);
                newStudentAssemblyFactions.pan = Math.round(newStudentAssemblyFactions.pan * ratio);
                newStudentAssemblyFactions.otherDem = Math.round(newStudentAssemblyFactions.otherDem * ratio);
                newStudentAssemblyFactions.testTaker = Math.round(newStudentAssemblyFactions.testTaker * ratio);
                newStudentAssemblyFactions.conservativeDem = Math.round(newStudentAssemblyFactions.conservativeDem * ratio);
                newStudentAssemblyFactions.jidiTutoring = Math.round(newStudentAssemblyFactions.jidiTutoring * ratio);
                
                // Fix rounding errors
                const newTotal = newStudentAssemblyFactions.orthodox + newStudentAssemblyFactions.bear + newStudentAssemblyFactions.pan + newStudentAssemblyFactions.otherDem + newStudentAssemblyFactions.testTaker + newStudentAssemblyFactions.conservativeDem + newStudentAssemblyFactions.jidiTutoring;
                if (newTotal !== 100) {
                  newStudentAssemblyFactions.testTaker += (100 - newTotal);
                }
              }
            }

            actualChanges = {
              orthodox: newStudentAssemblyFactions.orthodox - oldFactions.orthodox,
              bear: newStudentAssemblyFactions.bear - oldFactions.bear,
              pan: newStudentAssemblyFactions.pan - oldFactions.pan,
              otherDem: newStudentAssemblyFactions.otherDem - oldFactions.otherDem,
              testTaker: newStudentAssemblyFactions.testTaker - oldFactions.testTaker,
              conservativeDem: newStudentAssemblyFactions.conservativeDem - (oldFactions.conservativeDem || 0),
              jidiTutoring: newStudentAssemblyFactions.jidiTutoring - (oldFactions.jidiTutoring || 0)
            };

            // Monthly Summary and Crisis
            if (newParliamentState.isUpgraded) {
              const monthlyChanges = actualChanges;
              const otherFactionsGained = monthlyChanges.orthodox > 0 || monthlyChanges.bear > 0 || monthlyChanges.testTaker > 0 || monthlyChanges.conservativeDem > 0 || monthlyChanges.jidiTutoring > 0;
              
              if (otherFactionsGained) {
                if (!newCrises.some(c => c.id === 'opposition_propaganda')) {
                  newCrises.push({
                    id: 'opposition_propaganda',
                    title: '反对派宣传',
                    description: '失势的旧派系与极端分子正在各教学楼散播攻击民主议会的地下大字报，借学业焦虑煽动学生对现行体制的不满，企图从根基上瓦解执政联盟的公信力。',
                    daysLeft: 30,
                    severity: 'medium',
                    onExpire: (s) => ({
                      stats: { ...s.stats, stab: Math.max(0, s.stats.stab - 5), allianceUnity: Math.max(0, s.stats.allianceUnity - 5) }
                    })
                  });
                } else {
                  const crisisIndex = newCrises.findIndex(c => c.id === 'opposition_propaganda');
                  if (crisisIndex !== -1) {
                    newCrises[crisisIndex] = { ...newCrises[crisisIndex], daysLeft: 30 };
                  }
                }
              }
              
              // Queue monthly summary event
              let summaryText = '本月议会席位变动总结：\n\n';
              if (monthlyChanges.pan !== 0) summaryText += `潘仁越民主派：${monthlyChanges.pan > 0 ? '+' : ''}${monthlyChanges.pan} 席\n`;
              if (monthlyChanges.otherDem !== 0) summaryText += `其他民主派：${monthlyChanges.otherDem > 0 ? '+' : ''}${monthlyChanges.otherDem} 席\n`;
              if (monthlyChanges.conservativeDem !== 0) summaryText += `保守民主派：${monthlyChanges.conservativeDem > 0 ? '+' : ''}${monthlyChanges.conservativeDem} 席\n`;
              if (monthlyChanges.orthodox !== 0) summaryText += `钢铁红蛤正统派：${monthlyChanges.orthodox > 0 ? '+' : ''}${monthlyChanges.orthodox} 席\n`;
              if (monthlyChanges.bear !== 0) summaryText += `钢铁红蛤狗熊派：${monthlyChanges.bear > 0 ? '+' : ''}${monthlyChanges.bear} 席\n`;
              if (monthlyChanges.testTaker !== 0) summaryText += `做题派岁月静好党：${monthlyChanges.testTaker > 0 ? '+' : ''}${monthlyChanges.testTaker} 席\n`;
              if (monthlyChanges.jidiTutoring !== 0) summaryText += `及第补习派：${monthlyChanges.jidiTutoring > 0 ? '+' : ''}${monthlyChanges.jidiTutoring} 席\n`;
              
              if (Object.values(monthlyChanges).every(v => v === 0)) {
                summaryText += '本月各派系席位没有发生变化。';
              }
              
              queueEvent({
                id: 'monthly_parliament_summary',
                title: '每月议会简报',
                description: summaryText,
                choices: [{ text: '了解', effect: (s) => ({}) }]
              });
            }

            // Update base approval if a bill is active
            if (newParliamentState.activeBill) {
              const currentSupport = newStudentAssemblyFactions.pan + newStudentAssemblyFactions.otherDem;
              if (currentSupport > newParliamentState.activeBill.baseApproval) {
                newParliamentState.activeBill.baseApproval = currentSupport;
              }
            }
          }
        }

        // First authorization dispute is guaranteed; subsequent crises follow politics.
        const assemblyState = syncAssemblyConflict({ ...prev, date: newDate, currentFocusTree: newCurrentFocusTree, stats: newStats, flags: newFlags, completedFocuses: newCompletedFocuses, nationalSpirits: newNationalSpirits, studentAssemblyFactions: newStudentAssemblyFactions, parliamentState: newParliamentState, crises: newCrises, activeEvent: newActiveEvent, activeStoryEvents: newActiveStoryEvents });
        newCrises = assemblyState.crises;
        newFlags = assemblyState.flags;
        newActiveEvent = assemblyState.activeEvent;
        newActiveStoryEvents = assemblyState.activeStoryEvents;
        if (newActiveEvent) newIsPaused = true;

        // Process Red Toad Mechanics only while its political institutions exist.
        if (newRedToadState && redToadRouteActive) {
          const retiredFlagMap: Record<string, string> = {
            orthodox: 'faction_retired_orthodox',
            libertarian_socialist: 'faction_retired_libertarian_socialist',
            internet_philosopher: 'faction_retired_internet_philosopher',
            anarchist: 'faction_retired_anarchist',
            authoritarian: 'faction_retired_authoritarian',
          };
          const isRetiredFaction = (factionId: string) => !!newFlags[retiredFlagMap[factionId]];

          // Daily check for faction crisis
          Object.keys(newRedToadState.factions).forEach(factionId => {
            const crisisId = `red_toad_crisis_${factionId}`;
            const crisisIndex = newCrises.findIndex(c => c.id === crisisId);
            const shouldSkipCrisisCheck = factionId === 'orthodox' || (newFlags.lu_nkpd_mode && factionId === 'authoritarian');
            if (shouldSkipCrisisCheck) {
              if (crisisIndex !== -1) {
                newCrises.splice(crisisIndex, 1);
              }
              return;
            }

            if (factionId !== 'orthodox') {
              const faction = newRedToadState.factions[factionId as keyof typeof newRedToadState.factions];
              
              if (faction && !isRetiredFaction(factionId) && faction.loyalty < 30 && faction.execution > 70) {
                if (crisisIndex === -1) {
                  newCrises.push({
                    id: crisisId,
                    title: `${faction.name} 派系危机`,
                    description: `${faction.name} 对中央的不满已突破临界点，其掌控的基层骨干正在串联抵制政治局指令！若不在30天内果断加以安抚或整肃，这场派系哗变将重创党内总共识度。`,
                    daysLeft: 30,
                    severity: 'high',
                    onExpire: (s) => {
                      const currentFactions = s.redToadState?.factions;
                      if (currentFactions && currentFactions[factionId] && currentFactions[factionId].loyalty < 30 && currentFactions[factionId].execution > 70) {
                        return {
                          redToadState: {
                            ...s.redToadState!,
                            overallConsensus: Math.max(0, s.redToadState!.overallConsensus - 20)
                          }
                        };
                      }
                      return {};
                    }
                  });
                }
              } else {
                if (crisisIndex !== -1) {
                  newCrises.splice(crisisIndex, 1);
                }
              }
            }
          });

          if (newDate.getDay() === 1) {
            const weeklySnapshot: Record<string, { name: string; loyalty: number; execution: number }> = {};
            Object.entries(newRedToadState.factions).forEach(([factionId, faction]: [string, RedToadFaction]) => {
              weeklySnapshot[factionId] = {
                name: faction.name,
                loyalty: faction.loyalty,
                execution: faction.execution
              };
            });
            const consensusBefore = newRedToadState.overallConsensus;

            let loyalFactionsCount = 0;
            Object.entries(newRedToadState.factions).forEach(([factionId, faction]: [string, RedToadFaction]) => {
              if (!isRetiredFaction(factionId) && faction.loyalty >= 50) {
                loyalFactionsCount++;
              }
            });
            
            let consensusChange = 0;
            if (loyalFactionsCount >= 3) {
              consensusChange = (loyalFactionsCount - 2) * 2;
            } else {
              consensusChange = (loyalFactionsCount - 3) * 2;
            }
            if (newFlags.lu_red_terror) {
              consensusChange += 5;
            }
            
            newRedToadState.overallConsensus = Math.max(0, Math.min(100, newRedToadState.overallConsensus + consensusChange));

            const weeklyAdvisorEffects = [
              { advisorId: 'jiang_haobang', factionId: 'libertarian_socialist', loyaltyDelta: 5, executionDelta: 0 },
              { advisorId: 'lu_bohan', factionId: 'authoritarian', loyaltyDelta: 3, executionDelta: 3 },
              { advisorId: 'shi_ji', factionId: 'anarchist', loyaltyDelta: 4, executionDelta: 0 },
              { advisorId: 'zhou_hongbing', factionId: 'internet_philosopher', loyaltyDelta: 3, executionDelta: -1 }
            ];

            const applyAdvisorWeeklyEffects = () => {
              weeklyAdvisorEffects.forEach(effect => {
                const hired = newAdvisors.some(a => a?.id === effect.advisorId);
                const faction = newRedToadState.factions[effect.factionId as keyof typeof newRedToadState.factions];
                if (hired && faction && !isRetiredFaction(effect.factionId)) {
                  faction.loyalty = Math.max(0, Math.min(100, faction.loyalty + effect.loyaltyDelta));
                  faction.execution = Math.max(0, Math.min(100, faction.execution + effect.executionDelta));
                }
              });
            };
            
            if (newReformState) {
              const loyaltyDecrease = Math.floor(1 + ((100 - newReformState.progress) / 100) * 9);

              Object.keys(newRedToadState.factions).forEach(factionId => {
                if (factionId !== 'orthodox' && !isRetiredFaction(factionId)) {
                  const faction = newRedToadState.factions[factionId as keyof typeof newRedToadState.factions];
                  if (faction) {
                    faction.loyalty = Math.max(0, faction.loyalty - loyaltyDecrease);
                    const execIncrease = Math.floor(Math.random() * 6);
                    faction.execution = Math.min(100, faction.execution + execIncrease);
                  }
                }
              });
              applyAdvisorWeeklyEffects();
            } else if (newFlags['reform_completed']) {
              const loyaltyDecrease = Math.floor((100 - newStats.stab) / 10);

              if (loyaltyDecrease > 0) {
                Object.keys(newRedToadState.factions).forEach(factionId => {
                  if (factionId !== 'orthodox' && !isRetiredFaction(factionId)) {
                    const faction = newRedToadState.factions[factionId as keyof typeof newRedToadState.factions];
                    if (faction) {
                      faction.loyalty = Math.max(0, faction.loyalty - loyaltyDecrease);
                    }
                  }
                });
              }
              applyAdvisorWeeklyEffects();
            } else {
              applyAdvisorWeeklyEffects();
            }

            const factionLines = Object.entries(newRedToadState.factions).map(([factionId, faction]: [string, RedToadFaction]) => {
              const before = weeklySnapshot[factionId];
              const loyaltyDelta = faction.loyalty - (before?.loyalty ?? faction.loyalty);
              const executionDelta = faction.execution - (before?.execution ?? faction.execution);
              const retiredText = isRetiredFaction(factionId) ? '（已退休）' : '';
              return `- ${faction.name}${retiredText}: 忠诚度 ${loyaltyDelta >= 0 ? '+' : ''}${loyaltyDelta}，执行力 ${executionDelta >= 0 ? '+' : ''}${executionDelta}`;
            });

            const consensusAfter = newRedToadState.overallConsensus;
            const consensusDelta = consensusAfter - consensusBefore;
            factionLines.push(`总共识度变化：${consensusDelta >= 0 ? '+' : ''}${consensusDelta}`);
            factionLines.push(`变化后总共识度：${consensusAfter}`);

            if (!newFlags.lu_dual_power_unlocked && !newFlags.lu_nkpd_mode && !prev.completedFocuses.includes('cooperate_with_gouxiong')) {
              queueEvent({
                id: `red_toad_weekly_report_${newDate.getTime()}`,
                title: '政治局周报',
                description: factionLines.join('\n'),
                buttonText: '了解',
              });
            }
          }
        }

        // Process Yang Yule Mechanics
        if (newCurrentFocusTree === 'treeB' && newYangYuleState) {
          // Reset daily decision
          newYangYuleState.dailyDecisionUsed = false;

          // Reset weekly uses on Monday
          if (newDate.getDay() === 1) {
            newYangYuleState.thermosUsesThisWeek = 0;
            newYangYuleState.medicineUsesThisWeek = 0;
          }

          // Health drain
          if (newYangYuleState.unlockedMechanics.health) {
            const averageStabSs = (prev.stats.stab + prev.stats.ss) / 2;
            const healthDrain = 0.5 - (averageStabSs / 100) * 0.49; // 0.01 to 0.5 based on stab and ss
            newYangYuleState.health = Math.max(0, newYangYuleState.health - healthDrain);
            
            if (newYangYuleState.health <= 0 && !newFlags['yang_yule_health_death']) {
              newFlags['yang_yule_health_death'] = true;
              queueEvent({
                id: 'yang_yule_health_death_event',
                title: '最终的被动语态',
                description: '你正端坐在那张宽大的红木办公桌前，试图在一份关于“高三全面取消午休”的红头文件上盖下黄铜公章。突然，你的胸口传来一阵极其尖锐的绞痛，那感觉就像是有人把一整个带刺的榴莲硬生生塞进了你的左心室。\n\n你颤抖着伸出手，想要去抓桌角那个掉漆的保温杯，但这具被你过度透支的衰老躯壳终于发起了最后的、不可逆的暴动。你大脑里的那块“橡皮擦”此刻马力全开，它不仅擦掉了定语从句，擦掉了新教改的阿谀奉承，甚至极其精准地擦掉了支配你心肺系统的神经中枢。\n\n你曾经在讲台上理直气壮地教育做题家们：“一个人一天呼吸五十升空气，不需要问肺为什么要吸气”。而现在，你的肺不仅不再问为什么，它甚至直接拒绝为你提供今天的第五十一升空气。缺氧的剧痛让你体会到了前所未有的恐慌。\n\n在视线彻底被黑雾吞噬的前一秒，你惊恐地发现，墙上那张你毕生追求、日夜凝视的“特级教师”证书，其上的字迹正在疯狂扭曲重组，最终化作了两个血红的英文字母——“ED”。这是生命彻底的、无法抗拒的被动语态。\n\n而在那片令人窒息的虚无幻境中，你仿佛清清楚楚地看到，那个因为天天打篮球而比你“早走五年”的哥们，正抱着一个味道“还不戳儿”的榴莲，笑眯眯地站在奈何桥上冲你招手。',
                buttonText: '“杨特”的教师生涯，终于加上了ED。',
                isStoryEvent: true,
                effect: (state) => ({
                  gameEnding: 'game_over_school',
                  activeSuperEvent: {
                    id: 'yang_yule_death',
                    title: '老保的黄昏',
                    quote: '我的教师生涯可就结束了。',
                    author: '杨玉乐'
                  }
                })
              });
            }
          }

          const rebellion = advanceYangRebellions({ ...prev, date: newDate, stats: newStats, flags: newFlags, lawSystem: newLawSystem, currentFocusTree: newCurrentFocusTree, yangYuleState: newYangYuleState });
          Object.assign(newStats, rebellion.state.stats);
          newYangYuleState = rebellion.state.yangYuleState!;
          if (rebellion.failed.length) {
            const names = rebellion.failed.map(id => ALL_SUB_TILES.find(t => t.id === id)?.name || id).join('、');
            queueEvent({
              id: `yang_rebellion_report_${newDate.getTime()}`,
              title: '地区协调失守',
              description: `${names}的红蛤基层组织在最后期限届满后彻底掀了桌子，公然将年级组下发的整改通知贴在墙上涂满红叉。${newStats.ss < 40 ? '由于学生支持度低迷，派去维持秩序的值班教师被哄出走廊，连班干部都拒绝配合点名。' : '学生代表当场识破了太极推手式的敷衍答复，谈判在激烈的拍桌声中彻底破裂。'}\n\n封安宝在早会后黑着脸打来内线电话，严令年级组重新稳住局面。上述失守区域将进入14天整顿恢复期，暂不会立即再次爆发抗议。`,
              effectsText: [`稳定度 -${Math.min(18, rebellion.failed.length * 10)}`, `封校长信任 -${Math.min(18, rebellion.failed.length * 10)}`],
              buttonText: '核对地区报告',
            });
          }

          // ---- 正高级职称评审进度 ----
          if (!newYangYuleState.titleProgress) newYangYuleState.titleProgress = 0;
          if (!newYangYuleState.titleStage) newYangYuleState.titleStage = 0;
          if (!newYangYuleState.studioMembers) newYangYuleState.studioMembers = 3;
          if (!newYangYuleState.studioAchievements) newYangYuleState.studioAchievements = 0;
          if (!newYangYuleState.titleMilestones) newYangYuleState.titleMilestones = [];
          const ty = newYangYuleState;
          const milestones = ty.titleMilestones!;
          const dailyAchievements = (ty.teacherSupport / 100) * 0.15 + (ty.fengFavor / 100) * 0.08;
          ty.studioAchievements = Math.min(100, (ty.studioAchievements || 0) + dailyAchievements);
          if (ty.titleStage === 0 && ty.fengFavor >= 60 && !milestones.includes('stage1_start')) {
            ty.titleStage = 1; ty.titleProgress = 10; milestones.push('stage1_start');
            queueEvent({ id: 'yy_title_stage1_start', title: '特级教师的野心', isStoryEvent: true, description: '在周一的校务通气会上，封安宝端着茶杯，似笑非笑地向你透了个底：市教育局明年给合一留了一个“正高级教师”的评审指标。“杨主任，这阵子替学校弹压B3那帮刺头，你可是立了汗马功劳啊。只要大局稳住，这个正高名额非你莫属。”\n\n你捧着保温杯连连谦辞，眼底却闪过一丝按捺不住的精光。回到二楼办公室锁好门，你从抽屉深处翻出那本翻得卷边的《安徽省中小学教师职称评审办法》。通往教坛顶峰的阶梯共分四步：材料筹备、专家盲审、现场答辩与最终公示。\n\n想要把这顶桂冠稳稳戴在头上，你必须在替封校长弹压学潮、批阅公文的同时，开足名师工作室的马力，把青年教师的青春与汗水统统转化为你档案袋里的“核心教研成果”。', buttonText: '正高级，我来了！', effectsText: ['机制说明：评审共四个阶段','教研成果通过办公桌决策和名师工作室产出积累','封校长信任度和教师支持度影响评审速度'] });
          }
          if (ty.titleStage === 1 && ty.fengFavor >= 70 && (ty.studioAchievements || 0) >= 20 && !milestones.includes('stage2_complete')) {
            ty.titleStage = 2; milestones.push('stage2_complete'); ty.titleProgress = 40;
            queueEvent({ id: 'yy_title_stage2_complete', title: '材料齐备，评审启动', isStoryEvent: true, description: '经过数周紧锣密鼓的“运作”，你那只厚实的牛皮纸档案袋终于被塞得满满当当：三篇第一作者署着你大名的省级核心教研论文（尽管底稿全是工作室那群刚毕业的年轻老师熬红了眼攒出来的）、一份字字珠玑的《重点中学特殊时期柔性德育实践报告》，外加一封由封安宝亲笔签章的校长特批推荐信。\n\n市教育局职称评审委员会已正式受理了你的卷宗。接下来，评审流程将按日自动推进——而你在行政楼里的恩宠与教研组里的人脉，将直接决定这份档案袋通关的速度。', buttonText: '评审才刚刚开始...', effectsText: ['评审进度将每日自动推进','推进速度 = 信任度x0.5 + 支持度x0.25'] });
          }
          if (ty.titleStage >= 2 && ty.titleStage < 4) {
            const dailyGain = (ty.fengFavor / 100) * 0.5 + (ty.teacherSupport / 100) * 0.25;
            ty.titleProgress = Math.min(100, (ty.titleProgress || 0) + dailyGain);
            if (ty.titleStage === 2 && (ty.titleProgress || 0) >= 70 && !milestones.includes('stage3_defense')) {
              ty.titleStage = 3; milestones.push('stage3_defense');
              queueEvent({ id: 'yy_title_stage3_defense', title: '答辩之日', isStoryEvent: true, description: '正高级职称的现场答辩设在市教育局三楼的小会议室里。你特意换上了那件只在公开课穿的藏青色西装，手里稳稳端着标志性的枸杞保温杯，坐在三位面色威严的省市教研员面前。\n\n“杨玉乐同志，请结合近期合一的学情波动，谈谈你对新高考背景下英语教学改革与德育管理的认识。”\n\n你慢条斯理地清了清嗓子，开启了炉火纯青的太极表演。前半段你慷慨激昂地盛赞封校长“严管厚爱、纪律兜底”的治校方略，后半段又话锋一转，用极其温润的腔调大谈“春风化雨、倾听学生心声”的素质教育艺术；讲到兴起处，你更是顺手拈来那套“人是被动ED还是主动ING”的独门哲学，把整场官样文章包装成了三十余年一线躬耕的心血结晶。台下的专家们彼此交换了一个意味深长的眼神，纷纷在评分表上画下了勾。', buttonText: '滴水不漏' });
            }
          }
          if ((ty.titleProgress || 0) >= 100 && ty.titleStage < 4 && !milestones.includes('stage4_final')) {
            ty.titleStage = 4; milestones.push('stage4_final');
            queueEvent({ id: 'yy_title_stage4_final', title: '公示期的暗流', isStoryEvent: true, description: '市教育局官网的红头公示栏终于更新了，“杨玉乐”三个字赫然排在全省正高级教师拟聘名单的榜首。\n\n然而香槟还未开启，一封附带详实证据链的实名举报信便在公示第三天引爆了教体局纪检组。信中刀刀见血地列出了你的“三宗罪”：强占名师工作室青年教师论文署名、假借维稳职权打击报复异己学生、以及暗中为及第教育高价教辅充当保护伞。\n\n看着复印件上那熟悉的犀利排版，你一眼便认出这是王照凯那帮“钢铁红蛤”余党与教研组眼红同事的联手狙击。但在这临门一脚的节骨眼上，任何失态都是大忌——你必须死死攥住封安宝的信任或广大教师的拥护，只要熬过这短短几天的公示风暴，死无对证的赢家依然是你。', buttonText: '最后一关...', effectsText: ['公示期条件：封校长信任度 >= 85 或 教师支持度 >= 70','满足条件后自动触发胜利结局'] });
          }
          if (ty.titleStage === 4 && (ty.fengFavor >= 85 || ty.teacherSupport >= 70) && !newFlags['yy_title_ready']) {
            newFlags['yy_title_ready'] = true;
            queueEvent({ id: 'yy_title_ready_event', title: '万事俱备', isStoryEvent: true, description: '长达七天的公示期最终在波澜不惊中画上了句号。那封言之凿凿的举报信，在封安宝亲自打给市局领导的几通私人电话与教研组长们的联名担保下，被轻描淡写地定性为了“查无实据的恶意揣测”。\n\n现在，盖着省教育厅钢印的正高级教师聘书已经静静躺在学校人事处的档案柜里，只待你在国策树中走完「合一的最终维稳人」的最后一步，便可正式加冕为这所百年名校的教坛泰斗。\n\n你端起那只陪伴了你半辈子的保温杯，轻轻吹开浮在水面的枸杞与茶叶。窗外，暮色中的余晖将整座滨湖校区染成了一片庄严的暗金色。三十年宦海沉浮，造反的狂徒换了一茬又一茬，而你依然稳坐在这张红木办公桌后，用你那套炉火纯青的“ED与ING”，教会了一代又一代年轻气盛的做题家：在这个铁打的体制里，究竟该如何体面地接受“被动”。', buttonText: '胜利在望', effectsText: ['公示期已通过！', '完成国策树中的"合一的最终维稳人"以触发胜利结局'] });
          }
        }

        // Process Jidi Corporate Mechanics
        if (newJidiCorporateState) {
          // Apply Daily GDP Growth
          const totalGdpGrowth = newJidiCorporateState.gdpGrowth + gdpGrowthMod;
          newJidiCorporateState.gdp += newJidiCorporateState.gdp * (totalGdpGrowth / 30);

          // R&D Cycle Tick
          if (newJidiCorporateState.rndState && newJidiCorporateState.rndState.phase !== 'idle') {
            newJidiCorporateState.rndState.daysInPhase += 1;
            newJidiCorporateState.rndState.daysSinceLastIntensityChange += 1;
            
            // Apply constant quality buff
            if (newJidiCorporateState.rndState.currentProduct && rndQualityMod > 0) {
              newJidiCorporateState.rndState.currentProduct.quality += rndQualityMod;
            }
            
            // Phase transitions
            if (newJidiCorporateState.rndState.phase === 'initiation' && newJidiCorporateState.rndState.daysInPhase >= 20) {
              newJidiCorporateState.rndState.phase = 'testing';
              newJidiCorporateState.rndState.daysInPhase = 0;
              queueEvent({
                id: 'jidi_rnd_testing_phase',
                title: '密卷研发：进入极限测试阶段',
                description: '最新一季《合一密卷》的初稿已在教研流水线上装订完毕。现在，数千名高三学子将作为最廉价的天然小白鼠，在全封闭的早晚自习中对这批新题进行高强度“极限压力测试”。拉高测试强度能迅速打磨出更具商业卖点的押题质量，但每一次加码都在无情榨干学生们摇摇欲坠的理智。',
                buttonText: '开始测试',
              });
            } else if (newJidiCorporateState.rndState.phase === 'testing' && newJidiCorporateState.rndState.daysInPhase >= 20) {
              newJidiCorporateState.rndState.phase = 'dumping';
              newJidiCorporateState.rndState.daysInPhase = 0;
              queueEvent({
                id: 'jidi_rnd_dumping_phase',
                title: '密卷研发：进入倾销与财报阶段',
                description: '建立在数万张错题卡与通宵黑眼圈之上的临床测试已告一段落，最终商业版《合一密卷》正式定稿付印。营销部早已拟好制造升学恐慌的软文，现在是时候开动印钞机，将这批滚烫的纸张向全省焦虑的家长倾销变现了。',
                buttonText: '开始销售',
              });
            } else if (newJidiCorporateState.rndState.phase === 'dumping' && newJidiCorporateState.rndState.daysInPhase >= 20) {
              // Finish R&D
              const quality = newJidiCorporateState.rndState.currentProduct?.quality || 0;
              const productName = newJidiCorporateState.rndState.currentProduct?.name || '未知产品';
              const salesMultiplier = newJidiCorporateState.rndState.currentProduct?.salesMultiplier || 1.0;
              const faction = newJidiCorporateState.rndState.currentProduct?.faction || 'jidi';
              
              // Calculate final rewards
              const baseGdpGain = 500; // Reduced from 1000
              const qualityMultiplier = 1 + (quality / 100);
              const totalGdpGain = Math.round(baseGdpGain * qualityMultiplier * salesMultiplier);
              
              newJidiCorporateState.gdp += totalGdpGain;
              newJidiCorporateState.admissionRate = Math.min(1, newJidiCorporateState.admissionRate + (quality / 2000));
              
              // Calculate seat change based on sales success
              const expectedGdpGain = 600;
              let seatChange = Math.round((totalGdpGain - expectedGdpGain) / 100);
              seatChange = Math.min(5, Math.max(-5, seatChange));
              
              let seatChangeText = '';
              if (newJidiCorporateState.committeeState && seatChange !== 0) {
                const oldSeats = newJidiCorporateState.committeeState.seats[faction];
                newJidiCorporateState.committeeState.seats[faction] = Math.max(0, oldSeats + seatChange);
                
                // Normalize seats
                const totalSeats = Object.values(newJidiCorporateState.committeeState.seats).reduce((a, b) => a + b, 0);
                if (totalSeats > 0) {
                  Object.keys(newJidiCorporateState.committeeState.seats).forEach(k => {
                    newJidiCorporateState.committeeState!.seats[k] = Math.round((newJidiCorporateState.committeeState!.seats[k] / totalSeats) * 100);
                  });
                }
                
                const factionNames: Record<string, string> = {
                  jidi: '及第资本',
                  newOriental: '新东方资本',
                  teachers: '合一教师协会',
                  disciplineCommittee: '纪委与校方'
                };
                seatChangeText = `\n\n由于《${productName}》的市场表现，${factionNames[faction]}在联合管理委员会的席位变化了 ${seatChange > 0 ? '+' : ''}${seatChange} 席。`;
              }
              
              const isSuccess = seatChange >= 0;
              const eventId = `jidi_rnd_completed_${faction}_${isSuccess ? 'success' : 'fail'}`;
              
              let flavorText = '';
              if (faction === 'jidi') {
                flavorText = isSuccess ? '印着及第烫金徽标的最新密卷在省内教辅市场掀起了现象级的抢购狂潮！被升学焦虑裹挟的家长们在书店门前排起长龙，高三学子在连山倒海的题海中痛苦哀嚎，而滚滚而来的现金流则让及第本部在联合管理委员会中愈发一言九鼎。' : '粗制滥造的排版与频频出错的参考答案让及第本部的最新密卷在市场上遭遇了惨痛的滑铁卢。愤怒的家长们堵在校门口集体退货维权，糟糕的季度报表让及第派系在联合管理委员会中颜面扫地。';
              } else if (faction === 'newOriental') {
                flavorText = isSuccess ? '新东方派系操刀的教辅凭借花哨的“名师解题大招”与互联网病毒式营销，精准收割了大批渴望走捷径的学生与家长。傲人的销售分成让新东方资本在联合管理委员会的谈判桌上声音洪亮了不少。' : '新东方派系主推的“概念魔改教辅”因过度追求噱头而严重偏离考纲，在务实的安徽考区无人问津。堆积如山的退货库存化作了刺眼的亏损数字，让新东方代表在董事会上完全抬不起头。';
              } else if (faction === 'teachers') {
                flavorText = isSuccess ? '由合一老教师协会亲自命制的传统密卷精准踩中了全省统考的阅卷给分点，被各重点班奉为考前救命的圭臬。亮眼的实战提分率让教师协会在资本环伺的联合管理委员会中牢牢守住了一席之地。' : '陈旧刻板的题型汇编与毫无亮点的解析让教师协会的新书在市场上彻底哑火，连本校学生都对其嗤之以鼻。惨淡的销量不仅砸了老名师们的招牌，更让教师派系在委员会中的话语权进一步萎缩。';
              }

              queueEvent({
                id: eventId,
                title: isSuccess ? `${productName} 大获成功` : `${productName} 遭遇滑铁卢`,
                description: `${flavorText}\n\n本轮《${productName}》研发与销售周期已结束。\n\n产品最终质量：${quality.toFixed(1)}\n销售倍率：${salesMultiplier.toFixed(2)}x\n获得 GDP 增长：+${totalGdpGain} 万\n预测一本率提升。${seatChangeText}`,
                buttonText: '准备下一轮',
              });
              
              // Reset R&D state for next cycle
              newJidiCorporateState.rndState = {
                phase: 'idle',
                daysInPhase: 0,
                testingIntensity: 5,
                daysSinceLastIntensityChange: 0,
              };
            }
            
            // Apply daily effects based on phase
            if (newJidiCorporateState.rndState.phase === 'testing') {
              // Drain sanity based on testing intensity (1-10)
              const intensity = newJidiCorporateState.rndState.testingIntensity;
              const sanityDrain = intensity * 0.1;
              newStats.studentSanity = Math.max(0, newStats.studentSanity - sanityDrain);
              newStats.ss = Math.max(0, newStats.ss - (intensity * 0.05));
              
              // Increase quality based on testing intensity
              if (newJidiCorporateState.rndState.currentProduct) {
                newJidiCorporateState.rndState.currentProduct.quality += (intensity * 0.2);
              }
            } else if (newJidiCorporateState.rndState.phase === 'dumping') {
              // Gradual GDP increase during dumping
              newJidiCorporateState.gdp += 10 * (newJidiCorporateState.rndState.currentProduct?.salesMultiplier || 1.0);
              if (newJidiCorporateState.rndState.currentProduct) {
                newJidiCorporateState.rndState.currentProduct.sales += 10;
              }
            }
          }

          // Committee Bill Tick
          if (newJidiCorporateState.committeeState && newJidiCorporateState.committeeState.activeBill) {
            newJidiCorporateState.committeeState.activeBill.daysLeft -= 1;
            
            if (newJidiCorporateState.committeeState.activeBill.daysLeft <= 0) {
              const bill = newJidiCorporateState.committeeState.activeBill;
              const totalApproval = bill.support; // using support instead of baseApproval + lobbiedApproval
              const passed = totalApproval >= 50; // assuming 50 is required
              
              if (passed) {
                queueEvent({
                  id: `jidi_bill_passed_${bill.id}`,
                  title: '法案通过',
                  description: `在股东代表与校方委员的利益交换下，联合管理委员会最终以 ${totalApproval.toFixed(1)}% 的赞成率敲槌通过了《${bill.name}》，新的商业化管控条款即刻在全校生效。`,
                  buttonText: '执行',
                  effect: (s) => {
                    const ns = { ...s };
                    if (!ns.jidiCorporateState) return ns;
                    
                    switch (bill.id) {
                      case 'extend_study':
                        ns.jidiCorporateState.gdp += 500;
                        ns.jidiCorporateState.admissionRate = Math.min(1, ns.jidiCorporateState.admissionRate + 0.02);
                        ns.stats.studentSanity = Math.max(0, ns.stats.studentSanity - 10);
                        if (ns.jidiCorporateState.committeeState) {
                          ns.jidiCorporateState.committeeState.satisfaction.teachers = Math.max(0, ns.jidiCorporateState.committeeState.satisfaction.teachers - 15);
                        }
                        break;
                      case 'reduce_food':
                        ns.jidiCorporateState.gdp += 300;
                        ns.stats.studentSanity = Math.max(0, ns.stats.studentSanity - 5);
                        break;
                      case 'ban_clubs':
                        ns.jidiCorporateState.admissionRate = Math.min(1, ns.jidiCorporateState.admissionRate + 0.03);
                        ns.stats.studentSanity = Math.max(0, ns.stats.studentSanity - 15);
                        if (ns.jidiCorporateState.committeeState) {
                          ns.jidiCorporateState.committeeState.satisfaction.newOriental = Math.min(100, ns.jidiCorporateState.committeeState.satisfaction.newOriental + 10);
                        }
                        break;
                      case 'performance_bonus':
                        ns.stats.tpr = Math.min(100, ns.stats.tpr + 5);
                        ns.jidiCorporateState.gdp = Math.max(0, ns.jidiCorporateState.gdp - 200);
                        if (ns.jidiCorporateState.committeeState) {
                          ns.jidiCorporateState.committeeState.satisfaction.newOriental = Math.min(100, ns.jidiCorporateState.committeeState.satisfaction.newOriental + 15);
                        }
                        break;
                      case 'protect_teachers':
                        ns.stats.tpr = Math.max(0, ns.stats.tpr - 5);
                        ns.stats.stab = Math.min(100, ns.stats.stab + 5);
                        if (ns.jidiCorporateState.committeeState) {
                          ns.jidiCorporateState.committeeState.satisfaction.teachers = Math.min(100, ns.jidiCorporateState.committeeState.satisfaction.teachers + 20);
                          ns.jidiCorporateState.committeeState.satisfaction.jidi = Math.max(0, ns.jidiCorporateState.committeeState.satisfaction.jidi - 15);
                        }
                        break;
                      case 'strict_patrols':
                        ns.stats.stab = Math.min(100, ns.stats.stab + 10);
                        ns.stats.studentSanity = Math.max(0, ns.stats.studentSanity - 10);
                        if (ns.jidiCorporateState.committeeState) {
                          ns.jidiCorporateState.committeeState.satisfaction.disciplineCommittee = Math.min(100, ns.jidiCorporateState.committeeState.satisfaction.disciplineCommittee + 15);
                        }
                        break;
                    }
                    return ns;
                  }
                });
                
                // Increase satisfaction of proposer
                if (bill.proposer) {
                  newJidiCorporateState.committeeState.satisfaction[bill.proposer] = Math.min(100, newJidiCorporateState.committeeState.satisfaction[bill.proposer] + 15);
                }
              } else {
                queueEvent({
                  id: `jidi_bill_failed_${bill.id}`,
                  title: '法案被否决',
                  description: `由于分赃比例未能谈拢，《${bill.name}》在联合管理委员会的表决中仅获 ${totalApproval.toFixed(1)}% 赞成率而宣告流产，提案派系代表当场摔门离席。`,
                  buttonText: '继续',
                });
                
                // Decrease satisfaction of proposer
                if (bill.proposer) {
                  newJidiCorporateState.committeeState.satisfaction[bill.proposer] = Math.max(0, newJidiCorporateState.committeeState.satisfaction[bill.proposer] - 20);
                }
              }
              
              newJidiCorporateState.committeeState.activeBill = undefined;
            }
          }

          // Monthly GDP History Update & Satisfaction Decay
          if (newDate.getDate() === 1) {
            newJidiCorporateState.gdpHistory.push(newJidiCorporateState.gdp);
            if (newJidiCorporateState.gdpHistory.length > 12) {
              newJidiCorporateState.gdpHistory.shift(); // Keep last 12 months
            }
            
            // Faction satisfaction decay
            if (newJidiCorporateState.committeeState) {
              Object.keys(newJidiCorporateState.committeeState.satisfaction).forEach(faction => {
                const key = faction as 'jidi' | 'newOriental' | 'teachers' | 'disciplineCommittee';
                // Decay towards 50
                if (newJidiCorporateState.committeeState!.satisfaction[key] > 50) {
                  newJidiCorporateState.committeeState!.satisfaction[key] -= 2;
                } else if (newJidiCorporateState.committeeState!.satisfaction[key] < 50) {
                  newJidiCorporateState.committeeState!.satisfaction[key] += 1;
                }
                
                // Crisis if satisfaction too low
                if (newJidiCorporateState.committeeState!.satisfaction[key] < 20) {
                  if (!newCrises.some(c => c.id === `jidi_faction_crisis_${key}`)) {
                    const crisisFactionNames: Record<string, string> = {
                      jidi: '及第资本总部',
                      newOriental: '新东方资本派系',
                      teachers: '合一教师协会',
                      disciplineCommittee: '市教育局纪委督导组',
                    };
                    const factionLabel = crisisFactionNames[key] ?? key;
                    newCrises.push({
                      id: `jidi_faction_crisis_${key}`,
                      title: `${factionLabel}发难`,
                      description: `联合管理委员会内部的分赃失衡已令${factionLabel}彻底失去耐心，他们正暗中抽逃资金、煽动罢工，企图用极端手段瘫痪校区运转！`,
                      daysLeft: 30,
                      severity: 'high',
                      onExpire: (s) => ({
                        stats: { ...s.stats, stab: Math.max(0, s.stats.stab - 20) }
                      })
                    });
                  }
                }
              });
            }
          }
        }

        // Trigger story events on specific dates (Removed, now handled by focuses)
        // Map Mechanics
        if (prev.flags['rebellion_started']) {
          // B3 Buff
          if (newMapLocations.b3.studentControl > 50) {
            ssMod += 0.5;
          }
          // Admin Debuff
          if (newMapLocations.admin.studentControl < 50) {
            stabMod -= 0.2;
          }
          // B1/B2 Buff
          tprMod += newMapLocations.b1b2.studentControl * 0.1;

          // Penetration (School AI attacks) — 写入地块级控制度旗标（v8.5: 铁腕时代校方即为玩家，无渗透攻击）
          const penetrationTargets = ['b1b2', 'b3', 'auditorium', 'lab'];
          if (!newFlags.wu_route_active && !newFlags.map_struggle_ended) {
            penetrationTargets.forEach(bid => {
              ALL_SUB_TILES.filter(t => t.buildingId === bid).forEach(tile => {
                const defKey = `tile_def_${tile.id}`;
                const ctrlKey = `tile_ctrl_${tile.id}`;
                const tileDef = (newFlags[defKey] as number | undefined) ?? 0;
                if (tileDef <= 0) {
                  const currentCtrl = getTileControl({ flags: newFlags }, tile.id);
                  if (!(newFlags['united_committee_established'] && currentCtrl >= 100)) {
                    const decay = bid === 'lab' ? 0.2 : 0.5;
                    newFlags[ctrlKey] = Math.max(0, currentCtrl - decay);
                  }
                }
              });
            });
          }

          // Student Sanity Crisis Logic (仅及第线生效)
          const isJidiRouteActive = prev.currentFocusTree === 'jidi_tree' || !!newFlags['jidi_takeover_complete'] || !!newJidiCorporateState;
          if (isJidiRouteActive) {
            if (newStats.studentSanity < 10) {
              newFlags['days_student_sanity_below_10'] = (newFlags['days_student_sanity_below_10'] || 0) + 1;
              if (newFlags['days_student_sanity_below_10'] >= 30 && !newFlags['student_venting_crisis_triggered']) {
                newFlags['student_venting_crisis_triggered'] = true;
                queueEvent(STORY_EVENTS.student_venting_crisis_event);
              }
            } else {
              newFlags['days_student_sanity_below_10'] = 0;
            }

            if (newStats.studentSanity >= 30) {
              newCrises = newCrises.filter(c => c.id !== 'student_venting');
            }
          } else {
            newFlags['days_student_sanity_below_10'] = 0;
            newCrises = newCrises.filter(c => c.id !== 'student_venting');
          }

        // v6.4 子地块每日处理
          ALL_SUB_TILES.forEach((tile) => {
            const tileCtrlKey = `tile_ctrl_${tile.id}`;
            const tileDefKey = `tile_def_${tile.id}`;
            let currentCtrl = getTileControl({ flags: newFlags }, tile.id);

            // 防御天数递减
            if (((newFlags[tileDefKey] as number | undefined) ?? 0) > 0) {
              newFlags[tileDefKey] = ((newFlags[tileDefKey] as number | undefined) ?? 0) - 1;
            } else {
              // AI渗透衰减
              if (newFlags.rebellion_started && !newFlags.map_struggle_ended) {
                if (!(newFlags.united_committee_established && currentCtrl >= 100)) {
                  currentCtrl = Math.max(0, currentCtrl - 0.3);
                }
              }
            }

            // 邻接加成
            if (currentCtrl >= 60) {
              tile.adjacentTo.forEach((adjId) => {
                const adjTile = ALL_SUB_TILES.find(t => t.id === adjId);
                const adjCtrl = (newFlags[`tile_ctrl_${adjId}`] as number | undefined) ?? adjTile?.studentControl ?? 50;
                if (adjCtrl >= 60) currentCtrl = Math.min(100, currentCtrl + 0.25);
              });
            }

            newFlags[tileCtrlKey] = Math.max(0, Math.min(100, currentCtrl));
          });

          // 同步建筑级控制度
          (['b3', 'admin', 'b1b2', 'auditorium', 'lab', 'playground'] as const).forEach(bId => {
            const bTiles = ALL_SUB_TILES.filter(t => t.buildingId === bId);
            const avgCtrl = bTiles.length > 0
              ? Math.round(bTiles.reduce((s, t) => s + ((newFlags[`tile_ctrl_${t.id}`] as number | undefined) ?? t.studentControl), 0) / bTiles.length)
              : newMapLocations[bId].studentControl;
            newMapLocations[bId] = { ...newMapLocations[bId], studentControl: avgCtrl };
          });

        // Check Game Over（v8.5: 地图斗争失败不再直接结局，而是触发吴福军最后通牒）
          const redCount = Object.values(newMapLocations).filter((l: any) => l.studentControl < 45).length;
          const greenCount = Object.values(newMapLocations).filter((l: any) => l.studentControl > 55).length;

          const isGouxiongRouteActive = prev.currentFocusTree === 'gouxiong_tree' || !!newFlags.gouxiong_system_unlocked || !!newFlags.gx_anarchy_phase || prev.leader.name === '狗熊';
          const isWuRouteActive = newCurrentFocusTree === 'wu_tree' || newCurrentFocusTree.startsWith('wu_tree_p2') || !!newFlags.wu_route_active;

          const ultimatum = newCrises.find(c => c.id === 'wu_crackdown');
          const recovered = redCount < CAMPUS_COUNTERATTACK.ultimatumLost || newStats.stab >= CAMPUS_COUNTERATTACK.stability;
          const enteringAnotherRoute = newCurrentFocusTree !== prev.currentFocusTree;
          const collapsePending = newFlags.school_counterattack_complete
            && (newActiveEvent?.id === 'treeA_final_collapse_choice_event' || newActiveEvent?.id === 'despair_route_entry_event');
          if (ultimatum && (recovered || enteringAnotherRoute || collapsePending || ultimatum.daysLeft <= 0)) {
            newCrises = newCrises.filter(c => c.id !== 'wu_crackdown');
            newFlags.wu_crackdown_generated = false;
            if (!enteringAnotherRoute && !collapsePending) {
              if (recovered) queueEvent(STORY_EVENTS.wu_reprieve_event);
              else queueEvent(newCurrentFocusTree === 'treeA'
                ? STORY_EVENTS.treeA_final_collapse_choice_event : STORY_EVENTS.wu_crackdown_entry_event, true);
            }
          }

          if (prev.currentFocusTree === 'treeA' && newCurrentFocusTree === 'treeA' && !newFlags.map_struggle_ended) newFlags.treeA_days_elapsed = Number(newFlags.treeA_days_elapsed ?? 0) + 1;

          if (newCurrentFocusTree === 'treeA' && !newFlags.treeA_counterattack_choice_fired && !newFlags.treeA_counterattack_resolved && !newFlags.map_struggle_ended && !prev.flags['yang_yule_route_started'] && !prev.flags['jidi_takeover_complete'] && !isGouxiongRouteActive && !isWuRouteActive) {
            if (isDarkCrossroadsReady(Number(newFlags.treeA_days_elapsed ?? 0), redCount, newStats)
                && !collapsePending && !(ultimatum && ultimatum.daysLeft <= 0 && !recovered)) {
              newFlags.treeA_counterattack_choice_fired = true;
              queueEvent(STORY_EVENTS.treeA_counterattack_choice_event, true);
            }
          }

          if (!ultimatum && !collapsePending && !enteringAnotherRoute && redCount >= CAMPUS_COUNTERATTACK.ultimatumLost && newStats.stab < CAMPUS_COUNTERATTACK.stability && !prev.flags['game_over_triggered'] && !prev.flags['yang_yule_route_started'] && !prev.flags['jidi_takeover_complete'] && !isGouxiongRouteActive && !isWuRouteActive && newCurrentFocusTree !== 'treeA_pan_despair') {
            // 只在防线恶化时发出新的通牒。
            if (!newFlags.wu_crackdown_generated && !newCrises.some(c => c.id === 'wu_crackdown')) {
              newFlags.wu_crackdown_generated = true;
              newCrises = [...newCrises, {
                id: 'wu_crackdown',
                title: '吴福军最后通牒',
                daysLeft: 12,
                totalDays: 12,
                description: '学生控制区域持续萎缩，吴福军下达最后通牒。若12天内无法重夺控制区（≥5个建筑失守且稳定度<35视为恶化），保安队将发动总攻。',
                resolutionText: '失守建筑少于5个，或稳定度达到35（通牒自动撤回）',
                expiryText: '触发命运分流：进入吴福军铁腕时代或潘仁越绝望线',
              }];
              newChronicle = pushChronicle(newChronicle, {
                date: newDate.getTime(),
                type: 'crisis',
                title: '危机爆发：吴福军最后通牒',
                description: '控制区域过少，保安队总攻在即。',
                routeTag: treeRouteTag(newCurrentFocusTree),
                importance: 3,
              });
              if (newActiveEvent?.id !== 'treeA_counterattack_choice_event') queueEvent(STORY_EVENTS.wu_ultimatum_event);
            }
          } else if (!newActiveEvent && !newCrises.some(c => c.id === 'school_counterattack') && greenCount >= 5 && newStats.tpr <= 0 && newStats.stab < 30 && !prev.flags['game_over_triggered'] && !prev.flags['yang_yule_route_started'] && !prev.flags['jidi_takeover_complete'] && !isGouxiongRouteActive && !isWuRouteActive && newCurrentFocusTree !== 'treeA_pan_despair') {
            newFlags['game_over_triggered'] = true;
            newChronicle = pushChronicle(newChronicle, {
              date: newDate.getTime(),
              type: 'ending',
              title: `结局达成：${ENDING_BY_ID['game_over_anarchy']?.title ?? '升学率雪崩'}`,
              routeTag: ENDING_BY_ID['game_over_anarchy']?.routeTag,
              importance: 3,
            });
            return {
              ...prev,
              activeSuperEvent: GAME_OVER_ANARCHY,
              flags: newFlags,
              mapLocations: newMapLocations,
              chronicle: newChronicle,
              gameEnding: 'game_over_anarchy'
            };
          }

        // ===== v8.5 吴福军镇压线每日逻辑 =====
          if (isWuRouteActive && newWuState) {
            const wuLocal = { ...newWuState };

            // v8.6.1 旧存档迁移：早期的 wu_tree_phase2 树id按判定映射到三条新路线
            if (prev.currentFocusTree === 'wu_tree_phase2') {
              newCurrentFocusTree = newFlags.wu_bureau_verdict === 'praise' ? 'wu_tree_p2_feng'
                : newFlags.wu_bureau_verdict === 'reprimand' ? 'wu_tree_p2_spring'
                : 'wu_tree_p2_coup';
            }

            // v8.6.1 吴福军自动受聘为顾问（铁腕时代专属加强版，兜底覆盖所有入口路径）
            if (!newAdvisors.some(a => a && a.id === 'wu_fujun')) {
              const emptySlot = newAdvisors.findIndex(a => !a);
              if (emptySlot >= 0) {
                newAdvisors[emptySlot] = WU_ROUTE_ADVISOR;
                newChronicle = pushChronicle(newChronicle, {
                  date: newDate.getTime(),
                  type: 'leader',
                  title: '吴福军受聘为「戒严总指挥」',
                  description: '铁腕时代专属顾问：每日稳定度 +0.4%，SS -0.4%，激进愤怒 -0.3，PP +0.3。',
                  routeTag: '铁腕时代',
                  importance: 2,
                });
              } else if (!newFlags.wu_advisor_full_warned) {
                newFlags.wu_advisor_full_warned = true;
                queueEvent({
                  id: 'wu_advisor_slots_full',
                  title: '顾问名额已满',
                  description: '吴福军的委任状已经拟好——「戒严总指挥」四个字，用的是烫金字体。\n\n但行政办的人小心翼翼地提醒：顾问名额已满，除非您先解聘一人，否则吴主任只能以现有职务工作。\n\n封安宝盯着名单看了很久，把委任状锁进了抽屉。\n\n有人看见吴福军当天下午在保安室里，把那张烫金字的委任状草稿，看了一遍又一遍。',
                  buttonText: '先这样吧。',
                  isStoryEvent: true,
                });
              }
            }

            // 残党刷新：向未净化的地块散布革命残党细胞
            if (wuLocal.guerrillaStrength > 5 && Math.random() < 0.12 + wuLocal.guerrillaStrength / 300) {
              const dirtyTiles = ALL_SUB_TILES.filter(t => ((newFlags[`tile_ctrl_${t.id}`] as number | undefined) ?? 8) > 5);
              if (dirtyTiles.length > 0) {
                const t = dirtyTiles[Math.floor(Math.random() * dirtyTiles.length)];
                const cellKey = `wu_cell_${t.id}`;
                if (newFlags[cellKey] === undefined) newFlags[cellKey] = 0;
              }
            }

            // 残党细胞成长：5天未被清除则夺回地块控制，并按区域触发不同角色的造反事件链 (v8.6)
            ALL_SUB_TILES.forEach(t => {
              const cellKey = `wu_cell_${t.id}`;
              if (newFlags[cellKey] !== undefined) {
                newFlags[cellKey] = (newFlags[cellKey] as number) + 1;
                if ((newFlags[cellKey] as number) >= 5) {
                  delete newFlags[cellKey];
                  newFlags[`tile_ctrl_${t.id}`] = Math.min(100, ((newFlags[`tile_ctrl_${t.id}`] as number | undefined) ?? 8) + 15);
                  wuLocal.guerrillaStrength = Math.min(100, wuLocal.guerrillaStrength + 2);
                  // v8.6 分区造反：不同区域由不同角色带头；每区角色事件仅触发一次（B3两级），之后只结算数值
                  const bid = t.buildingId;
                  const upKey = `wu_uprising_${bid}_n`;
                  const upN = ((newFlags[upKey] as number | undefined) ?? 0) + 1;
                  newFlags[upKey] = upN;
                  wuLocal.studentAnger = Math.min(100, wuLocal.studentAnger + (2 + upN));
                  const firedKey = `wu_uprising_${bid}_event_fired`;
                  const uprisingEventMap: Record<string, any> = {
                    b1b2: STORY_EVENTS.wu_uprising_dorm_event,
                    auditorium: STORY_EVENTS.wu_uprising_aud_event,
                    lab: STORY_EVENTS.wu_uprising_lab_event,
                    playground: STORY_EVENTS.wu_uprising_playground_event,
                    admin: STORY_EVENTS.wu_uprising_admin_event,
                  };
                  let upEvent: any = null;
                  if (bid === 'b3') {
                    if (!newFlags[`wu_uprising_b3_1_fired`]) {
                      newFlags[`wu_uprising_b3_1_fired`] = true;
                      upEvent = STORY_EVENTS.wu_uprising_b3_event;
                    } else if (!newFlags[`wu_uprising_b3_2_fired`]) {
                      newFlags[`wu_uprising_b3_2_fired`] = true;
                      upEvent = STORY_EVENTS.wu_uprising_b3_2_event;
                    }
                  } else if (!newFlags[firedKey] && uprisingEventMap[bid]) {
                    newFlags[firedKey] = true;
                    upEvent = uprisingEventMap[bid];
                  }
                  if (upEvent) {
                    if (bid === 'auditorium') wuLocal.teacherSupport = Math.min(100, wuLocal.teacherSupport + 3);
                    if (bid === 'lab') wuLocal.publicOpinion = Math.min(100, wuLocal.publicOpinion + 5);
                    if (bid === 'admin') {
                      wuLocal.publicOpinion = Math.min(100, wuLocal.publicOpinion + 8);
                      wuLocal.fengTrust = Math.max(0, wuLocal.fengTrust - 3);
                    }
                    queueEvent(upEvent);
                  }
                }
              }
            });

            // 数值漂移
            wuLocal.guerrillaStrength = Math.max(0, Math.min(100, wuLocal.guerrillaStrength
              + (wuLocal.studentAnger >= 50 ? 0.15 : -0.1)
              - wuLocal.martialLawLevel * 0.08));
            wuLocal.studentAnger = Math.max(0, Math.min(100, wuLocal.studentAnger
              + wuLocal.martialLawLevel * 0.15 + 0.1
              - (newFlags.wu_club_concession_done ? 0.25 : 0)
              - (newFlags.wu_negotiation_open ? 0.1 : 0)));
            wuLocal.wuAmbition = Math.max(0, Math.min(100, wuLocal.wuAmbition
              + wuLocal.martialLawLevel * 0.06
              + (newFlags.wu_armed_guard ? 0.08 : 0)
              + (newFlags.wu_first_strike_right ? 0.06 : 0)));
            wuLocal.fengTrust = Math.max(0, Math.min(100, wuLocal.fengTrust
              + (newStats.stab >= 60 ? 0.1 : -0.05)
              - (wuLocal.wuAmbition >= 60 ? 0.1 : 0)
              - (newFlags.wu_negotiation_open ? 0.05 : 0)));
            wuLocal.publicOpinion = Math.max(0, Math.min(100, wuLocal.publicOpinion
              + wuLocal.studentAnger / 600
              + (newFlags.wu_armed_guard ? 0.06 : 0)
              - (newFlags.wu_parents_forum_done ? 0.1 : 0)
              - (newFlags.wu_negotiation_open ? 0.08 : 0)));

            // v8.6 教师支持自然漂移（稳定度/护校队影响）
            wuLocal.teacherSupport = Math.max(0, Math.min(100, wuLocal.teacherSupport
              + (newStats.stab >= 55 ? 0.03 : -0.02)
              - (newFlags.wu_armed_guard ? 0.03 : 0)));

            // v8.6 舆论压力≥80：教育局施压，稳定度每日下滑
            if (wuLocal.publicOpinion >= 80) {
              newStats.stab = Math.max(0, newStats.stab - 0.2);
            }

            // v8.6 吴福军态度「枪已上膛」：未经请示的先斩后奏行动
            if (getWuAttitude(wuLocal) === 4 && Math.random() < 0.06) {
              const autonomyTiles = ALL_SUB_TILES.filter(t => ((newFlags[`tile_ctrl_${t.id}`] as number | undefined) ?? 8) > 5);
              if (autonomyTiles.length > 0) {
                const at = autonomyTiles[Math.floor(Math.random() * autonomyTiles.length)];
                newFlags[`tile_ctrl_${at.id}`] = Math.max(0, ((newFlags[`tile_ctrl_${at.id}`] as number | undefined) ?? 8) - 10);
                wuLocal.guerrillaStrength = Math.max(0, wuLocal.guerrillaStrength - 3);
                wuLocal.studentAnger = Math.min(100, wuLocal.studentAnger + 5);
                wuLocal.crackdownActions = wuLocal.crackdownActions + 1;
                queueEvent({
                  id: `wu_autonomy_${newDate.getTime()}`,
                  title: '未经请示的行动',
                  description: `凌晨的校园广播没有任何预告：“接安保部通知，${at.name}发现可疑情况，全体人员保持室内安静。”\n\n第二天早上，封安宝才知道发生了什么：吴福军昨晚带队突袭了${at.name}，没收“可疑物品”一箱，带走学生两名。\n\n“谁让你动的？”封安宝在电话里压着声音。\n\n“情况紧急，来不及请示。”吴福军的语气很轻松，“校长放心，第一百条，我背得熟。”\n\n挂了电话，封安宝看着窗外，久久没有动。枪，已经学会了自己上膛。`,
                  buttonText: '枪的脾气，越来越大了。',
                  isStoryEvent: true,
                  effectsText: [`${at.name}控制度 -10，残党实力 -3，学生愤怒 +5`]
                });
              }
            }

            // 和解谈判推进
            if (newFlags.wu_negotiation_open && wuLocal.negotiationProgress > 0 && wuLocal.negotiationProgress < 100) {
              wuLocal.negotiationProgress = Math.max(0, Math.min(100, wuLocal.negotiationProgress
                + (wuLocal.teacherSupport + 100 - wuLocal.studentAnger) / 160));
              if (wuLocal.negotiationProgress >= 40 && !newFlags.wu_neg_40_fired) {
                newFlags.wu_neg_40_fired = true;
                queueEvent(STORY_EVENTS.wu_negotiation_40_event);
              }
              if (wuLocal.negotiationProgress >= 70 && !newFlags.wu_neg_70_fired) {
                newFlags.wu_neg_70_fired = true;
                queueEvent(STORY_EVENTS.wu_negotiation_70_event);
              }
            }

            // 警戒阈值事件（一次性）
            if (wuLocal.guerrillaStrength >= 70 && !newFlags.wu_warn_guerrilla) {
              newFlags.wu_warn_guerrilla = true;
              queueEvent(STORY_EVENTS.wu_guerrilla_resurgence_event);
            }
            if (wuLocal.studentAnger >= 70 && !newFlags.wu_warn_anger) {
              newFlags.wu_warn_anger = true;
              queueEvent(STORY_EVENTS.wu_anger_boil_event);
            }
            if (wuLocal.wuAmbition >= 60 && !newFlags.wu_warn_ambition) {
              newFlags.wu_warn_ambition = true;
              queueEvent(STORY_EVENTS.wu_ambition_warning_event);
            }
            if (wuLocal.publicOpinion >= 60 && !newFlags.wu_warn_opinion) {
              newFlags.wu_warn_opinion = true;
              queueEvent(STORY_EVENTS.wu_opinion_event);
            }

            // v8.6 老角色事件链：王照凯 / 周晨 / 教师群体（数值在tick内结算，事件纯叙事）
            if (!newFlags.wu_wzk_arrested && newFlags.wu_arrest_unlocked && wuLocal.crackdownActions >= 8 && wuLocal.guerrillaStrength >= 35 && wuLocal.studentAnger >= 45) {
              newFlags.wu_wzk_arrested = true;
              wuLocal.guerrillaStrength = Math.max(0, wuLocal.guerrillaStrength - 15);
              wuLocal.studentAnger = Math.min(100, wuLocal.studentAnger + 15);
              wuLocal.publicOpinion = Math.min(100, wuLocal.publicOpinion + 8);
              queueEvent(STORY_EVENTS.wu_wzk_arrest_event);
            }
            if (newFlags.wu_wzk_arrested && !newFlags.wu_wzk_trial_fired && wuLocal.crackdownActions >= 15) {
              newFlags.wu_wzk_trial_fired = true;
              wuLocal.studentAnger = Math.min(100, wuLocal.studentAnger + 10);
              wuLocal.publicOpinion = Math.min(100, wuLocal.publicOpinion + 10);
              wuLocal.teacherSupport = Math.max(0, wuLocal.teacherSupport - 5);
              queueEvent(STORY_EVENTS.wu_wzk_trial_event);
            }
            if (!newFlags.wu_zhouchen_candle_fired && wuLocal.studentAnger >= 55 && wuLocal.teacherSupport <= 55 && wuLocal.martialLawLevel <= 2) {
              newFlags.wu_zhouchen_candle_fired = true;
              wuLocal.studentAnger = Math.max(0, wuLocal.studentAnger - 6);
              wuLocal.teacherSupport = Math.min(100, wuLocal.teacherSupport + 8);
              queueEvent(STORY_EVENTS.wu_zhouchen_candle_event);
            }
            if (!newFlags.wu_zhouchen_suspension_fired && wuLocal.crackdownActions >= 12 && wuLocal.teacherSupport <= 40) {
              newFlags.wu_zhouchen_suspension_fired = true;
              wuLocal.teacherSupport = Math.max(0, wuLocal.teacherSupport - 8);
              wuLocal.studentAnger = Math.min(100, wuLocal.studentAnger + 10);
              wuLocal.publicOpinion = Math.min(100, wuLocal.publicOpinion + 8);
              wuLocal.fengTrust = Math.max(0, wuLocal.fengTrust - 3);
              queueEvent(STORY_EVENTS.wu_zhouchen_suspension_event);
            }
            if (!newFlags.wu_teacher_petition_fired && wuLocal.teacherSupport <= 25) {
              newFlags.wu_teacher_petition_fired = true;
              wuLocal.teacherSupport = Math.min(100, wuLocal.teacherSupport + 5);
              wuLocal.publicOpinion = Math.min(100, wuLocal.publicOpinion + 10);
              wuLocal.fengTrust = Math.max(0, wuLocal.fengTrust - 5);
              queueEvent(STORY_EVENTS.wu_teacher_petition_event);
            }

            // 镇压失败：残党实力满则反攻
            if (wuLocal.guerrillaStrength >= 100 && !newFlags.wu_failure_queued) {
              newFlags.wu_failure_queued = true;
              queueEvent(STORY_EVENTS.wu_failure_event);
            }

            if (newCurrentFocusTree === 'wu_tree') {
              if (!newFlags.wu_night_interrogation_fired && (wuLocal.crackdownActions ?? 0) >= 3) {
                newFlags.wu_night_interrogation_fired = true;
                queueEvent(STORY_EVENTS.wu_night_interrogation_event);
              }
              if (!newFlags.wu_feng_wu_dinner_fired && wuLocal.wuAmbition >= 40) {
                newFlags.wu_feng_wu_dinner_fired = true;
                queueEvent(STORY_EVENTS.wu_feng_wu_dinner_event);
              }
            }
            newWuState = wuLocal;
          }
        }

        const government = getRouteGovernment(prev.currentFocusTree, newCurrentFocusTree, newLawSystem);
        if (government) {
          newLawSystem = government.lawSystem;
          newIdeologies = government.ideologies;
        }
        const focusLawNotice = lawChangeEvent(prev.lawSystem, newLawSystem,
          newCompletedFocuses.length > prev.completedFocuses.length ? `国策「${getFocusNodes(newCurrentFocusTree).find(n => n.id === newCompletedFocuses[newCompletedFocuses.length - 1])?.title ?? '剧情推进'}」` : '剧情推进', newDate);
        if (focusLawNotice) queueEvent(focusLawNotice);
        if (!newActiveEvent && newActiveStoryEvents.length > 0) {
          newActiveEvent = newActiveStoryEvents.shift() || null;
        }

        const openingGuide = nextOpeningGuidance({ ...prev, date: newDate, stats: newStats, flags: newFlags, completedFocuses: newCompletedFocuses, currentFocusTree: newCurrentFocusTree, activeEvent: newActiveEvent, activeStoryEvents: newActiveStoryEvents, activeMinigame: newActiveMinigame, activeSuperEvent: newActiveSuperEvent });
        if (openingGuide) {
          newFlags[`${openingGuide}_seen`] = true;
          newFlags.opening_guidance_day = Math.floor((Date.UTC(newDate.getFullYear(), newDate.getMonth(), newDate.getDate()) - Date.UTC(2023, 8, 1)) / 86400000);
          queueEvent(FLAVOR_EVENTS[openingGuide]);
        }
        const nextDay = recordCampaignDay(prev, advanceCampusEvents(advanceCommandDay({
          ...prev,
          date: newDate,
          isPaused: newIsPaused,
          stats: newStats,
          modifiers: newModifiers,
          nationalSpirits: newNationalSpirits,
          activeFocus: newActiveFocus,
          completedFocuses: newCompletedFocuses,
          chronicle: newChronicle,
          crises: newCrises,
          wuState: newWuState,
          decisionCooldowns: newDecisionCooldowns,
          activeMinigame: newActiveMinigame,
          activeSuperEvent: newActiveSuperEvent,
          activeStoryEvents: newActiveStoryEvents,
          flags: newFlags,
          mapLocations: newMapLocations,
          activeEvent: newActiveEvent,
          leader: newLeader,
          ideologies: newIdeologies,
          gameEnding: newGameEnding,
          currentFocusTree: newCurrentFocusTree,
          advisors: newAdvisors,
          unlockedMinigames: newUnlockedMinigames,
          cyberDeconstruction: newCyberDeconstruction,
          reformState: newReformState,
          yangYuleState: newYangYuleState,
          gouxiongState: newGouxiongState,
          studentAssemblyFactions: newStudentAssemblyFactions,
          parliamentState: newParliamentState,
          electionState: newElectionState,
          jidiCorporateState: newJidiCorporateState,
          redToadState: newRedToadState,
          lawSystem: newLawSystem,
        })), paperUpkeep);
        const cleaned = reconcileRouteSpirits(cleanAssemblyCrises(nextDay));
        const value = advanceHeyiLight(cleaned);
        const history = cleaned.heyiLightHistory ?? [cleaned.heyiLightValue ?? 50];
        return settleCampusMilestones({ ...cleaned, heyiLightValue: value, heyiLightHistory: [...history.slice(-13), value] });
      });
    }, delay);

    return () => clearInterval(interval);
  }, [tutorialStep, gameState.isPaused, gameState.activeEvent, gameState.activeSuperEvent, gameState.activeMinigame, gameState.gameSpeed]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (tutorialStep !== null) return;
      if (e.key === '`' || e.key === '~') {
        e.preventDefault();
        setIsConsoleOpen(prev => !prev);
        return;
      }

      if (e.key === 'Escape' && appMode === 'game') {
        e.preventDefault();
        if (isInGameMenuOpen) {
          closeInGameMenu();
        } else {
          openInGameMenu();
        }
        return;
      }

      if (isConsoleOpen) return;

      if (appMode === 'game' && e.code === 'F5') {
        e.preventDefault();
        handleQuickSave();
        return;
      }

      if (appMode === 'game' && e.code === 'F9') {
        e.preventDefault();
        handleQuickLoad();
        return;
      }

      if (e.code === 'Space' && !gameState.activeEvent && !gameState.activeSuperEvent && !gameState.activeMinigame) {
        e.preventDefault();
        setGameState(prev => ({ ...prev, isPaused: !prev.isPaused }));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    appMode,
    gameState.activeEvent,
    gameState.activeSuperEvent,
    gameState.activeMinigame,
    isConsoleOpen,
    isInGameMenuOpen,
    tutorialStep,
  ]);

  const handleConsoleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const args = consoleInput.trim().split(' ');
    if (args.length === 1 && args[0].toLowerCase() === 'debug') {
      setGameState(prev => ({
        ...prev,
        flags: { ...prev.flags, debug_mode: !prev.flags.debug_mode }
      }));
    } else if (args.length === 2) {
      const command = args[0].toLowerCase();
      const value = parseFloat(args[1]);

      // map <phase> - 快捷切换地图阶段
      if (command === 'map') {
        const phaseFlags: Record<string, Record<string, any>> = {
          rebellion: { rebellion_started: true },
          polling: { polling_stations_unlocked: true },
          peace: { map_struggle_ended: true },
          jidi: { jidi_takeover_complete: true, jidi_new_era_active: true },
          yang: { yang_yule_route_started: true },
          lu: { lu_purge_map_phase: true, red_toad_politburo_unlocked: true },
          haobang: { haobang_commune_map_phase: true, red_toad_politburo_unlocked: true },
          reform: { map_phase_ended: true },
        };
        const flags = phaseFlags[args[1].toLowerCase()];
        if (flags) {
          setGameState(prev => {
            const next: any = { ...prev, flags: { ...prev.flags, ...flags } };
            // 确保 lu/haobang 下 redToadState 已初始化
            const phase = args[1].toLowerCase();
            if ((phase === 'lu' || phase === 'haobang') && !prev.redToadState) {
              next.redToadState = {
                overallConsensus: 55,
                factions: {
                  orthodox: { influence: 30, loyalty: 70, retired: false },
                  bear: { influence: 25, loyalty: 40, retired: false },
                  pan: { influence: 15, loyalty: 20, retired: false },
                  anarchy: { influence: 10, loyalty: 60, retired: false },
                  testTaker: { influence: 20, loyalty: 50, retired: false },
                },
                activeBillId: null, billCooldown: 0,
                historicalBills: [], availableBills: [],
              };
            }
            return next;
          });
        }
      }

      if (!isNaN(value)) {
        setGameState(prev => {
          const newStats = { ...prev.stats };
          if (command === 'pp') newStats.pp += value;
          if (command === 'ss') newStats.ss = Math.min(100, Math.max(0, newStats.ss + value));
          if (command === 'stab') newStats.stab = Math.min(100, Math.max(0, newStats.stab + value));
          if (command === 'tpr') newStats.tpr += value;
          if (command === 'sanity') newStats.studentSanity = Math.min(100, Math.max(0, newStats.studentSanity + value));
          if (command === 'anger') newStats.radicalAnger = Math.min(100, Math.max(0, newStats.radicalAnger + value));
          if (command === 'unity') newStats.allianceUnity = Math.min(100, Math.max(0, newStats.allianceUnity + value));
          if (command === 'centralization') newStats.partyCentralization = Math.min(100, Math.max(0, newStats.partyCentralization + value));
          // 'yy 1' — 强制解锁杨特出山决议（数值任意）
          if (command === 'yy') return { ...prev, stats: newStats, flags: { ...prev.flags, yang_yule_condition_met: true, yang_yule_decision_unlocked: true } };

          return { ...prev, stats: newStats };
        });
      }
    } else if (args.length === 3) {
      // ctrl <tid> <value> - 设置指定地块控制度
      if (args[0].toLowerCase() === 'ctrl') {
        const tid = args[1];
        const val = parseFloat(args[2]);
        if (!isNaN(val) && ALL_SUB_TILES.some(t => t.id === tid)) {
          setGameState(prev => ({
            ...prev,
            flags: { ...prev.flags, [`tile_ctrl_${tid}`]: Math.max(0, Math.min(100, Math.round(val))) }
          }));
        }
      }
    }
    setConsoleInput('');
    setIsConsoleOpen(false);
  };

  const togglePause = () => {
    if (tutorialStep !== null) return;
    setGameState(prev => ({ ...prev, isPaused: !prev.isPaused }));
  };
  const pendingPhotoKey = newCampusPhotos(gameState).join(',');
  const unreadPhotos = gameState.campusPhotos?.filter(photo => !photo.seen).length ?? 0;
  useEffect(() => {
    if (appMode !== 'game' || !pendingPhotoKey) return;
    setGameState(prev => {
      const ids = newCampusPhotos(prev);
      const photos = prev.campusPhotos ?? [];
      if (!ids.length) return prev;
      const date = prev.date.toLocaleDateString('zh-CN');
      return { ...prev, campusPhotos: [...photos, ...ids.map(id => ({ id, date, seen: false }))] };
    });
  }, [appMode, pendingPhotoKey]);
  const heyiSceneKey = getHeyiSceneKey(gameState);
  const observedHeyiKey = gameState.flags.heyi_light_observation?.key;
  useEffect(() => {
    if (appMode !== 'game') return;
    if (isHeyiLightOpen || !observedHeyiKey && getHeyiRoute(gameState) === 'opening') setGameState(observeHeyiLight);
  }, [appMode, isHeyiLightOpen, heyiSceneKey, observedHeyiKey]);

  const toggleFocusTree = () => setShowFocusTree(prev => !prev);

  const hireAdvisor = (slotIndex: number, advisor: Advisor) => {
    setGameState(prev => {
      const newAdvisors = [...prev.advisors];
      newAdvisors[slotIndex] = advisor;
      
      let newActiveEvent = prev.activeEvent;
      let newActiveStoryEvents = [...prev.activeStoryEvents];
      let newIsPaused = prev.isPaused;

      const queueEvent = (event: any) => {
        if (!newActiveEvent) {
          newActiveEvent = event;
          newIsPaused = true;
        } else {
          newActiveStoryEvents.push(event);
        }
      };

      const isPanRoute = prev.currentFocusTree === 'treeA_pan' || prev.currentFocusTree === 'treeA_pan_despair';
      const isWangTrueLeftRoute = prev.currentFocusTree === 'treeA_true_left' && prev.leader.name === '王照凯';

      if (advisor.id === 'zhou_chen' && isPanRoute && !prev.flags['zhou_chen_hire_event_fired']) {
        queueEvent(STORY_EVENTS.hire_zhou_chen_event);
      } else if (advisor.id === 'zhou_chen' && !isPanRoute) {
        // Do not fire Pan route-only event on other routes (e.g. Jidi line).
      } else if (advisor.id === 'you_guanglei') {
        queueEvent(STORY_EVENTS.hire_you_guanglei_event);
      } else if (advisor.id === 'gouxiong_advisor' && isWangTrueLeftRoute && !prev.flags['gx_hire_under_wzk_true_left_event_fired']) {
        queueEvent(STORY_EVENTS.gx_hire_under_wzk_true_left_event);
      }

      const nextFlags = {
        ...prev.flags,
        ...(advisor.id === 'zhou_chen' && isPanRoute ? { zhou_chen_hire_event_fired: true } : {}),
        ...(advisor.id === 'gouxiong_advisor' && isWangTrueLeftRoute ? { gx_hire_under_wzk_true_left_event_fired: true } : {}),
      };

      return {
        ...prev,
        stats: { ...prev.stats, pp: prev.stats.pp - advisor.cost },
        advisors: newAdvisors,
        activeEvent: newActiveEvent,
        activeStoryEvents: newActiveStoryEvents,
        flags: nextFlags,
        isPaused: newIsPaused
      };
    });
  };

  const dismissAdvisor = (slotIndex: number) => {
    setGameState(prev => {
      if (!prev.advisors[slotIndex]) return prev;
      const newAdvisors = [...prev.advisors];
      newAdvisors[slotIndex] = null;
      return {
        ...prev,
        advisors: newAdvisors,
      };
    });
  };

  const cancelActiveFocus = () => {
    setGameState(prev => {
      if (!prev.activeFocus) return prev;
      return {
        ...prev,
        activeFocus: null,
        isPaused: true,
      };
    });
  };

  const startFocus = (focusId: string) => {
    const currentNodes = getFocusNodes(gameState.currentFocusTree);
    const node = currentNodes.find(n => n.id === focusId);
    if (!node) return;
    
    setGameState(prev => {
      if (prev.activeFocus || prev.activeEvent || prev.activeMinigame || prev.activeSuperEvent
          || prev.gameEnding || prev.stats.pp < 0 || prev.completedFocuses.includes(node.id)
          || !hasFocusRequirements(node, prev.completedFocuses) || node.isHidden?.(prev)
          || node.mutuallyExclusive?.some(id => prev.completedFocuses.includes(id))
          || (node.canStart && !node.canStart(prev))) return prev;
      let newFlags = { ...prev.flags };
      let newActiveEvent = prev.activeEvent;
      let newIsPaused = prev.isPaused;
      
      // Check condition for Yang Yule route when starting charge_b3
      if (focusId === 'charge_b3') {
        const hasYangYule = prev.advisors.some(a => a?.id === 'yang_yule');
        if (prev.stats.stab < 35 && hasYangYule) {
          newFlags['yang_yule_condition_met'] = true;
          if (!newActiveEvent) {
            newActiveEvent = {
              id: 'yang_yule_condition_met_event',
              title: '特级教师的注视',
              description: '隔着二楼办公室的百叶窗，杨玉乐静静注视着B3教学楼方向翻涌的红黑旗帜与滚滚浓烟。这位在合一官场浸淫三十载的特级教师比谁都清楚——当封安宝的铁腕镇压将校园稳定度逼破安全底线、愤怒的学子与防暴队撞得头破血流之时，恰恰是他这种“温和改良派”出面收拾残局的天赐良机。他轻轻吹开保温杯里的枸杞，朝行政楼顶层的方向露出了意味深长的微笑。\n\n系统提示：杨玉乐路线前置条件已达成。B3起义国策完成10天后，右侧决议栏将解锁「杨特出山」。',
              buttonText: '这只老狐狸...',
              isStoryEvent: true,
            };
          }
        } else if (hasYangYule && prev.stats.stab >= 35) {
          if (!newActiveEvent) {
            newActiveEvent = {
              id: 'yang_yule_condition_fail_event',
              title: '时机尚未成熟',
              description: '杨玉乐皱着眉头放下了桌上那部红色内线座机的话筒。尽管他早已在九月中旬戴上了特级教师的桂冠并进入了核心顾问班子，但眼下封安宝对校园大局依然握有相当的掌控力。这位精明的老狐狸深知，在旧秩序尚未彻底失控（稳定度跌破35）之前贸然露头，不仅当不成各方拥戴的“救世主”，反而会沦为封校长立威的替罪羊。\n\n提示：需在稳定度 < 35 且已聘用杨玉乐为顾问的前提下推进B3国策，方可解锁杨玉乐路线。',
              buttonText: '继续观望...',
              isStoryEvent: true,
            };
          }
        }

      }

      if (focusId === 'gx_dabi_route_trial' && !newFlags['focus_started_date_gx_dabi_route_trial']) {
        newFlags['focus_started_date_gx_dabi_route_trial'] = prev.date.getTime();
      }
      
      let newState = {
        ...prev,
        flags: newFlags,
        activeEvent: newActiveEvent,
        isPaused: newIsPaused,
        activeFocus: { id: focusId, daysLeft: prev.flags.debug_mode ? 1 : node.days, totalDays: node.days }
      };

      const startFocusSuperEvent = FOCUS_START_SUPER_EVENTS[focusId];
      if (startFocusSuperEvent) {
        newState.activeSuperEvent = startFocusSuperEvent;
      }

      if (node.onStart) {
        const partial = node.onStart(newState);
        // Apply partial state (similar to handleEventConfirm)
        if (partial.stats) newState.stats = { ...newState.stats, ...partial.stats };
        if (partial.flags) newState.flags = { ...newState.flags, ...partial.flags };
        if (partial.activeEvent) newState.activeEvent = partial.activeEvent;
        if (partial.activeSuperEvent) newState.activeSuperEvent = partial.activeSuperEvent;
        if (partial.mapLocations) newState.mapLocations = partial.mapLocations;
        if (partial.electionState) newState.electionState = partial.electionState;
        if ('gouxiongState' in partial) newState.gouxiongState = partial.gouxiongState;
        if (partial.activeMinigame !== undefined) newState.activeMinigame = partial.activeMinigame;
        if (partial.isPaused !== undefined) newState.isPaused = partial.isPaused;
        if (partial.lawSystem) newState.lawSystem = { ...getLawSystem(newState.lawSystem), ...partial.lawSystem };
      }

      return newState;
    });
    setShowFocusTree(false); // Close tree after selecting
  };

  /** v8.11 切换校内法案（150 PP） */
  const changeLaw = (categoryId: keyof LawSystemState, levelId: string) => {
    const cur = getLawSystem(gameState.lawSystem);
    if (cur[categoryId] === levelId) return;
    if (gameState.stats.pp < LAW_CHANGE_COST) {
      triggerError();
      return;
    }
    const cat = LAW_CATEGORIES.find(c => c.id === categoryId);
    const law = LAWS[levelId];
    setGameState(prev => ({
      ...prev,
      stats: { ...prev.stats, pp: prev.stats.pp - LAW_CHANGE_COST },
      lawSystem: { ...getLawSystem(prev.lawSystem), [categoryId]: levelId },
      activeEvent: prev.activeEvent ?? {
        id: `law_change_${categoryId}_${levelId}`,
        title: `全校通告：《${cat?.name ?? '法案'}》变更为「${law?.name ?? levelId}」`,
        description: law?.flavor ?? '',
        buttonText: '新规自明日起生效。',
      },
    }));
  };

  const triggerDecision = (decision: Decision) => {
    setGameState(prev => {
      const partialState = decision.effect(prev);
      // If the effect modified PP, use that modified PP minus the cost.
      // Otherwise, just subtract the cost from the previous PP.
      const newPP = (partialState.stats?.pp !== undefined ? partialState.stats.pp : prev.stats.pp) - decision.costPP;
      
      const resolved = {
        ...prev,
        ...partialState,
        stats: {
          ...prev.stats,
          ...(partialState.stats || {}),
          pp: newPP
        },
        decisionCooldowns: {
          ...prev.decisionCooldowns,
          [decision.id]: decision.cooldownDays
        }
      };
      const route = getCommandRoute(resolved).id;
      return reconcileRouteSpirits(decision.id === ROUTE_OPERATIONS[route].decision
        ? consumeRoutePreparation(resolved, route, 'decision').state
        : resolved);
    });
  };

  const handleEventConfirm = (choice?: EventChoice) => {
    setGameState(prev => {
      if (!prev.activeEvent) return prev;
      if (choice?.disabled?.(prev)) return prev;
      let newState = { ...prev, activeEvent: null, isPaused: false, flags: { ...prev.flags, ['event_seen_' + prev.activeEvent.id]: true } };
      const effectToApply = choice?.effect || prev.activeEvent?.effect;
      if (effectToApply) {
        const effectPartial = effectToApply(prev);
        if (effectPartial.campusEvents) newState.campusEvents = effectPartial.campusEvents;
        if (effectPartial.command) newState.command = effectPartial.command;
        if (effectPartial.stats) newState.stats = { ...newState.stats, ...effectPartial.stats };
        if (effectPartial.modifiers) newState.modifiers = { ...newState.modifiers, ...effectPartial.modifiers };
        if (effectPartial.nationalSpirits) newState.nationalSpirits = effectPartial.nationalSpirits;
        if (effectPartial.flags) newState.flags = { ...newState.flags, ...effectPartial.flags };
        if (effectPartial.activeEvent && effectPartial.activeEvent !== prev.activeEvent) newState.activeEvent = effectPartial.activeEvent;
        if (effectPartial.activeSuperEvent) newState.activeSuperEvent = effectPartial.activeSuperEvent;
        if (effectPartial.leader) newState.leader = effectPartial.leader;
        if (effectPartial.ideologies) newState.ideologies = effectPartial.ideologies;
        if (effectPartial.mapLocations) newState.mapLocations = effectPartial.mapLocations;
        if (effectPartial.gameEnding) newState.gameEnding = effectPartial.gameEnding;
        if (effectPartial.currentFocusTree) newState.currentFocusTree = effectPartial.currentFocusTree;
        if (effectPartial.activeFocus !== undefined) newState.activeFocus = effectPartial.activeFocus;
        if (effectPartial.completedFocuses) newState.completedFocuses = effectPartial.completedFocuses;
        if ('reformState' in effectPartial) newState.reformState = effectPartial.reformState;
        if ('yangYuleState' in effectPartial) newState.yangYuleState = effectPartial.yangYuleState;
        if ('cyberDeconstruction' in effectPartial) newState.cyberDeconstruction = effectPartial.cyberDeconstruction;
        if ('gouxiongState' in effectPartial) newState.gouxiongState = effectPartial.gouxiongState;
        if (effectPartial.jidiCorporateState) newState.jidiCorporateState = effectPartial.jidiCorporateState;
        if (effectPartial.activeStoryEvents) effectPartial.activeStoryEvents.forEach(event => { newState = { ...newState, ...enqueueEvent(newState, event) }; });
        if (effectPartial.advisors) newState.advisors = effectPartial.advisors;
        if (effectPartial.activeMinigame !== undefined) newState.activeMinigame = effectPartial.activeMinigame;
        if (effectPartial.studentAssemblyFactions) newState.studentAssemblyFactions = effectPartial.studentAssemblyFactions;
        if (effectPartial.parliamentState) newState.parliamentState = effectPartial.parliamentState;
        if (effectPartial.crises) newState.crises = effectPartial.crises;
        if (effectPartial.decisionCooldowns) newState.decisionCooldowns = effectPartial.decisionCooldowns;
        if (effectPartial.electionState) newState.electionState = effectPartial.electionState;
        if (effectPartial.jidiCorporateState) newState.jidiCorporateState = effectPartial.jidiCorporateState;
        if (effectPartial.redToadState) newState.redToadState = effectPartial.redToadState;
        if (effectPartial.wuState) newState.wuState = effectPartial.wuState;
        if (effectPartial.lawSystem) newState.lawSystem = { ...getLawSystem(newState.lawSystem), ...effectPartial.lawSystem };
      }

      if (newState.currentFocusTree !== prev.currentFocusTree
          && (newState.currentFocusTree === 'treeA_pan_despair' || newState.currentFocusTree === 'wu_tree')) {
        newState.activeFocus = null;
        newState.activeStoryEvents = newState.activeStoryEvents.filter(event =>
          !['treeA_counterattack_choice_event', 'treeA_final_collapse_choice_event', 'wu_ultimatum_event'].includes(event.id));
      }

      const government = getRouteGovernment(prev.currentFocusTree, newState.currentFocusTree, newState.lawSystem);
      if (government) Object.assign(newState, government);
      const storyLawNotice = lawChangeEvent(prev.lawSystem, newState.lawSystem, prev.activeEvent?.title ?? '剧情推进', prev.date);
      if (storyLawNotice) newState.activeStoryEvents = [...newState.activeStoryEvents, storyLawNotice];

      // v8.0 编年史：事件 / 领袖变更 / 路线切换 / 结局
      if (prev.activeEvent) {
        const newChronicle = [...(newState.chronicle ?? prev.chronicle ?? [])];
        if (prev.activeEvent.isStoryEvent) {
          newChronicle.push({
            date: prev.date.getTime(),
            type: 'event',
            title: prev.activeEvent.title,
            description: prev.activeEvent.effectsText?.[0],
            routeTag: treeRouteTag(newState.currentFocusTree),
            importance: 2,
          });
        }
        if (newState.leader.name !== prev.leader.name) {
          newChronicle.push({
            date: prev.date.getTime(),
            type: 'leader',
            title: `新任领导人：${newState.leader.name}`,
            description: newState.leader.title,
            routeTag: treeRouteTag(newState.currentFocusTree),
            importance: 3,
          });
        }
        if (newState.currentFocusTree !== prev.currentFocusTree) {
          newChronicle.push({
            date: prev.date.getTime(),
            type: 'route',
            title: `路线转折：${treeRouteTag(newState.currentFocusTree)}`,
            routeTag: treeRouteTag(newState.currentFocusTree),
            importance: 3,
          });
        }
        if (newState.gameEnding && newState.gameEnding !== prev.gameEnding) {
          newChronicle.push({
            date: prev.date.getTime(),
            type: 'ending',
            title: `结局达成：${ENDING_BY_ID[newState.gameEnding]?.title ?? newState.gameEnding}`,
            routeTag: ENDING_BY_ID[newState.gameEnding]?.routeTag,
            importance: 3,
          });
        }
        newState.chronicle = newChronicle.length > MAX_CHRONICLE_ENTRIES
          ? newChronicle.slice(newChronicle.length - MAX_CHRONICLE_ENTRIES)
          : newChronicle;
      }

      if (newState.flags.trigger_despair_from_infiltration) {
        newState.flags = { ...newState.flags, trigger_despair_from_infiltration: false };
        newState.activeEvent = STORY_EVENTS.despair_route_entry_event;
        newState.isPaused = true;
      } else if (newState.flags.trigger_wu_from_infiltration) {
        newState.flags = { ...newState.flags, trigger_wu_from_infiltration: false };
        newState.activeEvent = STORY_EVENTS.wu_crackdown_entry_event;
        newState.isPaused = true;
      }

      if (prev.activeEvent?.id === 'haobang_blank_event_3') {
        newState.flags = { ...newState.flags, haobang_post_blank_unlocked: true };
      }
      
      if (!newState.activeEvent && !newState.activeSuperEvent && newState.activeStoryEvents.length > 0) {
        newState.activeEvent = newState.activeStoryEvents[0];
        newState.activeStoryEvents = newState.activeStoryEvents.slice(1);
        newState.isPaused = true;
      }
      
      // Auto-pause if there are available focuses and no active focus
      if (!newState.activeFocus && !newState.activeEvent && !newState.activeSuperEvent && !newState.activeMinigame) {
        const currentNodes = getFocusNodes(newState.currentFocusTree);
        const hasAvailableFocus = currentNodes.some(n => 
          !newState.completedFocuses.includes(n.id) && 
          hasFocusRequirements(n, newState.completedFocuses) &&
          (!n.canStart || n.canStart(newState))
        );
        if (hasAvailableFocus) {
          newState.isPaused = true;
        }
      }
      
      return reconcileRouteSpirits(syncAssemblyConflict(newState));
    });
  };

  const handleSuperEventConfirm = () => {
    if (gameState.gameEnding) {
      setGameState(prev => ({ ...prev, activeSuperEvent: null }));
      return;
    }

    const activeSuperId = gameState.activeSuperEvent?.id;

    // Only B3 uprising should branch and switch focus tree.
    // Other super events are narrative highlights and must not reset tree progression.
    if (activeSuperId !== 'b3_uprising') {
      setGameState(prev => promotePendingEvent({ ...prev, activeSuperEvent: null }));
      return;
    }

    setIsTransitioning(true);
    setShowFocusTree(true); // Automatically open the focus tree to show the transition
    
    setGameState(prev => {
      let nextTree = 'treeA';
      let transitionEvent = FLAVOR_EVENTS.enter_treeA;
      
      // Determine next tree based on stats
      if (prev.stats.studentSanity < 20 && prev.stats.capitalPenetration > 80) {
        nextTree = 'gouxiong_tree';
        transitionEvent = FLAVOR_EVENTS.enter_treeC;
      } else {
        nextTree = 'treeA';
        transitionEvent = FLAVOR_EVENTS.enter_treeA;
      }

      if (prev.activeSuperEvent?.id !== 'b3_uprising') return prev;
      const government = getRouteGovernment(prev.flags.b3_handover_pending ? 'phase1' : prev.currentFocusTree, nextTree, prev.lawSystem);
      const notice = lawChangeEvent(prev.lawSystem, government?.lawSystem ?? prev.lawSystem, transitionEvent.title, prev.date);
      const pending = (prev.activeEvent ? [prev.activeEvent, ...prev.activeStoryEvents] : prev.activeStoryEvents)
        .filter(event => event.id !== 'strike_b3_success');
      return reconcileRouteSpirits({
        ...prev,
        activeSuperEvent: null,
        ...government,
        flags: { ...prev.flags, b3_handover_pending: false },
        activeStoryEvents: notice ? [notice, ...pending] : pending,
        activeEvent: transitionEvent,
        isPaused: false,
        currentFocusTree: nextTree,
        completedFocuses: [], // Reset focuses for the new tree
        // v8.0 编年史：B3起义后的路线转折
        chronicle: nextTree !== prev.currentFocusTree
          ? pushChronicle([...(prev.chronicle ?? [])], {
              date: prev.date.getTime(),
              type: 'route',
              title: `路线转折：${treeRouteTag(nextTree)}`,
              routeTag: treeRouteTag(nextTree),
              importance: 3,
            })
          : prev.chronicle,
      });
    });
    
    setTimeout(() => setIsTransitioning(false), 1000);
  };

  const handleMinigameComplete = (result: boolean | NegotiationMinigameResult | FrequencyWarResult | PrintResult | PosterResult | CrackdownResult) => {
    const success = typeof result === 'boolean' ? result : ('success' in result ? (result as NegotiationMinigameResult).success : true);
    setGameState(prev => {
      const newStats = { ...prev.stats };
      const newSpirits = [...prev.nationalSpirits];
      let newEvent = prev.activeEvent;
      let newFlags = { ...prev.flags };
      let newWuState = prev.wuState;
      let newRedToadState = prev.redToadState;

      if (prev.activeMinigame === 'frequency_war') {
        const fr = result as unknown as FrequencyWarResult;
        // 行政楼地块控制度加成
        ['admin_main', 'admin_gym'].forEach(tid => {
          newFlags[`tile_ctrl_${tid}`] = Math.max(0, Math.min(100, (newFlags[`tile_ctrl_${tid}`] as number ?? 30) + fr.adminCtrlBonus));
        });
        // 广播站特殊加成
        newFlags[`tile_ctrl_admin_main`] = Math.max(0, Math.min(100, (newFlags[`tile_ctrl_admin_main`] as number ?? 30) + fr.adminCtrlBonus));

        switch (fr.tier) {
          case 'critical': // 完美接管
            newStats.ss = Math.min(100, newStats.ss + 30);
            newStats.pp += 20;
            newStats.allianceUnity = Math.min(100, newStats.allianceUnity + 10);
            newSpirits.push({ id: 'awakened_binhu', name: '被唤醒的滨湖', description: "行政楼顶层的广播发射塔终于易手，校方长达数年的舆论垄断在一夜之间土崩瓦解。如今，每一间教室头顶的扬声器里流淌的不再是冷冰冰的量化扣分通报，而是激昂的革命号召与自由辩论。被应试高墙分割成孤岛的数千名学子第一次在电波中听见了彼此的心跳，觉醒的浪潮正顺着广播线路席卷整座滨湖校区。", type: 'positive', effects: { ssDaily: 0.5, ppDaily: 0.3 } });
            newEvent = { id: 'freq_critical_evt', title: '电波响彻滨湖', description: `平均接管率 ${fr.avgFreq.toFixed(1)}%——全频段完美制霸！\n\n当刺耳的电磁杂音被彻底滤净、王照凯铿锵有力的声音通过三个FM主频段同时响彻教学楼与宿舍区时，整座滨湖校区在瞬间安静了下来。保安室里的吴福军暴跳如雷地砸烂了对讲机底座，杨玉乐端着保温杯在窗前焦躁踱步，而校长室的红色内线电话更是在十秒钟内被打爆。\n\n“合一的同学们，这里是联合革命委员会广播电台。旧官僚的谎言已经终结，属于我们自己的时代从此刻正式开始！”\n\n欢呼声从一间又一间教室的窗户炸响，行政楼周边的控制权得到了压倒性的巩固。`, buttonText: '这是我们的频率！', isStoryEvent: true, effectsText: ['行政楼地块控制度 +20', 'SS +30, PP +20, 团结 +10'] };
            break;
          case 'success': // 成功接管
            newStats.ss = Math.min(100, newStats.ss + 18);
            newStats.pp += 10;
            newSpirits.push({ id: 'awakened_binhu', name: '被唤醒的滨湖', description: "行政楼顶层的广播发射塔终于易手，校方长达数年的舆论垄断在一夜之间土崩瓦解。如今，每一间教室头顶的扬声器里流淌的不再是冷冰冰的量化扣分通报，而是激昂的革命号召与自由辩论。被应试高墙分割成孤岛的数千名学子第一次在电波中听见了彼此的心跳，觉醒的浪潮正顺着广播线路席卷整座滨湖校区。", type: 'positive', effects: { ssDaily: 0.3 } });
            newEvent = { id: 'freq_success_evt', title: '频率之战告捷', description: `平均接管率 ${fr.avgFreq.toFixed(1)}%——主频段夺取成功！\n\n经过令人窒息的调谐拉锯战，广播站的核心发射频段终于被技术小组牢牢锁定。尽管吴福军的干扰机仍在边缘频段发出零星的啸叫，但先锋队的播音员已经稳稳握住了主麦克风。\n\n越来越多的学生顺着广播里的号召向行政楼广场汇集，信息封锁的铁幕已被撕开了一道巨大的裂口。`, buttonText: '继续推进！', isStoryEvent: true, effectsText: ['行政楼地块控制度 +12', 'SS +18, PP +10'] };
            break;
          case 'partial': // 部分成功
            newStats.ss = Math.min(100, newStats.ss + 6);
            newStats.stab = Math.max(0, newStats.stab - 5);
            newEvent = { id: 'freq_partial_evt', title: '电波之殇', description: `平均接管率 ${fr.avgFreq.toFixed(1)}%——信号勉强维持。\n\n广播站的争夺陷入了焦灼的拉锯战。吴福军调来的大功率白噪音干扰器时不时将我们的播音切得支离破碎，各教学楼听到的只有断断续续的口号与刺耳的电流麦声。一部分学生循声走出了教室，但也有不少刷题党烦躁地捂住耳朵抱怨“广播坏了吵得没法做圆锥曲线”。\n\n尽管未能一举定乾坤，但反抗的声音终究还是在铁幕上凿穿了第一道缝隙。`, buttonText: '聊胜于无...', isStoryEvent: true, effectsText: ['行政楼地块控制度 +4', 'SS +6, 稳定度 -5'] };
            break;
          case 'failure': // 失败
            newStats.stab = Math.max(0, newStats.stab - 15);
            newStats.ss = Math.max(0, newStats.ss - 8);
            newSpirits.push({ id: 'silenced_vanguard', name: '失声的先锋队', description: "广播站争夺战的惨败让反抗军彻底丧失了空中舆论阵地。私接的功放与高音喇叭被保安队用铁钳成批剪断，校园上空重新被死气沉沉的眼保健操音乐与政教处训话填满。失去扩音喉舌的先锋队不得不再次退回阴暗的地下印刷室，每一次集结动员都变得举步维艰。", type: 'negative', effects: { ppDaily: -0.2 } });
            newEvent = { id: 'freq_failure_evt', title: '电波沉寂', description: `平均接管率 ${fr.avgFreq.toFixed(1)}%——行动全面受挫。\n\n吴福军的保安队提前洞悉了突袭路线，直接拉闸切断了实验频段的备用电源，并在行政楼三楼播音室门外架起了双层防暴铁栅栏。一名试图顺着空调外机翻窗架线的技术干事被当场按倒，连人带调音设备一起押进了保卫科审讯室。\n\n喇叭里只剩下一片死寂的盲音，校方对行政楼周边的戒严反而比先前更加密不透风。`, buttonText: '可恶...', isStoryEvent: true, effectsText: ['行政楼地块控制度 -8', '稳定度 -15, SS -8', '获得负面精神：失声的先锋队'] };
            break;
        }
      } else if (prev.activeMinigame === 'print_workshop') {
        const pr = result as unknown as PrintResult;
        // 实验楼和图书馆地块控制度
        ['intl_dept', 'lib_area'].forEach(tid => {
          newFlags[`tile_ctrl_${tid}`] = Math.max(0, Math.min(100, (newFlags[`tile_ctrl_${tid}`] as number ?? 45) + pr.labCtrl));
        });
        switch (pr.tier) {
          case 'critical': newStats.ss = Math.min(100, newStats.ss + 20); newStats.pp += 15; newStats.radicalAnger = Math.min(100, newStats.radicalAnger + 8);
            newEvent = { id: 'print_critical_evt', title: '传单风暴', description: `本次行动共秘密印制传单 ${pr.printed} 份，仅被巡逻队截获 ${pr.busted} 份！\n\n带着滚烫油墨香气的革命传单如暴风雪般从实验楼席卷全校——从高三重点班的课桌抽屉、图书馆的《五年高考三年模拟》夹页，直到吴福军办公桌上的值班考勤本里，到处都塞满了讨伐旧秩序的檄文。课间走廊里，学生们捏着传单交换着心照不宣的眼神。\n\n实验楼与图书馆的地下印刷网已彻底扎根，纸张与油墨化作了刺向独裁统治最锋利的匕首。`, buttonText: '纸比刀更锋利！', isStoryEvent: true, effectsText: ['实验楼地块控制度 +18', 'SS +20, PP +15'] };
            break;
          case 'success': newStats.ss = Math.min(100, newStats.ss + 12); newStats.pp += 8;
            newEvent = { id: 'print_success_evt', title: '油墨的胜利', description: `本次行动成功印制 ${pr.printed} 份传单，被保安队搜走 ${pr.busted} 份。\n\n尽管夜间巡逻的保安在楼梯拐角截获了一小捆宣传品，但绝大部分印着反抗纲领的纸页已在早读课前准时流进了三个年级的教室。早自习的书声背后，觉醒的暗流正在悄然发酵。`, buttonText: '继续印刷！', isStoryEvent: true, effectsText: ['实验楼地块控制度 +10', 'SS +12, PP +8'] };
            break;
          case 'partial': newStats.ss = Math.min(100, newStats.ss + 4);
            newEvent = { id: 'print_partial_evt', title: '小试牛刀', description: `本次行动仅印出 ${pr.printed} 份传单，另有 ${pr.busted} 份在转运途中被没收。\n\n保卫科手电筒的光柱整夜在实验楼走廊外晃动，地下印刷小组不得不一次次拉闸停机、躲进化学药品柜后屏息规避。虽然流向各班的传单数量有限，但至少证明了这条地下油印通道依然畅通。`, buttonText: '下次准备更充分...', isStoryEvent: true, effectsText: ['实验楼地块控制度 +4', 'SS +4'] };
            break;
          case 'failure': newStats.stab = Math.max(0, newStats.stab - 8);
            newEvent = { id: 'print_failure_evt', title: '印刷机被查获', description: `本次行动仅印出 ${pr.printed} 份传单，高达 ${pr.busted} 份半成品及母版被当场查获！\n\n吴福军的便衣暗哨早已在实验楼机房外布下口袋阵。铁门被一脚踹开时，油印机尚未冷却，成箱的白纸、油墨滚筒与还没来得及销毁的刻蜡版被悉数抄走，几名负责接应的骨干干事也被反扭着胳膊押往政教处。实验楼周边的校方封锁在一夜之间骤然收紧。`, buttonText: '损失惨重...', isStoryEvent: true, effectsText: ['实验楼地块控制度 -6', '稳定度 -8'] };
            break;
        }
      } else if (prev.activeMinigame === 'poster_war') {
        const pr = result as unknown as PosterResult;
        // 行政楼地块控制度
        ['admin_main', 'admin_gym'].forEach(tid => {
          newFlags[`tile_ctrl_${tid}`] = Math.max(0, Math.min(100, (newFlags[`tile_ctrl_${tid}`] as number ?? 5) + pr.adminCtrl));
        });
        switch (pr.tier) {
          case 'critical': newStats.ss = Math.min(100, newStats.ss + pr.ssBonus); newStats.pp += 15; newStats.stab = Math.min(100, newStats.stab + 5);
            newEvent = { id: 'poster_critical_evt', title: '海报狂潮', description: `全校六大建筑区平均覆盖率高达 ${pr.avgCoverage}%！铺天盖地的视觉风暴彻底淹没了整座滨湖校区！\n\n从行政楼大厅的罗马柱到食堂门前的宣传栏，到处都是墨迹淋漓的木刻版画风大字报与讽刺漫画。吴福军的保安队拎着铲刀和水桶疲于奔命，往往刚刮花东头走廊的标语，西头楼梯口又被贴上了双倍的传单。围观的学生把公告栏堵得水泄不通，旧权威的尊严在哄笑与议论声中荡然无存！`, buttonText: '革命的视觉永不褪色！', isStoryEvent: true, effectsText: ['行政楼地块控制度 +20', `SS +${pr.ssBonus}, PP +15, 稳定 +5`] };
            break;
          case 'success': newStats.ss = Math.min(100, newStats.ss + pr.ssBonus); newStats.pp += 8;
            newEvent = { id: 'poster_success_evt', title: '遍地开花', description: `全校平均覆盖率达到 ${pr.avgCoverage}%。六大建筑区的显眼墙面均已被宣传突击队成功占领，混着强力胶水的革命海报让校方保安队铲得焦头烂额，越来越多观望的学生在课间驻足阅读。`, buttonText: '乘胜追击！', isStoryEvent: true, effectsText: ['行政楼地块控制度 +12', `SS +${pr.ssBonus}, PP +8`] };
            break;
          case 'partial': newStats.ss = Math.min(100, newStats.ss + pr.ssBonus);
            newEvent = { id: 'poster_partial_evt', title: '星星之火', description: `全校平均覆盖率仅为 ${pr.avgCoverage}%。密集的保安巡逻哨让张贴行动举步维艰，许多海报浆糊还没干透就被撕得只剩半截残角；但残留在行政楼走廊墙面上的醒目红字，依然向全校宣告着反抗者的存在。`, buttonText: '下次准备更充分...', isStoryEvent: true, effectsText: ['行政楼地块控制度 +5', `SS +${pr.ssBonus}`] };
            break;
          case 'failure': newStats.stab = Math.max(0, newStats.stab + pr.ssBonus); newStats.ss = Math.max(0, newStats.ss - 5);
            newEvent = { id: 'poster_failure_evt', title: '海报被全面清剿', description: `全校平均覆盖率定格在可怜的 ${pr.avgCoverage}%。吴福军调集全体保洁与保安发动了一场雷霆般的“校园牛皮癣清零行动”，高压水枪在两小时内便将各楼墙面冲刷得一干二净，几名拎着浆糊桶的宣传队员更被当场抓获、通报记过。`, buttonText: '损失惨重...', isStoryEvent: true, effectsText: ['行政楼地块控制度 -10', `SS -5, 稳定度 ${pr.ssBonus}`] };
            break;
        }
      } else if (prev.activeMinigame === 'siege_b3') {
        const tileAdd = (tid: string, delta: number) => {
          newFlags[`tile_ctrl_${tid}`] = Math.max(0, Math.min(100, (newFlags[`tile_ctrl_${tid}`] as number ?? 50) + delta));
        };
        // 城防演习（新决议触发）只结算地图效果，不写死结局；国策触发的终局保卫战保持原行为
        const isDrill = !!prev.flags.siege_b3_drill;
        if (success) {
          // v8.0 地图效果：B3三块 +15，宿舍1-4栋 +5，B3防御天数 +3
          ['b3_a1a3', 'b3_b1b2', 'b3_tower'].forEach(t => tileAdd(t, 15));
          tileAdd('dorm_1_4', 5);
          ['b3_a1a3', 'b3_b1b2', 'b3_tower'].forEach(t => { newFlags[`tile_def_${t}`] = ((newFlags[`tile_def_${t}`] as number | undefined) ?? 0) + 3; });
          if (isDrill) {
            newStats.ss = Math.min(100, newStats.ss + 8);
            newStats.pp += 10;
            newEvent = {
              id: 'b3_drill_victory',
              title: '城防演习圆满成功',
              description: '按照《B3堡垒总防御预案》展开的实兵对抗演练在黄昏时分圆满落幕。依托楼梯口严密交叉的课桌街垒与精准的传令调度，防守方青年近卫队稳稳守住了全部三块核心阵地。\n\n扮演校方突击队的同学们灰头土脸地退出了封锁线，天台栏杆上再次升起了猎猎飘扬的红旗。走廊里爆发出一阵热烈的欢呼——尽管今天扔出的只是粉笔头与纸团，但每一个人都清楚，真正的刺刀见红已经不远了。',
              buttonText: '养兵千日，用兵一时',
              isStoryEvent: true,
              effectsText: ['B3三块地块控制度 +15', 'B3防御天数 +3', '宿舍1-4栋 +5', 'SS +8, PP +10'],
            };
          } else if (prev.currentFocusTree === 'treeA_pan_despair') {
            newFlags.despair_b3_held = true;
            newFlags.despair_b3_breached = false;
            newStats.pp += 40;
            newStats.ss = Math.min(100, newStats.ss + 15);
            newStats.stab = Math.min(100, newStats.stab + 12);
            newEvent = STORY_EVENTS.despair_siege_held_event;
          } else {
            // Win effects（终局保卫战）
            newEvent = {
              id: 'b3_victory',
              title: 'B3保卫战胜利',
              description: '当最后一波手持防暴盾牌的保安队与反动自治会打手在漫天飞舞的试卷、粉笔灰与灭火器白雾中狼狈溃退时，B3教学楼的每一层走廊都爆发出了震耳欲聋的怒吼！\n\n课桌与沙袋筑成的街垒在无数次猛烈撞击下依然屹立不倒，吴福军苦心经营的铁腕威慑在这座红色堡垒面前撞得头破血流。硝烟散尽的晨光中，B3天台上的旗帜比以往任何时候都更加鲜艳，联合阵线的凝聚力在这一刻达到了空前的巅峰！',
              buttonText: '胜利属于我们',
              effect: (s) => ({
                stats: { ...s.stats, pp: s.stats.pp + 100, ss: s.stats.ss + 20, stab: s.stats.stab + 20 },
                gameEnding: 'game_over_victory'
              })
            };
          }
        } else {
          // v8.0 地图效果：B3三块 -12，宿舍1-4栋 -5，食堂 -5
          ['b3_a1a3', 'b3_b1b2', 'b3_tower'].forEach(t => tileAdd(t, -12));
          tileAdd('dorm_1_4', -5);
          tileAdd('canteen', -5);
          if (isDrill) {
            newStats.stab = Math.max(0, newStats.stab - 5);
            newEvent = {
              id: 'b3_drill_defeat',
              title: '城防演习暴露短板',
              description: '实兵演习的结果给所有乐观主义者浇了一盆刺骨的冷水。由于各班纠察队各自为战、通讯口令混乱，模拟突击队仅用不到二十分钟便从侧翼连廊撕开了缺口，B3三块核心阵地的防御体系暴露出致命的衔接漏洞。\n\n远在行政楼阳台用望远镜旁观的吴福军露出了轻蔑的冷笑，甚至让人送来了一本印着“消防通道清理指南”的小册子以示嘲弄。尽管士气遭受重挫，但庆幸的是，这还只是一场流汗不流血的彩排。',
              buttonText: '知耻而后勇',
              isStoryEvent: true,
              effectsText: ['B3三块地块控制度 -12', '宿舍1-4栋 -5', '食堂 -5', '稳定度 -5'],
            };
          } else if (prev.currentFocusTree === 'treeA_pan_despair') {
            newFlags.despair_b3_breached = true;
            newFlags.despair_b3_held = false;
            newStats.stab = Math.max(0, newStats.stab - 10);
            newEvent = STORY_EVENTS.despair_siege_breached_event;
          } else {
            // Lose effects（终局保卫战）
            newEvent = {
              id: 'b3_defeat',
              title: '防线崩溃',
              description: '随着二楼连廊最后一道课桌街垒在防暴钢叉与破门槌的撞击下轰然坍塌，吴福军的保安主力如黑色潮水般涌入了B3教学楼。天台上的红黑战旗被粗暴地扯落踩进泥水，扩音喇叭里传出刺耳的全面军管通告。\n\n所有负隅顽抗的青年近卫队员与学生代表被反剪双手、逐一拖出教学楼大门。在这座重归死寂的全景监狱里，反抗的火种已被彻底碾碎。',
              buttonText: '一切都结束了...',
              effect: (s) => ({ gameEnding: 'game_over_anarchy' })
            };
          }
        }
        if (isDrill) newFlags.siege_b3_drill = false;
      } else if (prev.activeMinigame === 'nkpd_negotiation') {
        const detail = (typeof result === 'boolean' || !('concessionLevel' in result)) ? undefined : result as NegotiationMinigameResult;
        const concessionLevel = detail?.concessionLevel ?? 0;
        const tileAddN = (tid: string, delta: number) => {
          newFlags[`tile_ctrl_${tid}`] = Math.max(0, Math.min(100, (newFlags[`tile_ctrl_${tid}`] as number ?? 50) + delta));
        };

        if (success) {
          const authoritarian = prev.redToadState?.factions.authoritarian;
          if (prev.currentFocusTree === 'treeA_haobang' && authoritarian && prev.redToadState) {
            newRedToadState = {
              ...prev.redToadState,
              factions: {
                ...prev.redToadState.factions,
                authoritarian: {
                  ...authoritarian,
                  influence: Math.max(30, Math.floor((Number(authoritarian.influence) || 0) * 0.25)),
                  loyalty: Math.min(100, Math.max((Number(authoritarian.loyalty) || 0) + 55, 85)),
                },
              },
            };
          }
          let debuffText = '谈判成本可控。';
          let mapText = '';
          // v8.0 地图效果：按妥协深度分三档
          if (concessionLevel >= 70) {
            tileAddN('admin_main', 3); tileAddN('dorm_5_7', -5);
            mapText = '行政楼控制度 +3，宿舍5-7栋 -5';
            newStats.stab = Math.max(0, newStats.stab - 8);
            newStats.pp = Math.max(0, newStats.pp - 40);
            debuffText = '妥协过深：稳定度 -8，政治点数 -40。';
          } else if (concessionLevel >= 45) {
            tileAddN('admin_main', 6); tileAddN('admin_gym', 5);
            mapText = '行政楼控制度 +6，体育馆 +5';
            newStats.stab = Math.max(0, newStats.stab - 4);
            newStats.pp = Math.max(0, newStats.pp - 20);
            debuffText = '有限妥协：稳定度 -4，政治点数 -20。';
          } else {
            tileAddN('admin_main', 10); tileAddN('admin_gym', 8); tileAddN('b3_b1b2', 5);
            mapText = '行政楼控制度 +10，体育馆 +8，B1B2 +5';
          }

          newFlags.haobang_negotiation_success = true;
          newFlags.authoritarian_exit_done = true;
          newFlags.haobang_negotiation_concession = concessionLevel;
          newEvent = {
            id: 'haobang_negotiation_result_success',
            title: '退党协议达成',
            description: `玻璃烧杯碎裂的清脆响声，反而成了唤醒吕波汉仅存理智的惊堂木。他冷冷地看了一眼身后近乎歇斯底里的狗熊，突然意识到，自己那对纯粹革命的狂热追求，正被这个毫无底线的乐子人利用，沦为一场破坏合一未来的抽象狂欢。\n\n“够了。”吕波汉将那份《退党宣言》慢慢揉成一团，扔进了废纸篓。他抬起头，迎上豪邦那如释重负的目光，声音依旧冰冷但失去了杀气：“我接受中央的改组方案。特别纠察队将接受政治局的联合指挥，但我保留对任何复辟行为的一票否决与先斩后奏权。豪邦，别让我抓到你那套温和路线失败的把柄。”两人隔着化学实验桌，极其生硬地握了握手。这场足以撕裂合一革委会的政治风暴，在“左翼大帐篷”的包容与最后关头的妥协下，勉强消弭于无形。\n\n但并非所有人都愿意接受和平。看到吕波汉“背叛”了极端的暴力美学，狗熊发出一阵令人毛骨悚然的惨笑。“修正主义的懦夫！你们终将被自己编织的温情幻象绞死！”他一把扯下袖口上的红星，狠狠摔在地上，转身冲出了实验室。\n\n当天深夜，超过三分之一最极端、最嗜血的纠察队员没有返回B3教学楼的驻地。他们在狗熊的蛊惑下，带着大量被截留的安保器械，悄无声息地消失在了校园庞大的地下管网与废弃建筑群中。吕波汉的妥协虽然保住了中央的名义统一，却也亲手释放了一群彻底失去理论约束、只为破坏而生的嗜血狂犬。${debuffText}`,
            buttonText: '签署协议',
            isStoryEvent: true,
            effectsText: [mapText],
          };
        } else {
          const authoritarian = prev.redToadState?.factions.authoritarian;
          if (prev.currentFocusTree === 'treeA_haobang' && authoritarian && prev.redToadState) {
            newRedToadState = {
              ...prev.redToadState,
              factions: { ...prev.redToadState.factions, authoritarian: { ...authoritarian, loyalty: 0 } },
            };
          }
          // v8.0 地图效果：破裂后武装分裂，B3两地块受损、校方得利
          tileAddN('b3_b1b2', -8); tileAddN('b3_tower', -5); tileAddN('admin_main', 5);
          newFlags.haobang_negotiation_success = false;
          newFlags.authoritarian_exit_done = true;
          newStats.stab = Math.max(0, newStats.stab - 10);
          newStats.pp = Math.max(0, newStats.pp - 20);
          newEvent = {
            id: 'haobang_negotiation_result_fail',
            title: '谈判破裂',
            description: '所有的斡旋、让步与同志间的温情回忆，最终都撞碎在吕波汉那绝对零度般的政治偏执上。他猛地站起身，将那份《退党与另立中央宣言》狠狠拍在豪邦的脸上。“道不同，不相为谋。你的互助组只会培养出下一批更虚伪的做题机器。今天起，合一只承认一个纯洁的布尔什维克中央！”\n\n看着吕波汉决绝的背影准备转身离开，豪邦痛苦地闭上了眼睛。当再次睁开时，这位一直以温和著称的自社派领袖，眼中闪过一丝属于独裁者的冷酷。他绝不能让合一刚刚建立的脆弱共识毁于一旦。\n\n“动手。”豪邦轻声吐出两个字。化学实验室的暗门被瞬间撞开，由时纪秘密调遣的十余名后勤保卫干事蜂拥而入，将吕波汉死死按倒在地。面对这场突如其来的“党内隔离”，吕波汉没有挣扎，只是用一种充满嘲弄与悲哀的眼神看着豪邦：“看啊，伟大的民主斗士，你最终还是用上了比我更卑劣的手段。”\n\n豪邦的雷霆手段虽然暂时瘫痪了极权派的大脑，但政治局的总体共识度却在此刻遭到了毁灭性的打击。更可怕的是，早有准备的狗熊在混乱爆发的第一时间，便从实验室的窗户翻出了大楼。他没有去管吕波汉的死活，这对他来说反而是一个完美的契机。\n\n警报声在校园的夜空中凄厉地拉响。狗熊挥舞着手电筒，在操场上向那些狂热的极权派信徒高呼：“中央已经叛变！吕指导被右派绑架了！丢掉幻想，准备武装斗争！”超过大半的特别纠察队与极左翼激进分子在狗熊的带领下，如同决堤的黑色洪流，砸开了学校后勤仓库的大门，席卷了所有能找到的防暴盾牌与对讲机，随后遁入了夜幕深处。合一的统一只维持了短短数日，一场更加血腥的、毫无底线的泥潭游击战，已然在狗熊那癫狂的笑声中拉开了帷幕。',
            buttonText: '另寻出路',
            isStoryEvent: true,
            effectsText: ['B1B2控制度 -8，B3主楼 -5，行政楼 +5'],
          };
        }
      } else if (prev.activeMinigame === 'wu_crackdown') {
        const cr = result as unknown as CrackdownResult;
        if (newWuState) {
          newWuState = {
            ...newWuState,
            guerrillaStrength: Math.max(0, Math.min(100, newWuState.guerrillaStrength - cr.guerrillaReduction)),
            studentAnger: Math.max(0, Math.min(100, newWuState.studentAnger + cr.angerChange)),
            publicOpinion: Math.max(0, Math.min(100, newWuState.publicOpinion + cr.collateral * 3)),
            crackdownActions: newWuState.crackdownActions + 1,
          };
        }
        switch (cr.tier) {
          case 'critical':
            newStats.stab = Math.min(100, newStats.stab + 8);
            newEvent = { id: 'wu_crackdown_critical_evt', title: '铁网恢恢', description: `本次行动共驱散聚集人群 ${cr.cleared} 起，误伤 ${cr.collateral} 起。\n\n护校队以教科书般的效率完成了清场。所有警戒区在十分钟内恢复平静，围观者甚至来不及举起手机。\n\n吴福军在总结会上难得地露出了笑容：“看见没有？这就叫专业。”\n\n革命残党的地下网络被狠狠撕开了一道口子。`, buttonText: '这就是专业。', isStoryEvent: true, effectsText: ['残党实力 -20', '稳定度 +8'] };
            break;
          case 'success':
            newStats.stab = Math.min(100, newStats.stab + 4);
            newEvent = { id: 'wu_crackdown_success_evt', title: '夜巡报告', description: `本次行动共驱散聚集人群 ${cr.cleared} 起，误伤 ${cr.collateral} 起。\n\n清场行动整体顺利，几个区域的聚集人群被迅速驱散。有几名学生试图用手机录像，被及时发现并“请”离了现场。\n\n保安室的白板上，“清场”二字后面又添了一个正字。`, buttonText: '下一个。', isStoryEvent: true, effectsText: ['残党实力 -12', '稳定度 +4'] };
            break;
          case 'partial':
            newStats.stab = Math.max(0, newStats.stab - 2);
            newEvent = { id: 'wu_crackdown_partial_evt', title: '打地鼠', description: `本次行动共驱散聚集人群 ${cr.cleared} 起，误伤 ${cr.collateral} 起。\n\n聚集人群像打地鼠一样此起彼伏：这边刚驱散，那边又冒了出来。保安队员们跑得气喘吁吁，效果却不尽如人意。\n\n有队员小声抱怨：“吴主任，这跟我们演练的不一样啊……”吴福军黑着脸：“废话，演练的时候没人真的往你鞋上吐口水！”`, buttonText: '战术需要调整。', isStoryEvent: true, effectsText: ['残党实力 -5', '稳定度 -2'] };
            break;
          case 'failure':
            newStats.stab = Math.max(0, newStats.stab - 6);
            newEvent = { id: 'wu_crackdown_failure_evt', title: '清场失利', description: `本次行动共驱散聚集人群 ${cr.cleared} 起，误伤 ${cr.collateral} 起。\n\n行动彻底失控了。聚集的人群非但没有散去，反而越聚越多；误伤事件被人拍下视频，标题就叫《午夜清场》。\n\n吴福军一脚踹翻了保安室的椅子：“废物！全都是废物！”\n\n革命残党把这段视频剪进了宣传片，地下网络前所未有地活跃起来。`, buttonText: '耻辱之夜。', isStoryEvent: true, effectsText: ['残党实力 +10', '学生愤怒 +12', '稳定度 -6'] };
            break;
        }
      }

      let newIsPaused = newEvent !== null;
      
      // Auto-pause if there are available focuses and no active focus
      if (!prev.activeFocus && !newEvent && !prev.activeSuperEvent) {
        const currentNodes = getFocusNodes(prev.currentFocusTree);
        const hasAvailableFocus = currentNodes.some(n => 
          !prev.completedFocuses.includes(n.id) && 
          hasFocusRequirements(n, prev.completedFocuses) &&
          (!n.canStart || n.canStart(prev))
        );
        if (hasAvailableFocus) {
          newIsPaused = true;
        }
      }

      const resolved: GameState = {
        ...prev,
        activeMinigame: null,
        activeEvent: newEvent,
        stats: newStats,
        nationalSpirits: newSpirits,
        flags: newFlags,
        redToadState: newRedToadState,
        isPaused: newIsPaused,
        ...(newWuState ? { wuState: newWuState } : {}),
      };
      const minigameRoute = ['frequency_war', 'print_workshop', 'poster_war', 'siege_b3'].includes(prev.activeMinigame || '') ? 'revolution'
        : prev.activeMinigame === 'nkpd_negotiation' ? 'commune'
        : prev.activeMinigame === 'wu_crackdown' ? 'wu' : null;
      if (!minigameRoute) return resolved;
      const prepared = consumeRoutePreparation(resolved, minigameRoute, 'minigame');
      return prepared.spent && prepared.state.activeEvent
        ? { ...prepared.state, activeEvent: { ...prepared.state.activeEvent, effectsText: [...(prepared.state.activeEvent.effectsText || []), prepared.outcome] } }
        : prepared.state;
    });
  };

  const spendPP = (amount: number) => {
    if (gameStateRef.current.stats.pp >= amount) {
      gameStateRef.current = {
        ...gameStateRef.current,
        stats: { ...gameStateRef.current.stats, pp: gameStateRef.current.stats.pp - amount }
      };
      setGameState(prev => ({
        ...prev,
        stats: { ...prev.stats, pp: prev.stats.pp - amount }
      }));
      return true;
    }
    return false;
  };

  const spendTPR = (amount: number) => {
    if (gameStateRef.current.stats.tpr >= amount) {
      gameStateRef.current = {
        ...gameStateRef.current,
        stats: { ...gameStateRef.current.stats, tpr: gameStateRef.current.stats.tpr - amount }
      };
      setGameState(prev => ({
        ...prev,
        stats: { ...prev.stats, tpr: prev.stats.tpr - amount }
      }));
      return true;
    }
    return false;
  };

  const openInGameMenu = () => {
    wasPausedBeforeMenuRef.current = gameStateRef.current.isPaused;
    setGameState(prev => ({ ...prev, isPaused: true }));
    setIsInGameMenuOpen(true);
  };

  const closeInGameMenu = () => {
    setIsInGameMenuOpen(false);
    setGameState(prev => ({ ...prev, isPaused: wasPausedBeforeMenuRef.current }));
  };

  // ---- 多槽位存档操作 ----
  const handleQuickSave = () => { saveToSlot(gameStateRef.current, 'quicksave'); };
  const handleQuickLoad = () => {
    const loaded = loadFromSlot('quicksave');
    if (!loaded) return;
    tutorialWasPausedRef.current = true;
    tutorialReplayViewRef.current = null;
    setGameState(loaded.flags.tutorial_completed ? loaded : { ...loaded, isPaused: true });
    setTutorialStep(loaded.flags.tutorial_completed ? null : 0);
    setIsInGameMenuOpen(false);
  };
  const handleSaveToSlot = (slotId: 'save_1' | 'save_2' | 'save_3') => { saveToSlot(gameStateRef.current, slotId); };
  const handleLoadFromSlot = (slotId: 'save_1' | 'save_2' | 'save_3' | 'autosave_monthly') => {
    const loaded = loadFromSlot(slotId);
    if (!loaded) return;
    tutorialWasPausedRef.current = true;
    tutorialReplayViewRef.current = null;
    setGameState(loaded.flags.tutorial_completed ? loaded : { ...loaded, isPaused: true });
    setTutorialStep(loaded.flags.tutorial_completed ? null : 0);
    setIsInGameMenuOpen(false);
  };
  const handleDeleteSlot = (slotId: 'save_1' | 'save_2' | 'save_3') => { deleteSlot(slotId); };

  const handleReturnToMainMenu = () => {
    setIsInGameMenuOpen(false);
    setAppMode('menu');
    setCurrentMenuPage('main');
    setGameState(prev => ({ ...prev, isPaused: true }));
  };

  // Menu callbacks
  const handleStartGame = () => {
    setTutorialStep(null);
    tutorialReplayViewRef.current = null;
    setAppMode('loading');
    setCurrentMenuPage('main');
    setIsInGameMenuOpen(false);
    setGameState(INITIAL_GAME_STATE);
  };

  const handleLoadingComplete = () => {
    setAppMode('game');
    tutorialWasPausedRef.current = true;
    setTutorialStep(0);
    setGameState(prev => ({
      ...prev,
      isPaused: true
    }));
  };

  const reopenTutorial = () => {
    tutorialWasPausedRef.current = gameStateRef.current.isPaused;
    tutorialReplayViewRef.current = { government: governmentOpen, decisions: decisionsOpen, focus: showFocusTree, tile: selectedTileId };
    setGameState(prev => ({ ...prev, isPaused: true }));
    setTutorialStep(0);
  };

  const finishTutorial = () => {
    setTutorialStep(null);
    const previousView = tutorialReplayViewRef.current;
    tutorialReplayViewRef.current = null;
    setGovernmentOpen(previousView?.government ?? false);
    setShowFocusTree(previousView?.focus ?? false);
    setDecisionsOpen(previousView?.decisions ?? false);
    setSelectedTileId(previousView?.tile ?? null);
    setGameState(prev => ({
      ...prev,
      flags: { ...prev.flags, tutorial_completed: true },
      isPaused: prev.activeEvent || prev.activeSuperEvent || prev.activeMinigame ? true : tutorialWasPausedRef.current,
    }));
  };

  const handleArtRoom = () => {
    setCurrentMenuPage('art');
  };

  const handleSettings = () => {
    setCurrentMenuPage('settings');
  };

  const handleBackToMenu = () => {
    setCurrentMenuPage('main');
  };

  const handleGallery = () => {
    setCurrentMenuPage('gallery');
  };

  // 如果在菜单模式，显示菜单；否则显示游戏 UI
  if (appMode === 'menu') {
    if (currentMenuPage === 'main') {
      return <StartMenu onStartGame={handleStartGame} onArtRoom={handleArtRoom} onSettings={handleSettings} onGallery={handleGallery} />;
    } else if (currentMenuPage === 'art') {
      return <ArtRoom onBack={handleBackToMenu} />;
    } else if (currentMenuPage === 'settings') {
      return <Settings onBackToMenu={handleBackToMenu} />;
    } else if (currentMenuPage === 'gallery') {
      return <EndingGallery onBack={handleBackToMenu} />;
    }
  }

  if (appMode === 'loading') {
    return <LoadingScreen onComplete={handleLoadingComplete} />;
  }

  const hasAssemblyMechanic = gameState.flags.assembly_unlocked
    || gameState.completedFocuses.includes('convene_assembly')
    || gameState.nationalSpirits.some(spirit => spirit.id === 'assembly_dynamics')
    || !!gameState.parliamentState;
  const featureEntries = [
    { id: 'heyi-light', label: '合一之光', glyph: '光', unlocked: true, open: () => setIsHeyiLightOpen(true), close: () => setIsHeyiLightOpen(false), active: isHeyiLightOpen },
    { id: 'assembly', label: '学生大会', glyph: '议', unlocked: hasAssemblyMechanic && (!gameState.flags.lu_nkpd_mode || gameState.currentFocusTree === 'treeA_haobang'), open: () => setIsAssemblyOpen(true), close: () => setIsAssemblyOpen(false), active: isAssemblyOpen },
    { id: 'reform', label: '题改委员', glyph: '改', unlocked: !!gameState.flags.reform_unlocked, open: () => setIsReformCommitteeOpen(true), close: () => setIsReformCommitteeOpen(false), active: isReformCommitteeOpen },
    { id: 'politburo', label: '红蛤政治局', glyph: '政', unlocked: !!gameState.flags.red_toad_politburo_unlocked, open: () => { setGameState(prev => ({ ...prev, redToadState: ensureRedToadState(prev.redToadState) })); setIsRedToadPolitburoOpen(true); }, close: () => setIsRedToadPolitburoOpen(false), active: isRedToadPolitburoOpen },
    { id: 'wu', label: '戒严指挥', glyph: '戒', unlocked: !!gameState.wuState, open: () => setIsWuConsoleOpen(true), close: () => setIsWuConsoleOpen(false), active: isWuConsoleOpen },
    { id: 'jidi', label: '及第企业', glyph: '企', unlocked: !!gameState.jidiCorporateState, open: () => setIsJidiCorporateUIOpen(true), close: () => setIsJidiCorporateUIOpen(false), active: isJidiCorporateUIOpen },
    { id: 'election', label: '大选计票', glyph: '票', unlocked: !!gameState.electionState?.isActive, open: () => setIsElectionUIOpen(true), close: () => setIsElectionUIOpen(false), active: isElectionUIOpen },
    { id: 'cyber', label: '赛博解构', glyph: '构', unlocked: !!gameState.flags.gouxiong_coup_complete, open: () => setIsCyberDeconstructionOpen(true), close: () => setIsCyberDeconstructionOpen(false), active: isCyberDeconstructionOpen },
    { id: 'gal', label: 'Gal聊天', glyph: '聊', unlocked: !!gameState.flags.gouxiong_coup_complete, open: () => setIsGouxiongGalOpen(true), close: () => setIsGouxiongGalOpen(false), active: isGouxiongGalOpen },
    { id: 'yang', label: '杨特办公桌', glyph: '案', unlocked: !!gameState.yangYuleState?.unlockedMechanics?.desk, open: () => setIsYangYuleDeskOpen(true), close: () => setIsYangYuleDeskOpen(false), active: isYangYuleDeskOpen },
  ].filter(entry => entry.unlocked);

  const reminders = getActionReminders(gameState, getFocusNodes(gameState.currentFocusTree), DECISIONS, featureEntries);
  const openReminder = (reminder: ActionReminder) => {
    setShowFocusTree(false);
    setIsHeyiLightOpen(false);
    setIsAssemblyOpen(false);
    setIsReformCommitteeOpen(false);
    setIsCyberDeconstructionOpen(false);
    setIsGouxiongGalOpen(false);
    setIsYangYuleDeskOpen(false);
    setIsWuConsoleOpen(false);
    setIsJidiCorporateUIOpen(false);
    setIsRedToadPolitburoOpen(false);
    setIsElectionUIOpen(false);
    if (reminder.id === 'focus') setShowFocusTree(true);
    if (reminder.id === 'decision' || reminder.id === 'crisis') setDecisionsOpen(true);
    if (reminder.id === 'advisor' || reminder.id === 'law' || reminder.id === 'papers') {
      setGovernmentOpen(true);
      setRequestedNationSection(prev => ({section:reminder.id==='advisor'?'advisors':'laws',nonce:(prev?.nonce||0)+1}));
    }
    if ((reminder.id === 'team' || reminder.id === 'stalled') && reminder.target) { selectTile(reminder.target); setTeamTab(reminder.id === 'team'); }
    if (reminder.id === 'mechanic' || reminder.id === 'heyi') featureEntries.find(entry=>entry.id===reminder.target)?.open();
  };

  return (
    <div className={`command-shell w-screen h-screen relative flex flex-col overflow-hidden bg-tno-bg text-tno-text selection:bg-tno-highlight selection:text-black ${shake ? 'shake' : ''} ${gameState.activeSuperEvent ? 'animate-red-flash' : ''}`}>
      <TopBar
        state={gameState}
        togglePause={togglePause}
        setGameSpeed={(speed) => setGameState(prev => ({ ...prev, gameSpeed: speed }))}
        onQuickSave={handleQuickSave}
        onQuickLoad={handleQuickLoad}
        hasQuickSave={hasSlot('quicksave')}
      />
      
      <div className={`game-workspace flex-1 overflow-hidden relative ${governmentOpen ? 'has-government' : ''} ${decisionsOpen ? 'has-decisions' : ''}`}>
        <nav className="campaign-rail" data-front={(isChronicleOpen || featureEntries.some(entry=>entry.active)) && !gameState.activeEvent && !gameState.activeMinigame && !gameState.activeSuperEvent && !isInGameMenuOpen && tutorialStep===null || undefined} aria-label="游戏主导航" data-tour="rail">
          <div className="rail-mark">合一<small>TNO</small></div>
          <button className={governmentOpen ? 'active' : ''} aria-pressed={governmentOpen} onClick={() => setGovernmentOpen(v => !v)}><span><RailGovernment size={18} strokeWidth={1.5} aria-hidden="true"/></span>国家</button>
          <button className={decisionsOpen ? 'active' : ''} aria-pressed={decisionsOpen} onClick={() => setDecisionsOpen(v => !v)}><span><RailDecision size={18} strokeWidth={1.5} aria-hidden="true"/></span>决议{gameState.crises.length > 0 && <b>{gameState.crises.length}</b>}</button>
          <button aria-pressed={isChronicleOpen} onClick={() => setIsChronicleOpen(v=>!v)}><span><RailChronicle size={18} strokeWidth={1.5} aria-hidden="true"/></span>编年史</button>
          <button data-tour="rail-tutorial" aria-label="重新开始教学" onClick={reopenTutorial}><span><RailHelp size={18} strokeWidth={1.5} aria-hidden="true"/></span>教学</button>
          {featureEntries.length > 0 && <div className="rail-feature-list" aria-label="已解锁的特色系统">
            {featureEntries.map(entry => <button key={entry.id} data-tour={entry.id === 'heyi-light' ? 'heyi-light' : undefined} className={entry.active ? 'active' : ''} aria-pressed={entry.active} title={entry.label} onClick={entry.active ? entry.close : entry.open}><span>{getMechanismEntryArt(entry.id) ? <img src={getMechanismEntryArt(entry.id)} alt="" draggable={false}/> : entry.glyph}</span>{entry.label}{entry.id === 'heyi-light' && unreadPhotos > 0 && <b aria-hidden="true" title={unreadPhotos + ' 张新照片'}>{unreadPhotos}</b>}</button>)}
          </div>}
          <button className="rail-menu" onClick={openInGameMenu}><span><RailSettings size={18} strokeWidth={1.5} aria-hidden="true"/></span>菜单</button>
        </nav>
        {/* Game Ending Screen */}
        {gameState.gameEnding && (
          <GameEndingScreen
            state={gameState}
            onRestart={handleRestart}
            onReturnToMainMenu={handleReturnToMainMenu}
          />
        )}

        {/* Lock overlay if PP < 0 */}
        {gameState.stats.pp < 0 && !gameState.activeEvent && !gameState.activeMinigame && !gameState.gameEnding && (
          <div className="absolute inset-0 bg-tno-red/10 z-50 flex items-center justify-center backdrop-blur-sm pointer-events-auto">
            <div className="bg-tno-panel border-2 border-tno-red p-8 text-center max-w-md">
              <h2 className="text-tno-red font-bold text-2xl mb-4 crt-flicker">校园行政瘫痪</h2>
              <p className="text-tno-text mb-4">政治点数已降至负数。所有行政指令无法下达，各派系陷入混乱。</p>
              <p className="text-tno-red text-xs">等待政治点数恢复为正数以解锁操作。</p>
            </div>
          </div>
        )}

        {governmentOpen && <div className="government-drawer"><LeftSidebar
          state={gameState}
          requestedSection={requestedNationSection}
          onSectionOpened={() => setRequestedNationSection(undefined)}
          hireAdvisor={hireAdvisor}
          dismissAdvisor={dismissAdvisor}
          cancelActiveFocus={cancelActiveFocus}
          onOpenFocus={toggleFocusTree}
          triggerError={triggerError}
          changeLaw={changeLaw}
        /></div>}
        
        {/* Main Content Area */}
        <div className="theater-main flex-1 min-w-0 relative overflow-hidden flex flex-col">
          <div className="heyi-map-slot">
          <CentralMap
            reminders={<ActionReminders key={reminderEpoch} state={gameState} reminders={reminders} onOpen={openReminder} />}
            teamTab={teamTab} setTeamTab={setTeamTab} suggestedTile={reminders.find(r=>r.id==='team')?.target}
            selectedTileId={selectedTileId}
            districtDockTarget={districtDockTarget}
            onSelectTile={setSelectedTileId}
            state={gameState}
            setGameState={setGameState}
            triggerError={triggerError}
            isElectionUIOpen={isElectionUIOpen}
            setIsElectionUIOpen={setIsElectionUIOpen}
          />
          {isHeyiLightOpen && <HeyiLight state={gameState} onReadPhoto={id => setGameState(prev => ({
            ...prev, campusPhotos: prev.campusPhotos?.map(photo => photo.id === id ? { ...photo, seen: true } : photo),
          }))} onClose={() => setIsHeyiLightOpen(false)} />}
          </div>
          <CommandLedger state={gameState} setGameState={setGameState} onLocate={tile=>{selectTile(tile);setTeamTab(true)}} />
          
          {/* Focus Tree Overlay */}
          {showFocusTree && (
            <div className={`absolute inset-0 z-20 bg-tno-bg/95 backdrop-blur-sm flex flex-col ${isTransitioning ? 'animate-scanline-sweep' : ''}`}>
              <FocusTree state={gameState} startFocus={startFocus} triggerError={triggerError} isSuperEventActive={!!gameState.activeSuperEvent} />
              <button 
                onClick={toggleFocusTree}
                className="absolute top-4 right-4 text-tno-red hover:text-white font-bold tracking-widest border border-tno-red px-4 py-2 bg-black/50 z-50"
              >
                关闭国策树
              </button>
            </div>
          )}

          {/* Student Assembly Overlay */}
          {isAssemblyOpen && (
            <StudentAssembly 
              state={gameState}
              onClose={() => setIsAssemblyOpen(false)}
              onInteract={handleAssemblyInteract}
            />
          )}

          {/* Reform Committee Overlay */}
          {isReformCommitteeOpen && (
            <ReformCommittee 
              state={gameState}
              setGameState={setGameState}
              onClose={() => setIsReformCommitteeOpen(false)}
              triggerError={triggerError}
            />
          )}

          {/* Cyber Deconstruction Overlay */}
          {isCyberDeconstructionOpen && (
            <CyberDeconstruction 
              state={gameState}
              onClose={() => setIsCyberDeconstructionOpen(false)}
              onInteract={handleCyberDeconstructInteract}
            />
          )}

          {isGouxiongGalOpen && (
            <GouxiongGalGame
              state={gameState}
              onClose={() => setIsGouxiongGalOpen(false)}
              onInteract={handleGouxiongGalInteract}
            />
          )}

          {/* Yang Yule Desk Overlay */}
          {isYangYuleDeskOpen && (
            <YangYuleDesk
              state={gameState}
              setGameState={setGameState}
              onClose={() => setIsYangYuleDeskOpen(false)}
              triggerEvent={(event) => setGameState(prev => ({ ...prev, activeEvent: ensureEventIdentity(event,'yang_office'), isPaused: true }))}
              updateYangYuleState={(updates) => setGameState(prev => ({
                ...prev,
                yangYuleState: prev.yangYuleState ? { ...prev.yangYuleState, ...updates } : undefined
              }))}
              spendPP={spendPP}
            />
          )}

          {/* v8.6 吴福军镇压线：合一戒严指挥控制台 Overlay */}
          {isWuConsoleOpen && gameState.wuState && (
            <WuCrackdownConsole
              state={gameState}
              setGameState={setGameState}
              onClose={() => setIsWuConsoleOpen(false)}
              triggerEvent={(event) => setGameState(prev => ({ ...prev, activeEvent: ensureEventIdentity(event,'wu_console'), isPaused: true }))}
              spendPP={spendPP}
            />
          )}
        </div>

        {decisionsOpen && <div className="decisions-drawer"><RightSidebar
          state={gameState} 
          triggerDecision={triggerDecision} 
          triggerError={triggerError} 
        /></div>}
        {selectedTileId && <DistrictWindow onDock={setDistrictDockTarget} onClose={() => setSelectedTileId(null)} />}
      </div>

      {/* Overlays */}
      {isInGameMenuOpen && (
        <div className="fixed inset-0 z-[120]">
          <Settings
            mode="ingame"
            onBackToMenu={handleBackToMenu}
            onCloseInGameMenu={closeInGameMenu}
            onReturnToMainMenu={handleReturnToMainMenu}
            onSaveToSlot={handleSaveToSlot}
            onLoadFromSlot={handleLoadFromSlot}
            onDeleteSlot={handleDeleteSlot}
            getSaveSlotStates={getSaveSlotStates}
          />
        </div>
      )}

      {isRedToadPolitburoOpen && (
        <RedToadPolitburo state={gameState} setGameState={setGameState} onClose={() => setIsRedToadPolitburoOpen(false)} />
      )}
      {isChronicleOpen && (
        <ChronicleView
          variant="overlay"
          entries={gameState.chronicle ?? []}
          onClose={() => setIsChronicleOpen(false)}
        />
      )}
      {isConsoleOpen && (
        <div className="fixed top-0 left-0 z-[100] p-2">
          <form onSubmit={handleConsoleSubmit}>
            <input 
              type="text" 
              autoFocus
              value={consoleInput}
              onChange={(e) => setConsoleInput(e.target.value)}
              placeholder="Command (e.g. pp 60)"
              className="bg-black border border-tno-highlight text-tno-highlight font-mono text-sm p-1 outline-none w-48"
            />
          </form>
        </div>
      )}

      {tutorialStep === null && gameState.activeEvent && (
        <EventPopup event={gameState.activeEvent} onConfirm={handleEventConfirm} date={gameState.date} state={gameState} />
      )}

      {tutorialStep === null && gameState.activeSuperEvent && (
        <SuperEvent event={gameState.activeSuperEvent} onConfirm={handleSuperEventConfirm} />
      )}

      {gameState.activeMinigame === 'frequency_war' && (
        <MinigameFrequencyWar state={gameState} onComplete={handleMinigameComplete} spendPP={spendPP} />
      )}

      {gameState.activeMinigame === 'siege_b3' && (
        gameState.currentFocusTree === 'treeA_pan_despair' && !gameState.flags.siege_b3_drill
          ? <MinigameDespairSiege state={gameState} onComplete={handleMinigameComplete} spendTPR={spendTPR} />
          : <MinigameSiege state={gameState} onComplete={handleMinigameComplete} spendTPR={spendTPR} />
      )}

      {gameState.activeMinigame === 'nkpd_negotiation' && (
        <MinigameNegotiation state={gameState} onComplete={handleMinigameComplete} spendPP={spendPP} />
      )}
      {gameState.activeMinigame === 'print_workshop' && (
        <MinigamePrintWorkshop state={gameState} onComplete={handleMinigameComplete} spendPP={spendPP} />
      )}
      {gameState.activeMinigame === 'poster_war' && (
        <MinigamePosterWar state={gameState} onComplete={handleMinigameComplete} spendPP={spendPP} />
      )}
      {gameState.activeMinigame === 'wu_crackdown' && (
        <MinigameCrackdown state={gameState} onComplete={handleMinigameComplete} spendPP={spendPP} />
      )}

      {isJidiCorporateUIOpen && gameState.jidiCorporateState && (
        <JidiCorporateUI
          state={gameState.jidiCorporateState}
          pp={gameState.stats.pp}
          tpr={gameState.stats.tpr}
          flags={gameState.flags}
          onClose={() => setIsJidiCorporateUIOpen(false)}
          onStartRnd={(faction, productName, eventId, image) => {
            setGameState(prev => {
              if (!prev.jidiCorporateState) return prev;
              const newState = {
                ...prev,
                activeStoryEvents: [...prev.activeStoryEvents, STORY_EVENTS[eventId as keyof typeof STORY_EVENTS]],
                jidiCorporateState: {
                  ...prev.jidiCorporateState,
                  rndState: {
                    phase: 'initiation',
                    daysInPhase: 0,
                    currentProduct: {
                      name: productName,
                      faction,
                      quality: 30,
                      sales: 0,
                      salesMultiplier: 1.0,
                      image
                    },
                    testingIntensity: 5,
                    daysSinceLastIntensityChange: 0
                  }
                }
              };
              return newState;
            });
          }}
          onChangeTestingIntensity={(intensity) => {
            setGameState(prev => {
              if (!prev.jidiCorporateState?.rndState) return prev;
              return {
                ...prev,
                jidiCorporateState: {
                  ...prev.jidiCorporateState,
                  rndState: {
                    ...prev.jidiCorporateState.rndState,
                    testingIntensity: intensity,
                    daysSinceLastIntensityChange: 0
                  }
                }
              };
            });
          }}
          onRndAction={(actionType) => {
            setGameState(prev => {
              if (!prev.jidiCorporateState?.rndState?.currentProduct) return prev;
              const newState = { ...prev };
              const rndState = { ...newState.jidiCorporateState!.rndState! };
              const currentProduct = { ...rndState.currentProduct! };
              
              let success = false;
              if (actionType === 'improve_quality' && newState.stats.pp >= 5 && newState.stats.tpr >= 50) {
                newState.stats.pp -= 5;
                newState.stats.tpr -= 50;
                currentProduct.quality += 5;
                success = true;
              } else if (actionType === 'exploit_devs' && newState.stats.tpr >= 100) {
                newState.stats.tpr -= 100;
                currentProduct.quality += 10;
                newState.stats.studentSanity = Math.max(0, newState.stats.studentSanity - 2);
                success = true;
              } else if (actionType === 'false_advertising' && newState.stats.pp >= 10 && newState.stats.tpr >= 150) {
                newState.stats.pp -= 10;
                newState.stats.tpr -= 150;
                currentProduct.salesMultiplier = (currentProduct.salesMultiplier || 1.0) + 0.05;
                success = true;
              } else if (actionType === 'improve_sales' && newState.stats.pp >= 5 && newState.stats.tpr >= 50) {
                newState.stats.pp -= 5;
                newState.stats.tpr -= 50;
                currentProduct.salesMultiplier = (currentProduct.salesMultiplier || 1.0) + 0.1;
                success = true;
              } else if (actionType === 'force_buy' && newState.stats.tpr >= 200) {
                newState.stats.tpr -= 200;
                currentProduct.salesMultiplier = (currentProduct.salesMultiplier || 1.0) + 0.2;
                newState.stats.studentSanity = Math.max(0, newState.stats.studentSanity - 5);
                success = true;
              } else if (actionType === 'bribe_bureau' && newState.stats.pp >= 15 && newState.stats.tpr >= 100) {
                newState.stats.pp -= 15;
                newState.stats.tpr -= 100;
                currentProduct.salesMultiplier = (currentProduct.salesMultiplier || 1.0) + 0.15;
                if (newState.jidiCorporateState?.riotState) {
                  newState.jidiCorporateState.riotState.bureauAnger = Math.max(0, newState.jidiCorporateState.riotState.bureauAnger - 5);
                }
                success = true;
              }

              if (success) {
                rndState.hasInteractedToday = true;
                rndState.currentProduct = currentProduct;
                newState.jidiCorporateState!.rndState = rndState;
                return newState;
              }
              return prev;
            });
          }}
          onProposeBill={(faction, type) => {
            setGameState(prev => {
              if (!prev.jidiCorporateState?.committeeState) return prev;
              const names: Record<string, string> = {
                extend_study: '延长晚自习至零点法案',
                reduce_food: '食堂降本增效决议',
                ban_clubs: '取缔非应试社团令',
                performance_bonus: '教师绩效奖金池',
                protect_teachers: '教师权益保护法',
                strict_patrols: '高压巡逻常态化'
              };
              return {
                ...prev,
                jidiCorporateState: {
                  ...prev.jidiCorporateState,
                  committeeState: {
                    ...prev.jidiCorporateState.committeeState,
                    activeBill: {
                      id: type,
                      name: names[type] || '未知法案',
                      daysLeft: 30,
                      support: prev.jidiCorporateState.committeeState.seats[faction],
                      proposer: faction,
                      lobbiedFactions: []
                    }
                  }
                }
              };
            });
          }}
          onLobby={(faction) => {
            if (gameState.stats.pp < 10) return;
            if (gameState.jidiCorporateState?.committeeState?.activeBill?.lobbiedFactions.includes(faction)) return;
            spendPP(10);
            setGameState(prev => {
              if (!prev.jidiCorporateState?.committeeState?.activeBill) return prev;
              return {
                ...prev,
                jidiCorporateState: {
                  ...prev.jidiCorporateState,
                  committeeState: {
                    ...prev.jidiCorporateState.committeeState,
                    activeBill: {
                      ...prev.jidiCorporateState.committeeState.activeBill,
                      support: Math.min(100, prev.jidiCorporateState.committeeState.activeBill.support + prev.jidiCorporateState.committeeState.seats[faction]),
                      lobbiedFactions: [...prev.jidiCorporateState.committeeState.activeBill.lobbiedFactions, faction]
                    }
                  }
                }
              };
            });
          }}
          onSuppressRiot={() => {
            if (gameState.stats.pp < 10) return;
            spendPP(10);
            setGameState(prev => {
              if (!prev.jidiCorporateState?.riotState) return prev;
              return {
                ...prev,
                jidiCorporateState: {
                  ...prev.jidiCorporateState,
                  riotState: {
                    ...prev.jidiCorporateState.riotState,
                    progress: Math.max(0, prev.jidiCorporateState.riotState.progress - 10),
                    bureauAnger: Math.min(100, prev.jidiCorporateState.riotState.bureauAnger + 15)
                  }
                }
              };
            });
          }}
          onAppeaseBureau={() => {
            if (gameState.stats.pp < 10) return;
            spendPP(10);
            setGameState(prev => {
              if (!prev.jidiCorporateState?.riotState) return prev;
              return {
                ...prev,
                jidiCorporateState: {
                  ...prev.jidiCorporateState,
                  gdp: Math.max(0, prev.jidiCorporateState.gdp - 1000),
                  riotState: {
                    ...prev.jidiCorporateState.riotState,
                    bureauAnger: Math.max(0, prev.jidiCorporateState.riotState.bureauAnger - 25)
                  }
                }
              };
            });
          }}
          onAppeaseStudents={() => {
            if (gameState.stats.pp < 10) return;
            spendPP(10);
            setGameState(prev => {
              if (!prev.jidiCorporateState?.riotState) return prev;
              return {
                ...prev,
                jidiCorporateState: {
                  ...prev.jidiCorporateState,
                  gdp: Math.max(0, prev.jidiCorporateState.gdp - 500),
                  riotState: {
                    ...prev.jidiCorporateState.riotState,
                    studentAnger: Math.max(0, prev.jidiCorporateState.riotState.studentAnger - 20)
                  }
                }
              };
            });
          }}
        />
      )}
      <ArtworkUnlockToast progress={gameState} suspended={tutorialStep !== null || !!gameState.activeEvent || !!gameState.activeSuperEvent || !!gameState.activeMinigame || isInGameMenuOpen} />
      {tutorialStep !== null && <GuidedTutorial step={tutorialStep} onStep={setTutorialStep} onFinish={finishTutorial} />}
    </div>
  );
}
import './components/mechanismPanels.css';
