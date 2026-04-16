import { useState } from 'react';
import { useGeminiAPI } from '../../hooks/useGeminiAPI';

const SYSTEM = `あなたはマインドフルネス・ヒーリング・リラクゼーション専門チャンネル「よぞら」の台本ライターです。

【よぞらのトーン・ルール】
- 静かに寄り添う・押しつけない・余白を大切にする
- 「〜してみましょう」「〜感じてみてください」「〜でいいです」など柔らかい誘導語を使う
- 聴いている人に語りかけるように書く（「あなた」でなく「みなさん」でもなく、自然に）
- 沈黙・間・ゆっくりとした呼吸を大切にする
- 動画告知・チャンネル登録・高評価の呼びかけは絶対に入れない
- BGMは別途かぶせるため、BGMへの言及は不要`;

const OPENING_PHRASES = [
  'こんばんは、よぞらです。今夜もここに来てくれてありがとうございます。',
  '今日もお疲れさまでした。ゆっくりと、呼吸を整えながら始めていきましょう。',
  'どんな一日でも、ここに来た瞬間から、少しだけ力を抜いてみてください。',
  'いまここにいるあなたへ。一緒に、静かな時間を過ごしましょう。',
  '今夜は〇〇のガイドをお届けします。どうぞ、楽な姿勢でご覧ください。',
];

const GUIDE_PHRASES = [
  'ゆっくりと、息を吸ってみてください。',
  '力を抜いて、ただ呼吸に意識を向けてみましょう。',
  '頭の中の声が聞こえても、それをそっと手放してみてください。',
  '何もできなくていいです。ただここにいるだけで、じゅうぶんです。',
  '体の感覚に、やさしく気づいてみてください。',
];

const CLOSING_PHRASES = [
  '今日もよく頑張りました。どうぞ、ゆっくり休んでください。',
  'また明日、ここで会いましょう。おやすみなさい。',
  'このまま眠りについても、目を覚ましても、どちらでもいいですよ。',
  'ゆっくりと意識を戻してきてください。お疲れさまでした。',
  'あなたがここにいてくれることが、よぞらの力になっています。ありがとう。',
];

function PhraseChip({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); };
  return (
    <button onClick={copy}
      className={`text-left text-xs px-3 py-2 rounded-xl border transition-colors ${copied ? 'border-emerald-300 bg-emerald-50 text-emerald-700' : 'border-gray-200 bg-gray-50 text-gray-600 hover:border-emerald-200 hover:bg-emerald-50/50'}`}>
      {copied ? '✓ コピー' : text}
    </button>
  );
}

export function ScriptGenerator() {
  const { callAPI, isLoading } = useGeminiAPI();
  const [technique, setTechnique] = useState('');
  const [target, setTarget] = useState('眠れない人');
  const [duration, setDuration] = useState('10分');
  const [script, setScript] = useState('');
  const [copied, setCopied] = useState(false);

  const generate = async () => {
    if (!technique.trim()) return;
    const prompt = `${SYSTEM}

以下の条件でYouTube動画の台本を作成してください。

呼吸法・瞑想の種類：${technique}
ターゲット：${target}
動画の尺：${duration}

【構成】
■ オープニング（〜1分）
（視聴者を迎える言葉、今日の内容の簡単な説明）

■ メインガイド（残り時間）
（${duration}の尺に合わせた詳細な呼吸・誘導テキスト。間や沈黙の指示も入れてください）
（例：「（5秒間、沈黙）」「（ゆっくり3回呼吸）」など）

■ クロージング（〜30秒）
（静かに締める言葉）

各セクションのタイトルも明記してください。`;

    const result = await callAPI(prompt);
    setScript(result);
  };

  const copyAll = async () => { await navigator.clipboard.writeText(script); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  return (
    <div className="space-y-4">
      {/* 入力フォーム */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">呼吸法・瞑想の種類</label>
          <input value={technique} onChange={e => setTechnique(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) generate(); }}
            placeholder="例：4-7-8呼吸法、ボディスキャン、マインドフルネス瞑想"
            className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300" />
          <p className="text-xs text-gray-400 mt-1">Ctrl+Enter で生成</p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">ターゲット</label>
            <select value={target} onChange={e => setTarget(e.target.value)}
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
            <label className="block text-xs font-medium text-gray-600 mb-1">動画の尺</label>
            <select value={duration} onChange={e => setDuration(e.target.value)}
              className="w-full border border-gray-200 rounded-xl p-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300">
              <option>10分</option><option>15分</option><option>20分</option><option>25分</option><option>30分</option>
            </select>
          </div>
        </div>
        <button onClick={generate} disabled={isLoading || !technique.trim()}
          className="w-full bg-emerald-600 text-white rounded-xl py-3 font-medium hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
          {isLoading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              台本を生成中...
            </span>
          ) : '📝 台本を生成する'}
        </button>
      </div>

      {/* 生成結果 */}
      {script && (
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-800">生成された台本</h3>
            <button onClick={copyAll}
              className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${copied ? 'border-emerald-300 bg-emerald-50 text-emerald-700' : 'border-gray-200 text-gray-600 hover:border-emerald-300'}`}>
              {copied ? '✓ コピー済み' : '全文コピー'}
            </button>
          </div>
          <textarea value={script} onChange={e => setScript(e.target.value)}
            className="w-full border border-gray-200 rounded-xl p-3 text-sm leading-relaxed resize-none focus:outline-none focus:ring-2 focus:ring-emerald-200"
            rows={20} />
        </div>
      )}

      {/* フレーズ辞書 */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 space-y-4">
        <h3 className="text-sm font-semibold text-gray-800">よく使うフレーズ辞書</h3>
        {[
          { label: 'オープニング', phrases: OPENING_PHRASES },
          { label: '誘導', phrases: GUIDE_PHRASES },
          { label: 'クロージング', phrases: CLOSING_PHRASES },
        ].map(({ label, phrases }) => (
          <div key={label}>
            <p className="text-xs font-medium text-gray-500 mb-2">{label}</p>
            <div className="flex flex-col gap-1.5">
              {phrases.map(p => <PhraseChip key={p} text={p} />)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
