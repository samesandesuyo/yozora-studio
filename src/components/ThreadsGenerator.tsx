import { useState, useEffect } from 'react';
import { useGeminiAPI } from '../hooks/useGeminiAPI';
import { fetchTrendingTopics } from '../utils/threadsTemplates';
import { useNotificationScheduler } from '../hooks/useNotificationScheduler';

const SYSTEM = `あなたは日本のSNS「Threads」で人気のマインドフルネス・ヒーリング系アカウント「よぞら」の中の人です。

【よぞらのキャラクター】
- 静かに寄り添う、押しつけない、あなたのペースで
- 登録者約4500人のYouTubeチャンネルも運営
- 動画告知は別でするので、Threadsは「日常の共感投稿」がメイン

【Threadsで伸びる投稿の特徴】
- 「あるある」と思わせる共感フック（冒頭が命）
- 200〜400文字の読みやすい長文
- 体験談や気づきを話しかけるように書く
- 押しつけがましくない、でも確かに刺さる言葉
- 動画の宣伝はしない
- ハッシュタグは最後に2〜3個だけ`;

function PostButton({ text }: { text: string }) {
  const openThreads = () => {
    window.open(`https://www.threads.net/intent/post?text=${encodeURIComponent(text)}`, '_blank');
  };
  return (
    <button
      onClick={openThreads}
      className="w-full py-2 rounded-xl text-sm font-medium bg-black text-white hover:bg-gray-800 transition-colors"
    >
      Threads で投稿する →
    </button>
  );
}

function ResultCard({ label, initialContent }: { label: string; initialContent: string }) {
  const [content, setContent] = useState(initialContent);
  useEffect(() => { setContent(initialContent); }, [initialContent]);
  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
      <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-full">
        {label}
      </span>
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        className="w-full mt-3 text-sm text-gray-700 leading-relaxed resize-none focus:outline-none focus:ring-2 focus:ring-emerald-200 rounded-lg p-2 border border-transparent hover:border-gray-200 transition-colors"
        rows={8}
      />
      <PostButton text={content} />
    </div>
  );
}

const DEFAULT_BLOCKED = ['政治', '選挙', '国会', '首相', '大臣', '政党', '自民', '立民', '公明', '共産', '維新',
  '宗教', '神社', '寺', '教会', '信仰', '霊',
  '野球', 'MLB', 'NPB', '巨人', '阪神', 'ソフトバンク', '楽天', 'DeNA', 'ロッテ', '日ハム', 'オリックス', '西武', '広島', '中日', 'ヤクルト', '侍ジャパン'];

function isBlocked(title: string, blockedWords: string[]): boolean {
  return blockedWords.some(w => title.includes(w));
}

interface Post { label: string; content: string; }

export function ThreadsGenerator() {
  const { callAPI, isLoading, error } = useGeminiAPI();
  const { enabled: notifyEnabled, toggle: toggleNotify, permission } = useNotificationScheduler();
  const [mode, setMode] = useState<'trend' | 'free'>('trend');
  const [trends, setTrends] = useState<string[]>([]);
  const [trendsLoading, setTrendsLoading] = useState(false);
  const [selectedTrend, setSelectedTrend] = useState('');
  const [freeTheme, setFreeTheme] = useState('');
  const [results, setResults] = useState<Post[]>([]);
  const [blockedWords, setBlockedWords] = useState<string[]>(DEFAULT_BLOCKED);
  const [blockInput, setBlockInput] = useState('');
  const [showBlockSettings, setShowBlockSettings] = useState(false);

  const loadTrends = async () => {
    setTrendsLoading(true);
    const topics = await fetchTrendingTopics();
    const filtered = topics.filter(t => !isBlocked(t, blockedWords));
    setTrends(filtered);
    if (filtered.length > 0) setSelectedTrend(filtered[0]);
    setTrendsLoading(false);
  };

  const addBlockWord = () => {
    const w = blockInput.trim();
    if (w && !blockedWords.includes(w)) {
      setBlockedWords(prev => [...prev, w]);
    }
    setBlockInput('');
  };

  const removeBlockWord = (w: string) => {
    setBlockedWords(prev => prev.filter(b => b !== w));
  };

  useEffect(() => {
    loadTrends();
  }, []);

  const generate = async () => {
    const topic = mode === 'trend' ? selectedTrend : freeTheme;
    if (!topic.trim()) return;

    const prompt = mode === 'trend'
      ? `${SYSTEM}

今日のYahooニュースのトレンド話題：「${topic}」

このニュースを起点に、マインドフルネス・癒し・心の健康に絡めたThreads投稿を3パターン作ってください。
直接ニュースの内容を解説するのではなく、「このニュースを見て感じる現代人の疲れ・不安・ざわつき」を共感の入り口にしてください。

【出力形式】
---パターンA---
（投稿文）

---パターンB---
（投稿文）

---パターンC---
（投稿文）`
      : `${SYSTEM}

テーマ：「${freeTheme}」

このテーマでThreads投稿を3パターン作ってください。
動画告知ではなく「日常の共感・気づき・寄り添い」の投稿として書いてください。

【出力形式】
---パターンA---
（投稿文）

---パターンB---
（投稿文）

---パターンC---
（投稿文）`;

    const text = await callAPI(prompt);

    const posts: Post[] = [];
    const regex = /---パターン([ABC])---([\s\S]*?)(?=---パターン[ABC]---|$)/g;
    let match;
    while ((match = regex.exec(text)) !== null) {
      posts.push({ label: `パターン ${match[1]}`, content: match[2].trim() });
    }
    if (posts.length === 0) posts.push({ label: '生成結果', content: text.trim() });
    setResults(posts);
  };

  return (
    <div className="space-y-4">
      {/* 投稿リマインダー */}
      <div className="bg-white rounded-2xl px-5 py-3 shadow-sm border border-gray-100 flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-700">投稿リマインダー</p>
          <p className="text-xs text-gray-400">9〜23時・2時間おきに通知</p>
        </div>
        <button
          onClick={toggleNotify}
          disabled={permission === 'denied'}
          className={`relative w-11 h-6 rounded-full transition-colors ${
            notifyEnabled ? 'bg-emerald-500' : 'bg-gray-200'
          } disabled:opacity-40 disabled:cursor-not-allowed`}
        >
          <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
            notifyEnabled ? 'translate-x-5' : 'translate-x-0'
          }`} />
        </button>
      </div>
      {permission === 'denied' && (
        <p className="text-xs text-red-400 px-1">ブラウザの通知がブロックされています。ブラウザの設定から許可してください。</p>
      )}

      {/* モード切替 */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 space-y-4">
        <div className="flex gap-2">
          <button
            onClick={() => setMode('trend')}
            className={`flex-1 py-2 rounded-xl text-sm font-medium transition-colors ${mode === 'trend' ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            📰 トレンドから
          </button>
          <button
            onClick={() => setMode('free')}
            className={`flex-1 py-2 rounded-xl text-sm font-medium transition-colors ${mode === 'free' ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            ✏️ 自由入力
          </button>
        </div>

        {mode === 'trend' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-gray-700">今日のYahooニュース</label>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowBlockSettings(!showBlockSettings)}
                  className="text-xs text-gray-400 hover:text-gray-600"
                >
                  🚫 除外設定
                </button>
                <button
                  onClick={loadTrends}
                  disabled={trendsLoading}
                  className="text-xs text-emerald-600 hover:text-emerald-700"
                >
                  {trendsLoading ? '読込中...' : '↺ 更新'}
                </button>
              </div>
            </div>

            {showBlockSettings && (
              <div className="bg-gray-50 rounded-xl p-3 space-y-2">
                <p className="text-xs text-gray-500">このワードを含むニュースを除外します</p>
                <div className="flex flex-wrap gap-1">
                  {blockedWords.map(w => (
                    <span key={w} className="flex items-center gap-1 text-xs bg-white border border-gray-200 rounded-full px-2 py-0.5">
                      {w}
                      <button onClick={() => removeBlockWord(w)} className="text-gray-400 hover:text-red-400">×</button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    value={blockInput}
                    onChange={e => setBlockInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && addBlockWord()}
                    placeholder="追加するワード"
                    className="flex-1 border border-gray-200 rounded-lg px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-300"
                  />
                  <button onClick={addBlockWord} className="text-xs bg-gray-200 hover:bg-gray-300 rounded-lg px-2 py-1">追加</button>
                </div>
              </div>
            )}
            {trendsLoading ? (
              <div className="text-sm text-gray-400 text-center py-3">ニュース取得中...</div>
            ) : trends.length === 0 ? (
              <div className="text-sm text-gray-400 text-center py-3">
                取得失敗。自由入力モードをお試しください。
              </div>
            ) : (
              <div className="flex flex-col gap-1.5">
                {trends.map((t) => (
                  <button
                    key={t}
                    onClick={() => setSelectedTrend(t)}
                    className={`text-left text-sm px-3 py-2 rounded-xl border transition-colors ${
                      selectedTrend === t
                        ? 'border-emerald-400 bg-emerald-50 text-emerald-800'
                        : 'border-gray-200 text-gray-700 hover:border-emerald-200 hover:bg-emerald-50/50'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {mode === 'free' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">テーマ・気になること</label>
            <textarea
              value={freeTheme}
              onChange={(e) => setFreeTheme(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) generate(); }}
              placeholder="例：眠れない夜のこと、気圧と体調、頑張りすぎてしまう癖..."
              className="w-full border border-gray-200 rounded-xl p-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-emerald-300"
              rows={2}
            />
          </div>
        )}

        <button
          onClick={generate}
          disabled={isLoading || (mode === 'trend' ? !selectedTrend : !freeTheme.trim())}
          className="w-full bg-emerald-600 text-white rounded-xl py-3 font-medium hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Geminiが考え中...
            </span>
          ) : '✨ 投稿文を生成する'}
        </button>

        {error && <p className="text-red-500 text-sm">{error}</p>}
      </div>

      {results.length > 0 && (
        <div className="space-y-3">
          {results.map((r, i) => (
            <ResultCard key={i} label={r.label} initialContent={r.content} />
          ))}
        </div>
      )}
    </div>
  );
}
