import {
  CycleSummary,
  DailyLog,
  DayPhase,
  DayPrediction,
  PeriodSegment,
  UserSettings,
} from '../types';
import { addDays, diffDays, getTodayStr } from './dateUtils';

/**
 * 将分散的经期打卡日期聚合成连续经期段（允许中间漏记 1 天自动合并）
 */
export function extractPeriodSegments(logs: Record<string, DailyLog>): PeriodSegment[] {
  const periodDates = Object.values(logs)
    .filter((l) => l.isPeriod)
    .map((l) => l.date)
    .sort();

  if (periodDates.length === 0) return [];

  const segments: PeriodSegment[] = [];
  let start = periodDates[0];
  let end = periodDates[0];

  for (let i = 1; i < periodDates.length; i++) {
    const current = periodDates[i];
    const gap = diffDays(end, current);
    if (gap <= 2) {
      end = current;
    } else {
      segments.push({
        startDate: start,
        endDate: end,
        length: diffDays(start, end) + 1,
      });
      start = current;
      end = current;
    }
  }

  segments.push({
    startDate: start,
    endDate: end,
    length: diffDays(start, end) + 1,
  });

  for (let i = 0; i < segments.length - 1; i++) {
    segments[i].cycleLengthToNext = diffDays(segments[i].startDate, segments[i + 1].startDate);
  }

  return segments;
}

/**
 * 综合历史经期、个人设定与排卵试纸强阳校准，推算当前及未来 3 个周期的阶段分布
 */
export function computeCycleSummary(
  logs: Record<string, DailyLog>,
  settings: UserSettings,
  todayStr: string = getTodayStr()
): CycleSummary {
  const segments = extractPeriodSegments(logs);
  const lutealPhase = Math.max(10, Math.min(16, settings.lutealPhaseLength || 14));

  // 计算实际平均周期长度（剔除异常极值）
  const validCycleLengths = segments
    .map((s) => s.cycleLengthToNext)
    .filter((len): len is number => typeof len === 'number' && len >= 18 && len <= 60);

  const averageCycleLength =
    validCycleLengths.length > 0
      ? Math.round(validCycleLengths.reduce((a, b) => a + b, 0) / validCycleLengths.length)
      : settings.defaultCycleLength;

  const validPeriodLengths = segments
    .map((s) => s.length)
    .filter((len) => len >= 2 && len <= 12);

  const averagePeriodLength =
    validPeriodLengths.length > 0
      ? Math.round(validPeriodLengths.reduce((a, b) => a + b, 0) / validPeriodLengths.length)
      : settings.defaultPeriodLength;

  const dayMap: Record<string, DayPrediction> = {};

  // 先写入所有已实测的经期日
  for (const seg of segments) {
    const span = diffDays(seg.startDate, seg.endDate);
    for (let i = 0; i <= span; i++) {
      const d = addDays(seg.startDate, i);
      dayMap[d] = {
        date: d,
        phase: 'period',
        cycleDay: i + 1,
      };
    }
  }

  if (segments.length === 0) {
    return {
      hasData: false,
      averageCycleLength,
      averagePeriodLength,
      lutealPhaseLength: lutealPhase,
      segments: [],
      currentCycleStart: null,
      currentCycleDay: null,
      todayPhase: 'unknown',
      fertilityChance: '待记录',
      ovulationDate: null,
      ovulationCalibratedByLh: false,
      fertileStart: null,
      fertileEnd: null,
      nextPeriodDate: null,
      daysUntilNextPeriod: null,
      daysUntilOvulation: null,
      isCurrentlyInPeriod: false,
      dayMap,
    };
  }

  // 找到最近一次不晚于今天的经期作为当前周期起点；若都在未来则取最后一个
  const pastOrTodaySegments = segments.filter((s) => s.startDate <= todayStr);
  const currentSeg =
    pastOrTodaySegments.length > 0
      ? pastOrTodaySegments[pastOrTodaySegments.length - 1]
      : segments[segments.length - 1];

  const currentCycleStart = currentSeg.startDate;
  const currentCycleDay = diffDays(currentCycleStart, todayStr) + 1;

  // 检查本周期内是否有排卵试纸「强阳」或「强阳转弱」用于精准校准排卵日
  const lhPeakLogs = Object.values(logs)
    .filter(
      (l) =>
        l.date >= currentCycleStart &&
        l.date <= addDays(currentCycleStart, averageCycleLength + 10) &&
        (l.lhTest === 'peak' || l.lhTest === 'fading')
    )
    .sort((a, b) => a.date.localeCompare(b.date));

  let ovulationCalibratedByLh = false;
  let currentOvulationDate = addDays(currentCycleStart, averageCycleLength - lutealPhase);

  if (lhPeakLogs.length > 0) {
    const peakLog = lhPeakLogs.find((l) => l.lhTest === 'peak') || lhPeakLogs[0];
    // 强阳次日通常为排卵日；若仅记录到转弱则当天为排卵日
    currentOvulationDate = peakLog.lhTest === 'peak' ? addDays(peakLog.date, 1) : peakLog.date;
    ovulationCalibratedByLh = true;
  }

  // 根据校准后的排卵日推算预计下次经期
  const nextPeriodDate = ovulationCalibratedByLh
    ? addDays(currentOvulationDate, lutealPhase)
    : addDays(currentCycleStart, averageCycleLength);

  // 填充当前周期及未来 3 个预测周期的日历标注
  const cycleStarts: Array<{ start: string; ovu: string; nextStart: string; isCurrent: boolean }> = [];
  let cursorStart = currentCycleStart;
  for (let c = 0; c < 4; c++) {
    const isCurrent = c === 0;
    const ovu = isCurrent ? currentOvulationDate : addDays(cursorStart, averageCycleLength - lutealPhase);
    const nextStart = isCurrent ? nextPeriodDate : addDays(cursorStart, averageCycleLength);
    cycleStarts.push({ start: cursorStart, ovu, nextStart, isCurrent });
    cursorStart = nextStart;
  }

  for (const cyc of cycleStarts) {
    const totalLen = Math.max(18, diffDays(cyc.start, cyc.nextStart));
    // 对齐美柚习惯：排卵期为排卵日前 5 天 ～ 排卵日后 4 天（共 10 天）
    const fertileStart = addDays(cyc.ovu, -5);
    const fertileEnd = addDays(cyc.ovu, 4);

    for (let i = 0; i < totalLen; i++) {
      const d = addDays(cyc.start, i);
      // 保留已实测经期日
      if (dayMap[d]?.phase === 'period') {
        dayMap[d].cycleDay = i + 1;
        continue;
      }

      let phase: DayPhase = 'follicular';
      if (!cyc.isCurrent && i < averagePeriodLength) {
        phase = 'predicted_period';
      } else if (d === cyc.ovu) {
        phase = 'ovulation';
      } else if (d >= fertileStart && d <= fertileEnd) {
        phase = 'fertile';
      } else if (d > fertileEnd) {
        phase = 'luteal';
      } else {
        phase = 'follicular';
      }

      dayMap[d] = {
        date: d,
        phase,
        cycleDay: i + 1,
        isLhCalibrated: cyc.isCurrent && ovulationCalibratedByLh && (phase === 'ovulation' || phase === 'fertile'),
      };
    }
  }

  // 同时补齐历史完整周期的排卵/易孕回溯（便于翻看上个月日历）
  for (let idx = 0; idx < segments.length - 1; idx++) {
    const seg = segments[idx];
    const nextSeg = segments[idx + 1];
    const span = diffDays(seg.startDate, nextSeg.startDate);
    if (span < 18 || span > 65) continue;
    const ovu = addDays(nextSeg.startDate, -lutealPhase);
    const fStart = addDays(ovu, -5);
    const fEnd = addDays(ovu, 4);
    for (let i = 0; i < span; i++) {
      const d = addDays(seg.startDate, i);
      if (dayMap[d]?.phase === 'period') continue;
      let phase: DayPhase = 'follicular';
      if (d === ovu) phase = 'ovulation';
      else if (d >= fStart && d <= fEnd) phase = 'fertile';
      else if (d > fEnd) phase = 'luteal';
      dayMap[d] = { date: d, phase, cycleDay: i + 1 };
    }
  }

  // 对最早一次记录的经期之前也回溯 1 个周期的排卵日与排卵期（方便翻看上月日历对齐美柚）
  const earliestSeg = segments[0];
  if (earliestSeg) {
    const prevStart = addDays(earliestSeg.startDate, -averageCycleLength);
    const prevOvu = addDays(earliestSeg.startDate, -lutealPhase);
    const prevFStart = addDays(prevOvu, -5);
    const prevFEnd = addDays(prevOvu, 4);
    for (let i = 0; i < averageCycleLength; i++) {
      const d = addDays(prevStart, i);
      if (dayMap[d]) continue;
      let phase: DayPhase = 'follicular';
      if (d === prevOvu) phase = 'ovulation';
      else if (d >= prevFStart && d <= prevFEnd) phase = 'fertile';
      else if (d > prevFEnd) phase = 'luteal';
      dayMap[d] = { date: d, phase, cycleDay: i + 1 };
    }
  }

  const todayPred = dayMap[todayStr];
  const todayPhase: DayPhase = todayPred?.phase || 'unknown';
  const isCurrentlyInPeriod = Boolean(logs[todayStr]?.isPeriod);

  let fertilityChance: CycleSummary['fertilityChance'] = '低';
  if (todayPhase === 'ovulation' || (todayPhase === 'fertile' && diffDays(todayStr, currentOvulationDate) <= 2 && diffDays(todayStr, currentOvulationDate) >= 0)) {
    fertilityChance = '高';
  } else if (todayPhase === 'fertile') {
    fertilityChance = '中';
  } else if (todayPhase === 'unknown') {
    fertilityChance = '待记录';
  }

  return {
    hasData: true,
    averageCycleLength,
    averagePeriodLength,
    lutealPhaseLength: lutealPhase,
    segments,
    currentCycleStart,
    currentCycleDay: currentCycleDay > 0 ? currentCycleDay : 1,
    todayPhase,
    fertilityChance,
    ovulationDate: currentOvulationDate,
    ovulationCalibratedByLh,
    fertileStart: addDays(currentOvulationDate, -5),
    fertileEnd: addDays(currentOvulationDate, 4),
    nextPeriodDate,
    daysUntilNextPeriod: diffDays(todayStr, nextPeriodDate),
    daysUntilOvulation: diffDays(todayStr, currentOvulationDate),
    isCurrentlyInPeriod,
    dayMap,
  };
}

/**
 * 判断基础体温是否呈现典型双相升温（连续 3 天高于前 6 天均值 >= 0.25℃）
 */
export function analyzeBbtTrend(logs: Record<string, DailyLog>, cycleStart: string | null) {
  if (!cycleStart) {
    return {
      points: [] as Array<{ date: string; day: number; bbt: number }>,
      coverline: null as number | null,
      shiftDetected: false,
      summary: '记录至少 6 天晨起基础体温后，将自动绘制双相升温趋势。',
    };
  }

  const points = Object.values(logs)
    .filter((l) => l.date >= cycleStart && typeof l.bbt === 'number' && l.bbt >= 35.0 && l.bbt <= 39.0)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((l) => ({
      date: l.date,
      day: diffDays(cycleStart, l.date) + 1,
      bbt: l.bbt as number,
    }));

  if (points.length < 6) {
    return {
      points,
      coverline: null,
      shiftDetected: false,
      summary: `本周期已记录 ${points.length} 天体温，再记 ${6 - points.length} 天即可自动计算低温基线。`,
    };
  }

  // 取前 6 个低温点计算覆热线（Coverline）
  const baselinePoints = points.slice(0, Math.min(8, points.length - 3));
  const maxBaseline = Math.max(...baselinePoints.map((p) => p.bbt));
  const coverline = Number((maxBaseline + 0.05).toFixed(2));

  // 检查是否有连续 3 个点高于覆热线
  let streak = 0;
  let shiftDate: string | null = null;
  for (const pt of points.slice(baselinePoints.length)) {
    if (pt.bbt >= coverline) {
      streak++;
      if (streak === 3 && !shiftDate) {
        shiftDate = pt.date;
      }
    } else {
      streak = 0;
    }
  }

  const shiftDetected = Boolean(shiftDate);
  const summary = shiftDetected
    ? `检测到连续 3 天进入高温相（≥ ${coverline.toFixed(2)}℃），提示本周期大概率已完成排卵。`
    : `当前低温基线约 ${coverline.toFixed(2)}℃，尚未出现持续高温相，建议继续每日醒后静卧测温。`;

  return {
    points,
    coverline,
    shiftDetected,
    summary,
  };
}
