import React, { useEffect, useMemo, useState } from 'react';
import { CalendarDays, Flower2, LineChart, Settings2 } from 'lucide-react';
import { AppMode, AppState, DailyLog, UserSettings } from './types';
import { computeCycleSummary, extractPeriodSegments } from './engine/cycleEngine';
import { addDays, diffDays, getTodayStr } from './engine/dateUtils';
import { createEmptyState, storageAdapter } from './storage/storageAdapter';
import { buildDemoState } from './data/demoData';
import { TodayView } from './components/TodayView';
import { CalendarView } from './components/CalendarView';
import { FertilityView } from './components/FertilityView';
import { SettingsView } from './components/SettingsView';
import { LogEditorSheet } from './components/LogEditorSheet';

type TabKey = 'today' | 'calendar' | 'fertility' | 'settings';

export function App() {
  const todayStr = getTodayStr();

  const [state, setState] = useState<AppState>(() => {
    const saved = storageAdapter.load();
    if (saved) return saved;
    // 默认空白起步，不替用户预填任何数据；需要体验效果时可手动点击载入演示数据
    const empty = createEmptyState();
    storageAdapter.save(empty);
    return empty;
  });

  const [activeTab, setActiveTab] = useState<TabKey>('today');
  const [editingDate, setEditingDate] = useState<string | null>(null);

  useEffect(() => {
    storageAdapter.save(state);
  }, [state]);

  const summary = useMemo(
    () => computeCycleSummary(state.logs, state.settings, todayStr),
    [state.logs, state.settings, todayStr]
  );

  const todayLog: DailyLog = state.logs[todayStr] || { date: todayStr };

  const upsertLog = (date: string, patch: Partial<DailyLog>) => {
    setState((prev) => {
      const existing = prev.logs[date] || { date };
      return {
        ...prev,
        logs: {
          ...prev.logs,
          [date]: { ...existing, ...patch, date },
        },
      };
    });
  };

  const replaceLog = (log: DailyLog) => {
    setState((prev) => ({
      ...prev,
      logs: {
        ...prev.logs,
        [log.date]: log,
      },
    }));
  };

  const handleTogglePeriodToday = () => {
    const nextIsPeriod = !todayLog.isPeriod;
    upsertLog(todayStr, {
      isPeriod: nextIsPeriod,
      flow: nextIsPeriod ? todayLog.flow || 'medium' : undefined,
    });
  };

  // 美柚式快捷开关：一键标记「月经来了」（自动按默认经期天数连标整段，再次点击可取消该段）
  const handleMarkPeriodStart = (dateStr: string) => {
    setState((prev) => {
      const nextLogs = { ...prev.logs };
      const segments = extractPeriodSegments(nextLogs);
      const existingSeg = segments.find((s) => s.startDate === dateStr);

      if (existingSeg) {
        // 再次点击同一开始日：取消该段经期
        const span = diffDays(existingSeg.startDate, existingSeg.endDate);
        for (let i = 0; i <= span; i++) {
          const d = addDays(existingSeg.startDate, i);
          if (nextLogs[d]) {
            nextLogs[d] = { ...nextLogs[d], isPeriod: false, flow: undefined };
          }
        }
      } else {
        const len = Math.max(2, Math.min(10, prev.settings.defaultPeriodLength || 5));
        for (let i = 0; i < len; i++) {
          const d = addDays(dateStr, i);
          const cur = nextLogs[d] || { date: d };
          nextLogs[d] = {
            ...cur,
            date: d,
            isPeriod: true,
            flow: cur.flow || (i === 1 || i === 2 ? 'heavy' : i === len - 1 ? 'light' : 'medium'),
          };
        }
      }

      return { ...prev, isDemo: false, logs: nextLogs };
    });
  };

  // 美柚式快捷开关：一键标记「月经走喽」（将最近一次经期精确结束在选中日）
  const handleMarkPeriodEnd = (dateStr: string) => {
    setState((prev) => {
      const nextLogs = { ...prev.logs };
      const segments = extractPeriodSegments(nextLogs);
      const targetSeg = [...segments]
        .reverse()
        .find((s) => s.startDate <= dateStr && diffDays(s.startDate, dateStr) <= 15);

      if (!targetSeg) {
        // 没有找到近 15 天内的开始日，则仅标记当天为经期结束日
        const cur = nextLogs[dateStr] || { date: dateStr };
        nextLogs[dateStr] = { ...cur, date: dateStr, isPeriod: true, flow: cur.flow || 'light' };
        return { ...prev, isDemo: false, logs: nextLogs };
      }

      // 1. 从开始日到选中日全部标为经期
      const span = diffDays(targetSeg.startDate, dateStr);
      for (let i = 0; i <= span; i++) {
        const d = addDays(targetSeg.startDate, i);
        const cur = nextLogs[d] || { date: d };
        nextLogs[d] = { ...cur, date: d, isPeriod: true, flow: cur.flow || 'medium' };
      }

      // 2. 清除选中日之后该段多标出的经期日
      if (targetSeg.endDate > dateStr) {
        const extra = diffDays(dateStr, targetSeg.endDate);
        for (let i = 1; i <= extra; i++) {
          const d = addDays(dateStr, i);
          if (nextLogs[d]) {
            nextLogs[d] = { ...nextLogs[d], isPeriod: false, flow: undefined };
          }
        }
      }

      return { ...prev, isDemo: false, logs: nextLogs };
    });
  };

  const handleModeChange = (mode: AppMode) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, mode },
    }));
    if (mode === 'track' && activeTab === 'fertility') {
      setActiveTab('today');
    }
  };

  const handleUpdateSettings = (patch: Partial<UserSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const handleExport = () => {
    const json = storageAdapter.exportJson(state);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `花期日记备份_${todayStr}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (raw: string) => {
    const imported = storageAdapter.parseImportJson(raw);
    setState(imported);
  };

  const handleLoadDemo = () => {
    setState(buildDemoState(todayStr));
  };

  const handleResetAll = () => {
    setState(createEmptyState());
  };

  const navItems: Array<{ key: TabKey; label: string; icon: React.ReactNode }> =
    state.settings.mode === 'ttc'
      ? [
          { key: 'today', label: '今日', icon: <Flower2 className="w-5 h-5" /> },
          { key: 'calendar', label: '日历', icon: <CalendarDays className="w-5 h-5" /> },
          { key: 'fertility', label: '备孕', icon: <LineChart className="w-5 h-5" /> },
          { key: 'settings', label: '我的', icon: <Settings2 className="w-5 h-5" /> },
        ]
      : [
          { key: 'today', label: '今日', icon: <Flower2 className="w-5 h-5" /> },
          { key: 'calendar', label: '日历', icon: <CalendarDays className="w-5 h-5" /> },
          { key: 'settings', label: '我的', icon: <Settings2 className="w-5 h-5" /> },
        ];

  return (
    <div className="min-h-screen bg-[#F7EFEA] flex justify-center">
      {/* 移动端 App 居中容器 */}
      <div className="w-full max-w-[430px] min-h-screen bg-[#FDF8F5] flex flex-col relative shadow-[0_0_40px_rgba(45,37,39,0.06)]">
        {state.isDemo && (
          <div className="bg-[#EFEBFD] text-[#5949C9] px-4 py-2 text-xs flex items-center justify-between border-b border-[#E0D6FA]">
            <span>当前为演示示例数据（非你的真实记录）</span>
            <button
              type="button"
              onClick={handleResetAll}
              className="font-semibold underline underline-offset-2 shrink-0 ml-2"
            >
              一键清空
            </button>
          </div>
        )}
        <main className="flex-1 px-4 safe-top pb-24 overflow-y-auto no-scrollbar">
          {activeTab === 'today' && (
            <TodayView
              todayStr={todayStr}
              todayLog={todayLog}
              logs={state.logs}
              summary={summary}
              settings={state.settings}
              onModeChange={handleModeChange}
              onTogglePeriodToday={handleTogglePeriodToday}
              onQuickUpdateToday={(patch) => upsertLog(todayStr, patch)}
              onOpenEditor={(date) => setEditingDate(date)}
              onLoadDemo={handleLoadDemo}
            />
          )}

          {activeTab === 'calendar' && (
            <CalendarView
              todayStr={todayStr}
              logs={state.logs}
              summary={summary}
              onOpenEditor={(date) => setEditingDate(date)}
              onMarkPeriodStart={handleMarkPeriodStart}
              onMarkPeriodEnd={handleMarkPeriodEnd}
            />
          )}

          {activeTab === 'fertility' && (
            <FertilityView
              todayStr={todayStr}
              logs={state.logs}
              summary={summary}
              onOpenEditor={(date) => setEditingDate(date)}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              state={state}
              summary={summary}
              onUpdateSettings={handleUpdateSettings}
              onExport={handleExport}
              onImport={handleImport}
              onLoadDemo={handleLoadDemo}
              onResetAll={handleResetAll}
            />
          )}
        </main>

        {/* 底部固定导航栏 */}
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-white/92 backdrop-blur-md border-t border-[#F1E4E0] px-2 pt-2 safe-bottom z-40">
          <div className={`grid ${navItems.length === 4 ? 'grid-cols-4' : 'grid-cols-3'}`}>
            {navItems.map((item) => {
              const active = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActiveTab(item.key)}
                  className={`flex flex-col items-center justify-center gap-0.5 py-1 transition-colors ${
                    active ? 'text-[#D95D6F]' : 'text-[#9B8B8E]'
                  }`}
                >
                  {item.icon}
                  <span className={`text-[11px] ${active ? 'font-bold' : 'font-medium'}`}>
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* 每日记录底部抽屉 */}
        <LogEditorSheet
          date={editingDate}
          initialLog={editingDate ? state.logs[editingDate] : undefined}
          customSupplements={state.settings.customSupplements}
          onClose={() => setEditingDate(null)}
          onSave={replaceLog}
        />
      </div>
    </div>
  );
}

export default App;
