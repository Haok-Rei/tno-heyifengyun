import type { GameState } from '../types';
import { enqueueEvent } from './eventQueue';

export const HEYI_MILESTONES = [
  { threshold:52, title:'最后一班值日生', pp:5, stability:0, text:'放学铃响过两遍，黑板边还贴着明早的值日表。原本空着的三格里，多出了三个不同班级的名字。' },
  { threshold:60, title:'楼道里的互助站', pp:8, stability:2, text:'一张旧课桌被推到楼梯口。第一天桌上只有两支备用笔，一周后连失物登记簿都有了。值班老师把钥匙留给了学生。' },
  { threshold:70, title:'写满名字的联席簿', pp:12, stability:3, text:'各班把同一本会议记录传过走廊。末页上，食堂师傅、宿管和学生代表第一次一起签了名。' },
] as const;

export function campusDailyPP(value = 50) {
  return value >= 70 ? .30 : value >= 60 ? .15 : 0;
}

/** Rewards settle atomically with the daily reading. Queued news survives saves without callbacks. */
export function settleCampusMilestones(state: GameState): GameState {
  if (state.gameEnding) return state;
  let next = state;
  for (const m of HEYI_MILESTONES) {
    const id = 'heyi_milestone_' + m.threshold;
    if ((next.heyiLightValue ?? 50) < m.threshold || next.flags[id]) continue;
    const event = { id, title:m.title, presentation:'news' as const, description:m.text,
      effectsText:['合一值达到 ' + m.threshold, '政治点数 +' + m.pp, ...(m.stability ? ['稳定度 +' + m.stability] : [])], buttonText:'记入校史' };
    next = { ...next, ...enqueueEvent(next,event), isPaused:true,
      flags:{ ...next.flags, [id]:true },
      stats:{ ...next.stats, pp:next.stats.pp+m.pp, stab:Math.min(100,next.stats.stab+m.stability) } };
  }
  return next;
}
