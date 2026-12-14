import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Droplets, Edit3, Heart, Sparkles } from 'lucide-react';
import { CycleSummary, DailyLog } from '../types';
import { formatShortCn, getMonthGrid, getWeekdayCn } from '../engine/dateUtils';
import {
  FOLLICLE_SIDE_LABELS,
  INTERCOURSE_LABELS,
  LH_META,
  MUCUS_LABELS,
  PHASE_META,
} from '../constants/labels';

interface CalendarViewProps {
  todayStr: string;
  logs: Record<string, DailyLog>;
  summary: CycleSummary;
  onOpenEditor: (date: string) => void;
  onMarkPeriodStart: (date: string) => void;
  onMarkPeriodEnd: (date: string) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  todayStr,
  logs,
  summary,
  onOpenEditor,
  onMarkPeriodStart,
  onMarkPeriodEnd,
}) => {
  const [initY, initM] = todayStr.split('-').map(Number);
  const [viewYear, setViewYear] = useState(initY);
  const [viewMonth, setViewMonth] = useState(initM);
  const [selectedDate, setSelectedDate] = useState(todayStr);

  const cells = getMonthGrid(viewYear, viewMonth);

  const shiftMonth = (delta: number) => {
    const d = new Date(viewYear, viewMonth - 1 + delta, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth() + 1);
  };

  const jumpToday = () => {
    setViewYear(initY);
    setViewMonth(initM);
    setSelectedDate(todayStr);
  };

  const selectedLog = logs[selectedDate];
  const selectedPred = summary.dayMap[selectedDate];
  const selectedPhaseMeta = PHASE_META[selectedPred?.phase || 'unknown'];

  return (
    <div className="space-y-4 pb-6">
      {/* 顶部月份导航 */}
      <div className="flex items-center justify-between pt-1">
        <h1 className="text-xl font-bold text-[#2D2527]">周期日历</h1>
        <button
          type="button"
          onClick={jumpToday}
          className="px-3 py-1 rounded-full text-xs font-medium bg-[#F4EAE6] text-[#5C4D50]"
        >
          回到今天
        </button>
      </div>

      {/* 日历主卡片 */}
      <div className="bg-white rounded-3xl p-4 shadow-sm border border-[#F3E6E2]">
        <div className="flex items-center justify-between mb-3">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            className="w-8 h-8 rounded-full bg-[#FAF3F0] flex items-center justify-center text-[#5C4D50]"
            aria-label="上个月"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-base font-bold text-[#2D2527]">
            {viewYear}年 {viewMonth}月
          </span>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            className="w-8 h-8 rounded-full bg-[#FAF3F0] flex items-center justify-center text-[#5C4D50]"
            aria-label="下个月"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* 星期表头 */}
        <div className="grid grid-cols-7 text-center text-[11px] font-medium text-[#9A8A8D] mb-1.5">
          {['日', '一', '二', '三', '四', '五', '六'].map((w) => (
            <div key={w} className="py-1">
              {w}
            </div>
          ))}
        </div>

        {/* 日期格子 */}
        <div className="grid grid-cols-7 gap-y-1.5 gap-x-1">
          {cells.map(({ date, inMonth }) => {
            const log = logs[date];
            const pred = summary.dayMap[date];
            const phase = pred?.phase;
            const isToday = date === todayStr;
            const isSelected = date === selectedDate;
            const dayNum = Number(date.split('-')[2]);

            let bgStyle = '';
            let textStyle = inMonth ? 'text-[#2D2527]' : 'text-[#C9BCBF]';
            let borderStyle = 'border-transparent';

            if (phase === 'period') {
              bgStyle = 'bg-[#E06D7A]';
              textStyle = 'text-white font-semibold';
            } else if (phase === 'predicted_period') {
              bgStyle = 'bg-[#FCE8EB]';
              textStyle = 'text-[#D95D6F] font-medium';
              borderStyle = 'border-dashed border-[#E89AA5]';
            } else if (phase === 'ovulation') {
              bgStyle = 'bg-[#7664EC]';
              textStyle = 'text-white font-semibold';
            } else if (phase === 'fertile') {
              bgStyle = 'bg-[#E5F4EE]';
              textStyle = 'text-[#398468] font-medium';
            }

            return (
              <button
                key={date}
                type="button"
                onClick={() => setSelectedDate(date)}
                className={`relative h-12 rounded-2xl flex flex-col items-center justify-center border transition-all ${bgStyle} ${borderStyle} ${
                  isSelected ? 'ring-2 ring-[#2D2527] ring-offset-1' : ''
                } ${!inMonth ? 'opacity-45' : ''}`}
              >
                <span className={`text-xs leading-none ${textStyle}`}>{dayNum}</span>

                {/* 底部微缩状态点 */}
                <div className="flex items-center gap-0.5 mt-1 h-2">
                  {log?.intercourse && log.intercourse !== 'none' && (
                    <Heart
                      className={`w-2 h-2 fill-current ${
                        phase === 'period' || phase === 'ovulation'
                          ? 'text-white'
                          : 'text-[#E06D7A]'
                      }`}
                    />
                  )}
                  {(log?.lhTest === 'positive' ||
                    log?.lhTest === 'peak' ||
                    log?.lhTest === 'fading') && (
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        phase === 'ovulation' ? 'bg-white' : 'bg-[#7664EC]'
                      }`}
                    />
                  )}
                  {typeof log?.bbt === 'number' && (
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        phase === 'period' || phase === 'ovulation'
                          ? 'bg-white/80'
                          : 'bg-[#E69A4A]'
                      }`}
                    />
                  )}
                </div>

                {isToday && (
                  <span
                    className={`absolute top-0.5 right-1 text-[8px] font-bold ${
                      phase === 'period' || phase === 'ovulation'
                        ? 'text-white/90'
                        : 'text-[#D95D6F]'
                    }`}
                  >
                    今
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* 图例 */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 mt-3 border-t border-[#F4EAE6] text-[11px] text-[#7D6D70]">
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#E06D7A]" /> 经期
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FCE8EB] border border-dashed border-[#E06D7A]" /> 预测经期
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#5BB090]" /> 易孕期
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#7664EC]" /> 排卵日
          </span>
          <span className="inline-flex items-center gap-1">
            <Heart className="w-2.5 h-2.5 text-[#E06D7A] fill-current" /> 同房
          </span>
        </div>
      </div>

      {/* 选中日期详情卡 + 美柚式「月经来了/走喽」快捷栏 */}
      <div className="bg-white rounded-3xl p-4 shadow-sm border border-[#F3E6E2] space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-bold text-[#2D2527]">
                {formatShortCn(selectedDate)} {getWeekdayCn(selectedDate)}
              </span>
              <span
                className="text-[11px] font-medium px-2 py-0.5 rounded-full"
                style={{ backgroundColor: selectedPhaseMeta.bg, color: selectedPhaseMeta.color }}
              >
                {selectedPhaseMeta.short}
              </span>
            </div>
            {selectedPred?.cycleDay && (
              <p className="text-xs text-[#8A7A7D] mt-0.5">
                周期第 {selectedPred.cycleDay} 天
                {selectedPred.isLhCalibrated ? ' · 已按排卵试纸校准' : ''}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => onOpenEditor(selectedDate)}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-2xl text-xs font-semibold bg-[#2D2527] text-white active:scale-95"
          >
            <Edit3 className="w-3.5 h-3.5" />
            详细记录
          </button>
        </div>

        {/* 一键区间开关：月经来了 / 月经走喽 */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onMarkPeriodStart(selectedDate)}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-2xl text-xs font-semibold border transition-all active:scale-[0.98] ${
              summary.segments.some((s) => s.startDate === selectedDate)
                ? 'bg-[#E06D7A] text-white border-[#E06D7A]'
                : 'bg-[#FFF5F6] text-[#D95D6F] border-[#F4D0D6]'
            }`}
          >
            <Droplets className="w-3.5 h-3.5" />
            <span>
              {summary.segments.some((s) => s.startDate === selectedDate)
                ? '✓ 已设经期开始（点此取消）'
                : '这天月经来了'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onMarkPeriodEnd(selectedDate)}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-2xl text-xs font-semibold border transition-all active:scale-[0.98] ${
              summary.segments.some((s) => s.endDate === selectedDate)
                ? 'bg-[#D95D6F] text-white border-[#D95D6F]'
                : 'bg-[#FAF5F3] text-[#5C4D50] border-[#EBE0DC]'
            }`}
          >
            <span>
              {summary.segments.some((s) => s.endDate === selectedDate)
                ? '✓ 已设经期结束'
                : '这天月经走喽'}
            </span>
          </button>
        </div>

        {/* 当日已记录的条目概览 */}
        {selectedLog &&
        (selectedLog.isPeriod ||
          typeof selectedLog.bbt === 'number' ||
          selectedLog.lhTest ||
          selectedLog.mucus ||
          selectedLog.follicle?.sizeMm ||
          selectedLog.follicle?.endometriumMm ||
          (selectedLog.intercourse && selectedLog.intercourse !== 'none') ||
          (selectedLog.supplements && selectedLog.supplements.length > 0) ||
          selectedLog.note) ? (
          <div className="space-y-2 text-xs text-[#5C4D50]">
            <div className="flex flex-wrap gap-1.5">
              {selectedLog.isPeriod && (
                <span className="px-2.5 py-1 rounded-full bg-[#FCE8EB] text-[#D95D6F] font-medium">
                  经期打卡
                </span>
              )}
              {typeof selectedLog.bbt === 'number' && (
                <span className="px-2.5 py-1 rounded-full bg-[#FDF3E6] text-[#C77D32] font-medium">
                  体温 {selectedLog.bbt.toFixed(2)} ℃
                </span>
              )}
              {selectedLog.lhTest && (
                <span
                  className="px-2.5 py-1 rounded-full font-medium"
                  style={{
                    backgroundColor: LH_META[selectedLog.lhTest].bg,
                    color: LH_META[selectedLog.lhTest].color,
                  }}
                >
                  排卵试纸：{LH_META[selectedLog.lhTest].label}
                </span>
              )}
              {selectedLog.mucus && (
                <span className="px-2.5 py-1 rounded-full bg-[#F3F0FE] text-[#7664EC] font-medium">
                  白带：{MUCUS_LABELS[selectedLog.mucus]}
                </span>
              )}
              {(selectedLog.follicle?.sizeMm || selectedLog.follicle?.endometriumMm) && (
                <span className="px-2.5 py-1 rounded-full bg-[#E6F5EF] text-[#32785F] font-medium">
                  卵泡监测：
                  {selectedLog.follicle.side ? `${FOLLICLE_SIDE_LABELS[selectedLog.follicle.side]} ` : ''}
                  {selectedLog.follicle.sizeMm ? `${selectedLog.follicle.sizeMm}mm` : ''}
                  {selectedLog.follicle.endometriumMm
                    ? ` · 内膜 ${selectedLog.follicle.endometriumMm}mm`
                    : ''}
                </span>
              )}
              {selectedLog.intercourse && selectedLog.intercourse !== 'none' && (
                <span className="px-2.5 py-1 rounded-full bg-[#FCE8EB] text-[#D95D6F] font-medium">
                  ❤️ {INTERCOURSE_LABELS[selectedLog.intercourse]}
                </span>
              )}
              {selectedLog.supplements?.map((s) => (
                <span
                  key={s}
                  className="px-2.5 py-1 rounded-full bg-[#E6F5EF] text-[#398468] font-medium"
                >
                  💊 {s}
                </span>
              ))}
            </div>
            {selectedLog.note && (
              <p className="bg-[#FAF5F3] rounded-xl p-2.5 text-xs text-[#6B5B5E]">
                备注：{selectedLog.note}
              </p>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs text-[#9A8A8D] bg-[#FAF5F3] rounded-2xl p-3">
            <Sparkles className="w-4 h-4 text-[#C6B3B6]" />
            <span>这一天还没有详细记录，点右上角可记录体温、试纸、白带或卵泡监测。</span>
          </div>
        )}
      </div>
    </div>
  );
};
