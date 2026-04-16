import { useState, useEffect, useCallback } from 'react';
import { useGoogleCalendar } from '../hooks/useGoogleCalendar';
import { buildDayInfoMap } from '../utils/holidayAlgorithm';
import type { DayInfo } from '../utils/holidayAlgorithm';
import type { useSavedThemes } from '../hooks/useSavedThemes';

type SavedThemesHook = ReturnType<typeof useSavedThemes>;

const CHECKLIST = `【収録前チェックリスト】
□ マイク・ヘッドセット確認
□ 録音環境（静かな場所・エコーなし）
□ 台本・メモの準備
□ 水分補給（喉の潤い）
□ 照明・カメラ（動画の場合）
□ 通知オフ・DND設定`;

const WEEKDAY_JP = ['日', '月', '火', '水', '木', '金', '土'];

interface RecordingSchedulerProps {
  token: string | null;
  isAuthenticated: boolean;
  showToast: (msg: string, type: 'success' | 'error' | 'info') => void;
  savedThemes: SavedThemesHook;
}

function getDayLabel(info: DayInfo): { label: string; bg: string; textColor: string; selectable: boolean } {
  if (info.isHoliday) return { label: '休日', bg: 'bg-emerald-100 border-emerald-300', textColor: 'text-emerald-700', selectable: true };
  if (info.isSoftBusy) return { label: 'しごと', bg: 'bg-blue-50 border-blue-200', textColor: 'text-blue-600', selectable: true };
  if (!info.isBusy) return { label: '空き', bg: 'bg-white border-gray-200', textColor: 'text-gray-700', selectable: true };
  return { label: '×', bg: 'bg-gray-100 border-gray-200', textColor: 'text-gray-400', selectable: false };
}

export function RecordingScheduler({ token, isAuthenticated, showToast, savedThemes }: RecordingSchedulerProps) {
  const { fetchEvents, createEvent, isLoading: calLoading } = useGoogleCalendar(token);
  const [dayMap, setDayMap] = useState<Map<string, DayInfo>>(new Map());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [theme, setTheme] = useState('');
  const [time, setTime] = useState('10:00');
  const [reminder, setReminder] = useState('60');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdUrl, setCreatedUrl] = useState<string | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);

  const loadCalendar = useCallback(async () => {
    const events = await fetchEvents(28);
    if (events) setDayMap(buildDayInfoMap(events, 28));
  }, [fetchEvents]);

  useEffect(() => {
    if (isAuthenticated) loadCalendar();
  }, [isAuthenticated, loadCalendar]);

  // 28日分を配列に
  const days: DayInfo[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  for (let i = 0; i < 28; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    const info = dayMap.get(key);
    if (info) days.push(info);
  }

  const handleCreate = async () => {
    if (!theme.trim() || !selectedDate) return;
    setIsSubmitting(true);
    setCreatedUrl(null);
    try {
      const startDateTime = new Date(`${selectedDate}T${time}:00`);
      const endDateTime = new Date(startDateTime.getTime() + 60 * 60 * 1000); // 1時間固定
      const event = await createEvent({
        summary: `【収録】${theme} | よぞら`,
        description: CHECKLIST,
        start: { dateTime: startDateTime.toISOString(), timeZone: 'Asia/Tokyo' },
        end: { dateTime: endDateTime.toISOString(), timeZone: 'Asia/Tokyo' },
        reminders: {
          useDefault: false,
          overrides: [{ method: 'popup', minutes: parseInt(reminder) }],
        },
      });
      setCreatedUrl(event.htmlLink);
      showToast('収録スケジュールを登録しました！', 'success');
      await loadCalendar();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'エラーが発生しました', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 text-center">
        <div className="text-4xl mb-3">🔒</div>
        <p className="text-gray-500 text-sm">Googleアカウントと連携すると収録スケジュールをカレンダーに追加できます</p>
      </div>
    );
  }

  const selectedInfo = selectedDate ? dayMap.get(selectedDate) : null;

  return (
    <div className="space-y-5">
      {/* 日付ピッカー */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-base font-semibold text-gray-800">収録できる日を選ぶ</h2>
            <p className="text-xs text-gray-400 mt-0.5">今後28日間 ／ 1時間の収録を想定</p>
          </div>
          <button onClick={loadCalendar} disabled={calLoading} className="text-sm text-emerald-600 hover:text-emerald-700">
            {calLoading ? <span className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin inline-block" /> : '↺ 更新'}
          </button>
        </div>

        {/* 凡例 */}
        <div className="flex flex-wrap gap-3 text-xs text-gray-500 mb-3">
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded border border-gray-200 bg-white inline-block" />空き</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded border border-blue-200 bg-blue-50 inline-block" />しごとのみ</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded border border-emerald-300 bg-emerald-100 inline-block" />休日</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded border border-gray-200 bg-gray-100 inline-block" />× 予定あり</span>
        </div>

        {calLoading ? (
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: 28 }).map((_, i) => (
              <div key={i} className="h-14 rounded-xl bg-gray-100 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-7 gap-1">
            {/* 曜日ヘッダー */}
            {WEEKDAY_JP.map((w, i) => (
              <div key={w} className={`text-center text-xs py-1 font-medium ${i === 0 ? 'text-red-400' : i === 6 ? 'text-blue-400' : 'text-gray-400'}`}>
                {w}
              </div>
            ))}

            {/* 最初の日の曜日まで空白 */}
            {days.length > 0 && Array.from({ length: days[0].date.getDay() }).map((_, i) => (
              <div key={`pad-${i}`} />
            ))}

            {days.map((info) => {
              const { bg, textColor, selectable } = getDayLabel(info);
              const isSelected = selectedDate === info.dateStr;
              const d = info.date;
              const dayNum = d.getDate();
              const wday = d.getDay();

              return (
                <button
                  key={info.dateStr}
                  disabled={!selectable}
                  onClick={() => { setSelectedDate(info.dateStr); setCreatedUrl(null); }}
                  className={`
                    relative flex flex-col items-center justify-center rounded-xl border py-1.5 gap-0.5 transition-all
                    ${selectable ? 'cursor-pointer hover:opacity-80' : 'cursor-not-allowed opacity-40'}
                    ${isSelected ? 'ring-2 ring-emerald-500 ring-offset-1 bg-emerald-50 border-emerald-400' : bg}
                  `}
                >
                  <span className={`text-xs font-bold leading-none ${isSelected ? 'text-emerald-700' : wday === 0 ? 'text-red-400' : wday === 6 ? 'text-blue-400' : textColor}`}>
                    {dayNum}
                  </span>
                  <span className={`text-[9px] leading-none ${isSelected ? 'text-emerald-600' : textColor}`}>
                    {info.isSoftBusy ? 'しごと' : info.isHoliday ? '休日' : !info.isBusy ? '空き' : '×'}
                  </span>
                  {info.events.filter(e => e.includes('収録')).length > 0 && (
                    <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {selectedDate && (
          <div className="mt-3 flex items-center gap-2 text-sm text-emerald-700 bg-emerald-50 rounded-xl px-3 py-2">
            <span className="text-base">📅</span>
            <span>
              {selectedDate.slice(5).replace('-', '/')}（{WEEKDAY_JP[new Date(selectedDate).getDay()]}）を選択中
              {selectedInfo?.isSoftBusy && <span className="ml-2 text-xs text-blue-500">しごとの日 — 仕事後に収録</span>}
            </span>
          </div>
        )}
      </div>

      {/* 収録詳細フォーム */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <h2 className="text-base font-semibold text-gray-800 mb-4">収録内容</h2>
        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-sm font-medium text-gray-700">動画テーマ</label>
              {savedThemes.themes.length > 0 && (
                <button
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="text-xs text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
                >
                  ★ 保存済みから選ぶ ({savedThemes.themes.length})
                </button>
              )}
            </div>

            {showDropdown && savedThemes.themes.length > 0 && (
              <div className="mb-2 border border-emerald-200 rounded-xl overflow-hidden shadow-sm">
                {savedThemes.themes.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => { setTheme(t.title); setShowDropdown(false); }}
                    className="w-full text-left px-3 py-2.5 text-sm hover:bg-emerald-50 transition-colors border-b border-gray-100 last:border-0 flex items-start justify-between gap-2"
                  >
                    <span className="text-gray-700 flex-1 leading-snug">{t.title}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[10px] text-gray-400 whitespace-nowrap">{t.savedAt}</span>
                      <button
                        onClick={(e) => { e.stopPropagation(); savedThemes.removeTheme(t.id); }}
                        className="text-gray-300 hover:text-red-400 text-xs"
                      >
                        ×
                      </button>
                    </div>
                  </button>
                ))}
              </div>
            )}

            <input
              type="text"
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              placeholder="例：眠れない夜のための4-7-8呼吸法"
              className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">開始時刻</label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">リマインダー</label>
              <select
                value={reminder}
                onChange={(e) => setReminder(e.target.value)}
                className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300"
              >
                <option value="30">30分前</option>
                <option value="60">1時間前</option>
                <option value="1440">前日</option>
              </select>
            </div>
          </div>

          <div className="bg-gray-50 rounded-xl p-3 text-xs text-gray-400 flex items-center gap-2">
            <span>⏱</span>
            <span>収録時間：1時間固定　／　カレンダーに「【収録】テーマ | よぞら」で登録されます</span>
          </div>

          <button
            onClick={handleCreate}
            disabled={isSubmitting || !theme.trim() || !selectedDate}
            className="w-full bg-emerald-600 text-white rounded-xl py-3 font-medium hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isSubmitting ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                登録中...
              </span>
            ) : selectedDate
              ? `📅 ${selectedDate.slice(5).replace('-', '/')} に収録を入れる`
              : '← 先に日付を選んでください'}
          </button>

          {createdUrl && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
              <p className="text-sm text-emerald-700 font-medium mb-1">登録完了！</p>
              <a href={createdUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-emerald-600 underline">
                Googleカレンダーで確認する →
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
