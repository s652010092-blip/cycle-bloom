import { AppState, UserSettings } from '../types';

const STORAGE_KEY = 'cycle_bloom_state_v1';

export const DEFAULT_SETTINGS: UserSettings = {
  mode: 'ttc',
  defaultCycleLength: 28,
  defaultPeriodLength: 5,
  lutealPhaseLength: 14,
  customSupplements: ['叶酸', '维生素D', '辅酶Q10', '钙片'],
};

export function createEmptyState(): AppState {
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    settings: { ...DEFAULT_SETTINGS },
    logs: {},
  };
}

/**
 * 存储适配器接口：当前默认使用 LocalStorageAdapter，
 * 后续接入云端同步或伴侣只读共享时，只需实现同接口适配器即可无缝替换。
 */
export interface StorageAdapter {
  load(): AppState | null;
  save(state: AppState): void;
  exportJson(state: AppState): string;
  parseImportJson(raw: string): AppState;
}

class LocalStorageAdapter implements StorageAdapter {
  load(): AppState | null {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as AppState;
      if (!parsed || typeof parsed !== 'object' || !parsed.settings || !parsed.logs) {
        return null;
      }
      return {
        version: 1,
        updatedAt: parsed.updatedAt || new Date().toISOString(),
        isDemo: parsed.isDemo,
        settings: { ...DEFAULT_SETTINGS, ...parsed.settings },
        logs: parsed.logs,
      };
    } catch {
      return null;
    }
  }

  save(state: AppState): void {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ ...state, updatedAt: new Date().toISOString() })
      );
    } catch (err) {
      console.error('保存本地数据失败:', err);
    }
  }

  exportJson(state: AppState): string {
    return JSON.stringify(state, null, 2);
  }

  parseImportJson(raw: string): AppState {
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed || typeof parsed !== 'object' || !parsed.logs || !parsed.settings) {
      throw new Error('备份文件格式不正确，请确认是花期日记导出的 JSON 文件');
    }
    return {
      version: 1,
      updatedAt: new Date().toISOString(),
      settings: { ...DEFAULT_SETTINGS, ...parsed.settings },
      logs: parsed.logs,
    };
  }
}

export const storageAdapter: StorageAdapter = new LocalStorageAdapter();
