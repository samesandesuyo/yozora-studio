export interface DayInfo {
  date: Date;
  dateStr: string; // YYYY-MM-DD
  events: string[];
  isBusy: boolean;
  isHoliday: boolean;
  isSoftBusy: boolean; // しごとのみ（休日候補OK）
  isConsecutiveWarning: boolean;
  isSuggestedHoliday: boolean;
  suggestReason?: string;
}

function toDateStr(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function isSoftEvent(summary: string): boolean {
  return summary === 'しごと' || summary.startsWith('しごと');
}

interface RawEvent {
  summary: string;
  start: { date?: string; dateTime?: string };
}

export function buildDayInfoMap(events: RawEvent[], days = 56): Map<string, DayInfo> {
  const map = new Map<string, DayInfo>();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < days; i++) {
    const date = addDays(today, i);
    const dateStr = toDateStr(date);
    map.set(dateStr, {
      date,
      dateStr,
      events: [],
      isBusy: false,
      isHoliday: false,
      isSoftBusy: false,
      isConsecutiveWarning: false,
      isSuggestedHoliday: false,
    });
  }

  for (const ev of events) {
    const dateStr = (ev.start.date || ev.start.dateTime || '').slice(0, 10);
    const day = map.get(dateStr);
    if (!day) continue;
    day.events.push(ev.summary);
    if (ev.summary.includes('🌿')) {
      day.isHoliday = true;
    } else {
      day.isBusy = true;
    }
  }

  // 「しごと」しかない日は isSoftBusy = true にする
  for (const day of map.values()) {
    const nonHolidayEvents = day.events.filter((e) => !e.includes('🌿'));
    if (nonHolidayEvents.length > 0 && nonHolidayEvents.every(isSoftEvent)) {
      day.isSoftBusy = true;
    }
  }

  // Detect 3+ consecutive busy days (soft busy は連続警告に含めない)
  const keys = [...map.keys()].sort();
  for (let i = 0; i < keys.length; i++) {
    let count = 0;
    let j = i;
    while (j < keys.length && map.get(keys[j])!.isBusy && !map.get(keys[j])!.isSoftBusy) {
      count++;
      j++;
    }
    if (count >= 3) {
      for (let k = i; k < j; k++) {
        map.get(keys[k])!.isConsecutiveWarning = true;
      }
    }
    if (count > 0) i = j - 1;
  }

  return map;
}

export function suggestHolidays(map: Map<string, DayInfo>): DayInfo[] {
  const keys = [...map.keys()].sort();
  const suggestions: DayInfo[] = [];

  for (let weekStart = 0; weekStart < keys.length; weekStart += 7) {
    const weekKeys = keys.slice(weekStart, weekStart + 7);
    if (weekKeys.length < 3) break;

    const weekDays = weekKeys.map((k) => map.get(k)!);
    const alreadyHolidays = weekDays.filter((d) => d.isHoliday).length;
    const needed = Math.max(0, 2 - alreadyHolidays);
    if (needed === 0) continue;

    const candidates: Array<{ day: DayInfo; score: number; reason: string }> = [];

    for (let i = 0; i < weekDays.length; i++) {
      const day = weekDays[i];
      if (day.isHoliday) continue;

      // 完全空き日 or しごとのみ日 を候補にする
      const isFree = !day.isBusy;
      const isSoft = day.isSoftBusy;
      if (!isFree && !isSoft) continue;

      let score = isFree ? 50 : 30; // しごとのみは少し低スコア
      let reason = isFree ? '空き日' : 'しごとのみ（休日にしやすい日）';

      // 連続忙しい日の前後なら優先度UP
      const hardBusy = (d: DayInfo) => d.isBusy && !d.isSoftBusy;
      let streakBefore = 0;
      for (let k = i - 1; k >= 0 && hardBusy(weekDays[k]); k--) streakBefore++;
      let streakAfter = 0;
      for (let k = i + 1; k < weekDays.length && hardBusy(weekDays[k]); k++) streakAfter++;

      if (streakBefore >= 3) {
        score += 10;
        reason = '連続する忙しい日の直後';
      } else if (streakAfter >= 3) {
        score += 10;
        reason = '連続する忙しい日の直前';
      } else if (
        (i > 0 && hardBusy(weekDays[i - 1])) ||
        (i < weekDays.length - 1 && hardBusy(weekDays[i + 1]))
      ) {
        score += 5;
        reason = isSoft ? 'しごとのみ・忙しい日に隣接' : '忙しい日に隣接';
      }

      candidates.push({ day, score, reason });
    }

    // フォールバック: 候補がゼロなら最もイベントが少ない日
    if (candidates.length === 0) {
      const fallback = weekDays
        .filter((d) => !d.isHoliday)
        .map((d) => ({ day: d, score: -d.events.length, reason: 'この週で最もイベントが少ない日' }));
      fallback.sort((a, b) => b.score - a.score);
      candidates.push(...fallback.slice(0, needed));
    }

    candidates.sort((a, b) => b.score - a.score);
    for (let i = 0; i < needed && i < candidates.length; i++) {
      const { day, reason } = candidates[i];
      if (!suggestions.find((s) => s.dateStr === day.dateStr)) {
        day.isSuggestedHoliday = true;
        day.suggestReason = reason;
        suggestions.push(day);
      }
    }
  }

  return suggestions;
}
