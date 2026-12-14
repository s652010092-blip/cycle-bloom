import React, { useRef, useState } from 'react';
import {
  Cloud,
  Download,
  Smartphone,
  Sparkles,
  Trash2,
  Upload,
  Plus,
  X,
} from 'lucide-react';
import { AppState, CycleSummary, UserSettings } from '../types';
import { formatShortCn } from '../engine/dateUtils';

interface SettingsViewProps {
  state: AppState;
  summary: CycleSummary;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onExport: () => void;
  onImport: (raw: string) => void;
  onLoadDemo: () => void;
  onResetAll: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  state,
  summary,
  onUpdateSettings,
  onExport,
  onImport,
  onLoadDemo,
  onResetAll,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [newSupplement, setNewSupplement] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 2600);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        onImport(String(reader.result || ''));
        showToast('备份已成功恢复！');
      } catch (err) {
        showToast(err instanceof Error ? err.message : '导入失败，请检查文件格式');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const addSupplement = () => {
    const trimmed = newSupplement.trim();
    if (!trimmed) return;
    if (state.settings.customSupplements.includes(trimmed)) {
      setNewSupplement('');
      return;
    }
    onUpdateSettings({
      customSupplements: [...state.settings.customSupplements, trimmed],
    });
    setNewSupplement('');
  };

  const removeSupplement = (name: string) => {
    onUpdateSettings({
      customSupplements: state.settings.customSupplements.filter((s) => s !== name),
    });
  };

  return (
    <div className="space-y-4 pb-6">
      <div className="pt-1">
        <h1 className="text-xl font-bold text-[#2D2527]">周期与数据</h1>
        <p className="text-xs text-[#8A7A7D] mt-0.5">个人参数设定、历史周期汇总与隐私备份</p>
      </div>

      {feedback && (
        <div className="rounded-2xl bg-[#2D2527] text-white text-xs px-4 py-2.5 text-center shadow-sm">
          {feedback}
        </div>
      )}

      {/* 周期基础参数 */}
      <div className="bg-white rounded-3xl p-4 shadow-sm border border-[#F3E6E2] space-y-3.5">
        <h2 className="text-sm font-bold text-[#2D2527]">基础周期设置</h2>

        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-[#2D2527]">默认周期长度</div>
            <div className="text-[11px] text-[#8A7A7D]">两次经期第一天的间隔天数</div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({
                  defaultCycleLength: Math.max(21, state.settings.defaultCycleLength - 1),
                })
              }
              className="w-7 h-7 rounded-full bg-[#FAF3F0] text-sm font-bold"
            >
              -
            </button>
            <span className="w-10 text-center text-sm font-bold">
              {state.settings.defaultCycleLength}天
            </span>
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({
                  defaultCycleLength: Math.min(45, state.settings.defaultCycleLength + 1),
                })
              }
              className="w-7 h-7 rounded-full bg-[#FAF3F0] text-sm font-bold"
            >
              +
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-[#F6ECE9]">
          <div>
            <div className="text-xs font-semibold text-[#2D2527]">默认经期天数</div>
            <div className="text-[11px] text-[#8A7A7D]">每次月经持续的天数</div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({
                  defaultPeriodLength: Math.max(2, state.settings.defaultPeriodLength - 1),
                })
              }
              className="w-7 h-7 rounded-full bg-[#FAF3F0] text-sm font-bold"
            >
              -
            </button>
            <span className="w-10 text-center text-sm font-bold">
              {state.settings.defaultPeriodLength}天
            </span>
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({
                  defaultPeriodLength: Math.min(10, state.settings.defaultPeriodLength + 1),
                })
              }
              className="w-7 h-7 rounded-full bg-[#FAF3F0] text-sm font-bold"
            >
              +
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-[#F6ECE9]">
          <div>
            <div className="text-xs font-semibold text-[#2D2527]">黄体期长度</div>
            <div className="text-[11px] text-[#8A7A7D]">排卵日到下次经期前通常为 14 天</div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({
                  lutealPhaseLength: Math.max(10, state.settings.lutealPhaseLength - 1),
                })
              }
              className="w-7 h-7 rounded-full bg-[#FAF3F0] text-sm font-bold"
            >
              -
            </button>
            <span className="w-10 text-center text-sm font-bold">
              {state.settings.lutealPhaseLength}天
            </span>
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({
                  lutealPhaseLength: Math.min(16, state.settings.lutealPhaseLength + 1),
                })
              }
              className="w-7 h-7 rounded-full bg-[#FAF3F0] text-sm font-bold"
            >
              +
            </button>
          </div>
        </div>
      </div>

      {/* 自定义补剂清单 */}
      <div className="bg-white rounded-3xl p-4 shadow-sm border border-[#F3E6E2] space-y-3">
        <h2 className="text-sm font-bold text-[#2D2527]">自定义备孕补剂</h2>
        <div className="flex flex-wrap gap-1.5">
          {state.settings.customSupplements.map((name) => (
            <span
              key={name}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E6F5EF] text-[#32785F] text-xs font-medium"
            >
              {name}
              <button
                type="button"
                onClick={() => removeSupplement(name)}
                className="hover:text-[#D95D6F]"
                aria-label={`移除 ${name}`}
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="添加如：黑豆浆、DHA、维E..."
            value={newSupplement}
            onChange={(e) => setNewSupplement(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addSupplement()}
            className="flex-1 bg-[#FAF5F3] rounded-xl px-3 py-2 text-xs outline-none border border-[#EFE3DF]"
          />
          <button
            type="button"
            onClick={addSupplement}
            className="px-3 py-2 rounded-xl bg-[#46997B] text-white text-xs font-semibold inline-flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> 添加
          </button>
        </div>
      </div>

      {/* 历史经期记录汇总 */}
      <div className="bg-white rounded-3xl p-4 shadow-sm border border-[#F3E6E2] space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#2D2527]">历史周期记录</h2>
          <span className="text-[11px] text-[#8A7A7D]">
            均值 {summary.averageCycleLength} 天 / 经期 {summary.averagePeriodLength} 天
          </span>
        </div>

        {summary.segments.length > 0 ? (
          <div className="space-y-2">
            {[...summary.segments].reverse().map((seg) => (
              <div
                key={seg.startDate}
                className="flex items-center justify-between bg-[#FAF5F3] rounded-2xl px-3 py-2.5 text-xs"
              >
                <div>
                  <span className="font-semibold text-[#2D2527]">
                    {formatShortCn(seg.startDate)} - {formatShortCn(seg.endDate)}
                  </span>
                  <span className="text-[#8A7A7D] ml-2">持续 {seg.length} 天</span>
                </div>
                {seg.cycleLengthToNext ? (
                  <span className="text-[#D95D6F] font-semibold">
                    周期 {seg.cycleLengthToNext} 天
                  </span>
                ) : (
                  <span className="text-[#46997B] font-medium">当前周期</span>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-[#9A8A8D]">暂无已记录的完整周期。</p>
        )}
      </div>

      {/* 手机桌面安装说明 */}
      <div className="bg-gradient-to-br from-[#F4F0FE] to-[#FDF6F8] rounded-3xl p-4 border border-[#EAE2FB] space-y-2">
        <div className="flex items-center gap-1.5 text-sm font-bold text-[#2D2527]">
          <Smartphone className="w-4 h-4 text-[#7664EC]" />
          添加到手机桌面（像原生 App 一样用）
        </div>
        <ul className="text-xs text-[#5C4D50] space-y-1 leading-relaxed list-disc pl-4">
          <li>
            <strong>iPhone (Safari)</strong>：点击底部「分享」图标 → 选择「添加到主屏幕」即可全屏运行。
          </li>
          <li>
            <strong>安卓 (Chrome / 浏览器)</strong>：点击右上角菜单 → 选择「安装应用」或「添加到主屏幕」。
          </li>
        </ul>
      </div>

      {/* 数据隐私与备份 + 未来云同步预留 */}
      <div className="bg-white rounded-3xl p-4 shadow-sm border border-[#F3E6E2] space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#2D2527]">数据备份与隐私</h2>
          <span className="inline-flex items-center gap-1 text-[11px] text-[#46997B] bg-[#E6F5EF] px-2 py-0.5 rounded-full">
            <Cloud className="w-3 h-3" /> 本地隐私模式
          </span>
        </div>
        <p className="text-[11px] text-[#8A7A7D] leading-relaxed">
          所有记录 100% 仅保存在你的手机本地，不上传任何服务器。已预留云同步与伴侣共享扩展接口，后续需要时可平滑开启。
        </p>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              onExport();
              showToast('已导出 JSON 备份文件');
            }}
            className="flex items-center justify-center gap-1.5 py-2.5 rounded-2xl bg-[#2D2527] text-white text-xs font-semibold active:scale-95"
          >
            <Download className="w-3.5 h-3.5" /> 导出备份
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center justify-center gap-1.5 py-2.5 rounded-2xl bg-[#F4EAE6] text-[#2D2527] text-xs font-semibold active:scale-95"
          >
            <Upload className="w-3.5 h-3.5" /> 导入恢复
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={() => {
              onLoadDemo();
              showToast('已载入备孕演示数据');
            }}
            className="flex items-center justify-center gap-1 py-2 rounded-2xl bg-[#F3F0FE] text-[#7664EC] text-xs font-medium"
          >
            <Sparkles className="w-3.5 h-3.5" /> 载入演示数据
          </button>
          <button
            type="button"
            onClick={() => {
              if (window.confirm('确定清空本机所有经期与备孕记录吗？建议先导出备份。')) {
                onResetAll();
                showToast('已清空所有记录');
              }
            }}
            className="flex items-center justify-center gap-1 py-2 rounded-2xl bg-[#FCE8EB] text-[#D95D6F] text-xs font-medium"
          >
            <Trash2 className="w-3.5 h-3.5" /> 清空数据
          </button>
        </div>
      </div>
    </div>
  );
};
