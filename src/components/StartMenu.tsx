import { InlineHint } from './FocusHoverCard';
import React, { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { ASSET_URLS } from '../config/assets';
import { CURRENT_VERSION, CURRENT_RELEASE, CURRENT_UPDATE } from '../config/releases';
import ReleaseArchive from './ReleaseArchive';
import PromoVideoButton from './PromoVideoButton';
import './promoVideo.css';

const PromoVideo=lazy(()=>import('./PromoVideo'));

interface StartMenuProps {
  onStartGame: () => void;
  onArtRoom: () => void;
  onSettings: () => void;
  onGallery: () => void;
}

const MENU_ITEMS = [
  {
    key: 'start',
    label: '开始游戏',
    subtitle: 'Single Player Campaign',
    hoverText: '从 2023 年秋季入局，管理危机、路线与叙事节奏。',
    image: ASSET_URLS.ui_thumbnail_1,
  },
  {
    key: 'art',
    label: '美术室',
    subtitle: 'Art Room / Route CG',
    hoverText: '体验不同路线，收集超事件画面与校园美术。未解锁画作可查看收录条件。',
    image: ASSET_URLS.ui_thumbnail_2,
  },
  {
    key: 'gallery',
    label: '结局档案',
    subtitle: 'Ending Archive',
    hoverText: '回顾已解锁的结局，重读最近一局的编年史。',
    image: ASSET_URLS.ui_thumbnail_4,
  },
  {
    key: 'settings',
    label: '设置',
    subtitle: 'System Control',
    hoverText: '调整音量、速度、存档策略与系统参数。',
    image: ASSET_URLS.ui_thumbnail_3,
  },
] as const;

const TITLE_QUOTES = [
  '重拾民主，再塑合一。',
  '此处禁止自习，除非你正在值日。',
  '本节体育课由体育老师亲自代课。',
  '请在铃响之前完成对铃声的表决。',
  '教务处的公章今天也在等审批。',
  '答案写在反面，反面另见附件。',
  'B3联络员已读，暂未找到复印机。',
  '食堂窗口的队尾具有高度流动性。',
  '最后一张选票垫在桌脚下面。',
  '此卷满分一百，装订线占了三分。',
  '晚自习的自由讨论须保持安静。',
  '礼堂放映准时开始，幕布正在借。',
  '保温杯里泡着下一次教研会议。',
  '有人把会议纪要写成了完形填空。',
  '红蛤上线了，群公告又超了字数。',
  '铃声响了两遍，第二遍用于勘误。',
  '试卷已密封，订书机仍在考场内。',
  '第一排看黑板，最后一排看风向。',
  '请把匿名信上的班级姓名擦干净。',
  '校门口的值日表比校史还长。',
  '及第赠送的免费样卷附有价目表。',
  '刚才那次下课属于模拟演练。',
  '社团排练取消，改排练如何申请排练。',
  '印刷机没墨了，决议仍然有效。',
  '竞选海报贴歪了，支持率没有。',
  '议会休会十分钟，去食堂的请快。',
  '黑板擦由上一届委员会保管。',
  '联合声明的最后一行是借笔启事。',
  '走廊尽头的钟永远快两分钟。',
  '今日没有拖堂，只是提前上了下一节。',
  '请翻到书末，参考答案也有勘误。',
  '革命无罪，造反有理！',
  '我抛出一个问题，你们不思考，还在那里笑？',
  '怀天下抱负，做未来主人。',
  '苟利国家生死以，岂因祸福避趋之。',
] as const;

export default function StartMenu({ onStartGame, onArtRoom, onSettings, onGallery }: StartMenuProps) {
  const [quoteIndex, setQuoteIndex] = useState(() => Math.floor(Math.random() * TITLE_QUOTES.length));
  const [isQuoteVisible, setIsQuoteVisible] = useState(true);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [pvOpen,setPvOpen]=useState(false);
  const closePv=useCallback(()=>setPvOpen(false),[]);

  useEffect(() => {
    const timeoutIds: number[] = [];

    const interval = window.setInterval(() => {
      // Fade out
      setIsQuoteVisible(false);

      // Pause while invisible, then switch quote and fade in
      const switchTimer = window.setTimeout(() => {
        setQuoteIndex((prev) => (prev + 1) % TITLE_QUOTES.length);

        const fadeInTimer = window.setTimeout(() => {
          setIsQuoteVisible(true);
        }, 500);
        timeoutIds.push(fadeInTimer);
      }, 800);
      timeoutIds.push(switchTimer);
    }, 10000);

    return () => {
      window.clearInterval(interval);
      timeoutIds.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const handleClick = (key: (typeof MENU_ITEMS)[number]['key']) => {
    if (key === 'start') onStartGame();
    if (key === 'art') onArtRoom();
    if (key === 'gallery') onGallery();
    if (key === 'settings') onSettings();
  };

  return (
    <div className="start-menu relative w-screen h-screen overflow-hidden bg-tno-bg crt">
      <div className="absolute inset-0">
        <img
          src={ASSET_URLS.ui_main_background}
          alt="Main Background"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(0,0,0,0.04)_0%,rgba(0,0,0,0.16)_42%,rgba(0,0,0,0.55)_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(8,10,14,0.16)_0%,rgba(8,10,14,0.08)_42%,rgba(8,10,14,0.42)_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_16%_20%,rgba(255,88,133,0.14),transparent_42%),radial-gradient(circle_at_82%_18%,rgba(93,192,255,0.14),transparent_45%)]" />
      </div>

      <div className="start-version-trigger absolute top-5 left-5 z-30 md:top-7 md:left-8">
        <button type="button" aria-label="版本与更新档案" aria-describedby={!archiveOpen ? 'start-version-tooltip' : undefined} aria-haspopup="dialog" aria-expanded={archiveOpen} onClick={() => setArchiveOpen(true)}>
        <img
          src={ASSET_URLS.ui_game_logo}
          alt="Game Logo"
          className="h-36 w-36 object-contain drop-shadow-[0_0_18px_rgba(255,255,255,0.36)] md:h-52 md:w-52"
        />
        </button>
        {!archiveOpen && <InlineHint><div className="start-menu-tooltip" id="start-version-tooltip" role="tooltip"><small>当前版本</small><strong>v{CURRENT_VERSION} · {CURRENT_UPDATE.title}</strong><time>{CURRENT_RELEASE.date}</time><span>点击查看历代更新</span></div></InlineHint>}
      </div>

      <div className="start-menu-archive absolute top-5 right-5 z-30 md:top-7 md:right-8">
        <div className="start-credits-trigger" aria-label="母校致谢" aria-describedby="start-credits-tooltip">
        <img
          src={ASSET_URLS.ui_studio_logo}
          alt="Studio Logo"
          className="h-[10.5rem] w-[10.5rem] object-contain drop-shadow-[0_0_22px_rgba(255,255,255,0.36)] md:h-[15.5rem] md:w-[15.5rem]"
        />
        <InlineHint><div className="start-menu-tooltip" id="start-credits-tooltip" role="tooltip"><small>特别感谢</small><strong>母校 · 合肥一中</strong></div></InlineHint>
        </div>
        <PromoVideoButton onClick={()=>setPvOpen(true)}/>
      </div>

      <div className="relative z-20 flex h-full flex-col px-4 pb-8 pt-20 md:px-10 md:pb-10 md:pt-14">
        <div className="mx-auto mt-6 w-full max-w-6xl text-center md:mt-8">
          <p className="mb-2 text-sm uppercase tracking-[0.4em] text-white/75 md:text-base">
            The New Order Interactive Narrative
          </p>
          <div className="relative mx-auto max-w-5xl px-4 py-3 md:px-8">
            <div className="pointer-events-none absolute inset-x-6 top-1/2 h-24 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(6,10,18,0.74)_0%,rgba(6,10,18,0.32)_52%,rgba(6,10,18,0)_100%)] blur-[2px] md:inset-x-16 md:h-28" />
            <h1
              className="relative mb-2 whitespace-nowrap text-[clamp(1.5rem,6.2vw,5.2rem)] font-black uppercase leading-[0.96] tracking-[0.12em] text-white"
              style={{
                textShadow:
                  '0 2px 0 rgba(255,255,255,0.88), 0 0 28px rgba(255,72,120,0.82), 0 0 74px rgba(82,172,255,0.64), 0 0 115px rgba(255,255,255,0.32)',
                WebkitTextStroke: '1px rgba(0,0,0,0.35)',
              }}
            >
              TNO:合肥一中风云
            </h1>
          </div>
          <p
            className={`mx-auto mt-3 min-h-[2.25rem] max-w-3xl text-sm text-white/92 transition-opacity md:text-lg ${
              isQuoteVisible ? 'opacity-100 duration-700' : 'opacity-0 duration-700'
            }`}
          >
            {TITLE_QUOTES[quoteIndex]}
          </p>
        </div>

        <div className="start-menu-cards mt-auto mx-auto grid w-full max-w-6xl grid-cols-1 gap-4 md:grid-cols-2 md:gap-5 lg:grid-cols-4">
          {MENU_ITEMS.map((item) => (
            <button key={item.key} className="campaign-menu-card" onClick={() => handleClick(item.key)} aria-label={item.label} title={item.hoverText}>
              <img src={item.image} alt="" />
              <span className="campaign-card-caption"><small>{item.subtitle}</small><strong>{item.label}</strong></span>
            </button>
          ))}
        </div>

        <div className="mx-auto mt-3 text-center text-[11px] uppercase tracking-[0.2em] text-white/55 md:text-xs">
          TNO v{CURRENT_VERSION} | Hefei Order
          <a href="/credits.txt" target="_blank" rel="noreferrer" className="ml-3 hover:text-white underline underline-offset-4">素材鸣谢</a>
        </div>
      </div>
      {archiveOpen && <ReleaseArchive onClose={() => setArchiveOpen(false)}/>}
      {pvOpen&&<Suspense fallback={<div className="pv-loading" role="status">正在打开放映室…</div>}><PromoVideo onClose={closePv}/></Suspense>}
    </div>
  );
}
