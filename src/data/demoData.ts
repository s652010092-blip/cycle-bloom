import { AppState, DailyLog } from '../types';
import { addDays, getTodayStr } from '../engine/dateUtils';
import { DEFAULT_SETTINGS } from '../storage/storageAdapter';

/**
 * 生成贴近真实备孕场景的 2 个周期演示数据，让用户首次打开即可体验完整曲线与日历
 */
export function buildDemoState(todayStr: string = getTodayStr()): AppState {
  const logs: Record<string, DailyLog> = {};

  // 假设今天处于当前周期第 13 天（临近排卵日，方便直接看到易孕期、试纸阳/强阳和 BBT 曲线）
  const currentCycleStart = addDays(todayStr, -12);
  const prevCycleStart = addDays(currentCycleStart, -28);

  // 上个周期 5 天经期
  const prevFlows = ['medium', 'heavy', 'heavy', 'medium', 'light'] as const;
  for (let i = 0; i < 5; i++) {
    const d = addDays(prevCycleStart, i);
    logs[d] = {
      date: d,
      isPeriod: true,
      flow: prevFlows[i],
      pain: i <= 1 ? 'mild' : 'none',
      supplements: ['叶酸'],
    };
  }

  // 当前周期 5 天经期
  for (let i = 0; i < 5; i++) {
    const d = addDays(currentCycleStart, i);
    logs[d] = {
      date: d,
      isPeriod: true,
      flow: prevFlows[i],
      pain: i === 1 ? 'mild' : 'none',
      moods: i === 0 ? ['tired'] : ['calm'],
      supplements: ['叶酸', '维生素D'],
    };
  }

  // 当前周期基础体温 + 试纸 + 同房 + 补剂
  const bbtSeries = [
    36.38, 36.35, 36.32, 36.36, 36.31, // Day 1-5
    36.29, 36.33, 36.30, 36.28, 36.24, // Day 6-10
    36.22, 36.19, 36.34, // Day 11-13 (排卵前低温谷 + 开始抬升)
  ];

  for (let i = 0; i < bbtSeries.length; i++) {
    const d = addDays(currentCycleStart, i);
    const existing = logs[d] || { date: d };
    const dayNum = i + 1;

    logs[d] = {
      ...existing,
      bbt: bbtSeries[i],
      supplements: dayNum % 2 === 0 ? ['叶酸', '维生素D', '辅酶Q10'] : ['叶酸', '维生素D'],
      lhTest:
        dayNum === 9
          ? 'negative'
          : dayNum === 10
          ? 'faint'
          : dayNum === 11
          ? 'positive'
          : dayNum === 12
          ? 'peak'
          : dayNum === 13
          ? 'fading'
          : existing.lhTest,
      lhTime: dayNum >= 9 && dayNum <= 13 ? '14:30' : undefined,
      symptoms:
        dayNum === 11 || dayNum === 12
          ? ['eggwhite_mucus']
          : existing.symptoms,
      intercourse: dayNum === 10 || dayNum === 12 ? 'unprotected' : existing.intercourse,
      note:
        dayNum === 12
          ? '下午排卵试纸测到强阳，出现透明拉丝白带'
          : dayNum === 13
          ? '试纸强阳转弱，黄金窗口期注意放松休息'
          : existing.note,
    };
  }

  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    isDemo: true,
    settings: { ...DEFAULT_SETTINGS },
    logs,
  };
}
