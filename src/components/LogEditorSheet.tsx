import React, { useEffect, useState } from 'react';
import { X, Check } from 'lucide-react';
import {
  DailyLog,
  FlowLevel,
  FollicleSide,
  IntercourseType,
  LhTestResult,
  MoodTag,
  MucusType,
  PainLevel,
  SymptomTag,
} from '../types';
import {
  FLOW_LABELS,
  FOLLICLE_SIDE_LABELS,
  INTERCOURSE_LABELS,
  LH_META,
  MOOD_LABELS,
  MUCUS_LABELS,
  PAIN_LABELS,
  SYMPTOM_LABELS,
} from '../constants/labels';
import { formatShortCn, getWeekdayCn } from '../engine/dateUtils';

interface LogEditorSheetProps {
  date: string | null;
  initialLog?: DailyLog;
  customSupplements: string[];
  onClose: () => void;
  onSave: (log: DailyLog) => void;
}

export const LogEditorSheet: React.FC<LogEditorSheetProps> = ({
  date,
  initialLog,
  customSupplements,
  onClose,
  onSave,
}) => {
  const [draft, setDraft] = useState<DailyLog>({ date: date || '' });
  const [bbtInput, setBbtInput] = useState('');
  const [follicleSizeInput, setFollicleSizeInput] = useState('');
  const [endometriumInput, setEndometriumInput] = useState('');

  useEffect(() => {
    if (!date) return;
    const base = initialLog ? { ...initialLog } : { date };
    setDraft(base);
    setBbtInput(typeof base.bbt === 'number' ? base.bbt.toFixed(2) : '');
    setFollicleSizeInput(
      typeof base.follicle?.sizeMm === 'number' ? String(base.follicle.sizeMm) : ''
    );
    setEndometriumInput(
      typeof base.follicle?.endometriumMm === 'number' ? String(base.follicle.endometriumMm) : ''
    );
  }, [date, initialLog]);

  if (!date) return null;

  const toggleArr = <T extends string>(arr: T[] | undefined, item: T): T[] => {
    const list = arr || [];
    return list.includes(item) ? list.filter((i) => i !== item) : [...list, item];
  };

  const handleSave = () => {
    const parsedBbt = parseFloat(bbtInput);
    const bbt =
      !Number.isNaN(parsedBbt) && parsedBbt >= 35 && parsedBbt <= 40
        ? Number(parsedBbt.toFixed(2))
        : undefined;

    const parsedSize = parseFloat(follicleSizeInput);
    const parsedEndo = parseFloat(endometriumInput);
    const sizeMm = !Number.isNaN(parsedSize) && parsedSize > 0 && parsedSize <= 40 ? parsedSize : undefined;
    const endometriumMm =
      !Number.isNaN(parsedEndo) && parsedEndo > 0 && parsedEndo <= 30 ? parsedEndo : undefined;
    const follicle =
      sizeMm || endometriumMm || draft.follicle?.side
        ? { side: draft.follicle?.side, sizeMm, endometriumMm }
        : undefined;

    onSave({ ...draft, date, bbt, follicle });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/35 backdrop-blur-[2px]">
      <div className="w-full max-w-[430px] bg-[#FDF8F5] rounded-t-3xl max-h-[88vh] flex flex-col animate-sheet-up shadow-2xl">
        {/* 头部 */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#EFE3DF]">
          <div>
            <h3 className="text-base font-bold text-[#2D2527]">
              {formatShortCn(date)} {getWeekdayCn(date)}
            </h3>
            <p className="text-[11px] text-[#8A7A7D]">记录经期、体温、排卵试纸与身体感受</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#F2E9E6] flex items-center justify-center text-[#5C4D50]"
            aria-label="关闭"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 内容滚动区 */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5 no-scrollbar">
          {/* 1. 生理期与流量 */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#2D2527]">生理期状态</span>
              <button
                type="button"
                onClick={() =>
                  setDraft((d) => ({
                    ...d,
                    isPeriod: !d.isPeriod,
                    flow: !d.isPeriod ? d.flow || 'medium' : undefined,
                  }))
                }
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  draft.isPeriod
                    ? 'bg-[#E06D7A] text-white'
                    : 'bg-white text-[#5C4D50] border border-[#E7DCD8]'
                }`}
              >
                {draft.isPeriod ? '✓ 经期中' : '标记为经期'}
              </button>
            </div>

            {draft.isPeriod && (
              <div className="grid grid-cols-2 gap-2.5 bg-white p-3 rounded-2xl border border-[#F2E6E2]">
                <div>
                  <div className="text-[11px] text-[#8A7A7D] mb-1.5">经量</div>
                  <div className="flex gap-1">
                    {(['light', 'medium', 'heavy'] as FlowLevel[]).map((lv) => (
                      <button
                        key={lv}
                        type="button"
                        onClick={() => setDraft((d) => ({ ...d, flow: lv }))}
                        className={`flex-1 py-1 rounded-lg text-xs font-medium ${
                          draft.flow === lv
                            ? 'bg-[#E06D7A] text-white'
                            : 'bg-[#FAF3F0] text-[#5C4D50]'
                        }`}
                      >
                        {FLOW_LABELS[lv]}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-[11px] text-[#8A7A7D] mb-1.5">痛经程度</div>
                  <div className="flex gap-1">
                    {(['none', 'mild', 'moderate', 'severe'] as PainLevel[]).map((lv) => (
                      <button
                        key={lv}
                        type="button"
                        onClick={() => setDraft((d) => ({ ...d, pain: lv }))}
                        className={`flex-1 py-1 rounded-lg text-[11px] font-medium ${
                          draft.pain === lv
                            ? 'bg-[#E06D7A] text-white'
                            : 'bg-[#FAF3F0] text-[#5C4D50]'
                        }`}
                      >
                        {PAIN_LABELS[lv].slice(0, 2)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* 2. 基础体温 */}
          <section className="space-y-2">
            <label className="text-xs font-bold text-[#2D2527] block">
              基础体温 BBT (℃)
            </label>
            <div className="flex items-center gap-2 bg-white p-2.5 rounded-2xl border border-[#F2E6E2]">
              <input
                type="number"
                step="0.01"
                min="35.0"
                max="39.5"
                placeholder="例如 36.45"
                value={bbtInput}
                onChange={(e) => setBbtInput(e.target.value)}
                className="flex-1 bg-transparent text-sm font-semibold text-[#2D2527] outline-none px-1"
              />
              {['36.30', '36.50', '36.80'].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setBbtInput(preset)}
                  className="px-2 py-1 rounded-lg text-[11px] bg-[#FAF3F0] text-[#6B5B5E]"
                >
                  {preset}
                </button>
              ))}
            </div>
          </section>

          {/* 3. 排卵试纸 */}
          <section className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#2D2527]">排卵试纸 (LH)</span>
              <input
                type="time"
                value={draft.lhTime || ''}
                onChange={(e) => setDraft((d) => ({ ...d, lhTime: e.target.value }))}
                className="text-xs bg-white border border-[#EDE2DF] rounded-lg px-2 py-0.5 text-[#5C4D50]"
              />
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {(['negative', 'faint', 'positive', 'peak', 'fading'] as LhTestResult[]).map(
                (key) => {
                  const meta = LH_META[key];
                  const active = draft.lhTest === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() =>
                        setDraft((d) => ({
                          ...d,
                          lhTest: active ? undefined : key,
                        }))
                      }
                      className="py-2 rounded-xl text-xs font-semibold border transition-all"
                      style={{
                        backgroundColor: active ? meta.color : '#FFFFFF',
                        color: active ? '#FFFFFF' : '#5C4D50',
                        borderColor: active ? meta.color : '#EDE2DF',
                      }}
                    >
                      {meta.short}
                    </button>
                  );
                }
              )}
            </div>
          </section>

          {/* 4. 同房记录 */}
          <section className="space-y-2">
            <span className="text-xs font-bold text-[#2D2527] block">同房记录</span>
            <div className="grid grid-cols-3 gap-2">
              {(['none', 'unprotected', 'protected'] as IntercourseType[]).map((type) => {
                const active = (draft.intercourse || 'none') === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setDraft((d) => ({ ...d, intercourse: type }))}
                    className={`py-2 rounded-xl text-xs font-medium border ${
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
          </section>

          {/* 5. 备孕补剂 */}
          <section className="space-y-2">
            <span className="text-xs font-bold text-[#2D2527] block">补剂与叶酸打卡</span>
            <div className="flex flex-wrap gap-2">
              {customSupplements.map((name) => {
                const active = (draft.supplements || []).includes(name);
                return (
                  <button
                    key={name}
                    type="button"
                    onClick={() =>
                      setDraft((d) => ({
                        ...d,
                        supplements: toggleArr(d.supplements, name),
                      }))
                    }
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium border ${
                      active
                        ? 'bg-[#46997B] text-white border-[#46997B]'
                        : 'bg-white text-[#5C4D50] border-[#EDE2DF]'
                    }`}
                  >
                    {active && <Check className="w-3 h-3" />}
                    {name}
                  </button>
                );
              })}
            </div>
          </section>

          {/* 5.5 独立白带性状 */}
          <section className="space-y-2">
            <span className="text-xs font-bold text-[#2D2527] block">白带性状</span>
            <div className="grid grid-cols-5 gap-1.5">
              {(Object.keys(MUCUS_LABELS) as MucusType[]).map((key) => {
                const active = draft.mucus === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() =>
                      setDraft((d) => ({
                        ...d,
                        mucus: active ? undefined : key,
                      }))
                    }
                    className={`py-2 rounded-xl text-[11px] font-medium border transition-all ${
                      active
                        ? 'bg-[#7664EC] text-white border-[#7664EC]'
                        : 'bg-white text-[#5C4D50] border-[#EDE2DF]'
                    }`}
                  >
                    {MUCUS_LABELS[key]}
                  </button>
                );
              })}
            </div>
          </section>

          {/* 5.6 卵泡监测（B超） */}
          <section className="space-y-2">
            <span className="text-xs font-bold text-[#2D2527] block">卵泡监测（B 超）</span>
            <div className="bg-white p-3 rounded-2xl border border-[#F2E6E2] space-y-2.5">
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-[#8A7A7D] shrink-0">优势侧别</span>
                <div className="flex gap-1.5 flex-1">
                  {(['left', 'right', 'both'] as FollicleSide[]).map((side) => {
                    const active = draft.follicle?.side === side;
                    return (
                      <button
                        key={side}
                        type="button"
                        onClick={() =>
                          setDraft((d) => ({
                            ...d,
                            follicle: {
                              ...d.follicle,
                              side: active ? undefined : side,
                            },
                          }))
                        }
                        className={`flex-1 py-1.5 rounded-xl text-xs font-medium border ${
                          active
                            ? 'bg-[#46997B] text-white border-[#46997B]'
                            : 'bg-[#FAF5F3] text-[#5C4D50] border-transparent'
                        }`}
                      >
                        {FOLLICLE_SIDE_LABELS[side]}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] text-[#8A7A7D] block mb-1">卵泡大小 (mm)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="2"
                    max="35"
                    placeholder="如 18.5"
                    value={follicleSizeInput}
                    onChange={(e) => setFollicleSizeInput(e.target.value)}
                    className="w-full bg-[#FAF5F3] rounded-xl px-2.5 py-1.5 text-xs font-semibold text-[#2D2527] outline-none border border-[#EFE3DF]"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-[#8A7A7D] block mb-1">内膜厚度 (mm)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="1"
                    max="25"
                    placeholder="如 9.5"
                    value={endometriumInput}
                    onChange={(e) => setEndometriumInput(e.target.value)}
                    className="w-full bg-[#FAF5F3] rounded-xl px-2.5 py-1.5 text-xs font-semibold text-[#2D2527] outline-none border border-[#EFE3DF]"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* 6. 身体症状 */}
          <section className="space-y-2">
            <span className="text-xs font-bold text-[#2D2527] block">身体与分泌物观察</span>
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(SYMPTOM_LABELS) as SymptomTag[]).map((tag) => {
                const active = (draft.symptoms || []).includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() =>
                      setDraft((d) => ({
                        ...d,
                        symptoms: toggleArr(d.symptoms, tag),
                      }))
                    }
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border ${
                      active
                        ? 'bg-[#7664EC] text-white border-[#7664EC]'
                        : 'bg-white text-[#5C4D50] border-[#EDE2DF]'
                    }`}
                  >
                    {SYMPTOM_LABELS[tag]}
                  </button>
                );
              })}
            </div>
          </section>

          {/* 7. 情绪 */}
          <section className="space-y-2">
            <span className="text-xs font-bold text-[#2D2527] block">今日情绪</span>
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(MOOD_LABELS) as MoodTag[]).map((tag) => {
                const active = (draft.moods || []).includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() =>
                      setDraft((d) => ({
                        ...d,
                        moods: toggleArr(d.moods, tag),
                      }))
                    }
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border ${
                      active
                        ? 'bg-[#D98E46] text-white border-[#D98E46]'
                        : 'bg-white text-[#5C4D50] border-[#EDE2DF]'
                    }`}
                  >
                    {MOOD_LABELS[tag]}
                  </button>
                );
              })}
            </div>
          </section>

          {/* 8. 备注 */}
          <section className="space-y-2 pb-2">
            <span className="text-xs font-bold text-[#2D2527] block">备忘笔记</span>
            <textarea
              rows={2}
              placeholder="记录试纸深浅、睡眠情况或医生建议..."
              value={draft.note || ''}
              onChange={(e) => setDraft((d) => ({ ...d, note: e.target.value }))}
              className="w-full bg-white rounded-2xl p-3 text-xs text-[#2D2527] border border-[#EDE2DF] outline-none resize-none"
            />
          </section>
        </div>

        {/* 底部保存按钮 */}
        <div className="px-5 py-3.5 border-t border-[#EFE3DF] bg-[#FDF8F5] safe-bottom">
          <button
            type="button"
            onClick={handleSave}
            className="w-full py-3 rounded-2xl bg-[#2D2527] text-white text-sm font-semibold active:scale-[0.99] transition-all"
          >
            保存当日记录
          </button>
        </div>
      </div>
    </div>
  );
};
