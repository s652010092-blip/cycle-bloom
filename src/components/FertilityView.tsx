import React, { useMemo, useState } from 'react';
import { Heart, Microscope, Pill, Plus, Sparkles, TestTube2, Thermometer } from 'lucide-react';
import { CycleSummary, DailyLog } from '../types';
import { analyzeBbtTrend } from '../engine/cycleEngine';
import { formatShortCn } from '../engine/dateUtils';
import { FOLLICLE_SIDE_LABELS, LH_META } from '../constants/labels';

interface FertilityViewProps {
  todayStr: string;
  logs: Record<string, DailyLog>;
  summary: CycleSummary;
  onOpenEditor: (date: string) => void;
}

export const FertilityView: React.FC<FertilityViewProps> = ({
  todayStr,
  logs,
  summary,
  onOpenEditor,
}) => {
  const bbtAnalysis = useMemo(
    () => analyzeBbtTrend(logs, summary.currentCycleStart),
    [logs, summary.currentCycleStart]
  );

  const [activePointIdx, setActivePointIdx] = useState<number | null>(null);

  // 本周期排卵试纸记录（按日期升序）
  const lhLogs = useMemo(() => {
    const start = summary.currentCycleStart;
    return Object.values(logs)
      .filter((l) => l.lhTest && (!start || l.date >= start))
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-14);
  }, [logs, summary.currentCycleStart]);

  // 本周期卵泡监测记录（按日期降序）
  const follicleLogs = useMemo(() => {
    const start = summary.currentCycleStart;
    return Object.values(logs)
      .filter(
        (l) =>
          (l.follicle?.sizeMm || l.follicle?.endometriumMm) && (!start || l.date >= start)
      )
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [logs, summary.currentCycleStart]);

  // 本周期统计：叶酸打卡、易孕期同房次数
  const cycleStats = useMemo(() => {
    const start = summary.currentCycleStart;
    const cycleLogs = Object.values(logs).filter((l) => !start || l.date >= start);
    const folicDays = cycleLogs.filter((l) => l.supplements?.includes('叶酸')).length;
    const fertileSexCount = cycleLogs.filter(
      (l) =>
        l.intercourse === 'unprotected' &&
        summary.fertileStart &&
        summary.fertileEnd &&
        l.date >= summary.fertileStart &&
        l.date <= summary.fertileEnd
    ).length;
    const totalDaysElapsed = Math.max(1, summary.currentCycleDay || 1);
    const mucusDays = cycleLogs.filter(
      (l) => l.mucus === 'eggwhite' || l.symptoms?.includes('eggwhite_mucus')
    ).length;
    return {
      folicDays,
      folicRate: Math.min(100, Math.round((folicDays / totalDaysElapsed) * 100)),
      fertileSexCount,
      mucusDays,
    };
  }, [logs, summary]);

  // SVG 体温曲线坐标计算
  const chartW = 340;
  const chartH = 180;
  const padL = 36;
  const padR = 14;
  const padT = 18;
  const padB = 26;
  const innerW = chartW - padL - padR;
  const innerH = chartH - padT - padB;

  const points = bbtAnalysis.points;
  const minTemp = useMemo(() => {
    if (points.length === 0) return 36.0;
    return Math.min(36.1, Math.floor((Math.min(...points.map((p) => p.bbt)) - 0.15) * 10) / 10);
  }, [points]);
  const maxTemp = useMemo(() => {
    if (points.length === 0) return 37.2;
    return Math.max(37.0, Math.ceil((Math.max(...points.map((p) => p.bbt)) + 0.15) * 10) / 10);
  }, [points]);

  const maxDay = Math.max(14, summary.averageCycleLength || 28, ...points.map((p) => p.day));

  const xForDay = (day: number) => padL + ((day - 1) / Math.max(1, maxDay - 1)) * innerW;
  const yForTemp = (temp: number) =>
    padT + ((maxTemp - temp) / Math.max(0.2, maxTemp - minTemp)) * innerH;

  const polylineStr = points.map((p) => `${xForDay(p.day)},${yForTemp(p.bbt)}`).join(' ');

  const selectedPt =
    activePointIdx !== null && points[activePointIdx]
      ? points[activePointIdx]
      : points[points.length - 1] || null;

  const hasLhPeak = lhLogs.some((l) => l.lhTest === 'peak' || l.lhTest === 'fading');

  return (
    <div className="space-y-4 pb-6">
      {/* 标题栏 */}
      <div className="flex items-center justify-between pt-1">
        <div>
          <h1 className="text-xl font-bold text-[#2D2527]">备孕专项</h1>
          <p className="text-xs text-[#8A7A7D] mt-0.5">基础体温双相曲线 · 排卵试纸 · 叶酸打卡</p>
        </div>
        <button
          type="button"
          onClick={() => onOpenEditor(todayStr)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#7664EC] text-white text-xs font-semibold shadow-xs active:scale-95"
        >
          <Plus className="w-3.5 h-3.5" />
          记今日
        </button>
      </div>

      {/* 三个核心备孕指标 */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="bg-white rounded-2xl p-3 border border-[#F3E6E2] shadow-2xs">
          <div className="flex items-center gap-1 text-[11px] text-[#8A7A7D]">
            <Pill className="w-3.5 h-3.5 text-[#46997B]" /> 叶酸坚持
          </div>
          <div className="text-lg font-bold text-[#2D2527] mt-1">
            {cycleStats.folicDays}
            <span className="text-xs font-normal text-[#8A7A7D] ml-0.5">天</span>
          </div>
          <div className="text-[10px] text-[#46997B] mt-0.5">本周期完成 {cycleStats.folicRate}%</div>
        </div>

        <div className="bg-white rounded-2xl p-3 border border-[#F3E6E2] shadow-2xs">
          <div className="flex items-center gap-1 text-[11px] text-[#8A7A7D]">
            <Heart className="w-3.5 h-3.5 text-[#E06D7A]" /> 易孕同房
          </div>
          <div className="text-lg font-bold text-[#2D2527] mt-1">
            {cycleStats.fertileSexCount}
            <span className="text-xs font-normal text-[#8A7A7D] ml-0.5">次</span>
          </div>
          <div className="text-[10px] text-[#D95D6F] mt-0.5">建议窗口期隔日安排</div>
        </div>

        <div className="bg-white rounded-2xl p-3 border border-[#F3E6E2] shadow-2xs">
          <div className="flex items-center gap-1 text-[11px] text-[#8A7A7D]">
            <Sparkles className="w-3.5 h-3.5 text-[#7664EC]" /> 拉丝观察
          </div>
          <div className="text-lg font-bold text-[#2D2527] mt-1">
            {cycleStats.mucusDays}
            <span className="text-xs font-normal text-[#8A7A7D] ml-0.5">天</span>
          </div>
          <div className="text-[10px] text-[#7664EC] mt-0.5">排卵前典型信号</div>
        </div>
      </div>

      {/* 基础体温 BBT 曲线卡片 */}
      <div className="bg-white rounded-3xl p-4 shadow-sm border border-[#F3E6E2]">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5">
            <Thermometer className="w-4 h-4 text-[#D95D6F]" />
            <h2 className="text-sm font-bold text-[#2D2527]">基础体温 (BBT) 曲线</h2>
          </div>
          {selectedPt && (
            <span className="text-xs font-semibold text-[#D95D6F] bg-[#FCE8EB] px-2.5 py-0.5 rounded-full">
              {formatShortCn(selectedPt.date)} · {selectedPt.bbt.toFixed(2)}℃
            </span>
          )}
        </div>

        {points.length > 0 ? (
          <div className="w-full overflow-hidden">
            <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-auto">
              {/* 横向网格与温度刻度 */}
              {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                const tempVal = maxTemp - t * (maxTemp - minTemp);
                const y = padT + t * innerH;
                return (
                  <g key={t}>
                    <line
                      x1={padL}
                      x2={chartW - padR}
                      y1={y}
                      y2={y}
                      stroke="#F3EAE7"
                      strokeWidth={1}
                    />
                    <text x={padL - 5} y={y + 3} textAnchor="end" fontSize="9" fill="#9A8A8D">
                      {tempVal.toFixed(1)}
                    </text>
                  </g>
                );
              })}

              {/* 覆热线 */}
              {bbtAnalysis.coverline && (
                <g>
                  <line
                    x1={padL}
                    x2={chartW - padR}
                    y1={yForTemp(bbtAnalysis.coverline)}
                    y2={yForTemp(bbtAnalysis.coverline)}
                    stroke="#7664EC"
                    strokeDasharray="4 3"
                    strokeWidth={1.2}
                  />
                  <text
                    x={chartW - padR}
                    y={yForTemp(bbtAnalysis.coverline) - 4}
                    textAnchor="end"
                    fontSize="8.5"
                    fill="#7664EC"
                  >
                    覆热线 {bbtAnalysis.coverline.toFixed(2)}℃
                  </text>
                </g>
              )}

              {/* 体温折线 */}
              <polyline
                fill="none"
                stroke="#E06D7A"
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
                points={polylineStr}
              />

              {/* 体温点 */}
              {points.map((pt, idx) => {
                const cx = xForDay(pt.day);
                const cy = yForTemp(pt.bbt);
                const isSelected = selectedPt?.date === pt.date;
                const log = logs[pt.date];
                const isPeak = log?.lhTest === 'peak' || log?.lhTest === 'fading';
                return (
                  <g
                    key={pt.date}
                    onClick={() => setActivePointIdx(idx)}
                    className="cursor-pointer"
                  >
                    <circle cx={cx} cy={cy} r={10} fill="transparent" />
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isSelected ? 5 : 3.5}
                      fill={isPeak ? '#7664EC' : '#E06D7A'}
                      stroke="#FFFFFF"
                      strokeWidth={1.8}
                    />
                  </g>
                );
              })}

              {/* X 轴周期天数刻度 */}
              {[1, 7, 14, 21, maxDay].map((d) => (
                <text
                  key={d}
                  x={xForDay(d)}
                  y={chartH - 6}
                  textAnchor="middle"
                  fontSize="9"
                  fill="#9A8A8D"
                >
                  D{d}
                </text>
              ))}
            </svg>
          </div>
        ) : (
          <div className="py-8 text-center text-xs text-[#9A8A8D] bg-[#FAF5F3] rounded-2xl">
            还没有记录本周期基础体温，清晨醒后未起身时测量最准确。
          </div>
        )}

        <div
          className={`mt-2.5 rounded-2xl px-3 py-2 text-xs leading-relaxed ${
            bbtAnalysis.shiftDetected
              ? 'bg-[#E6F5EF] text-[#32785F]'
              : 'bg-[#FAF5F3] text-[#6B5B5E]'
          }`}
        >
          {bbtAnalysis.summary}
        </div>
      </div>

      {/* 排卵试纸 LH 峰谷记录卡片 */}
      <div className="bg-white rounded-3xl p-4 shadow-sm border border-[#F3E6E2]">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-1.5">
            <TestTube2 className="w-4 h-4 text-[#7664EC]" />
            <h2 className="text-sm font-bold text-[#2D2527]">排卵试纸 (LH) 趋势</h2>
          </div>
          {hasLhPeak && (
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#EFEBFD] text-[#7664EC]">
              已捕获强阳峰值
            </span>
          )}
        </div>

        {lhLogs.length > 0 ? (
          <>
            <div className="flex items-end gap-2 h-36 px-1 pt-5 pb-1 overflow-x-auto no-scrollbar">
              {lhLogs.map((log) => {
                const meta = LH_META[log.lhTest!];
                const barHeight = Math.round((meta.level / 5) * 68) + 14;
                return (
                  <button
                    key={log.date}
                    type="button"
                    onClick={() => onOpenEditor(log.date)}
                    className="flex flex-col items-center justify-end min-w-[44px] group"
                  >
                    <span
                      className="text-[10px] font-semibold mb-1"
                      style={{ color: meta.color }}
                    >
                      {meta.short}
                    </span>
                    <div
                      className="w-7 rounded-t-xl transition-all"
                      style={{ height: `${barHeight}px`, backgroundColor: meta.color }}
                    />
                    <span className="text-[10px] text-[#8A7A7D] mt-1.5">
                      {log.date.slice(5).replace('-', '/')}
                    </span>
                  </button>
                );
              })}
            </div>

            {hasLhPeak && (
              <div className="mt-3 rounded-2xl bg-[#F3F0FE] px-3 py-2 text-xs text-[#5949C9] leading-relaxed">
                🎯 监测到试纸强阳/转弱信号：通常在强阳后 24–36 小时内排卵，系统已自动为你校准本周期排卵日。
              </div>
            )}
          </>
        ) : (
          <div className="py-6 text-center text-xs text-[#9A8A8D] bg-[#FAF5F3] rounded-2xl">
            建议在预计排卵前 5 天起，每天 10:00–20:00 固定时间测一次排卵试纸并记录。
          </div>
        )}
      </div>

      {/* 卵泡监测（B超）记录卡片 */}
      <div className="bg-white rounded-3xl p-4 shadow-sm border border-[#F3E6E2]">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-1.5">
            <Microscope className="w-4 h-4 text-[#46997B]" />
            <h2 className="text-sm font-bold text-[#2D2527]">卵泡监测（B 超）</h2>
          </div>
          <button
            type="button"
            onClick={() => onOpenEditor(todayStr)}
            className="text-xs font-medium text-[#46997B]"
          >
            + 记一次
          </button>
        </div>

        {follicleLogs.length > 0 ? (
          <div className="space-y-2">
            {follicleLogs.map((log) => (
              <button
                key={log.date}
                type="button"
                onClick={() => onOpenEditor(log.date)}
                className="w-full flex items-center justify-between bg-[#FAF5F3] rounded-2xl px-3.5 py-2.5 text-xs text-left"
              >
                <div>
                  <span className="font-semibold text-[#2D2527]">{formatShortCn(log.date)}</span>
                  {log.follicle?.side && (
                    <span className="ml-2 text-[#46997B] font-medium">
                      {FOLLICLE_SIDE_LABELS[log.follicle.side]}优势卵泡
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 font-semibold text-[#2D2527]">
                  {log.follicle?.sizeMm && <span>{log.follicle.sizeMm} mm</span>}
                  {log.follicle?.endometriumMm && (
                    <span className="text-[#8A7A7D] font-normal">
                      内膜 {log.follicle.endometriumMm} mm
                    </span>
                  )}
                </div>
              </button>
            ))}
            <p className="text-[11px] text-[#8A7A7D] pt-1">
              参考：成熟卵泡直径通常在 18–22 mm 左右排卵，内膜 8–12 mm 较利于着床。
            </p>
          </div>
        ) : (
          <div className="py-5 text-center text-xs text-[#9A8A8D] bg-[#FAF5F3] rounded-2xl">
            去做医院 B 超卵泡监测时，可在此记录左右侧卵泡大小与内膜厚度，方便连续对比。
          </div>
        )}
      </div>
    </div>
  );
};
