import { AppMode, CycleSummary, DailyLog, DayPhase } from '../types';
import { diffDays, formatShortCn } from './dateUtils';

const QUOTES_BY_PHASE: Record<DayPhase, string[]> = {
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
    '卵泡正在悄悄积蓄能量，坚持规律作息和好心情，就是最好的备孕功课。',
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

export function getPhaseQuotes(phase: DayPhase): string[] {
  return QUOTES_BY_PHASE[phase] || QUOTES_BY_PHASE.unknown;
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
 * 基于用户真实周期、同房、体温、试纸与补剂记录，生成当前阶段大白话分析
 */
export function buildCurrentAnalysis(
  summary: CycleSummary,
  logs: Record<string, DailyLog>,
  mode: AppMode,
  todayStr: string
): CurrentAnalysis {
  if (!summary.hasData) {
    return {
      headline: '开启记录后，这里会为你生成专属周期分析',
      badges: ['等待首次经期记录'],
      bullets: [
        '在「日历」页选中最近一次大姨妈来的日期，点「这天月经来了」即可自动推算整月花期。',
        '也可以在「我的 → 导入恢复」一键导入历史备份数据。',
      ],
    };
  }

  const start = summary.currentCycleStart;
  const cycleLogs = Object.values(logs).filter((l) => !start || l.date >= start);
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

  const bullets: string[] = [];
  const badges: string[] = [];

  if (summary.currentCycleDay) {
    badges.push(`周期第 ${summary.currentCycleDay} 天`);
  }
  badges.push(`平均周期 ${summary.averageCycleLength} 天`);

  // 1. 阶段定位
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

  // 2. 备孕节奏洞察
  if (mode === 'ttc') {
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

    // 3. 当下行动建议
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
  } else {
    bullets.push(
      summary.daysUntilNextPeriod !== null && summary.daysUntilNextPeriod <= 5 && summary.daysUntilNextPeriod > 0
        ? `还有 ${summary.daysUntilNextPeriod} 天左右迎来下次经期，近期注意保暖与规律睡眠，缓解经前不适。`
        : '继续记录每次经期起止，系统会越用越懂你的真实周期节律。'
    );
  }

  const headlineMap: Record<DayPhase, string> = {
    period: '生理期养护分析',
    predicted_period: '临近经期观察分析',
    ovulation: '黄金排卵日实时分析',
    fertile: '排卵期备孕节奏分析',
    follicular: '卵泡期蓄力分析',
    luteal: '黄体等待期状态分析',
    unknown: '当前周期分析',
  };

  return {
    headline: headlineMap[summary.todayPhase],
    badges,
    bullets,
  };
}
