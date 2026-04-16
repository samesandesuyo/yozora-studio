import { useState, useMemo } from 'react';
import {
  CATEGORY_LABELS,
  CATEGORY_EMOJIS,
  COST_LABELS,
  filterActivities,
  type Activity,
  type Category,
  type CostTier,
} from '../utils/activityData';
import type { WeatherInfo } from '../hooks/useWeather';

interface ActivitySuggestionProps {
  weatherInfo?: WeatherInfo | null;
  selectedDate?: string | null;
}

const CATEGORIES: Category[] = ['indoor', 'outdoor', 'shopping', 'travel'];
const COST_TIERS: (CostTier | 'all')[] = ['all', 'free', 'low', 'medium', 'high'];

const COST_TIER_LABELS: Record<CostTier | 'all', string> = {
  all: 'すべて',
  ...COST_LABELS,
};

const ENERGY_LABELS = ['', '低め', '低め', '中くらい', '高め', '高め'];
const ENERGY_EMOJIS = ['', '😴', '😌', '😊', '😄', '⚡'];

export function ActivitySuggestion({ weatherInfo, selectedDate }: ActivitySuggestionProps) {
  const [energyValue, setEnergyValue] = useState(3);
  const [budget, setBudget] = useState<CostTier | 'all'>('all');
  const [selectedCategories, setSelectedCategories] = useState<Set<Category>>(new Set());
  const [expanded, setExpanded] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);

  const isRainy = weatherInfo?.isRainy ?? null;

  const filtered = useMemo(() => {
    return filterActivities(
      energyValue,
      budget,
      selectedCategories.size > 0 ? selectedCategories : null,
      isRainy,
    );
  }, [energyValue, budget, selectedCategories, isRainy]);

  const displayed = showAll ? filtered : filtered.slice(0, 6);

  function toggleCategory(cat: Category) {
    setSelectedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="px-4 pt-5 pb-3 border-b border-gray-100">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xl">🎯</span>
          <h2 className="text-base font-semibold text-gray-800">アクティビティ提案</h2>
        </div>
        {selectedDate && (
          <p className="text-xs text-gray-400 ml-7">
            {selectedDate.slice(5).replace('-', '/')} の休日プラン
            {weatherInfo && (
              <span className="ml-2 font-medium text-gray-600">
                {weatherInfo.emoji} {weatherInfo.description}
              </span>
            )}
          </p>
        )}
        {!selectedDate && (
          <p className="text-xs text-gray-400 ml-7">条件を設定してぴったりの過ごし方を見つけよう</p>
        )}
      </div>

      {/* Filters */}
      <div className="px-4 py-4 space-y-4 bg-gray-50/50">

        {/* Energy slider */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-gray-700">
              今日のエネルギー
            </label>
            <span className="text-sm font-semibold text-emerald-700 flex items-center gap-1">
              <span>{ENERGY_EMOJIS[energyValue]}</span>
              <span>{ENERGY_LABELS[energyValue]}</span>
            </span>
          </div>
          <div className="relative">
            <input
              type="range"
              min={1}
              max={5}
              step={1}
              value={energyValue}
              onChange={(e) => setEnergyValue(Number(e.target.value))}
              className="w-full h-3 rounded-full appearance-none cursor-pointer accent-emerald-500"
              style={{ touchAction: 'none' }}
            />
            <div className="flex justify-between mt-1 px-0.5">
              {[1, 2, 3, 4, 5].map((v) => (
                <span key={v} className={`text-xs ${v === energyValue ? 'text-emerald-600 font-bold' : 'text-gray-300'}`}>|</span>
              ))}
            </div>
          </div>
          <div className="flex justify-between text-xs text-gray-400 mt-0.5 px-0.5">
            <span>疲れ気味</span>
            <span>元気いっぱい</span>
          </div>
        </div>

        {/* Budget */}
        <div>
          <label className="text-sm font-medium text-gray-700 block mb-2">予算</label>
          <div className="flex flex-wrap gap-2">
            {COST_TIERS.map((tier) => (
              <button
                key={tier}
                onClick={() => setBudget(tier)}
                className={`px-3 py-2 rounded-xl text-sm font-medium transition-colors min-h-[40px] ${
                  budget === tier
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white text-gray-600 border border-gray-200 hover:border-emerald-300'
                }`}
              >
                {COST_TIER_LABELS[tier]}
              </button>
            ))}
          </div>
        </div>

        {/* Category */}
        <div>
          <label className="text-sm font-medium text-gray-700 block mb-2">カテゴリ</label>
          <div className="grid grid-cols-2 gap-2">
            {CATEGORIES.map((cat) => {
              const active = selectedCategories.has(cat);
              return (
                <button
                  key={cat}
                  onClick={() => toggleCategory(cat)}
                  className={`flex items-center gap-2 px-3 py-3 rounded-xl text-sm font-medium transition-colors border ${
                    active
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-700'
                      : 'bg-white border-gray-200 text-gray-600 hover:border-emerald-200'
                  }`}
                >
                  <span className="text-base">{CATEGORY_EMOJIS[cat]}</span>
                  <span>{CATEGORY_LABELS[cat]}</span>
                  {active && <span className="ml-auto text-emerald-500 text-xs">✓</span>}
                </button>
              );
            })}
          </div>
          {selectedCategories.size > 0 && (
            <button
              onClick={() => setSelectedCategories(new Set())}
              className="mt-2 text-xs text-gray-400 hover:text-gray-600 underline"
            >
              カテゴリをリセット
            </button>
          )}
        </div>

        {/* Weather notice */}
        {isRainy !== null && (
          <div className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm ${isRainy ? 'bg-blue-50 text-blue-700' : 'bg-amber-50 text-amber-700'}`}>
            <span>{isRainy ? '🌧️' : '☀️'}</span>
            <span>
              {isRainy
                ? '雨予報のため屋外アクティビティを除外しています'
                : '晴れ予報のため全アクティビティが表示されています'}
            </span>
          </div>
        )}
      </div>

      {/* Results */}
      <div className="px-4 py-4">
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm text-gray-500">
            {filtered.length}件マッチ
          </p>
          {filtered.length === 0 && (
            <button
              onClick={() => { setSelectedCategories(new Set()); setBudget('all'); setEnergyValue(5); }}
              className="text-xs text-emerald-600 underline"
            >
              条件をリセット
            </button>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <div className="text-3xl mb-2">🔍</div>
            <p className="text-sm">条件に合うアクティビティが見つかりませんでした</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {displayed.map((activity) => (
                <ActivityCard
                  key={activity.id}
                  activity={activity}
                  isExpanded={expanded === activity.id}
                  onToggle={() => setExpanded(expanded === activity.id ? null : activity.id)}
                />
              ))}
            </div>
            {filtered.length > 6 && (
              <button
                onClick={() => setShowAll((v) => !v)}
                className="mt-4 w-full py-3 rounded-xl text-sm font-medium text-emerald-600 border border-emerald-200 hover:bg-emerald-50 transition-colors"
              >
                {showAll ? '少なく表示' : `残り ${filtered.length - 6} 件を表示`}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function ActivityCard({ activity, isExpanded, onToggle }: { activity: Activity; isExpanded: boolean; onToggle: () => void }) {
  const energyColors = { low: 'bg-green-100 text-green-700', medium: 'bg-amber-100 text-amber-700', high: 'bg-red-100 text-red-700' };
  const energyLabels = { low: 'ゆったり', medium: '普通', high: 'アクティブ' };
  const costColors = { free: 'bg-blue-100 text-blue-700', low: 'bg-teal-100 text-teal-700', medium: 'bg-purple-100 text-purple-700', high: 'bg-pink-100 text-pink-700' };

  return (
    <button
      onClick={onToggle}
      className="w-full text-left p-4 rounded-xl border border-gray-100 hover:border-emerald-200 hover:bg-emerald-50/30 transition-all active:scale-[0.98]"
    >
      <div className="flex items-start gap-3">
        <span className="text-2xl mt-0.5">{activity.emoji}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1 flex-wrap">
            <span className="font-medium text-gray-800 text-sm">{activity.name}</span>
          </div>
          <div className="flex flex-wrap gap-1.5 mt-1.5">
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${energyColors[activity.energyLevel]}`}>
              {energyLabels[activity.energyLevel]}
            </span>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${costColors[activity.costTier]}`}>
              {COST_LABELS[activity.costTier]}
            </span>
          </div>
          {isExpanded && (
            <p className="text-xs text-gray-500 mt-2 leading-relaxed">{activity.description}</p>
          )}
        </div>
        <span className="text-gray-300 text-xs mt-1">{isExpanded ? '▲' : '▼'}</span>
      </div>
    </button>
  );
}
