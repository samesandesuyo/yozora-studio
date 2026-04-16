import { useState, useEffect, useCallback } from 'react';
import { useGoogleCalendar } from '../hooks/useGoogleCalendar';
import { buildDayInfoMap, suggestHolidays } from '../utils/holidayAlgorithm';
import type { DayInfo } from '../utils/holidayAlgorithm';
import { CalendarView } from './CalendarView';
import { ActivitySuggestion } from './ActivitySuggestion';
import { SatisfactionTracker } from './SatisfactionTracker';
import { PatternAnalysis } from './PatternAnalysis';
import { useWeather } from '../hooks/useWeather';
import { useSatisfactionTracker } from '../hooks/useSatisfactionTracker';

interface HolidaySchedulerProps {
  token: string | null;
  isAuthenticated: boolean;
  showToast: (msg: string, type: 'success' | 'error' | 'info') => void;
}

const WEEKDAY_JP = ['日', '月', '火', '水', '木', '金', '土'];

// Tokyo coordinates (default; Open-Meteo is free & no API key required)
const DEFAULT_LAT = 35.6762;
const DEFAULT_LON = 139.6503;

type SubTab = 'calendar' | 'activity' | 'tracker' | 'analysis';

const SUB_TABS: { id: SubTab; label: string; icon: string }[] = [
  { id: 'calendar', label: 'カレンダー', icon: '📅' },
  { id: 'activity', label: 'アクティビティ', icon: '🎯' },
  { id: 'tracker', label: '満足度記録', icon: '📝' },
  { id: 'analysis', label: 'パターン分析', icon: '🔮' },
];

export function HolidayScheduler({ token, isAuthenticated, showToast }: HolidaySchedulerProps) {
  const { fetchEvents, createEvent, isLoading, error } = useGoogleCalendar(token);
  const [dayMap, setDayMap] = useState<Map<string, DayInfo>>(new Map());
  const [suggestions, setSuggestions] = useState<DayInfo[]>([]);
  const [skipped, setSkipped] = useState<Set<string>>(new Set());
  const [registering, setRegistering] = useState<Set<string>>(new Set());
  const [eventCount, setEventCount] = useState<number | null>(null);
  const today = new Date();
  const [calYear, setCalYear] = useState(today.getFullYear());
  const [calMonth, setCalMonth] = useState(today.getMonth());
  const [subTab, setSubTab] = useState<SubTab>('calendar');
  const [selectedHolidayDate, setSelectedHolidayDate] = useState<string | null>(null);

  // Weather
  const { weatherMap, fetchWeather, isLoading: weatherLoading } = useWeather();

  // Satisfaction tracker
  const { records, addRecord, deleteRecord } = useSatisfactionTracker();

  const refresh = useCallback(async () => {
    if (!isAuthenticated) return;
    const events = await fetchEvents(56);
    if (!events) return;
    setEventCount(events.length);
    const map = buildDayInfoMap(events);
    const sugg = suggestHolidays(map);
    setDayMap(new Map(map));
    setSuggestions(sugg);
    // Auto-select first suggestion for activity tab
    if (sugg.length > 0 && !selectedHolidayDate) {
      setSelectedHolidayDate(sugg[0].dateStr);
    }
  }, [isAuthenticated, fetchEvents, selectedHolidayDate]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Fetch weather for Tokyo (14 days)
  useEffect(() => {
    fetchWeather(DEFAULT_LAT, DEFAULT_LON, 14);
  }, [fetchWeather]);

  const registerHoliday = async (day: DayInfo) => {
    setRegistering((prev) => new Set(prev).add(day.dateStr));
    try {
      await createEvent({
        summary: '🌿 休日',
        start: { date: day.dateStr },
        end: { date: day.dateStr },
      });
      showToast(`${day.dateStr} に🌿 休日を登録しました`, 'success');
      await refresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'エラー';
      showToast(msg, 'error');
    } finally {
      setRegistering((prev) => {
        const s = new Set(prev);
        s.delete(day.dateStr);
        return s;
      });
    }
  };

  const registerAll = async () => {
    const targets = suggestions.filter((s) => !skipped.has(s.dateStr));
    for (const day of targets) {
      await registerHoliday(day);
    }
  };

  const skip = (dateStr: string) => {
    setSkipped((prev) => new Set(prev).add(dateStr));
  };

  if (!isAuthenticated) {
    return (
      <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 text-center">
        <div className="text-4xl mb-3">🔒</div>
        <p className="text-gray-500 text-sm">Googleアカウントと連携すると休日の自動提案・登録ができます</p>
      </div>
    );
  }

  const activeSuggestions = suggestions.filter((s) => !skipped.has(s.dateStr));
  const selectedWeather = selectedHolidayDate ? weatherMap.get(selectedHolidayDate) ?? null : null;

  return (
    <div className="space-y-4">
      {/* Sub-tab navigation — scrollable on mobile */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="flex overflow-x-auto scrollbar-hide">
          {SUB_TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSubTab(tab.id)}
              className={`flex items-center gap-1.5 px-4 py-3.5 text-sm font-medium whitespace-nowrap flex-1 justify-center border-b-2 transition-colors min-h-[52px] ${
                subTab === tab.id
                  ? 'border-emerald-500 text-emerald-700 bg-emerald-50/50'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <span className="text-base">{tab.icon}</span>
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>
        {/* Show active label on mobile */}
        <div className="sm:hidden px-4 py-2 border-t border-gray-50 bg-gray-50/50">
          <p className="text-xs text-emerald-700 font-medium text-center">
            {SUB_TABS.find((t) => t.id === subTab)?.icon} {SUB_TABS.find((t) => t.id === subTab)?.label}
          </p>
        </div>
      </div>

      {/* CALENDAR TAB */}
      {subTab === 'calendar' && (
        <div className="space-y-4">
          <CalendarView
            year={calYear}
            month={calMonth}
            dayMap={dayMap}
            onPrev={() => {
              const d = new Date(calYear, calMonth - 1, 1);
              setCalYear(d.getFullYear());
              setCalMonth(d.getMonth());
            }}
            onNext={() => {
              const d = new Date(calYear, calMonth + 1, 1);
              setCalYear(d.getFullYear());
              setCalMonth(d.getMonth());
            }}
          />

          {/* Weather strip for suggestions */}
          {activeSuggestions.length > 0 && !weatherLoading && (
            <div className="bg-white rounded-2xl px-4 py-3 shadow-sm border border-gray-100">
              <p className="text-xs font-medium text-gray-500 mb-2">提案日の天気予報</p>
              <div className="flex gap-3 overflow-x-auto pb-1">
                {activeSuggestions.map((day) => {
                  const wx = weatherMap.get(day.dateStr);
                  const d = new Date(day.dateStr);
                  return (
                    <div
                      key={day.dateStr}
                      className="flex flex-col items-center gap-1 shrink-0 min-w-[52px]"
                    >
                      <span className="text-xs text-gray-500">{(d.getMonth() + 1)}/{d.getDate()}</span>
                      <span className="text-xl">{wx ? wx.emoji : '—'}</span>
                      <span className="text-[10px] text-gray-400">{wx ? wx.description : '範囲外'}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Suggestions */}
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-semibold text-gray-800">休日の提案</h2>
                <p className="text-xs text-gray-400 mt-0.5">今後56日間の予定を解析して週2日を提案</p>
                {error && <p className="text-xs text-red-500 mt-1">エラー: {error}</p>}
                {eventCount !== null && !error && (
                  <p className="text-xs text-gray-400 mt-0.5">取得イベント数: {eventCount}件</p>
                )}
              </div>
              <button
                onClick={refresh}
                disabled={isLoading}
                className="text-sm text-emerald-600 hover:text-emerald-700 flex items-center gap-1 min-h-[40px] px-2"
              >
                {isLoading ? (
                  <span className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                ) : '↺'} 更新
              </button>
            </div>

            {isLoading && (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />
                ))}
              </div>
            )}

            {!isLoading && activeSuggestions.length === 0 && (
              <p className="text-gray-400 text-sm text-center py-6">
                {suggestions.length > 0 ? 'すべてスキップ済みです' : '提案できる休日が見つかりませんでした'}
              </p>
            )}

            {!isLoading && activeSuggestions.length > 0 && (
              <>
                <div className="space-y-3 mb-4">
                  {activeSuggestions.map((day) => {
                    const d = new Date(day.dateStr);
                    const wday = WEEKDAY_JP[d.getDay()];
                    const isReg = registering.has(day.dateStr);
                    const wx = weatherMap.get(day.dateStr);
                    return (
                      <div
                        key={day.dateStr}
                        className="p-4 bg-green-50 border border-green-100 rounded-xl"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm font-medium text-gray-800">
                                🌿 {day.dateStr.slice(5).replace('-', '/')}（{wday}）
                              </span>
                              {wx && (
                                <span className="text-sm">{wx.emoji}</span>
                              )}
                            </div>
                            <div className="text-xs text-gray-400 mt-1">{day.suggestReason}</div>
                            {wx && (
                              <div className="text-xs text-gray-400">{wx.description}</div>
                            )}
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              onClick={() => skip(day.dateStr)}
                              className="text-xs text-gray-400 hover:text-gray-600 min-h-[36px] px-2"
                            >
                              スキップ
                            </button>
                            <button
                              onClick={() => registerHoliday(day)}
                              disabled={isReg}
                              className="text-sm bg-emerald-600 text-white rounded-xl px-4 py-2.5 hover:bg-emerald-700 disabled:opacity-50 min-h-[44px] font-medium active:scale-95 transition-all"
                            >
                              {isReg ? '登録中...' : '登録'}
                            </button>
                          </div>
                        </div>
                        {/* Quick link to activity tab */}
                        <button
                          onClick={() => { setSelectedHolidayDate(day.dateStr); setSubTab('activity'); }}
                          className="mt-2 text-xs text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
                        >
                          🎯 この日のアクティビティを探す →
                        </button>
                      </div>
                    );
                  })}
                </div>
                <button
                  onClick={registerAll}
                  disabled={isLoading || registering.size > 0}
                  className="w-full bg-emerald-600 text-white rounded-xl py-4 font-semibold text-base hover:bg-emerald-700 disabled:opacity-50 transition-colors active:scale-[0.98]"
                >
                  すべて登録する（{activeSuggestions.length}件）
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* ACTIVITY TAB */}
      {subTab === 'activity' && (
        <div className="space-y-4">
          {/* Date selector for activity */}
          {activeSuggestions.length > 0 && (
            <div className="bg-white rounded-2xl px-4 py-3.5 shadow-sm border border-gray-100">
              <p className="text-xs font-medium text-gray-500 mb-2">対象の休日を選択</p>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {activeSuggestions.map((day) => {
                  const d = new Date(day.dateStr);
                  const wx = weatherMap.get(day.dateStr);
                  const isSelected = selectedHolidayDate === day.dateStr;
                  return (
                    <button
                      key={day.dateStr}
                      onClick={() => setSelectedHolidayDate(day.dateStr)}
                      className={`flex flex-col items-center gap-1 shrink-0 px-4 py-3 rounded-xl border-2 transition-all min-w-[64px] active:scale-95 ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                          : 'border-gray-200 bg-white text-gray-600 hover:border-emerald-300'
                      }`}
                    >
                      <span className="text-xs font-medium">{(d.getMonth() + 1)}/{d.getDate()}</span>
                      <span className="text-lg">{wx ? wx.emoji : '🌿'}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <ActivitySuggestion
            weatherInfo={selectedWeather}
            selectedDate={selectedHolidayDate}
          />
        </div>
      )}

      {/* TRACKER TAB */}
      {subTab === 'tracker' && (
        <SatisfactionTracker
          records={records}
          onAdd={addRecord}
          onDelete={deleteRecord}
          defaultDate={selectedHolidayDate || undefined}
        />
      )}

      {/* ANALYSIS TAB */}
      {subTab === 'analysis' && (
        <PatternAnalysis records={records} />
      )}
    </div>
  );
}
