import { useState } from 'react';
import { useGeminiAPI } from '../../hooks/useGeminiAPI';
import { YOZORA_TITLES } from '../../utils/yozoraData';

type Status = '未着手' | '制作中' | '完成';

interface NetaItem {
  id: string;
  title: string;
  memo: string;
  status: Status;
  createdAt: string;
}

const STORAGE_KEY = 'yozora-netastock';
const STATUS_COLORS: Record<Status, string> = {
  未着手: 'bg-gray-100 text-gray-600',
  制作中: 'bg-blue-100 text-blue-700',
  完成: 'bg-emerald-100 text-emerald-700',
};

function load(): NetaItem[] {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]'); } catch { return []; }
}

export function NetaStock() {
  const { callAPI } = useGeminiAPI();
  const [items, setItems] = useState<NetaItem[]>(load);
  const [filter, setFilter] = useState<Status | 'すべて'>('すべて');
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [memo, setMemo] = useState('');
  const [status, setStatus] = useState<Status>('未着手');
  const [checking, setChecking] = useState(false);
  const [dupWarning, setDupWarning] = useState('');

  const save = (next: NetaItem[]) => { setItems(next); localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); };

  const checkDuplicate = async (t: string) => {
    if (!t.trim()) return;
    setChecking(true);
    setDupWarning('');
    const allTitles = [...YOZORA_TITLES, ...items.filter(i => i.id !== editId).map(i => i.title)];
    try {
      const result = await callAPI(
        `以下のYouTubeチャンネル「よぞら」の既存タイトル一覧と、新しく追加しようとしているタイトルを比較してください。
テーマや内容が似ているものがあれば「類似あり：〇〇（理由）」と答えてください。まったく問題なければ「問題なし」とだけ答えてください。

既存タイトル一覧：
${allTitles.join('\n')}

新しいタイトル：${t}`
      );
      if (result.includes('類似あり')) setDupWarning(result);
    } finally {
      setChecking(false);
    }
  };

  const openAdd = () => { setEditId(null); setTitle(''); setMemo(''); setStatus('未着手'); setDupWarning(''); setShowForm(true); };
  const openEdit = (item: NetaItem) => { setEditId(item.id); setTitle(item.title); setMemo(item.memo); setStatus(item.status); setDupWarning(''); setShowForm(true); };

  const handleSubmit = () => {
    if (!title.trim()) return;
    if (editId) {
      save(items.map(i => i.id === editId ? { ...i, title, memo, status } : i));
    } else {
      save([{ id: Date.now().toString(), title, memo, status, createdAt: new Date().toLocaleDateString('ja-JP') }, ...items]);
    }
    setShowForm(false);
  };

  const remove = (id: string) => { if (confirm('削除しますか？')) save(items.filter(i => i.id !== id)); };
  const updateStatus = (id: string, s: Status) => save(items.map(i => i.id === id ? { ...i, status: s } : i));

  const filtered = filter === 'すべて' ? items : items.filter(i => i.status === filter);

  return (
    <div className="space-y-4">
      {/* ヘッダー */}
      <div className="flex items-center justify-between">
        <div className="flex gap-2 flex-wrap">
          {(['すべて', '未着手', '制作中', '完成'] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${filter === f ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              {f} {f !== 'すべて' && `(${items.filter(i => i.status === f).length})`}
            </button>
          ))}
        </div>
        <button onClick={openAdd} className="bg-emerald-600 text-white text-sm px-4 py-2 rounded-xl hover:bg-emerald-700 transition-colors">
          ＋ 追加
        </button>
      </div>

      {/* 追加・編集フォーム */}
      {showForm && (
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-emerald-200 space-y-3">
          <h3 className="text-sm font-semibold text-gray-800">{editId ? 'ネタを編集' : '新しいネタを追加'}</h3>
          <div>
            <input value={title} onChange={e => setTitle(e.target.value)}
              placeholder="タイトル（必須）"
              className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300" />
            <div className="flex justify-end mt-1">
              <button onClick={() => checkDuplicate(title)} disabled={checking || !title.trim()}
                className="text-xs text-emerald-600 hover:text-emerald-700 disabled:opacity-40">
                {checking ? '確認中...' : '重複チェック'}
              </button>
            </div>
            {dupWarning && (
              <div className="mt-1 text-xs bg-yellow-50 border border-yellow-200 rounded-xl p-2 text-yellow-700">
                ⚠️ {dupWarning}
              </div>
            )}
          </div>
          <textarea value={memo} onChange={e => setMemo(e.target.value)}
            placeholder="メモ（任意）"
            rows={2}
            className="w-full border border-gray-200 rounded-xl p-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-emerald-300" />
          <select value={status} onChange={e => setStatus(e.target.value as Status)}
            className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300">
            <option>未着手</option><option>制作中</option><option>完成</option>
          </select>
          <div className="flex gap-2">
            <button onClick={handleSubmit} disabled={!title.trim()}
              className="flex-1 bg-emerald-600 text-white rounded-xl py-2.5 text-sm font-medium hover:bg-emerald-700 disabled:opacity-50 transition-colors">
              {editId ? '更新' : '追加'}
            </button>
            <button onClick={() => setShowForm(false)}
              className="px-4 py-2.5 rounded-xl text-sm text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors">
              キャンセル
            </button>
          </div>
        </div>
      )}

      {/* カード一覧 */}
      {filtered.length === 0 ? (
        <div className="text-center text-sm text-gray-400 py-12">ネタがまだありません</div>
      ) : (
        <div className="space-y-2">
          {filtered.map(item => (
            <div key={item.id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 leading-snug">{item.title}</p>
                  {item.memo && <p className="text-xs text-gray-400 mt-1 whitespace-pre-wrap">{item.memo}</p>}
                  <p className="text-[10px] text-gray-300 mt-1">{item.createdAt}</p>
                </div>
                <div className="flex flex-col items-end gap-2 shrink-0">
                  <select value={item.status} onChange={e => updateStatus(item.id, e.target.value as Status)}
                    className={`text-xs rounded-full px-2 py-0.5 border-0 font-medium focus:outline-none cursor-pointer ${STATUS_COLORS[item.status]}`}>
                    <option>未着手</option><option>制作中</option><option>完成</option>
                  </select>
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(item)} className="text-xs text-gray-400 hover:text-gray-600">編集</button>
                    <button onClick={() => remove(item.id)} className="text-xs text-gray-400 hover:text-red-400">削除</button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
