import { useState } from 'react';

interface ColorScheme {
  id: string;
  label: string;
  bg: string;
  grad: string;
  text: string;
  sub: string;
}

const SCHEMES: ColorScheme[] = [
  { id: 'dark',    label: '深夜・ダーク',  bg: '#0d1117', grad: 'linear-gradient(135deg, #0d1117 0%, #1a2a3a 100%)', text: '#e2f0ea', sub: '#7ecfab' },
  { id: 'emerald', label: 'エメラルド',    bg: '#064e3b', grad: 'linear-gradient(135deg, #064e3b 0%, #065f46 60%, #0d9488 100%)', text: '#ecfdf5', sub: '#6ee7b7' },
  { id: 'ocean',   label: 'オーシャン',    bg: '#0c1445', grad: 'linear-gradient(135deg, #0c1445 0%, #1e3a5f 100%)', text: '#e0f2fe', sub: '#7dd3fc' },
  { id: 'dawn',    label: 'あかつき',      bg: '#1c0533', grad: 'linear-gradient(135deg, #1c0533 0%, #3b0764 60%, #6b21a8 100%)', text: '#faf5ff', sub: '#d8b4fe' },
  { id: 'warm',    label: 'ウォーム',      bg: '#1c1008', grad: 'linear-gradient(135deg, #1c1008 0%, #3b2007 60%, #78350f 100%)', text: '#fffbeb', sub: '#fcd34d' },
  { id: 'light',   label: 'ライト',        bg: '#f0fdf4', grad: 'linear-gradient(135deg, #f0fdf4 0%, #d1fae5 100%)', text: '#064e3b', sub: '#047857' },
];

const FONT_SIZES = [
  { label: 'S', main: 28, sub: 14 },
  { label: 'M', main: 36, sub: 17 },
  { label: 'L', main: 44, sub: 20 },
  { label: 'XL', main: 52, sub: 22 },
];

function CopyBtn({ text }: { text: string }) {
  const [ok, setOk] = useState(false);
  const copy = async () => { await navigator.clipboard.writeText(text); setOk(true); setTimeout(() => setOk(false), 2000); };
  return (
    <button onClick={copy} className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${ok ? 'border-emerald-300 bg-emerald-50 text-emerald-700' : 'border-gray-200 text-gray-600 hover:border-emerald-300'}`}>
      {ok ? '✓ コピー済み' : 'テキストをコピー'}
    </button>
  );
}

export function ThumbnailPreview() {
  const [mainText, setMainText] = useState('眠れない夜に。');
  const [subText, setSubText] = useState('4-7-8呼吸法｜10分誘導瞑想');
  const [accent, setAccent] = useState('');
  const [schemeId, setSchemeId] = useState('dark');
  const [sizeIdx, setSizeIdx] = useState(1);
  const [showGrad, setShowGrad] = useState(true);
  const [showStar, setShowStar] = useState(true);

  const scheme = SCHEMES.find(s => s.id === schemeId) ?? SCHEMES[0];
  const fs = FONT_SIZES[sizeIdx];

  const bgStyle = showGrad ? scheme.grad : scheme.bg;

  return (
    <div className="space-y-5">
      {/* プレビュー */}
      <div
        className="w-full rounded-2xl overflow-hidden shadow-lg"
        style={{ aspectRatio: '16/9', background: bgStyle, position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '5%' }}
      >
        {/* 装飾：星・光 */}
        {showStar && (
          <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
            {[...Array(18)].map((_, i) => (
              <div key={i} style={{
                position: 'absolute',
                width: i % 3 === 0 ? 3 : 2,
                height: i % 3 === 0 ? 3 : 2,
                borderRadius: '50%',
                background: scheme.sub,
                opacity: 0.3 + (i % 5) * 0.1,
                top: `${(i * 17 + 7) % 90}%`,
                left: `${(i * 23 + 11) % 95}%`,
              }} />
            ))}
          </div>
        )}

        {/* アクセントライン */}
        {accent && (
          <p style={{ color: scheme.sub, fontSize: fs.sub * 0.85, fontWeight: 700, letterSpacing: '0.12em', marginBottom: '0.5em', textAlign: 'center', opacity: 0.9 }}>
            {accent}
          </p>
        )}

        {/* メインテキスト */}
        <p style={{
          color: scheme.text,
          fontSize: fs.main,
          fontWeight: 900,
          lineHeight: 1.35,
          textAlign: 'center',
          wordBreak: 'break-all',
          textShadow: '0 2px 12px rgba(0,0,0,0.4)',
        }}>
          {mainText || 'メインテキスト'}
        </p>

        {/* サブテキスト */}
        {subText && (
          <p style={{
            color: scheme.sub,
            fontSize: fs.sub,
            fontWeight: 500,
            marginTop: '0.6em',
            textAlign: 'center',
            opacity: 0.95,
            lineHeight: 1.5,
          }}>
            {subText}
          </p>
        )}

        {/* チャンネル名 */}
        <div style={{ position: 'absolute', bottom: '6%', right: '4%', color: scheme.sub, fontSize: 12, opacity: 0.6, fontWeight: 600 }}>
          よぞら
        </div>
      </div>

      {/* テキスト入力 */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 space-y-3">
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">アクセント（上段・小テキスト）</label>
          <input value={accent} onChange={e => setAccent(e.target.value)}
            placeholder="例：【寝る前】【初心者向け】"
            className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300" />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">メインテキスト <span className="text-red-400">*</span></label>
          <input value={mainText} onChange={e => setMainText(e.target.value)}
            placeholder="例：眠れない夜に。"
            className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300" />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">サブテキスト</label>
          <input value={subText} onChange={e => setSubText(e.target.value)}
            placeholder="例：4-7-8呼吸法｜10分誘導瞑想"
            className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300" />
        </div>
        <div className="flex gap-2 pt-1 flex-wrap">
          <CopyBtn text={[accent, mainText, subText].filter(Boolean).join('\n')} />
        </div>
      </div>

      {/* スタイル設定 */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 space-y-4">
        <h3 className="text-sm font-semibold text-gray-800">スタイル設定</h3>

        {/* カラースキーム */}
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-2">カラースキーム</label>
          <div className="grid grid-cols-3 gap-2">
            {SCHEMES.map(s => (
              <button key={s.id} onClick={() => setSchemeId(s.id)}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-medium transition-all ${schemeId === s.id ? 'border-emerald-400 ring-2 ring-emerald-200' : 'border-gray-200 hover:border-gray-300'}`}>
                <span className="w-4 h-4 rounded-full shrink-0" style={{ background: s.grad }} />
                <span className="text-gray-700 truncate">{s.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* フォントサイズ */}
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-2">文字サイズ</label>
          <div className="flex gap-2">
            {FONT_SIZES.map((f, i) => (
              <button key={f.label} onClick={() => setSizeIdx(i)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${sizeIdx === i ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* トグル */}
        <div className="flex gap-4">
          {[
            { label: 'グラデーション', val: showGrad, set: setShowGrad },
            { label: '星の装飾', val: showStar, set: setShowStar },
          ].map(({ label, val, set }) => (
            <label key={label} className="flex items-center gap-2 cursor-pointer">
              <div onClick={() => set(!val)} className={`w-10 h-5 rounded-full transition-colors relative ${val ? 'bg-emerald-500' : 'bg-gray-200'}`}>
                <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${val ? 'translate-x-5' : 'translate-x-0.5'}`} />
              </div>
              <span className="text-xs text-gray-600">{label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* 使い方メモ */}
      <div className="bg-gray-50 rounded-2xl p-4 text-xs text-gray-400 leading-relaxed">
        <p className="font-medium text-gray-500 mb-1">使い方メモ</p>
        <p>・このプレビューはイメージ確認用です。実際のサムネイルはCanvaやPhotoshopで作成してください。</p>
        <p>・「テキストをコピー」でサムネイルに使う文言をそのまま貼り付けられます。</p>
      </div>
    </div>
  );
}
