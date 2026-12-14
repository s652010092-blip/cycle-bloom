export type FlowLevel = 'light' | 'medium' | 'heavy';
export type PainLevel = 'none' | 'mild' | 'moderate' | 'severe';
export type LhTestResult = 'negative' | 'faint' | 'positive' | 'peak' | 'fading';
export type IntercourseType = 'none' | 'unprotected' | 'protected';
export type AppMode = 'ttc' | 'track';

export type MoodTag = 'calm' | 'happy' | 'tired' | 'anxious' | 'irritable';
export type SymptomTag =
  | 'eggwhite_mucus'
  | 'cramps'
  | 'breast_tender'
  | 'backache'
  | 'headache'
  | 'bloating';

export type MucusType = 'dry' | 'sticky' | 'creamy' | 'watery' | 'eggwhite';
export type FollicleSide = 'left' | 'right' | 'both';

export interface FollicleRecord {
  side?: FollicleSide;
  sizeMm?: number; // 优势卵泡直径 (mm)
  endometriumMm?: number; // 子宫内膜厚度 (mm)
}

export interface DailyLog {
  date: string; // YYYY-MM-DD
  isPeriod?: boolean;
  flow?: FlowLevel;
  pain?: PainLevel;
  moods?: MoodTag[];
  symptoms?: SymptomTag[];
  mucus?: MucusType;
  follicle?: FollicleRecord;
  bbt?: number; // 基础体温 ℃, 如 36.45
  lhTest?: LhTestResult;
  lhTime?: string; // HH:mm
  intercourse?: IntercourseType;
  supplements?: string[];
  note?: string;
}

export interface UserSettings {
  mode: AppMode;
  defaultCycleLength: number; // 默认 28
  defaultPeriodLength: number; // 默认 5
  lutealPhaseLength: number; // 黄体期，默认 14
  customSupplements: string[];
}

export interface AppState {
  version: 1;
  updatedAt: string;
  isDemo?: boolean;
  settings: UserSettings;
  logs: Record<string, DailyLog>;
}

export interface PeriodSegment {
  startDate: string;
  endDate: string;
  length: number;
  cycleLengthToNext?: number; // 到下一个周期开始的天数
}

export type DayPhase =
  | 'period'
  | 'predicted_period'
  | 'ovulation'
  | 'fertile'
  | 'follicular'
  | 'luteal'
  | 'unknown';

export interface DayPrediction {
  date: string;
  phase: DayPhase;
  cycleDay?: number;
  isLhCalibrated?: boolean;
}

export interface CycleSummary {
  hasData: boolean;
  averageCycleLength: number;
  averagePeriodLength: number;
  lutealPhaseLength: number;
  segments: PeriodSegment[];
  currentCycleStart: string | null;
  currentCycleDay: number | null;
  todayPhase: DayPhase;
  fertilityChance: '高' | '中' | '低' | '待记录';
  ovulationDate: string | null;
  ovulationCalibratedByLh: boolean;
  fertileStart: string | null;
  fertileEnd: string | null;
  nextPeriodDate: string | null;
  daysUntilNextPeriod: number | null;
  daysUntilOvulation: number | null;
  isCurrentlyInPeriod: boolean;
  dayMap: Record<string, DayPrediction>;
}
