import { useState } from 'react';

interface CheckItem {
  id: string;
  label: string;
  category: 'before' | 'after';
}

interface PerformanceLog {
  id: string;
  title: string;
  publishedAt: string;
  views: string;
  likes: string;
  comments: string;
  note: string;
  createdAt: string;
}

const DEFAULT_CHECKS: CheckItem[] = [
  // 投稿前
  { id: 'c1',  label: 'タイトル・サムネイルの最終確認', category: 'before' },
  { id: 'c2',  label: '説明文・ハッシュタグの確認', category: 'before' },
  { id: 'c3',  label: '音声の音量・ノイズ確認', category: 'before' },
  { id: 'c4',  label: '動画の冒頭・末尾のカット確認', category: 'before' },
  { id: 'c5',  label: 'BGMのフェードアウト確認', category: 'before' },
  { id: 'c6',  label: 'エンドカードの設定', category: 'before' },
  { id: 'c7',  label: '字幕・テロップの確認（使用時）', category: 'before' },
  { id: 'c8',  label: '公開設定・スケジュール設定の確認', category: 'before' },
  // 投稿後
  { id: 'a1',  label: 'Threadsへのお知らせ投稿', category: 'after' },
  { id: 'a2',  label: 'ネタストックのステータスを「完成」に更新', category: 'after' },
  { id: 'a3',  label: '収録スケジュールの完了マーク', category: 'after' },
  { id: 'a4',  label: '72時間後のパフォーマンス記録', category: 'after' },
];

const LOG_KEY = 'yozora-perf-log';
const CHECK_KEY = 'yozora-checklist-state';

function loadLog(): PerformanceLog[] {
  try { return JSON.parse(localStorage.getItem(LOG_KEY) ?? '[]'); } catch { return []; }
}

function loadCheckState(): Record<string, boolean> {
  try { return JSON.parse(localStorage.getItem(CHECK_KEY) ?? '{}'); } catch { return {}; }
}

export function PublishChecklist() {
  const [checked, setChecked] = useState<Record<string, boolean>>(loadCheckState);
  const [logs, setLogs] = useState<PerformanceLog[]>(loadLog);
  const [showLogForm, setShowLogForm] = useState(false);
  const [editLogId, setEditLogId] = useState<string | null>(null);
  const [lTitle, setLTitle] = useState('');
  const [lPublishedAt, setLPublishedAt] = useState('');
  const [lViews, setLViews] = useState('');
  const [lLikes, setLLikes] = useState('');
  const [lComments, setLComments] = useState('');
  const [lNote, setLNote] = useState('');

  const toggle = (id: string) => {
    const next = { ...checked, [id]: !checked[id] };
    setChecked(next);
    localStorage.setItem(CHECK_KEY, JSON.stringify(next));
  };

  const reset = () => {
    const empty: Record<string, boolean> = {};
    setChecked(empty);
    localStorage.setItem(CHECK_KEY, JSON.stringify(empty));
  };

  const saveLogs = (next: PerformanceLog[]) => { setLogs(next); localStorage.setItem(LOG_KEY, JSON.stringify(next)); };

  const openLogAdd = () => {
    setEditLogId(null);
    setLTitle(''); setLPublishedAt(''); setLViews(''); setLLikes(''); setLComments(''); setLNote('');
    setShowLogForm(true);
  };

  const openLogEdit = (log: PerformanceLog) => {
    setEditLogId(log.id);
    setLTitle(log.title); setLPublishedAt(log.publishedAt);
    setLViews(log.views); setLLikes(log.likes); setLComments(log.comments); setLNote(log.note);
    setShowLogForm(true);
  };

  const submitLog = () => {
    if (!lTitle.trim()) return;
    const item: PerformanceLog = {
      id: editLogId ?? Date.now().toString(),
      title: lTitle, publishedAt: lPublishedAt,
      views: lViews, likes: lLikes, comments: lComments, note: lNote,
      createdAt: new Date().toLocaleDateString('ja-JP'),
    };
    saveLogs(editLogId ? logs.map(l => l.id === editLogId ? item : l) : [item, ...logs]);
    setShowLogForm(false);
  };

  const beforeItems = DEFAULT_CHECKS.filter(c => c.category === 'before');
  const afterItems = DEFAULT_CHECKS.filter(c => c.category === 'after');
  const beforeDone = beforeItems.filter(c => checked[c.id]).length;
  const afterDone = afterItems.filter(c => checked[c.id]).length;
  const allDone = beforeDone + afterDone;
  const allTotal = DEFAULT_CHECKS.length;

  return (
    <div className="space-y-6">
      {/* 進捗バー */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-sm font-semibold text-gray-800">投稿チェックリスト</p>
            <p className="text-xs text-gray-400 mt-0.5">{allDone} / {allTotal} 完了</p>
          </div>
          <button onClick={reset} className="text-xs text-gray-400 hover:text-red-400 transition-colors">リセット</button>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-2 mb-4">
          <div
            className="bg-emerald-500 h-2 rounded-full transition-all"
            style={{ width: `${(allDone / allTotal) * 100}%` }}
          />
        </div>

        {/* 投稿前 */}
        <div className="mb-4">
          <p className="text-xs font-semibold text-gray-500 mb-2">
            投稿前 <span className="text-emerald-600">({beforeDone}/{beforeItems.length})</span>
          </p>
          <div className="space-y-2">
            {beforeItems.map(item => (
              <label key={item.id} className="flex items-center gap-3 cursor-pointer group">
                <div
                  onClick={() => toggle(item.id)}
                  className={`w-5 h-5 rounded-md border-2 shrink-0 flex items-center justify-center transition-colors
                    ${checked[item.id] ? 'bg-emerald-500 border-emerald-500' : 'border-gray-300 group-hover:border-emerald-300'}`}
                >
                  {checked[item.id] && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
                </div>
                <span className={`text-sm transition-colors ${checked[item.id] ? 'text-gray-400 line-through' : 'text-gray-700'}`}>
                  {item.label}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* 投稿後 */}
        <div>
          <p className="text-xs font-semibold text-gray-500 mb-2">
            投稿後 <span className="text-blue-600">({afterDone}/{afterItems.length})</span>
          </p>
          <div className="space-y-2">
            {afterItems.map(item => (
              <label key={item.id} className="flex items-center gap-3 cursor-pointer group">
                <div
                  onClick={() => toggle(item.id)}
                  className={`w-5 h-5 rounded-md border-2 shrink-0 flex items-center justify-center transition-colors
                    ${checked[item.id] ? 'bg-blue-500 border-blue-500' : 'border-gray-300 group-hover:border-blue-300'}`}
                >
                  {checked[item.id] && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
                </div>
                <span className={`text-sm transition-colors ${checked[item.id] ? 'text-gray-400 line-through' : 'text-gray-700'}`}>
                  {item.label}
                </span>
              </label>
            ))}
          </div>
        </div>

        {allDone === allTotal && (
          <div className="mt-4 bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-center">
            <p className="text-sm text-emerald-700 font-medium">全項目完了！お疲れさまでした</p>
          </div>
        )}
      </div>

      {/* パフォーマンスログ */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-800">パフォーマンスログ</h3>
          <button onClick={openLogAdd} className="bg-emerald-600 text-white text-xs px-3 py-1.5 rounded-xl hover:bg-emerald-700 transition-colors">＋ 記録を追加</button>
        </div>

        {showLogForm && (
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-emerald-200 space-y-3">
            <input value={lTitle} onChange={e => setLTitle(e.target.value)} placeholder="動画タイトル（必須）"
              className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300" />
            <input type="date" value={lPublishedAt} onChange={e => setLPublishedAt(e.target.value)}
              className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300" />
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[10px] text-gray-500 mb-0.5">再生数</label>
                <input value={lViews} onChange={e => setLViews(e.target.value)} placeholder="0"
                  className="w-full border border-gray-200 rounded-xl p-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300" />
              </div>
              <div>
                <label className="block text-[10px] text-gray-500 mb-0.5">高評価</label>
                <input value={lLikes} onChange={e => setLLikes(e.target.value)} placeholder="0"
                  className="w-full border border-gray-200 rounded-xl p-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300" />
              </div>
              <div>
                <label className="block text-[10px] text-gray-500 mb-0.5">コメント</label>
                <input value={lComments} onChange={e => setLComments(e.target.value)} placeholder="0"
                  className="w-full border border-gray-200 rounded-xl p-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300" />
              </div>
            </div>
            <textarea value={lNote} onChange={e => setLNote(e.target.value)} placeholder="メモ（気づき・改善点など）" rows={2}
              className="w-full border border-gray-200 rounded-xl p-2.5 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-emerald-300" />
            <div className="flex gap-2">
              <button onClick={submitLog} disabled={!lTitle.trim()}
                className="flex-1 bg-emerald-600 text-white rounded-xl py-2 text-sm font-medium hover:bg-emerald-700 disabled:opacity-50 transition-colors">
                {editLogId ? '更新' : '追加'}
              </button>
              <button onClick={() => setShowLogForm(false)} className="px-4 py-2 rounded-xl text-sm text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors">キャンセル</button>
            </div>
          </div>
        )}

        {logs.length === 0 ? (
          <div className="text-center text-sm text-gray-400 py-8 bg-white rounded-2xl border border-gray-100">
            まだ記録がありません
          </div>
        ) : logs.map(log => (
          <div key={log.id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 leading-snug">{log.title}</p>
                {log.publishedAt && <p className="text-xs text-gray-400 mt-0.5">投稿日：{log.publishedAt}</p>}
                <div className="flex gap-4 mt-2">
                  {[
                    { label: '再生数', val: log.views, color: 'text-blue-600' },
                    { label: '高評価', val: log.likes, color: 'text-emerald-600' },
                    { label: 'コメント', val: log.comments, color: 'text-orange-500' },
                  ].map(({ label, val, color }) => val ? (
                    <div key={label} className="text-center">
                      <p className={`text-base font-bold ${color}`}>{Number(val).toLocaleString()}</p>
                      <p className="text-[10px] text-gray-400">{label}</p>
                    </div>
                  ) : null)}
                </div>
                {log.note && <p className="text-xs text-gray-400 mt-2 whitespace-pre-wrap">{log.note}</p>}
              </div>
              <div className="flex gap-2 shrink-0 text-xs">
                <button onClick={() => openLogEdit(log)} className="text-gray-400 hover:text-gray-600">編集</button>
                <button onClick={() => { if (confirm('削除しますか？')) saveLogs(logs.filter(l => l.id !== log.id)); }} className="text-gray-400 hover:text-red-400">削除</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
