import AsyncStorage from '@react-native-async-storage/async-storage';

export type Answer = 'yes' | 'loser';

export type Profile = {
  name: string;
  age: number;
  heightCm: number;
  weightKg: number;
  /** 0 = Chủ nhật, 1 = Thứ 2 ... 6 = Thứ 7 */
  days: number[];
  /** Ngày ký giao kèo, YYYY-MM-DD */
  startDate: string;
};

export type Log = Record<string, Answer>;

/** Bao nhiêu ngày làm gà liên tục thì lên cấp */
export const LEVEL_1_DAYS = 7;
export const LEVEL_2_DAYS = 14;

const PROFILE_KEY = 'hardcore.profile.v1';
const LOG_KEY = 'hardcore.log.v1';

export async function loadAll(): Promise<{ profile: Profile | null; log: Log }> {
  const [p, l] = await Promise.all([
    AsyncStorage.getItem(PROFILE_KEY),
    AsyncStorage.getItem(LOG_KEY),
  ]);
  return { profile: p ? JSON.parse(p) : null, log: l ? JSON.parse(l) : {} };
}

export const saveProfile = (p: Profile) => AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(p));
export const saveLog = (l: Log) => AsyncStorage.setItem(LOG_KEY, JSON.stringify(l));

// ---------- ngày tháng (theo giờ máy, không dính UTC) ----------
export function dateKey(d: Date): string {
  const m = `${d.getMonth() + 1}`.padStart(2, '0');
  const day = `${d.getDate()}`.padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}
export function parseKey(k: string): Date {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d);
}
function addDays(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}
function diffDays(a: Date, b: Date): number {
  return Math.round((parseKey(dateKey(a)).getTime() - parseKey(dateKey(b)).getTime()) / 86400000);
}

export const DAY_LABELS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
export const DAY_NAMES = ['CHỦ NHẬT', 'THỨ HAI', 'THỨ BA', 'THỨ TƯ', 'THỨ NĂM', 'THỨ SÁU', 'THỨ BẢY'];

export type Level = 0 | 1 | 2;

export type Verdict = {
  today: string;
  isTrainingDay: boolean;
  todayAnswer: Answer | null;
  /** Số ngày (lịch) kể từ buổi bỏ tập đầu tiên sau lần đi tập gần nhất. 0 = không nợ buổi nào */
  loserDays: number;
  /** Cấp độ trước khi trả lời hôm nay — quyết định màn hình hiện gì */
  level: Level;
  yesStreak: number;
  totalYes: number;
  totalLoser: number;
  sessionNo: number;
  nextTrainingDay: Date | null;
};

/**
 * Luật:
 * - Ngày tập đã qua mà không bấm gì = tính là LOSER (không mở app cũng là lười).
 * - Bấm CÓ là xóa nợ, chuỗi gà về 0.
 * - Đếm số ngày từ buổi bỏ đầu tiên (sau lần CÓ gần nhất) đến hôm nay:
 *   >= 7 ngày → cấp 1, >= 14 ngày → cấp 2 (hết đường quay lại).
 */
export function judge(profile: Profile, log: Log, now = new Date()): Verdict {
  const todayKey = dateKey(now);
  const start = parseKey(profile.startDate);
  const isTraining = (d: Date) => profile.days.includes(d.getDay());

  type Entry = { date: Date; status: Answer };
  const past: Entry[] = []; // các ngày tập đã có kết quả, không gồm hôm nay nếu chưa trả lời
  for (let d = start; diffDays(now, d) >= 0; d = addDays(d, 1)) {
    if (!isTraining(d)) continue;
    const k = dateKey(d);
    if (k === todayKey) {
      if (log[k]) past.push({ date: d, status: log[k] });
      continue;
    }
    past.push({ date: d, status: log[k] ?? 'loser' });
  }

  const statusBefore = (entries: Entry[]) => {
    let firstLoserAfterYes: Date | null = null;
    for (const e of entries) {
      if (e.status === 'yes') firstLoserAfterYes = null;
      else if (!firstLoserAfterYes) firstLoserAfterYes = e.date;
    }
    return firstLoserAfterYes ? diffDays(now, firstLoserAfterYes) : 0;
  };

  // Cấp độ tính TRƯỚC câu trả lời hôm nay (để màn hình câu hỏi đúng cấp)
  const beforeToday = past.filter((e) => dateKey(e.date) !== todayKey);
  const levelDays = statusBefore(beforeToday);
  let level: Level = levelDays >= LEVEL_2_DAYS ? 2 : levelDays >= LEVEL_1_DAYS ? 1 : 0;
  // Đã từ cấp 2 thì hết đường: kể cả hôm nay lỡ bấm gì cũng vẫn cấp 2
  const loserDays = statusBefore(past);
  if (loserDays >= LEVEL_2_DAYS) level = 2;

  let yesStreak = 0;
  for (let i = past.length - 1; i >= 0 && past[i].status === 'yes'; i--) yesStreak++;

  let next: Date | null = null;
  if (profile.days.length) {
    for (let i = 1; i <= 7; i++) {
      const d = addDays(now, i);
      if (isTraining(d)) { next = d; break; }
    }
  }

  return {
    today: todayKey,
    isTrainingDay: isTraining(now),
    todayAnswer: log[todayKey] ?? null,
    loserDays: Math.max(loserDays, levelDays),
    level,
    yesStreak,
    totalYes: past.filter((e) => e.status === 'yes').length,
    totalLoser: past.filter((e) => e.status === 'loser').length,
    sessionNo: past.length + (log[todayKey] ? 0 : isTraining(now) ? 1 : 0),
    nextTrainingDay: next,
  };
}

export function bmi(p: Profile): number {
  const h = p.heightCm / 100;
  return Math.round((p.weightKg / (h * h)) * 10) / 10;
}
