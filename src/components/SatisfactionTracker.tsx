import { useState } from 'react';
import type { SatisfactionRecord, MoodType } from '../hooks/useSatisfactionTracker';
import { CATEGORY_LABELS, CATEGORY_EMOJIS, type Category } from '../utils/activityData';

interface SatisfactionTrackerProps {
  records: SatisfactionRecord[];
  onAdd: (record: Omit<SatisfactionRecord, 'id' | 'createdAt'>) => void;
  onDelete: (id: string) => void;
  defaultDate?: string;
}

const MOOD_OPTIONS: { value: MoodType; label: string; emoji: string }[] = [
  { value: 'great', label: '最高！', emoji: '🤩' },
  { value: 'good', label: 'よかった', emoji: '😊' },
  { value: 'neutral', label: '普通', emoji: '😐' },
  { value: 'tired', label: '疲れた', emoji: '😮‍💨' },
  { value: 'bad', label: 'よくなかった', emoji: '😔' },
];

const ENERGY_OPTIONS: { value: 'low' | 'medium' | 'high'; label: string; emoji: string }[] = [
  { value: 'low', label: '低め', emoji: '😌' },
  { value: 'medium', label: '中', emoji: '😊' },
  { value: 'high', label: '高め', emoji: '⚡' },
];

const CATEGORIES: Category[] = ['indoor', 'outdoor', 'shopping', 'travel'];

const SAT_EMOJIS = ['', '😞', '😕', '😐', '😊', '🤩'];

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  const days = ['日', '月', '火', '水', '木', '金', '土'];
  return `${d.getMonth() + 1}/${d.getDate()}（${days[d.getDay()]}）`;
}

export function SatisfactionTracker({ records, onAdd, onDelete, defaultDate }: SatisfactionTrackerProps) {
  const today = new Date().toISOString().slice(0, 10);
  const [showForm, setShowForm] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  // Form state
  const [formDate, setFormDate] = useState(defaultDate || today);
  const [satisfaction, setSatisfaction] = useState(3);
  const [activityText, setActivityText] = useState('');
  const [category, setCategory] = useState<Category | null>(null);
  const [energyLevel, setEnergyLevel] = useState<'low' | 'medium' | 'high' | null>(null);
  const [mood, setMood] = useState<MoodType>('good');
  const [isRainy, setIsRainy] = useState<boolean | null>(null);
  const [memo, setMemo] = useState('');

  function resetForm() {
    setFormDate(defaultDate || today);
    setSatisfaction(3);
    setActivityText('');
    setCategory(null);
    setEnergyLevel(null);
    setMood('good');
    setIsRainy(null);
    setMemo('');
  }

  function handleSubmit() {
    if (!formDate) return;
    const activities = activityText.split(/[、,，\n]/).map((s) => s.trim()).filter(Boolean);
    onAdd({
      dateStr: formDate,
      satisfaction,
      activities,
      category,
      energyLevel,
      mood,
      isRainy,
      memo,
    });
    resetForm();
    setShowForm(false);
  }

  const recentRecords = records.slice(0, showHistory ? records.length : 3);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="px-4 pt-5 pb-4 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">📝</span>
            <div>
              <h2 className="text-base font-semibold text-gray-800">満足度トラッカー</h2>
              <p className="text-xs text-gray-400 mt-0.5">休日の記録を残してパターンを発見</p>
            </div>
          </div>
          <button
            onClick={() => { setShowForm((v) => !v); if (!showForm) resetForm(); }}
            className="flex items-center gap-1.5 bg-emerald-600 text-white text-sm font-medium px-4 py-2.5 rounded-xl hover:bg-emerald-700 transition-colors active:scale-95"
          >
            <span>{showForm ? '✕' : '+'}</span>
            <span>{showForm ? 'キャンセル' : '記録する'}</span>
          </button>
        </div>
      </div>

      {/* Form */}
      {showForm && (
        <div className="px-4 py-5 bg-emerald-50/30 border-b border-gray-100 space-y-5">

          {/* Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">日付</label>
            <input
              type="date"
              value={formDate}
              onChange={(e) => setFormDate(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
          </div>

          {/* Satisfaction */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              満足度 <span className="text-emerald-600 font-bold ml-1">{SAT_EMOJIS[satisfaction]} {satisfaction}/5</span>
            </label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((v) => (
                <button
                  key={v}
                  onClick={() => setSatisfaction(v)}
                  className={`flex-1 py-3 rounded-xl text-lg font-bold transition-all active:scale-95 border-2 ${
                    satisfaction === v
                      ? 'bg-emerald-500 border-emerald-500 text-white shadow-sm'
                      : 'bg-white border-gray-200 text-gray-400 hover:border-emerald-300'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          {/* Mood */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">気分</label>
            <div className="flex flex-wrap gap-2">
              {MOOD_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setMood(opt.value)}
                  className={`flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors border active:scale-95 ${
                    mood === opt.value
                      ? 'bg-emerald-500 border-emerald-500 text-white'
                      : 'bg-white border-gray-200 text-gray-600 hover:border-emerald-300'
                  }`}
                >
                  <span>{opt.emoji}</span>
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Activities */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">やったこと</label>
            <input
              type="text"
              value={activityText}
              onChange={(e) => setActivityText(e.target.value)}
              placeholder="散歩、読書、カフェ など（カンマ区切りOK）"
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">活動カテゴリ</label>
            <div className="grid grid-cols-2 gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(category === cat ? null : cat)}
                  className={`flex items-center gap-2 px-3 py-3 rounded-xl text-sm font-medium border transition-colors active:scale-95 ${
                    category === cat
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-700'
                      : 'bg-white border-gray-200 text-gray-600 hover:border-emerald-200'
                  }`}
                >
                  <span>{CATEGORY_EMOJIS[cat]}</span>
                  <span>{CATEGORY_LABELS[cat]}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Energy Level */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">エネルギーレベル（当日）</label>
            <div className="flex gap-2">
              {ENERGY_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setEnergyLevel(energyLevel === opt.value ? null : opt.value)}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-3 rounded-xl text-sm font-medium border transition-colors active:scale-95 ${
                    energyLevel === opt.value
                      ? 'bg-emerald-500 border-emerald-500 text-white'
                      : 'bg-white border-gray-200 text-gray-600 hover:border-emerald-300'
                  }`}
                >
                  <span>{opt.emoji}</span>
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Weather */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">天気</label>
            <div className="flex gap-2">
              {[
                { value: false, label: '晴れ', emoji: '☀️' },
                { value: true, label: '雨/曇り', emoji: '🌧️' },
              ].map((opt) => (
                <button
                  key={String(opt.value)}
                  onClick={() => setIsRainy(isRainy === opt.value ? null : opt.value)}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium border transition-colors active:scale-95 ${
                    isRainy === opt.value
                      ? 'bg-emerald-500 border-emerald-500 text-white'
                      : 'bg-white border-gray-200 text-gray-600 hover:border-emerald-300'
                  }`}
                >
                  <span className="text-base">{opt.emoji}</span>
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Memo */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">メモ（任意）</label>
            <textarea
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              placeholder="今日の感想や気づきなど..."
              rows={3}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 resize-none"
            />
          </div>

          {/* Submit */}
          <button
            onClick={handleSubmit}
            disabled={!formDate}
            className="w-full bg-emerald-600 text-white py-4 rounded-xl font-semibold text-base hover:bg-emerald-700 disabled:opacity-50 transition-colors active:scale-[0.98]"
          >
            記録を保存する
          </button>
        </div>
      )}

      {/* History */}
      <div className="px-4 py-4">
        {records.length === 0 ? (
          <div className="text-center py-6 text-gray-400">
            <div className="text-3xl mb-2">📋</div>
            <p className="text-sm">まだ記録がありません</p>
            <p className="text-xs mt-1">休日の後に記録を残してみましょう</p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-medium text-gray-700">記録履歴（{records.length}件）</p>
            </div>
            <div className="space-y-3">
              {recentRecords.map((record) => (
                <RecordCard
                  key={record.id}
                  record={record}
                  deleteConfirm={deleteConfirm}
                  onDeleteRequest={() => setDeleteConfirm(record.id)}
                  onDeleteConfirm={() => { onDelete(record.id); setDeleteConfirm(null); }}
                  onDeleteCancel={() => setDeleteConfirm(null)}
                />
              ))}
            </div>
            {records.length > 3 && (
              <button
                onClick={() => setShowHistory((v) => !v)}
                className="mt-3 w-full py-3 rounded-xl text-sm font-medium text-emerald-600 border border-emerald-200 hover:bg-emerald-50 transition-colors"
              >
                {showHistory ? '少なく表示' : `過去の記録をさらに表示（${records.length - 3}件）`}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function RecordCard({ record, deleteConfirm, onDeleteRequest, onDeleteConfirm, onDeleteCancel }: {
  record: SatisfactionRecord;
  deleteConfirm: string | null;
  onDeleteRequest: () => void;
  onDeleteConfirm: () => void;
  onDeleteCancel: () => void;
}) {
  const moodOpt = MOOD_OPTIONS.find((m) => m.value === record.mood);
  const energyOpt = ENERGY_OPTIONS.find((e) => e.value === record.energyLevel);

  return (
    <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-medium text-gray-700">{formatDate(record.dateStr)}</span>
          <span className="text-base">{SAT_EMOJIS[record.satisfaction]}</span>
          <span className="text-sm font-bold text-emerald-700">{record.satisfaction}/5</span>
        </div>
        {deleteConfirm === record.id ? (
          <div className="flex gap-2 shrink-0">
            <button onClick={onDeleteConfirm} className="text-xs text-red-500 font-medium px-2 py-1 rounded-lg border border-red-200 hover:bg-red-50">削除</button>
            <button onClick={onDeleteCancel} className="text-xs text-gray-400 px-2 py-1 rounded-lg border border-gray-200 hover:bg-gray-50">戻る</button>
          </div>
        ) : (
          <button onClick={onDeleteRequest} className="text-gray-300 hover:text-gray-500 text-sm shrink-0">✕</button>
        )}
      </div>

      <div className="flex flex-wrap gap-1.5 mt-2">
        {moodOpt && (
          <span className="text-xs bg-white border border-gray-200 rounded-full px-2 py-0.5 text-gray-600">
            {moodOpt.emoji} {moodOpt.label}
          </span>
        )}
        {record.category && (
          <span className="text-xs bg-white border border-gray-200 rounded-full px-2 py-0.5 text-gray-600">
            {CATEGORY_EMOJIS[record.category]} {CATEGORY_LABELS[record.category]}
          </span>
        )}
        {energyOpt && (
          <span className="text-xs bg-white border border-gray-200 rounded-full px-2 py-0.5 text-gray-600">
            {energyOpt.emoji} {energyOpt.label}
          </span>
        )}
        {record.isRainy !== null && (
          <span className="text-xs bg-white border border-gray-200 rounded-full px-2 py-0.5 text-gray-600">
            {record.isRainy ? '🌧️ 雨' : '☀️ 晴れ'}
          </span>
        )}
      </div>

      {record.activities.length > 0 && (
        <p className="text-xs text-gray-500 mt-2">やったこと：{record.activities.join('、')}</p>
      )}
      {record.memo && (
        <p className="text-xs text-gray-400 mt-1 italic">"{record.memo}"</p>
      )}
    </div>
  );
}
