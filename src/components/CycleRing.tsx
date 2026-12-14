import React from 'react';
import { CycleSummary, AppMode } from '../types';
import { PHASE_META } from '../constants/labels';
import { formatShortCn } from '../engine/dateUtils';

interface CycleRingProps {
  summary: CycleSummary;
  mode: AppMode;
}

export const CycleRing: React.FC<CycleRingProps> = ({ summary, mode }) => {
  const size = 248;
  const strokeWidth = 14;
  const center = size / 2;
  const radius = center - strokeWidth - 8;
  const circumference = 2 * Math.PI * radius;

  const totalDays = Math.max(21, summary.averageCycleLength || 28);
  const periodDays = Math.min(summary.averagePeriodLength || 5, totalDays - 5);
  const ovuDay = Math.max(periodDays + 2, totalDays - (summary.lutealPhaseLength || 14) + 1);
  const fertileStartDay = Math.max(periodDays + 1, ovuDay - 5);
  const fertileEndDay = Math.min(totalDays, ovuDay + 4);

  const currentDay = summary.currentCycleDay
    ? Math.min(summary.currentCycleDay, totalDays)
    : 1;

  const phaseMeta = PHASE_META[summary.todayPhase];

  // 计算一段圆弧的 dasharray & dashoffset（从顶部 12 点钟方向顺时针）
  const arcProps = (startDay: number, endDay: number) => {
    const startFrac = (startDay - 1) / totalDays;
    const spanFrac = Math.max(0.02, (endDay - startDay + 1) / totalDays);
    const dashLen = spanFrac * circumference;
    const gapLen = circumference - dashLen;
    const offset = -startFrac * circumference;
    return {
      strokeDasharray: `${dashLen} ${gapLen}`,
      strokeDashoffset: offset,
    };
  };

  // 计算某一天在圆环上的点坐标
  const pointAtDay = (day: number) => {
    const angle = ((day - 0.5) / totalDays) * 2 * Math.PI - Math.PI / 2;
    return {
      x: center + radius * Math.cos(angle),
      y: center + radius * Math.sin(angle),
    };
  };

  const todayPt = pointAtDay(currentDay);
  const ovuPt = pointAtDay(ovuDay);

  // 主副文案
  let countdownText = '点击下方记录经期开始';
  if (summary.hasData) {
    if (mode === 'ttc') {
      if (summary.daysUntilOvulation !== null) {
        if (summary.daysUntilOvulation > 0) {
          countdownText = `距预计排卵日还有 ${summary.daysUntilOvulation} 天`;
        } else if (summary.daysUntilOvulation === 0) {
          countdownText = '今天是预计排卵日 ✨';
        } else if (summary.daysUntilNextPeriod !== null && summary.daysUntilNextPeriod > 0) {
          countdownText = `排卵后第 ${Math.abs(summary.daysUntilOvulation)} 天 · 距经期 ${summary.daysUntilNextPeriod} 天`;
        } else {
          countdownText = `预计经期已到或推迟 ${Math.abs(summary.daysUntilNextPeriod || 0)} 天`;
        }
      }
    } else {
      if (summary.isCurrentlyInPeriod) {
        countdownText = `生理期第 ${summary.currentCycleDay} 天`;
      } else if (summary.daysUntilNextPeriod !== null && summary.daysUntilNextPeriod > 0) {
        countdownText = `距下次经期还有 ${summary.daysUntilNextPeriod} 天`;
      } else {
        countdownText = `预计经期已推迟 ${Math.abs(summary.daysUntilNextPeriod || 0)} 天`;
      }
    }
  }

  return (
    <div className="relative flex flex-col items-center justify-center py-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="overflow-visible">
          {/* 底环 */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="#F2E6E2"
            strokeWidth={strokeWidth}
          />

          {summary.hasData && (
            <g transform={`rotate(-90 ${center} ${center})`}>
              {/* 经期段 */}
              <circle
                cx={center}
                cy={center}
                r={radius}
                fill="none"
                stroke="#EC5C80"
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                {...arcProps(1, periodDays)}
              />
              {/* 排卵期段（美柚浅紫） */}
              <circle
                cx={center}
                cy={center}
                r={radius}
                fill="none"
                stroke="#B298F7"
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                {...arcProps(fertileStartDay, fertileEndDay)}
              />
            </g>
          )}

          {/* 排卵日紫色高亮圆点 */}
          {summary.hasData && (
            <circle
              cx={ovuPt.x}
              cy={ovuPt.y}
              r={6}
              fill="#7664EC"
              stroke="#FFFFFF"
              strokeWidth={2.5}
            />
          )}

          {/* 今日位置呼吸指示器 */}
          {summary.hasData && (
            <g>
              <circle cx={todayPt.x} cy={todayPt.y} r={11} fill={phaseMeta.color} opacity={0.22} />
              <circle
                cx={todayPt.x}
                cy={todayPt.y}
                r={6.5}
                fill={phaseMeta.color}
                stroke="#FFFFFF"
                strokeWidth={2.5}
              />
            </g>
          )}
        </svg>

        {/* 圆环中心信息 */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
          <span
            className="text-xs font-medium px-2.5 py-0.5 rounded-full mb-1.5"
            style={{ backgroundColor: phaseMeta.bg, color: phaseMeta.color }}
          >
            {phaseMeta.label}
            {summary.ovulationCalibratedByLh && (summary.todayPhase === 'ovulation' || summary.todayPhase === 'fertile')
              ? ' · 试纸校准'
              : ''}
          </span>

          {summary.hasData ? (
            <>
              <div className="flex items-baseline gap-1">
                <span className="text-xs text-[#8A7A7D]">周期第</span>
                <span className="text-4xl font-bold tracking-tight text-[#2D2527]">
                  {summary.currentCycleDay}
                </span>
                <span className="text-xs text-[#8A7A7D]">天</span>
              </div>
              <p className="text-xs text-[#6F5F63] mt-1.5 leading-snug">{countdownText}</p>
              {mode === 'ttc' && (
                <div className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-[#46997B] bg-[#EEF8F4] px-2.5 py-0.5 rounded-full">
                  <span>受孕几率：{summary.fertilityChance}</span>
                </div>
              )}
            </>
          ) : (
            <>
              <span className="text-lg font-semibold text-[#2D2527]">开始记录花期</span>
              <p className="text-xs text-[#8A7A7D] mt-1 leading-relaxed">{countdownText}</p>
            </>
          )}
        </div>
      </div>

      {/* 下方三个关键日期胶囊 */}
      {summary.hasData && (
        <div className="grid grid-cols-3 gap-2 w-full mt-2">
          <div className="bg-white/85 rounded-2xl px-2.5 py-2 text-center border border-[#F3E7E4]">
            <div className="text-[11px] text-[#8E7D80]">排卵期</div>
            <div className="text-xs font-semibold text-[#8B6CE8] mt-0.5 whitespace-nowrap">
              {summary.fertileStart && summary.fertileEnd
                ? `${summary.fertileStart.slice(5).replace('-', '/')}-${summary.fertileEnd.slice(8)}`
                : '--'}
            </div>
          </div>
          <div className="bg-white/85 rounded-2xl px-2.5 py-2 text-center border border-[#F3E7E4]">
            <div className="text-[11px] text-[#8E7D80]">预计排卵日</div>
            <div className="text-xs font-semibold text-[#7664EC] mt-0.5">
              {summary.ovulationDate ? formatShortCn(summary.ovulationDate) : '--'}
            </div>
          </div>
          <div className="bg-white/85 rounded-2xl px-2.5 py-2 text-center border border-[#F3E7E4]">
            <div className="text-[11px] text-[#8E7D80]">下次经期</div>
            <div className="text-xs font-semibold text-[#D95D6F] mt-0.5">
              {summary.nextPeriodDate ? formatShortCn(summary.nextPeriodDate) : '--'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
