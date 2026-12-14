import {
  DayPhase,
  FlowLevel,
  FollicleSide,
  IntercourseType,
  LhTestResult,
  MoodTag,
  MucusType,
  PainLevel,
  SymptomTag,
} from '../types';

export const PHASE_META: Record<
  DayPhase,
  {
    label: string;
    short: string;
    color: string;
    bg: string;
    tipTtc: string;
    tipTrack: string;
  }
> = {
  period: {
    label: '生理期',
    short: '经期',
    color: '#D95D6F',
    bg: '#FCE8EB',
    tipTtc: '经期以保暖与休息为主，可继续每日坚持补充叶酸，为新周期卵泡发育打好基础。',
    tipTrack: '注意腹部保暖、少碰生冷，记录每天经量与痛感，帮助了解自身周期节律。',
  },
  predicted_period: {
    label: '预计生理期',
    short: '预测经期',
    color: '#E58A97',
    bg: '#FDF0F2',
    tipTtc: '临近预计经期，备孕期如出现推迟可耐心观察或使用早孕试纸晨尿检测。',
    tipTrack: '预计这几天会迎来生理期，记得随身备好卫生用品，保持规律作息。',
  },
  ovulation: {
    label: '预计排卵日',
    short: '排卵日',
    color: '#6D4CE6',
    bg: '#EBE4FE',
    tipTtc: '今日处于黄金排卵日！卵子排出后约 24 小时内受精能力最强，建议保持放松好心情。',
    tipTrack: '预计今天排卵，部分人会有轻微下腹酸胀或透明拉丝白带，属正常生理现象。',
  },
  fertile: {
    label: '排卵期',
    short: '排卵期',
    color: '#8B6CE8',
    bg: '#F3EEFE',
    tipTtc: '已进入排卵期（易孕窗口），建议每天固定时间测排卵试纸观察强阳变化，并隔日安排同房。',
    tipTrack: '当前处于排卵期，如有避孕需求请注意做好安全防护措施。',
  },
  follicular: {
    label: '卵泡期',
    short: '卵泡期',
    color: '#D98E46',
    bg: '#FDF3E6',
    tipTtc: '经期刚过，卵泡正在生长，保持每日清晨醒后静卧测体温，有助于建立精准低温基线。',
    tipTrack: '精力逐渐回升的舒适阶段，适合运动锻炼与安排重要工作。',
  },
  luteal: {
    label: '黄体期',
    short: '黄体期',
    color: '#C78A52',
    bg: '#FBF1E8',
    tipTtc: '排卵后进入黄体高温相，请放松心态避免焦虑，继续每日叶酸打卡并减少剧烈运动。',
    tipTrack: '黄体期可能出现轻微乳房胀痛或情绪波动，保证充足睡眠有助于缓解经前不适。',
  },
  unknown: {
    label: '等待开启记录',
    short: '未记录',
    color: '#9C8B8E',
    bg: '#F4EEEC',
    tipTtc: '点击下方按钮记录最近一次生理期，或载入演示数据体验完整备孕日历与体温曲线。',
    tipTrack: '记录一次生理期后，即可自动推算排卵日、易孕窗口与下次经期。',
  },
};

export const FLOW_LABELS: Record<FlowLevel, string> = {
  light: '偏少',
  medium: '适中',
  heavy: '偏多',
};

export const PAIN_LABELS: Record<PainLevel, string> = {
  none: '无痛感',
  mild: '轻微',
  moderate: '中度',
  severe: '较重',
};

export const LH_META: Record<
  LhTestResult,
  { label: string; short: string; level: number; color: string; bg: string }
> = {
  negative: { label: '阴性', short: '阴', level: 1, color: '#8F8285', bg: '#F2ECEB' },
  faint: { label: '弱阳', short: '弱阳', level: 2, color: '#D69447', bg: '#FDF3E6' },
  positive: { label: '阳性', short: '阳', level: 3, color: '#E06D7A', bg: '#FCE8EB' },
  peak: { label: '强阳', short: '强阳', level: 5, color: '#7664EC', bg: '#EFEBFD' },
  fading: { label: '强阳转弱', short: '转弱', level: 4, color: '#46997B', bg: '#E6F5EF' },
};

export const INTERCOURSE_LABELS: Record<IntercourseType, string> = {
  none: '无',
  unprotected: '备孕同房',
  protected: '有保护',
};

export const MOOD_LABELS: Record<MoodTag, string> = {
  calm: '平静',
  happy: '愉悦',
  tired: '疲惫',
  anxious: '焦虑',
  irritable: '易怒',
};

export const SYMPTOM_LABELS: Record<SymptomTag, string> = {
  eggwhite_mucus: '透明拉丝白带',
  cramps: '小腹坠痛',
  breast_tender: '乳房胀痛',
  backache: '腰酸',
  headache: '头痛',
  bloating: '腹胀',
};

export const MUCUS_LABELS: Record<MucusType, string> = {
  dry: '干燥无',
  sticky: '粘稠',
  creamy: '乳液状',
  watery: '水样偏多',
  eggwhite: '透明拉丝',
};

export const FOLLICLE_SIDE_LABELS: Record<FollicleSide, string> = {
  left: '左侧',
  right: '右侧',
  both: '双侧',
};
