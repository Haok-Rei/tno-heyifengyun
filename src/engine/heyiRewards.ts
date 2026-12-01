import { getHeyiRoute, type HeyiRoute } from './heyiLight';
import { getCampusArtBranch, type CampusBranch } from './campusArt';
import type { GameState } from '../types';
import { enqueueEvent } from './eventQueue';

export const HEYI_MILESTONES = [
  { threshold:52, title:'最后一班值日生', pp:5, stability:0, text:'放学铃响过两遍，黑板边还贴着明早的值日表。原本空着的三格里，多出了三个不同班级的名字。' },
  { threshold:60, title:'楼道里的互助站', pp:8, stability:2, text:'一张旧课桌被推到楼梯口。第一天桌上只有两支备用笔，一周后连失物登记簿都有了。值班老师把钥匙留给了学生。' },
  { threshold:70, title:'写满名字的联席簿', pp:12, stability:3, text:'各班把同一本会议记录传过走廊。末页上，食堂师傅、宿管和学生代表第一次一起签了名。' },
] as const;

type RouteKey = HeyiRoute | Exclude<CampusBranch,'standard'>;
type Stat = 'pp' | 'ss' | 'stab' | 'tpr';
type Dispatch = [number, Stat, number, string, string];
const routeDispatches: Record<RouteKey, Dispatch[]> = {
  opening: [[51, "ss", 2, "借给隔壁班的钥匙", "午休铃响过，隔壁班还在走廊等人开门。值日生从钥匙圈卸下一把，在借用栏写下两个班的名字。"], [55, "tpr", 20, "错版卷的背面", "油印室留了半箱印偏的卷子。几个课代表把空白的一面裁成草稿本，晚自习前一摞摞送回教室。"]],
  uprising: [[53, "stab", 2, "街垒旁的送饭单", "纠察员问送饭的人属于哪一派。食堂阿姨把桶盖一掀，说再问两句饭就凉了。他让开桌椅，接过了最沉的那桶。"], [59, "ss", 3, "留下来的麦克风", "轮到普通班发言时广播已经超时。顶层值班员把下课铃延后了一分钟，第一次有人从头到尾说完自己的提案。"]],
  democracy: [[56, "ss", 3, "最后一排的选票", "唱票员发现最后一排少了一张票。议长停下计数，等那个刚从医务室回来的学生自己走到票箱前。"], [65, "stab", 3, "少数意见附页", "印好的议决书又送回文印室。落败一方的陈述印在末页，和多数意见一同贴到了校门口。"]],
  revolution: [[53, "tpr", 25, "公用油墨", "印刷组把最后一罐油墨放上公桌。当天先印的是食堂排班表，宣言被排到了下一版。"], [62, "ss", 4, "轮到锅炉房", "值班代表把会场钥匙交给锅炉工。那天记录本上写了半页关于热水供应的意见，字迹和前面几页都不同。"]],
  despair: [[44, "ss", 2, "门缝里的纸条", "楼里又停了一盏灯。门缝下却塞来一张纸条，只写着邻班还能借出几床被子。"], [35, "stab", 2, "留一盏应急灯", "熄灯以后，楼梯转角还有一点光。学生轮流把自己的手电放在那里，直到最后一个人走回寝室。"]],
  reform: [[54, "stab", 2, "试行一周", "教务处把新课表钉上黑板时留了半块空地。一周后那里全是批注，新版课表照着其中三条改了。"], [63, "ss", 4, "哪一条可以撤回", "听证会上有人问，试行失败怎么办。记录员翻到最后一页，把撤回条款念给整间教室听。"]],
  haobang: [[53, "ss", 3, "晚自习的空椅子", "豪邦把讲台旁的位置让给请假落课的同学。散场时，椅背上多了一袋按日期夹好的笔记。"], [61, "stab", 3, "传过三层楼的讲义", "一份讲义传回来时，边缘挤满了不同颜色的订正。最后一页只写了下次传阅的教室号。"]],
  yang: [[47, "tpr", 18, "留下那道错题", "杨玉乐圈出全班错得最多的一题。备课组撤下一套新卷，腾出一节课让学生讲自己错在哪里。"], [55, "ss", 2, "教案的空行", "公开课结束后，后排老师问教案为什么空着一行。杨玉乐说，那是给课堂上没有料到的回答留的。"]],
  jidi: [[46, "tpr", 30, "仓库盘点差额", "仓储表显示一批纸已经领完，架子上却还剩两箱。夜班职员重新核对签单，把纸送去了缺卷的班级。"], [54, "pp", 7, "合同的第二联", "教师把自己的那份合同摊在桌上。对面的人沉默了一会儿，终于在两联上都盖了同一枚章。"]],
  jidi_riot: [[42, "ss", 2, "从榜单背面开始", "电子榜停电后，有人把纸榜翻过来写下失联同学的名字。每找到一个，就在旁边画一道短横。"], [32, "stab", 3, "门诊登记册", "凌晨的医务室里，老师和学生共用一本登记册。天亮时两边核对姓名，终于数清了最后一组人。"]],
  gouxiong: [[53, "ss", 3, "弹幕里的一次点名", "直播间里有人说后排听不清。狗熊停了片，把音箱搬过去，又从刚才那一幕放起。"], [60, "pp", 8, "片尾名单", "放映员关灯前，银幕上多出半分钟片尾。字幕列的是借幕布、修插头和收椅子的人。"]],
  wu: [[44, "stab", 2, "岗亭交接簿", "夜班在交接簿上补了一行：送药的老师回来得晚。接班人把小门的钥匙从抽屉底拿了出来。"], [52, "ss", 2, "黄线外的等候处", "雨下了一节课。岗亭门口的黄线没有动，一排长凳却被挪进了雨棚里。"]],
  spring: [[49, "ss", 3, "打开侧门的早晨", "门卫取掉了侧门的链条。第一个走进来的人推着一辆修好的自行车，铃声沿空走廊响了很远。"], [57, "stab", 3, "广播征稿箱", "春季广播征稿箱收到了第一封署真名的来信。播音员读到最后，特意放慢速度念出了署名。"]],
  coup: [[43, "stab", 2, "两张值班表", "岗亭同时收到了两份换班命令。班长逐一打电话核对，把涂改过的那张订在背面存档。"], [50, "pp", 5, "封条上的日期", "新办公室的第一件工作是清点封存的钥匙。众人逐枚读出封条日期，直到名单上再无空格。"]],
  institution: [[46, "pp", 5, "编号的校章", "办公室把校章从私人抽屉移进公柜。领用簿第一页写的是一次很普通的请假证明。"], [54, "stab", 2, "签收回执", "第一批申诉回执送到了各班。有人把自己的那张折好收进笔袋，编号还朝着外面。"]],
  nkpd: [[44, "stab", 2, "出入证的存根", "一个名字在门房和保卫处的记录里写得不一样。值班员走了两趟楼梯，终于把证件交回本人。"], [51, "pp", 6, "封存的副本", "夜班清点档案时发现少了页码。两名登记员在副本骑缝处各签一次名，交给下一班当面点收。"]],
};
const labels = {pp:'政治点数',ss:'学生支持度',stab:'稳定度',tpr:'试卷储备'};
export function campusMilestones(state:GameState) {
  const branch = getCampusArtBranch(state);
  const route = getHeyiRoute(state);
  const key = branch !== 'standard' ? branch : route === 'revolution' && state.flags.reform_unlocked && state.reformState ? 'reform' : route;
  const falling = key === 'despair' || key === 'jidi_riot';
  return [
    ...HEYI_MILESTONES.map(m => ({...m,id:'heyi_milestone_'+m.threshold,falling:false,stat:'pp' as Stat,amount:m.pp,reward:'政治点数 +'+m.pp+(m.stability?'，稳定度 +'+m.stability:'')})),
    ...routeDispatches[key].map(([threshold,stat,amount,title,text]) => ({threshold,title,text,id:'heyi_'+key+'_'+threshold,falling,stat,amount,stability:0,reward:labels[stat]+' +'+amount})),
  ];
}

export function campusDailyPP(value = 50) {
  return value >= 70 ? .30 : value >= 60 ? .15 : 0;
}

/** Rewards settle atomically with the daily reading. Queued news survives saves without callbacks. */
export function settleCampusMilestones(state: GameState): GameState {
  if (state.gameEnding) return state;
  let next = state;
  for (const m of campusMilestones(state)) {
    const {id} = m;
    const value = next.heyiLightValue ?? 50;
    if ((m.falling ? value > m.threshold : value < m.threshold) || next.flags[id]) continue;
    const event = { id, title:m.title, presentation:'news' as const, description:m.text,
      effectsText:['合一值'+(m.falling?'降至 ':'达到 ') + m.threshold, m.reward], buttonText:'记入校史' };
    const stats = { ...next.stats };
    stats[m.stat] += m.amount;
    stats.stab = Math.min(100, stats.stab + m.stability);
    stats.ss = Math.min(100, stats.ss);
    next = { ...next, ...enqueueEvent(next,event), isPaused:true,
      flags:{ ...next.flags, [id]:true },
      stats };
  }
  return next;
}
