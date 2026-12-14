import React from 'react';
import {
  Droplets,
  Heart,
  Pill,
  Sparkles,
  TestTube2,
  Thermometer,
  ChevronRight,
  Check,
} from 'lucide-react';
import { AppMode, CycleSummary, DailyLog, UserSettings } from '../types';
import { CycleRing } from './CycleRing';
import { INTERCOURSE_LABELS, LH_META, PHASE_META } from '../constants/labels';
import { formatShortCn, getWeekdayCn } from '../engine/dateUtils';

interface TodayViewProps {
  todayStr: string;
  todayLog: DailyLog;
  summary: CycleSummary;
  settings: UserSettings;
  onModeChange: (mode: AppMode) => void;
  onTogglePeriodToday: () => void;
  onQuickUpdateToday: (patch: Partial<DailyLog>) => void;
  onOpenEditor: (date: string) => void;
  onLoadDemo: () => void;
}

export const TodayView: React.FC<TodayViewProps> = ({
  todayStr,
  todayLog,
  summary,
  settings,
  onModeChange,
  onTogglePeriodToday,
  onQuickUpdateToday,
  onOpenEditor,
  onLoadDemo,
}) => {
  const phaseMeta = PHASE_META[summary.todayPhase];
  const supplements = todayLog.supplements || [];

  const toggleSupplement = (name: string) => {
    const next = supplements.includes(name)
      ? supplements.filter((s) => s !== name)
      : [...supplements, name];
    onQuickUpdateToday({ supplements: next });
  };

  const adjustBbt = (delta: number) => {
    const base = typeof todayLog.bbt === 'number' ? todayLog.bbt : 36.4;
    const next = Number(Math.max(35.0, Math.min(39.0, base + delta)).toFixed(2));
    onQuickUpdateToday({ bbt: next });
  };

  return (
    <div className="space-y-4 pb-6">
      {/* 顶部标题栏 + 模式切换 */}
      <div className="flex items-center justify-between pt-1">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#2D2527]">花期日记</h1>
          <p className="text-xs text-[#8A7A7D] mt-0.5">
            {formatShortCn(todayStr)} {getWeekdayCn(todayStr)}
          </p>
        </div>
        <div className="inline-flex bg-[#F2E9E6] p-1 rounded-full">
          <button
            type="button"
            onClick={() => onModeChange('ttc')}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
              settings.mode === 'ttc'
                ? 'bg-white text-[#7664EC] shadow-xs'
                : 'text-[#7F6F73]'
            }`}
          >
            备孕模式
          </button>
          <button
            type="button"
            onClick={() => onModeChange('track')}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
              settings.mode === 'track'
                ? 'bg-white text-[#D95D6F] shadow-xs'
                : 'text-[#7F6F73]'
            }`}
          >
            经期模式
          </button>
        </div>
      </div>

      {/* 核心圆环卡片 */}
      <div className="bg-gradient-to-b from-white to-[#FFF7F5] rounded-3xl p-4 shadow-sm border border-[#F3E6E2]">
        <CycleRing summary={summary} mode={settings.mode} />

        {/* 一键经期开关 + 编辑今日详情 */}
        <div className="flex gap-2.5 mt-4">
          <button
            type="button"
            onClick={onTogglePeriodToday}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-2xl text-sm font-semibold transition-all active:scale-[0.98] ${
              todayLog.isPeriod
                ? 'bg-[#FCE8EB] text-[#D95D6F] border border-[#F2C6CE]'
                : 'bg-[#E06D7A] text-white shadow-sm'
            }`}
          >
            <Droplets className="w-4 h-4" />
            <span>{todayLog.isPeriod ? '今天在经期 · 点此取消' : '大姨妈来了'}</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenEditor(todayStr)}
            className="px-4 py-2.5 rounded-2xl text-sm font-medium bg-[#F7EFEC] text-[#5C4D50] active:scale-[0.98] transition-all"
          >
            详细记录
          </button>
        </div>

        {!summary.hasData && (
          <button
            type="button"
            onClick={onLoadDemo}
            className="w-full mt-2.5 py-2 rounded-xl text-xs font-medium text-[#7664EC] bg-[#F3F0FE] active:scale-[0.99]"
          >
            ✨ 先导入 2 个周期演示数据，体验完整排卵与体温曲线
          </button>
        )}
      </div>

      {/* 今日备孕专项快捷打卡 */}
      <div className="bg-white rounded-3xl p-4 shadow-sm border border-[#F3E6E2] space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#7664EC]" />
            <h2 className="text-sm font-bold text-[#2D2527]">今日备孕打卡</h2>
          </div>
          <button
            type="button"
            onClick={() => onOpenEditor(todayStr)}
            className="inline-flex items-center text-xs text-[#8A7A7D]"
          >
            全部项 <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 1. 基础体温快捷步进 */}
        <div className="flex items-center justify-between bg-[#FDF9F7] rounded-2xl p-3 border border-[#F4EAE6]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#FCE8EB] text-[#D95D6F] flex items-center justify-center">
              <Thermometer className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-semibold text-[#2D2527]">基础体温 (BBT)</div>
              <div className="text-[11px] text-[#8E7D80]">
                {typeof todayLog.bbt === 'number'
                  ? `今日已测 ${todayLog.bbt.toFixed(2)} ℃`
                  : '晨起未下床静卧测量'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => adjustBbt(-0.05)}
              className="w-7 h-7 rounded-full bg-white border border-[#EADCD8] text-sm font-bold text-[#5C4D50] active:scale-95"
            >
              -
            </button>
            <button
              type="button"
              onClick={() => onOpenEditor(todayStr)}
              className="min-w-[60px] text-center text-sm font-bold text-[#2D2527]"
            >
              {typeof todayLog.bbt === 'number' ? `${todayLog.bbt.toFixed(2)}°` : '去记录'}
            </button>
            <button
              type="button"
              onClick={() => adjustBbt(0.05)}
              className="w-7 h-7 rounded-full bg-white border border-[#EADCD8] text-sm font-bold text-[#5C4D50] active:scale-95"
            >
              +
            </button>
          </div>
        </div>

        {/* 2. 排卵试纸快捷选择 */}
        <div className="bg-[#FDF9F7] rounded-2xl p-3 border border-[#F4EAE6]">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <TestTube2 className="w-4 h-4 text-[#7664EC]" />
              <span className="text-xs font-semibold text-[#2D2527]">排卵试纸 (LH)</span>
            </div>
            <span className="text-[11px] text-[#8E7D80]">
              {todayLog.lhTest ? `当前：${LH_META[todayLog.lhTest].label}` : '测到强阳将自动校准排卵日'}
            </span>
          </div>
          <div className="grid grid-cols-5 gap-1.5">
            {(['negative', 'faint', 'positive', 'peak', 'fading'] as const).map((key) => {
              const item = LH_META[key];
              const active = todayLog.lhTest === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() =>
                    onQuickUpdateToday({ lhTest: active ? undefined : key })
                  }
                  className="py-1.5 rounded-xl text-[11px] font-semibold transition-all active:scale-95 border"
                  style={{
                    backgroundColor: active ? item.color : '#FFFFFF',
                    color: active ? '#FFFFFF' : '#5C4D50',
                    borderColor: active ? item.color : '#EDE2DF',
                  }}
                >
                  {item.short}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. 同房记录 */}
        <div className="flex items-center justify-between bg-[#FDF9F7] rounded-2xl p-3 border border-[#F4EAE6]">
          <div className="flex items-center gap-2">
            <Heart className="w-4 h-4 text-[#E06D7A]" />
            <span className="text-xs font-semibold text-[#2D2527]">同房记录</span>
          </div>
          <div className="flex gap-1.5">
            {(['unprotected', 'protected'] as const).map((type) => {
              const active = todayLog.intercourse === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() =>
                    onQuickUpdateToday({ intercourse: active ? 'none' : type })
                  }
                  className={`px-3 py-1 rounded-xl text-xs font-medium border transition-all active:scale-95 ${
                    active
                      ? 'bg-[#E06D7A] text-white border-[#E06D7A]'
                      : 'bg-white text-[#5C4D50] border-[#EDE2DF]'
                  }`}
                >
                  {INTERCOURSE_LABELS[type]}
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. 叶酸与备孕补剂 */}
        <div className="bg-[#FDF9F7] rounded-2xl p-3 border border-[#F4EAE6]">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Pill className="w-4 h-4 text-[#46997B]" />
              <span className="text-xs font-semibold text-[#2D2527]">每日补剂打卡</span>
            </div>
            <span className="text-[11px] text-[#46997B]">
              已打卡 {supplements.length}/{settings.customSupplements.length}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {settings.customSupplements.map((name) => {
              const checked = supplements.includes(name);
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => toggleSupplement(name)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border transition-all active:scale-95 ${
                    checked
                      ? 'bg-[#46997B] text-white border-[#46997B]'
                      : 'bg-white text-[#5C4D50] border-[#E7DCD8]'
                  }`}
                >
                  {checked && <Check className="w-3 h-3" />}
                  {name}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 阶段贴心建议 */}
      <div className="bg-white/90 rounded-3xl p-4 border border-[#F3E6E2]">
        <div className="text-xs font-bold text-[#2D2527] mb-1">
          今日贴士 · {phaseMeta.label}
        </div>
        <p className="text-xs text-[#6B5B5E] leading-relaxed">
          {settings.mode === 'ttc' ? phaseMeta.tipTtc : phaseMeta.tipTrack}
        </p>
        <p className="text-[10px] text-[#A6979A] mt-2">
          注：周期与排卵推算基于统计规律与个人记录，仅供参考，不替代专业医疗诊断。
        </p>
      </div>
    </div>
  );
};
