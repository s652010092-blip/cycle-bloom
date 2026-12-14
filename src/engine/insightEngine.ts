import { AppMode, CycleSummary, DailyLog, DayPhase } from '../types';
import { diffDays, formatShortCn } from './dateUtils';

const QUOTES_TTC: Record<DayPhase, string[]> = {
  period: [
    '身体正在温柔重启，今天允许自己慢半拍，多睡一小时也是正经事。',
    '每一次新周期，都是身体在为更好的相遇重新铺路，先抱抱辛苦的自己。',
    '经期不用勉强自己满分运转，喝杯温热的水，把温柔先留给自己。',
    '慢一点没关系，花朵盛开前也需要安静蓄力的日子。',
  ],
  predicted_period: [
    '无论结果如何，这一周期认真照顾自己的你已经非常棒了。',
    '把期待轻轻放平，按时吃饭睡觉，好消息总会选在最合适的时间敲门。',
    '别被倒计时牵着走，今天的快乐一样很重要。',
  ],
  ovulation: [
    '花期正好，放松心情比任何攻略都管用，顺其自然就是最好的安排。',
    '不必把备孕当成一场考试，带着爱与松弛感去迎接每一次相遇。',
    '你已经在认真生活、认真爱自己，剩下的就交给温柔的时间吧。',
  ],
  fertile: [
    '黄金花期悄然而至，保持轻松愉悦的心情，就是给身体最好的助推。',
    '不用紧绷着盯每一个细节，松弛的身体状态往往更容易迎来惊喜。',
    '每一天都在向期待靠近，今晚早点休息，给身体充好电。',
    '把焦虑调小声，把生活过暖和，好运正在来的路上。',
  ],
  follicular: [
    '精力慢慢回满的舒展时光，把日子过得热气腾腾，好运也会被你吸引。',
    '卵泡正在悄悄积蓄能量，坚持规律作息和好心情，就是最好的状态。',
    '好好吃每一顿饭、走一段轻松的路，你的身体能感受到这份用心。',
  ],
  luteal: [
    '小种子也许正在悄悄安家，你只管按时吃饭、好好睡觉，剩下的交给时间。',
    '放轻松，好消息往往在你最不紧绷、最享受当下的时候悄然而至。',
    '这几天别老盯着日历倒数啦，去做件让自己开心的小事，善待此刻的自己。',
    '耐心等待的过程本身就充满希望，你已经把能做的都做得很好了。',
  ],
  unknown: [
    '从今天开始温柔记录自己的身体节律，你比想象中更懂得照顾自己。',
    '把每一个微小变化留下来，时间会帮你看见身体最美的规律。',
  ],
};

const QUOTES_TRACK: Record<DayPhase, string[]> = {
  period: [
    '今天把节奏放慢一点，喝杯温热的水，身体需要被温柔对待。',
    '不用硬撑着满分运转，经期允许自己少做一点、多睡一会。',
    '热敷一下小腹、早点钻进被窝，把舒服放在第一位。',
    '情绪有点起伏也没关系，那是荷尔蒙在说话，抱抱辛苦的自己。',
  ],
  predicted_period: [
    '大姨妈快要来敲门啦，这几天少吃生冷、提前备好暖宝宝和卫生用品。',
    '经前容易觉得累或敏感，记得给自己留一点独处和放空的时间。',
    '规律作息和温热饮食，是最好的经前小缓冲。',
  ],
  ovulation: [
    '今天处在周期中段，状态通常很在线，适合做些让自己开心的小事。',
    '倾听身体的细微信号，保持轻松愉快的心情最重要。',
    '把生活过成自己喜欢的节奏，每一天都值得好好享受。',
  ],
  fertile: [
    '最近精力与皮肤状态往往处于周期里的舒服阶段，尽情享受好状态吧。',
    '保持规律饮水和适度活动，让身体顺着自然的节律舒展。',
    '照顾好自己的情绪与作息，是对身体最温柔的投资。',
  ],
  follicular: [
    '经期刚过，元气慢慢回满，很适合安排运动、逛街或开启新计划。',
    '清爽轻盈的阶段，把喜欢的衣服穿起来，心情也会跟着明亮。',
    '好好吃饭、好好睡觉，你的身体能感受到每一份用心。',
  ],
  luteal: [
    '经前黄体期容易犯困或嘴馋，别苛责自己，顺着身体节奏慢慢来。',
    '这两天早点放下手机睡个好觉，比什么护肤品都管用。',
    '少一点内耗，多一点松弛，给自己泡一杯温热的茶吧。',
    '身体正在为下一轮周期做准备，注意保暖、少碰冰饮会更舒服。',
  ],
  unknown: [
    '从今天开始温柔记录自己的生理节律，越来越懂自己的身体。',
    '把每个月的规律留下来，生活和出行安排都会更从容。',
  ],
};

export function getPhaseQuotes(phase: DayPhase, mode: AppMode): string[] {
  const bank = mode === 'ttc' ? QUOTES_TTC : QUOTES_TRACK;
  return bank[phase] || bank.unknown;
}

export function getDailyQuoteIndex(todayStr: string, listLength: number): number {
  const seed = todayStr.split('-').reduce((acc, n) => acc + Number(n), 0);
  return seed % Math.max(1, listLength);
}

export interface CurrentAnalysis {
  headline: string;
  badges: string[];
  bullets: string[];
}

/**
 * 基于用户真实记录，按模式（备孕模式 / 经期模式）分别生成完全隔离的当前阶段分析
 */
export function buildCurrentAnalysis(
  summary: CycleSummary,
  logs: Record<string, DailyLog>,
  mode: AppMode,
  todayStr: string
): CurrentAnalysis {
  if (!summary.hasData) {
    return {
      headline: mode === 'ttc' ? '开启记录后，这里会生成你的备孕分析' : '开启记录后，这里会生成你的周期分析',
      badges: ['等待首次经期记录'],
      bullets: [
        '在「日历」页选中最近一次大姨妈来的日期，点「这天月经来了」即可自动推算整月周期。',
        '也可以在「我的 → 导入恢复」一键导入历史备份数据。',
      ],
    };
  }

  const start = summary.currentCycleStart;
  const cycleLogs = Object.values(logs).filter((l) => !start || l.date >= start);
  const bullets: string[] = [];
  const badges: string[] = [];

  if (summary.currentCycleDay) {
    badges.push(`周期第 ${summary.currentCycleDay} 天`);
  }
  badges.push(`平均周期 ${summary.averageCycleLength} 天`);

  // ============ 经期模式（纯健康与周期养护，0 备孕字眼） ============
  if (mode === 'track') {
    if (summary.todayPhase === 'period') {
      bullets.push(
        `目前处于生理期第 ${summary.currentCycleDay} 天（平时约持续 ${summary.averagePeriodLength} 天），注意腹部保暖与充足休息。`
      );
      bullets.push('可以顺手记录今天的经量、痛经程度和情绪，长期积累能帮你更了解自己的体质变化。');
    } else if (summary.todayPhase === 'luteal' || summary.todayPhase === 'predicted_period') {
      const daysLeft = Math.max(0, summary.daysUntilNextPeriod ?? 0);
      bullets.push(
        `当前处于经前黄体期，距离预计下次经期（${
          summary.nextPeriodDate ? formatShortCn(summary.nextPeriodDate) : '--'
        }）还有 ${daysLeft} 天。`
      );
      bullets.push(
        daysLeft <= 7
          ? '临近经期容易出现轻微乏力、乳房胀痛或情绪波动，建议减少生冷饮食、保证睡眠并提前备好卫生用品。'
          : '保持规律作息与轻度拉伸，有助于平稳度过经前阶段。'
      );
    } else if (summary.todayPhase === 'ovulation' || summary.todayPhase === 'fertile') {
      bullets.push(
        `当前处于周期中段（易孕窗口，预计排卵日 ${
          summary.ovulationDate ? formatShortCn(summary.ovulationDate) : '--'
        }），距离下次经期还有 ${Math.max(0, summary.daysUntilNextPeriod ?? 0)} 天。`
      );
      bullets.push('此阶段精力通常较好，部分人会有少量透明分泌物或轻微下腹酸胀，属正常现象；如暂无生育计划请注意安全防护。');
    } else {
      bullets.push(
        `当前处于经后卵泡期，精力逐渐回升，距离下次预计经期（${
          summary.nextPeriodDate ? formatShortCn(summary.nextPeriodDate) : '--'
        }）还有 ${Math.max(0, summary.daysUntilNextPeriod ?? 0)} 天。`
      );
      bullets.push('这是一整个周期里身体较轻松舒适的阶段，适合安排运动锻炼或重要日程。');
    }

    const trackHeadlines: Record<DayPhase, string> = {
      period: '生理期养护分析',
      predicted_period: '经期临近提醒',
      ovulation: '周期中段状态分析',
      fertile: '周期中段状态分析',
      follicular: '经后恢复期分析',
      luteal: '经前黄体期养护分析',
      unknown: '当前周期分析',
    };

    return {
      headline: trackHeadlines[summary.todayPhase],
      badges,
      bullets,
    };
  }

  // ============ 备孕模式 ============
  const fertileSexLogs = cycleLogs.filter(
    (l) =>
      l.intercourse === 'unprotected' &&
      summary.fertileStart &&
      summary.fertileEnd &&
      l.date >= summary.fertileStart &&
      l.date <= summary.fertileEnd
  );
  const folicDays = cycleLogs.filter((l) => l.supplements?.includes('叶酸')).length;
  const bbtCount = cycleLogs.filter((l) => typeof l.bbt === 'number').length;

  if (summary.todayPhase === 'period') {
    bullets.push(
      `目前处于生理期第 ${summary.currentCycleDay} 天（平时约 ${summary.averagePeriodLength} 天），预计下一次排卵日在 ${
        summary.ovulationDate ? formatShortCn(summary.ovulationDate) : '--'
      } 左右。`
    );
  } else if (summary.todayPhase === 'ovulation') {
    bullets.push(
      `今天就是预计排卵日${summary.ovulationCalibratedByLh ? '（已按排卵试纸校准）' : ''}，卵子排出后约 24 小时内受精活力最强。`
    );
  } else if (summary.todayPhase === 'fertile') {
    const dToOvu = summary.daysUntilOvulation ?? 0;
    bullets.push(
      dToOvu > 0
        ? `当前已进入排卵期，距离预计排卵日（${formatShortCn(summary.ovulationDate!)}）还有 ${dToOvu} 天，属于受孕黄金窗口。`
        : `当前处于排卵后易孕尾声（排卵后第 ${Math.abs(dToOvu)} 天），预计下次经期在 ${formatShortCn(summary.nextPeriodDate!)}。`
    );
  } else if (summary.todayPhase === 'luteal') {
    const dpo = summary.daysUntilOvulation !== null ? Math.abs(summary.daysUntilOvulation) : null;
    bullets.push(
      `当前处于黄体期${dpo ? `（排卵后第 ${dpo} 天）` : ''}，距离预计下次经期（${
        summary.nextPeriodDate ? formatShortCn(summary.nextPeriodDate) : '--'
      }）还有 ${Math.max(0, summary.daysUntilNextPeriod ?? 0)} 天。`
    );
  } else {
    bullets.push(
      `当前处于卵泡生长期，距离预计排卵期开始（${
        summary.fertileStart ? formatShortCn(summary.fertileStart) : '--'
      }）还有 ${summary.fertileStart ? Math.max(0, diffDays(todayStr, summary.fertileStart)) : '--'} 天。`
    );
  }

  if (fertileSexLogs.length > 0) {
    const nearOvu = fertileSexLogs.some(
      (l) => summary.ovulationDate && Math.abs(diffDays(l.date, summary.ovulationDate)) <= 1
    );
    bullets.push(
      `本周期排卵期内已记录 ${fertileSexLogs.length} 次备孕同房${
        nearOvu ? '，且精准覆盖了排卵日前后 1 天黄金时机，节奏非常棒！' : '，时间安排很不错。'
      }`
    );
    badges.push(`花期同房 ${fertileSexLogs.length} 次`);
  } else if (summary.todayPhase === 'fertile' || summary.todayPhase === 'ovulation') {
    bullets.push('本周期排卵期暂未记录同房，如计划备孕，建议在排卵日前后隔日安排并保持轻松心态。');
  }

  if (summary.todayPhase === 'luteal') {
    const dpo = summary.daysUntilOvulation !== null ? Math.abs(summary.daysUntilOvulation) : 0;
    if (dpo >= 6 && dpo <= 10) {
      bullets.push(
        `排卵后第 ${dpo} 天正值常见着床窗口期，建议保暖早睡、避免剧烈运动，耐心等到 ${
          summary.nextPeriodDate ? formatShortCn(summary.nextPeriodDate) : '预计经期'
        } 前后再测早孕更准、少焦虑。`
      );
    } else if (dpo >= 11) {
      bullets.push('已临近可检测阶段，若想测试建议使用清晨第一次晨尿，同时保持平常心。');
    } else {
      bullets.push('排卵刚过，保持规律作息、继续每日叶酸打卡就好。');
    }
  } else if (summary.todayPhase === 'fertile' || summary.todayPhase === 'ovulation') {
    bullets.push(
      `可配合每日固定时间测排卵试纸${bbtCount > 0 ? '与晨起体温' : ''}，若测到「强阳」记下来，系统会自动帮你精准校准排卵日。`
    );
  } else if (folicDays === 0) {
    bullets.push('备孕期建议每天坚持补充叶酸（可在下方一键打卡记录）。');
  }

  const ttcHeadlines: Record<DayPhase, string> = {
    period: '生理期养护分析',
    predicted_period: '临近经期观察分析',
    ovulation: '黄金排卵日实时分析',
    fertile: '排卵期备孕节奏分析',
    follicular: '卵泡期蓄力分析',
    luteal: '黄体等待期状态分析',
    unknown: '当前周期分析',
  };

  return {
    headline: ttcHeadlines[summary.todayPhase],
    badges,
    bullets,
  };
}
