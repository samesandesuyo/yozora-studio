import { useMemo } from 'react';
import type { SatisfactionRecord } from '../hooks/useSatisfactionTracker';
import { analyzePatterns } from '../hooks/useSatisfactionTracker';

interface PatternAnalysisProps {
  records: SatisfactionRecord[];
}

const MOOD_LABELS: Record<string, string> = {
  great: '最高！🤩',
  good: 'よかった😊',
  neutral: '普通😐',
  tired: '疲れた😮‍💨',
  bad: 'よくなかった😔',
};

function avg(arr: number[]): number {
  return arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
}

function StarBar({ value, max = 5 }: { value: number; max?: number }) {
  const pct = (value / max) * 100;
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-2.5 bg-gray-100 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-600 transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-xs font-semibold text-emerald-700 w-8 text-right">{value.toFixed(1)}</span>
    </div>
  );
}

export function PatternAnalysis({ records }: PatternAnalysisProps) {
  const insights = useMemo(() => analyzePatterns(records), [records]);

  const stats = useMemo(() => {
    if (records.length === 0) return null;
    const avgSat = avg(records.map((r) => r.satisfaction));
    const bestMood = records.reduce<Record<string, number[]>>((acc, r) => {
      if (!acc[r.mood]) acc[r.mood] = [];
      acc[r.mood].push(r.satisfaction);
      return acc;
    }, {});
    const moodAvgs = Object.entries(bestMood)
      .map(([mood, sats]) => ({ mood, avg: avg(sats), count: sats.length }))
      .sort((a, b) => b.avg - a.avg);

    return { avgSat, moodAvgs, total: records.length };
  }, [records]);

  if (records.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 px-4 py-8 text-center">
        <div className="text-4xl mb-3">🔮</div>
        <h2 className="text-base font-semibold text-gray-700 mb-1">ベスト休日パターン学習</h2>
        <p className="text-sm text-gray-400">休日の記録が溜まると、<br />あなたに合ったパターンを分析します</p>
        <p className="text-xs text-gray-300 mt-3">まずは満足度トラッカーで記録してみましょう</p>
      </div>
    );
  }

  if (records.length < 2) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 px-4 py-6 text-center">
        <div className="text-3xl mb-2">📊</div>
        <h2 className="text-base font-semibold text-gray-700 mb-1">ベスト休日パターン学習</h2>
        <p className="text-sm text-gray-400">あと{2 - records.length}件記録するとパターン分析が始まります</p>
        <div className="mt-4 flex justify-center gap-1">
          {[1, 2].map((i) => (
            <div key={i} className={`w-4 h-4 rounded-full ${i <= records.length ? 'bg-emerald-500' : 'bg-gray-200'}`} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="px-4 pt-5 pb-4 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <span className="text-xl">🔮</span>
          <div>
            <h2 className="text-base font-semibold text-gray-800">ベスト休日パターン学習</h2>
            <p className="text-xs text-gray-400 mt-0.5">{stats!.total}件の記録をもとに分析</p>
          </div>
        </div>
      </div>

      {/* Overall stats */}
      <div className="px-4 py-4 border-b border-gray-50">
        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="bg-emerald-50 rounded-xl p-3 text-center">
            <div className="text-xl font-bold text-emerald-700">{stats!.avgSat.toFixed(1)}</div>
            <div className="text-xs text-emerald-600 mt-0.5">平均満足度</div>
          </div>
          <div className="bg-blue-50 rounded-xl p-3 text-center">
            <div className="text-xl font-bold text-blue-700">{stats!.total}</div>
            <div className="text-xs text-blue-600 mt-0.5">総記録数</div>
          </div>
          <div className="bg-amber-50 rounded-xl p-3 text-center">
            <div className="text-xl font-bold text-amber-700">
              {records.filter((r) => r.satisfaction >= 4).length}
            </div>
            <div className="text-xs text-amber-600 mt-0.5">高満足日</div>
          </div>
        </div>

        {/* Mood breakdown */}
        {stats!.moodAvgs.length > 0 && (
          <div>
            <p className="text-xs font-medium text-gray-500 mb-2">気分別・平均満足度</p>
            <div className="space-y-2">
              {stats!.moodAvgs.map(({ mood, avg: moodAvg, count }) => (
                <div key={mood}>
                  <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                    <span>{MOOD_LABELS[mood] || mood}</span>
                    <span className="text-gray-400">{count}件</span>
                  </div>
                  <StarBar value={moodAvg} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Insights */}
      {insights.length > 0 && (
        <div className="px-4 py-4">
          <p className="text-xs font-medium text-gray-500 mb-3">あなたの傾向</p>
          <div className="space-y-3">
            {insights.map((insight, i) => (
              <div
                key={i}
                className="flex items-start gap-3 p-4 rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-100"
              >
                <div className="text-2xl shrink-0">{insight.emoji}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-sm font-semibold text-gray-800">{insight.label}</span>
                    <span className="text-xs text-gray-400 shrink-0">{insight.count}件</span>
                  </div>
                  <p className="text-xs text-gray-500 mb-2">{insight.description}</p>
                  <StarBar value={insight.avgSatisfaction} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent high-satisfaction days */}
      {records.filter((r) => r.satisfaction >= 4).length > 0 && (
        <div className="px-4 pb-5 border-t border-gray-50 pt-4">
          <p className="text-xs font-medium text-gray-500 mb-2">満足度の高かった休日</p>
          <div className="space-y-2">
            {records
              .filter((r) => r.satisfaction >= 4)
              .slice(0, 3)
              .map((r) => {
                const d = new Date(r.dateStr + 'T00:00:00');
                const days = ['日', '月', '火', '水', '木', '金', '土'];
                return (
                  <div key={r.id} className="flex items-center gap-3 text-sm">
                    <span className="text-gray-400 text-xs w-16 shrink-0">
                      {d.getMonth() + 1}/{d.getDate()}（{days[d.getDay()]}）
                    </span>
                    <span className="text-emerald-600 font-bold">{'⭐'.repeat(r.satisfaction)}</span>
                    {r.activities.length > 0 && (
                      <span className="text-xs text-gray-400 truncate">{r.activities.join('・')}</span>
                    )}
                  </div>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
}
