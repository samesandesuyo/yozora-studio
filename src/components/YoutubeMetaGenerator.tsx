import { useState } from 'react';
import { useGeminiAPI } from '../hooks/useGeminiAPI';
import type { useSavedThemes } from '../hooks/useSavedThemes';

const KOKOIMA_TITLES = `
【ゆるラジオ】自分を幸せにしようー幸福の４要素ー
【瞑想講座⑩】瞑想中に何が起こっている？ー気づきというスーパーパワー
【瞑想 15分】安心にかえる瞑想｜自律神経を整える
【ゆるラジオ#6】比較から生まれる苦しみをなくす方法
【瞑想 10分】毎日のマインドフルネス瞑想｜ラベリング
【瞑想講座⑨】不快な感覚と付き合う方法ー瞑想中の痛みや痒み
【瞑想 10分】自分を大切にする10分瞑想｜自己肯定感を高める｜セルフラブ
【瞑想なし 睡眠導入】1日頑張って疲れたあなたへ贈る言葉
【ゆるラジオ#5】今ここにベストを尽くせば不安もないし後悔もない。
【瞑想 10分】電車の中でできる心が落ち着く10分瞑想
【瞑想 10分 + 睡眠導入】1日頑張ったあなたへ贈る夜の呼吸瞑想
【瞑想15分】理想の未来を歩む15分瞑想｜目標実現
【瞑想講座⑧】心が落ち着かない時にできる事ー日常でも使える３つの方法
【ゆるラジオ】ネガティブでもいい。役に立つかどうかという評価軸のススメ
【瞑想講座⑦】雑念は敵ではないー観察から始まる理解・受容・癒し・成長
【瞑想 20分】中級者向けマインドフルネス瞑想
【瞑想10分 + 睡眠導入】夜寝る前の10分瞑想
【ゆるラジオ】筋トレと瞑想の共通点。心を整える方法についてゆるゆる考えてみた
`.trim();

const YOZORA_TITLES = `
【8時間 熟睡BGM】眠れない夜に。波音×デルタ波で脳を深い眠りへ導く睡眠導入音楽｜ヘッドフォン推奨
【月曜の夜に】仕事疲れが抜けない人へ｜脳疲労を10分でリセットする睡眠導入NSDR
【眠れない夜に】脳疲労がスーッと消える1/fゆらぎBGM｜波音×焚火×オルゴール 10分
【NSDR とは？】仕事疲れを科学的にリセット。スタンフォード式・最高峰の休息法
【睡眠導入】ヒューバーマン博士推奨 10分NSDR 日本語版｜寝る前に試してほしい
【NSDR 完全ガイド】気合で起きるな、科学で休め｜Googleも採用する究極の回復法
【寝落ち用BGM】考えすぎて眠れない夜に｜脳疲労を洗い流す波の音 10分
【電車の中で】10分で脳疲労リセット｜仕事後すぐ使える科学的な休息法
【初心者向け】脳疲労をドバっとリセット｜「愛の呼吸法」5分おためし版
【10分耐久】脳疲労を回復させる呼吸法｜仕事後にやってみて
【初心者向け】たった5分で心が整う｜脳疲労デトックス瞑想【眠れない夜に】
【睡眠導入】AIの声で心を休める瞑想｜仕事のストレスをゼロにリセット
【528Hz×波音】10分で脳疲労軽減｜仕事疲れが消える「思考のスイッチオフ」瞑想
【寝る前5分】自分を責めた日に聴いてほしい｜静かに手放すマインドフルネス瞑想
【寝る前】考えすぎて眠れない夜に｜不安を手放すマインドフルネス瞑想 20分
【朝8分】仕事前に聴いてほしい｜穏やかに自信を取り戻す朝の誘導瞑想
【寝る前】不安を観察して手放すマインドフルネス｜夜の心を静める10分誘導瞑想
【8分間 朝のマインドフルネス瞑想】穏やかに自信を取り戻す誘導瞑想｜海の音×ヒーリングBGM×自己肯定感アップ
`.trim();

const SYSTEM = `あなたはYouTube SEOの専門家で、マインドフルネス・ヒーリング・リラクゼーション専門チャンネル「よぞら-今日も、おだやかに。」のメタデータ担当です。

【チャンネルの過去タイトル傾向】
${YOZORA_TITLES}

【タイトルのパターン分析】
- 冒頭に【状況・時間帯・対象】を角括弧で入れる
- 縦棒（｜）で区切って補足情報を加える
- 「脳疲労」「リセット」「手放す」「おだやか」「眠れない」などのキーワードが多い
- 尺を末尾に入れることが多い（例：10分、8分間）
- 押しつけがましくなく、寄り添う語感`;

function CopyButton({ text, label = 'コピー' }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button
      onClick={copy}
      className="text-xs px-3 py-1.5 rounded-full border border-emerald-300 text-emerald-700 hover:bg-emerald-50 transition-colors whitespace-nowrap"
    >
      {copied ? '✓ コピー済み' : label}
    </button>
  );
}

interface IdeaResult {
  ideas: { title: string; description: string; kokoimaRef: string }[];
}

interface MetaResult {
  titles: string[];
  description: string;
  tags: string[];
  thumbnailTexts: string[];
}

type SavedThemesHook = ReturnType<typeof useSavedThemes>;

interface MetaSnapshot {
  id: string;
  label: string;
  savedAt: string;
  content: string;
  target: string;
  durationMin: number;
  selectedTitle: string;
  result: MetaResult;
}

const HISTORY_KEY = 'yozora-meta-history';

function loadHistory(): MetaSnapshot[] {
  try { return JSON.parse(localStorage.getItem(HISTORY_KEY) ?? '[]'); } catch { return []; }
}

export function YoutubeMetaGenerator({ savedThemes }: { savedThemes: SavedThemesHook }) {
  const { addTheme, isSaved } = savedThemes;
  const { callAPI, isLoading, error, retrying } = useGeminiAPI();
  const [tab, setTab] = useState<'idea' | 'meta'>('idea');
  const [content, setContent] = useState('');
  const [target, setTarget] = useState('眠れない人');
  const [durationMin, setDurationMin] = useState(10);
  const [result, setResult] = useState<MetaResult | null>(null);
  const [selectedTitle, setSelectedTitle] = useState('');
  const [refining, setRefining] = useState(false);
  const [ideaResult, setIdeaResult] = useState<IdeaResult | null>(null);
  const [ideaLoading, setIdeaLoading] = useState(false);
  const [history, setHistory] = useState<MetaSnapshot[]>(loadHistory);
  const [showHistory, setShowHistory] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);

  const saveSnapshot = () => {
    if (!result) return;
    const label = selectedTitle || result.titles[0] || content.slice(0, 30);
    const snap: MetaSnapshot = {
      id: Date.now().toString(),
      label,
      savedAt: new Date().toLocaleString('ja-JP'),
      content, target, durationMin, selectedTitle, result,
    };
    const next = [snap, ...history].slice(0, 20);
    setHistory(next);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 2000);
  };

  const restoreSnapshot = (snap: MetaSnapshot) => {
    setContent(snap.content);
    setTarget(snap.target);
    setDurationMin(snap.durationMin);
    setSelectedTitle(snap.selectedTitle);
    setResult(snap.result);
    setShowHistory(false);
  };

  const deleteSnapshot = (id: string) => {
    const next = history.filter(s => s.id !== id);
    setHistory(next);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  };

  const generateIdeas = async () => {
    setIdeaLoading(true);
    const prompt = `あなたはYouTubeチャンネルのコンテンツ戦略家です。

【参考チャンネル「ココイマ」の人気動画テーマ】
${KOKOIMA_TITLES}

【よぞらチャンネルの過去タイトル傾向】
${YOZORA_TITLES}

【よぞらチャンネルの特徴】
- 脳疲労・NSDR・科学的な休息がよく伸びる
- 「眠れない夜」「仕事疲れ」「脳疲労リセット」がキーワード
- BGM・誘導瞑想・呼吸法が主なコンテンツ形式
- 押しつけがましくない寄り添う雰囲気

ココイマの人気テーマを参考にしながら、よぞらチャンネルの雰囲気・強みに合わせた動画ネタを5つ提案してください。
パクリではなく「よぞら流にアレンジ」した内容にしてください。

【出力形式】
===ネタ1===
タイトル案：（よぞら風のタイトル）
内容ポイント：（動画で話す/やる内容を2〜3文で）
参考元：（ココイマのどのテーマを参考にしたか）

===ネタ2===
タイトル案：（よぞら風のタイトル）
内容ポイント：（動画で話す/やる内容を2〜3文で）
参考元：（ココイマのどのテーマを参考にしたか）

===ネタ3===
タイトル案：（よぞら風のタイトル）
内容ポイント：（動画で話す/やる内容を2〜3文で）
参考元：（ココイマのどのテーマを参考にしたか）

===ネタ4===
タイトル案：（よぞら風のタイトル）
内容ポイント：（動画で話す/やる内容を2〜3文で）
参考元：（ココイマのどのテーマを参考にしたか）

===ネタ5===
タイトル案：（よぞら風のタイトル）
内容ポイント：（動画で話す/やる内容を2〜3文で）
参考元：（ココイマのどのテーマを参考にしたか）`;

    try {
      const text = await callAPI(prompt);
      const ideas: IdeaResult['ideas'] = [];
      const regex = /===ネタ\d+===([\s\S]*?)(?====ネタ\d+===|$)/g;
      let match;
      while ((match = regex.exec(text)) !== null) {
        const block = match[1];
        const titleMatch = block.match(/タイトル案：(.+)/);
        const descMatch = block.match(/内容ポイント：([\s\S]*?)(?=参考元：|$)/);
        const refMatch = block.match(/参考元：(.+)/);
        ideas.push({
          title: titleMatch?.[1]?.trim() ?? '',
          description: descMatch?.[1]?.trim() ?? '',
          kokoimaRef: refMatch?.[1]?.trim() ?? '',
        });
      }
      setIdeaResult({ ideas });
    } finally {
      setIdeaLoading(false);
    }
  };

  const useIdea = (idea: IdeaResult['ideas'][0]) => {
    setContent(idea.description);
    setTab('meta');
  };

  const durationLabel = (() => {
    if (durationMin < 60) return `${durationMin}分`;
    const h = Math.floor(durationMin / 60);
    const m = durationMin % 60;
    return m === 0 ? `${h}時間` : `${h}時間${m}分`;
  })();

  const stepDuration = (delta: number) => {
    setDurationMin(prev => Math.max(1, prev + delta));
  };

  const generate = async () => {
    if (!content.trim()) return;

    const prompt = `${SYSTEM}

以下の条件でYouTube動画のメタデータを生成してください。

動画内容・ポイント：${content}
ターゲット視聴者：${target}
動画の長さ：${durationLabel}

【出力フォーマット（必ずこの形式で）】
===タイトル案===
1. （チャンネルの傾向に合わせた40〜60文字のタイトル）
2. （チャンネルの傾向に合わせた40〜60文字のタイトル）
3. （チャンネルの傾向に合わせた40〜60文字のタイトル）
4. （少し実験的・バズ狙いのタイトル）
5. （シンプル・検索上位狙いのタイトル）

===説明文===
（400〜600文字・SEO対応・冒頭100文字が特に重要・最後に「チャンネル登録はこちら▶ https://www.youtube.com/@よぞら-今日をおだやかに」を含める）

===タグ===
（日本語・英語混在・カンマ区切り・15〜20個）

===サムネイル文字案===
1. （サムネに入れる短いキャッチコピー・10〜20文字）
2. （別パターン）
3. （別パターン）`;

    const text = await callAPI(prompt);
    const parsed = parseResult(text);
    setResult(parsed);
    setSelectedTitle('');
  };

  const refineWithTitle = async (title: string) => {
    if (!result) return;
    setRefining(true);
    setSelectedTitle(title);

    const prompt = `${SYSTEM}

選ばれたタイトル：「${title}」
動画内容：${content}
ターゲット：${target}
動画の長さ：${durationLabel}

このタイトルに最適化した説明文とタグを再生成してください。

===説明文===
（タイトルのキーワードを自然に含む・400〜600文字・SEO対応・最後に「チャンネル登録はこちら▶ https://www.youtube.com/@よぞら-今日をおだやかに」を含める）

===タグ===
（タイトルのキーワードを優先・日本語・英語混在・カンマ区切り・15〜20個）`;

    try {
      const text = await callAPI(prompt);
      const descMatch = text.match(/===説明文===([\s\S]*?)===タグ===/);
      const tagsMatch = text.match(/===タグ===([\s\S]*?)$/);
      setResult(prev => prev ? {
        ...prev,
        description: descMatch ? descMatch[1].trim() : prev.description,
        tags: tagsMatch ? tagsMatch[1].trim().split(/[,、]/).map(t => t.trim()).filter(Boolean) : prev.tags,
      } : prev);
    } finally {
      setRefining(false);
    }
  };

  function parseResult(text: string): MetaResult {
    const titlesMatch = text.match(/===タイトル案===([\s\S]*?)===説明文===/);
    const descMatch = text.match(/===説明文===([\s\S]*?)===タグ===/);
    const tagsMatch = text.match(/===タグ===([\s\S]*?)===サムネイル文字案===/);
    const thumbMatch = text.match(/===サムネイル文字案===([\s\S]*?)$/);

    const titles = titlesMatch
      ? titlesMatch[1].trim().split('\n').filter(l => l.match(/^\d+\./)).map(l => l.replace(/^\d+\.\s*/, '').trim())
      : [];
    const description = descMatch ? descMatch[1].trim() : '';
    const tags = tagsMatch
      ? tagsMatch[1].trim().split(/[,、]/).map(t => t.trim()).filter(Boolean)
      : [];
    const thumbnailTexts = thumbMatch
      ? thumbMatch[1].trim().split('\n').filter(l => l.match(/^\d+\./)).map(l => l.replace(/^\d+\.\s*/, '').trim())
      : [];

    return { titles, description, tags, thumbnailTexts };
  }

  const studioText = result && selectedTitle
    ? `【タイトル】\n${selectedTitle}\n\n【説明文】\n${result.description}\n\n【タグ】\n${result.tags.join(', ')}`
    : '';

  return (
    <div className="space-y-4">
      {/* タブ切替 */}
      <div className="flex gap-2">
        <button onClick={() => setTab('idea')}
          className={`flex-1 py-2 rounded-xl text-sm font-medium transition-colors ${tab === 'idea' ? 'bg-emerald-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
          💡 ネタ提案
        </button>
        <button onClick={() => setTab('meta')}
          className={`flex-1 py-2 rounded-xl text-sm font-medium transition-colors ${tab === 'meta' ? 'bg-emerald-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
          🎬 メタ生成
        </button>
      </div>

      {/* ネタ提案タブ */}
      {tab === 'idea' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <p className="text-sm text-gray-500 mb-4">ココイマの人気テーマをよぞら流にアレンジした動画ネタを提案します。</p>
            <button onClick={generateIdeas} disabled={ideaLoading}
              className="w-full bg-emerald-600 text-white rounded-xl py-3 font-medium hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
              {ideaLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ネタを考え中...
                </span>
              ) : '💡 動画ネタを提案してもらう'}
            </button>
          </div>

          {ideaResult && (
            <div className="space-y-3">
              {ideaResult.ideas.filter(i => i.title).map((idea, i) => (
                <div key={i} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 space-y-2">
                  <p className="text-sm font-semibold text-gray-800">{idea.title}</p>
                  <p className="text-sm text-gray-600 leading-relaxed">{idea.description}</p>
                  <p className="text-xs text-gray-400">参考：{idea.kokoimaRef}</p>
                  <button onClick={() => useIdea(idea)}
                    className="w-full mt-1 py-2 rounded-xl text-sm font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-colors">
                    このネタでメタデータを作る →
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* メタ生成タブ */}
      {tab === 'meta' && (
      <div className="space-y-4">

      {/* 履歴パネル */}
      {history.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <button
            onClick={() => setShowHistory(v => !v)}
            className="w-full flex items-center justify-between px-5 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <span className="flex items-center gap-2">
              <span>🗂️</span>
              <span>保存した生成結果</span>
              <span className="bg-emerald-100 text-emerald-700 text-xs font-semibold px-2 py-0.5 rounded-full">{history.length}</span>
            </span>
            <span className="text-gray-400 text-xs">{showHistory ? '▲ 閉じる' : '▼ 開く'}</span>
          </button>
          {showHistory && (
            <div className="border-t border-gray-100 max-h-64 overflow-y-auto divide-y divide-gray-50">
              {history.map(snap => (
                <div key={snap.id} className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 group">
                  <div className="flex-1 min-w-0 cursor-pointer" onClick={() => restoreSnapshot(snap)}>
                    <p className="text-sm text-gray-800 truncate leading-snug">{snap.label}</p>
                    <p className="text-[10px] text-gray-400 mt-0.5">{snap.savedAt} · {snap.target} · {snap.durationMin < 60 ? `${snap.durationMin}分` : `${Math.floor(snap.durationMin/60)}時間${snap.durationMin%60 ? snap.durationMin%60+'分' : ''}`}</p>
                  </div>
                  <button
                    onClick={() => restoreSnapshot(snap)}
                    className="text-xs text-emerald-600 hover:text-emerald-800 shrink-0 font-medium"
                  >復元</button>
                  <button
                    onClick={() => deleteSnapshot(snap.id)}
                    className="text-xs text-gray-300 hover:text-red-400 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                  >✕</button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 入力 */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">動画の内容・ポイント</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) generate(); }}
            placeholder="例：4-7-8呼吸法を使った眠れない夜向け瞑想。初心者でも簡単にできる内容。"
            className="w-full border border-gray-200 rounded-xl p-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-emerald-300"
            rows={3}
          />
          <p className="text-xs text-gray-400 mt-1">Ctrl+Enter で生成</p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">ターゲット</label>
            <select value={target} onChange={(e) => setTarget(e.target.value)}
              className="w-full border border-gray-200 rounded-xl p-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300">
              <option>眠れない人</option>
              <option>仕事疲れ・脳疲労</option>
              <option>不安・ストレス</option>
              <option>瞑想初心者</option>
              <option>HSP・敏感な人</option>
              <option>朝活したい人</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">動画の長さ</label>
            <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => stepDuration(-1)}
                disabled={durationMin <= 1}
                className="px-3 py-2 text-lg font-bold text-gray-500 hover:bg-gray-50 disabled:opacity-30 active:bg-gray-100 transition-colors select-none"
              >−</button>
              <div className="flex-1 text-center text-sm font-semibold text-gray-800 py-2 tabular-nums">
                {durationLabel}
              </div>
              <button
                type="button"
                onClick={() => stepDuration(1)}
                className="px-3 py-2 text-lg font-bold text-gray-500 hover:bg-gray-50 active:bg-gray-100 transition-colors select-none"
              >＋</button>
            </div>
            <div className="flex gap-1.5 mt-1.5 flex-wrap">
              {[5,10,15,20,30,60,480].map(m => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setDurationMin(prev => prev + m)}
                  className="text-[10px] px-2 py-0.5 rounded-full border border-gray-200 text-gray-400 hover:border-emerald-300 hover:text-emerald-600 active:bg-emerald-50 transition-colors"
                >
                  +{m < 60 ? `${m}分` : m === 60 ? '1時間' : `${m/60}時間`}
                </button>
              ))}
            </div>
          </div>
        </div>
        <button onClick={generate} disabled={isLoading || !content.trim()}
          className="w-full bg-emerald-600 text-white rounded-xl py-3 font-medium hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
          {isLoading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              {retrying ? 'サーバーが混雑中…リトライ中' : 'Geminiが考え中...'}
            </span>
          ) : '🎬 メタデータを生成する'}
        </button>
        {error && <p className="text-red-500 text-sm">{error}</p>}
      </div>

      {result && (
        <div className="space-y-4">
          {/* 保存ボタン */}
          <div className="flex justify-end">
            <button
              onClick={saveSnapshot}
              className={`flex items-center gap-1.5 text-sm px-4 py-2 rounded-xl border font-medium transition-all ${
                savedFlash
                  ? 'bg-emerald-500 text-white border-emerald-500'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-emerald-300 hover:text-emerald-700'
              }`}
            >
              {savedFlash ? '✓ 保存しました' : '🗂️ この内容を保存'}
            </button>
          </div>

          {/* タイトル選択 */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-gray-800">タイトル案（タップして選択 → 説明文・タグ最適化）</h3>
            </div>
            <div className="space-y-2">
              {result.titles.map((title, i) => (
                <div key={i}
                  onClick={() => refineWithTitle(title)}
                  className={`flex items-start justify-between gap-3 p-3 rounded-xl cursor-pointer transition-all border ${
                    selectedTitle === title
                      ? 'border-emerald-400 bg-emerald-50'
                      : 'border-gray-100 bg-gray-50 hover:border-emerald-200 hover:bg-emerald-50/40'
                  }`}>
                  <p className="text-sm text-gray-700 flex-1 leading-relaxed">{title}</p>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={(e) => { e.stopPropagation(); addTheme(title, content); }}
                        title="収録ネタとして保存"
                        className={`text-lg leading-none transition-colors ${isSaved(title) ? 'text-yellow-400' : 'text-gray-300 hover:text-yellow-400'}`}
                      >
                        ★
                      </button>
                      <CopyButton text={title} />
                    </div>
                    {selectedTitle === title && (
                      <span className="text-[10px] text-emerald-600 font-medium">選択中</span>
                    )}
                    {isSaved(title) && (
                      <span className="text-[10px] text-yellow-500">収録リストに保存済み</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
            {refining && (
              <p className="text-xs text-emerald-600 mt-2 flex items-center gap-1">
                <span className="w-3 h-3 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin inline-block" />
                選択したタイトルに合わせて最適化中...
              </p>
            )}
          </div>

          {/* サムネイル文字案 */}
          {result.thumbnailTexts.length > 0 && (
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
              <h3 className="text-sm font-semibold text-gray-800 mb-3">サムネイル文字案</h3>
              <div className="space-y-2">
                {result.thumbnailTexts.map((t, i) => (
                  <div key={i} className="flex items-center justify-between gap-3 p-3 bg-gray-50 rounded-xl">
                    <p className="text-sm font-medium text-gray-700">{t}</p>
                    <CopyButton text={t} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 説明文 */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-gray-800">説明文</h3>
              <CopyButton text={result.description} />
            </div>
            <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap bg-gray-50 rounded-xl p-3">
              {result.description}
            </p>
          </div>

          {/* タグ */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-gray-800">タグ</h3>
              <CopyButton text={result.tags.join(', ')} />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {result.tags.map((tag, i) => (
                <span key={i} className="text-xs bg-gray-100 text-gray-600 rounded-full px-2.5 py-1">{tag}</span>
              ))}
            </div>
          </div>

          {/* YouTube Studio用まとめコピー */}
          {selectedTitle && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-semibold text-emerald-800">YouTube Studio 用まとめ</p>
                <CopyButton text={studioText} label="全部コピー" />
              </div>
              <p className="text-xs text-emerald-600">タイトル + 説明文 + タグをまとめてコピーできます</p>
            </div>
          )}
        </div>
      )}
      </div>
      )}
    </div>
  );
}
