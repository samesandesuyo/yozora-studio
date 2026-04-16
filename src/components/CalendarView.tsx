import type { DayInfo } from '../utils/holidayAlgorithm';

interface CalendarViewProps {
  year: number;
  month: number; // 0-indexed
  dayMap: Map<string, DayInfo>;
  onPrev: () => void;
  onNext: () => void;
}

function toDateStr(y: number, m: number, d: number): string {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];

export function CalendarView({ year, month, dayMap, onPrev, onNext }: CalendarViewProps) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const today = new Date();
  const todayStr = toDateStr(today.getFullYear(), today.getMonth(), today.getDate());

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
        <button
          onClick={onPrev}
          className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-600"
        >
          ‹
        </button>
        <h3 className="text-base font-semibold text-gray-800">
          {year}年{month + 1}月
        </h3>
        <button
          onClick={onNext}
          className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-600"
        >
          ›
        </button>
      </div>

      {/* Weekday labels */}
      <div className="grid grid-cols-7 border-b border-gray-100">
        {WEEKDAYS.map((w, i) => (
          <div
            key={w}
            className={`text-center text-xs py-2 font-medium ${i === 0 ? 'text-red-400' : i === 6 ? 'text-blue-400' : 'text-gray-500'}`}
          >
            {w}
          </div>
        ))}
      </div>

      {/* Days grid */}
      <div className="grid grid-cols-7">
        {cells.map((day, idx) => {
          if (!day) {
            return <div key={`empty-${idx}`} className="min-h-[64px] border-b border-r border-gray-50" />;
          }

          const dateStr = toDateStr(year, month, day);
          const info = dayMap.get(dateStr);
          const isToday = dateStr === todayStr;
          const col = idx % 7;

          let bg = '';
          if (info?.isHoliday) bg = 'bg-emerald-50';
          else if (info?.isSuggestedHoliday) bg = 'bg-green-50';
          else if (info?.isConsecutiveWarning) bg = 'bg-amber-50';
          else if (info?.isSoftBusy) bg = 'bg-blue-50';
          else if (info?.isBusy) bg = 'bg-gray-50';

          return (
            <div
              key={dateStr}
              className={`min-h-[64px] p-1.5 border-b border-r border-gray-100 relative group ${bg}`}
            >
              <div className="flex items-start justify-between">
                <span
                  className={`text-xs font-medium w-6 h-6 flex items-center justify-center rounded-full
                    ${isToday ? 'bg-emerald-600 text-white' : col === 0 ? 'text-red-400' : col === 6 ? 'text-blue-400' : 'text-gray-700'}
                  `}
                >
                  {day}
                </span>
                {info?.isSuggestedHoliday && (
                  <span className="text-[10px] bg-green-100 text-green-700 rounded px-1">🌿</span>
                )}
                {info?.isHoliday && (
                  <span className="text-[10px] bg-emerald-100 text-emerald-700 rounded px-1">休</span>
                )}
              </div>

              {/* Event dots */}
              {info?.events && info.events.length > 0 && (
                <div className="mt-0.5 space-y-0.5">
                  {info.events.slice(0, 2).map((ev, i) => (
                    <div
                      key={i}
                      className="text-[10px] text-gray-500 truncate bg-white/60 rounded px-1"
                    >
                      {ev}
                    </div>
                  ))}
                  {info.events.length > 2 && (
                    <div className="text-[10px] text-gray-400">+{info.events.length - 2}</div>
                  )}
                </div>
              )}

              {/* Tooltip */}
              {info?.events && info.events.length > 0 && (
                <div className="absolute z-10 bottom-full left-0 mb-1 w-48 bg-gray-800 text-white text-xs rounded-lg p-2 hidden group-hover:block shadow-lg pointer-events-none">
                  {info.events.map((ev, i) => (
                    <div key={i} className="truncate">{ev}</div>
                  ))}
                  {info.isSuggestedHoliday && (
                    <div className="mt-1 text-green-300">提案: {info.suggestReason}</div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 px-4 py-3 text-xs text-gray-500 border-t border-gray-100">
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-gray-100 inline-block" />忙しい日</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-blue-100 inline-block" />しごとのみ</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-amber-100 inline-block" />3日以上連続</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-green-100 inline-block" />🌿 休日提案</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-emerald-100 inline-block" />登録済み休日</span>
      </div>
    </div>
  );
}
