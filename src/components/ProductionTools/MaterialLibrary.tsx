import { useState } from 'react';

type License = 'CC0' | 'CC BY' | 'CC BY-SA' | 'その他';

interface BgmItem {
  id: string;
  fileName: string;
  filePath: string;
  license: License;
  usedIn: string[];
  memo: string;
}

interface FfmpegCommand {
  id: string;
  label: string;
  command: string;
}

const BGM_KEY = 'yozora-bgm-library';
const FFM_KEY = 'yozora-ffmpeg-commands';

const DEFAULT_FFMPEG: FfmpegCommand[] = [
  { id: '1', label: 'BGMミキシング（ガイド音声メイン）', command: 'ffmpeg -i guide.mp3 -i bgm.mp3 -filter_complex "[0:a]volume=1.0[a1];[1:a]volume=0.15[a2];[a1][a2]amix=inputs=2:duration=first" output.mp3' },
  { id: '2', label: '動画生成（BGMあり）', command: 'ffmpeg -loop 1 -i image.png -i audio.mp3 -c:v libx264 -tune stillimage -c:a aac -b:a 192k -pix_fmt yuv420p -shortest output.mp4' },
  { id: '3', label: '音声のフェードアウト', command: 'ffmpeg -i input.mp3 -af "afade=t=out:st=1440:d=10" output.mp3' },
];

function load<T>(key: string, def: T): T {
  try { return JSON.parse(localStorage.getItem(key) ?? JSON.stringify(def)); } catch { return def; }
}

function CopyBtn({ text }: { text: string }) {
  const [ok, setOk] = useState(false);
  const copy = async () => { await navigator.clipboard.writeText(text); setOk(true); setTimeout(() => setOk(false), 2000); };
  return <button onClick={copy} className={`text-xs px-2 py-1 rounded-lg border transition-colors shrink-0 ${ok ? 'border-emerald-300 text-emerald-600' : 'border-gray-200 text-gray-500 hover:border-emerald-300'}`}>{ok ? '✓' : 'コピー'}</button>;
}

export function MaterialLibrary() {
  const [bgms, setBgms] = useState<BgmItem[]>(() => load(BGM_KEY, []));
  const [ffcmds, setFfcmds] = useState<FfmpegCommand[]>(() => load(FFM_KEY, DEFAULT_FFMPEG));
  const [showBgmForm, setShowBgmForm] = useState(false);
  const [editBgmId, setEditBgmId] = useState<string | null>(null);
  const [bFileName, setBFileName] = useState('');
  const [bPath, setBPath] = useState('');
  const [bLicense, setBLicense] = useState<License>('CC0');
  const [bUsedIn, setBUsedIn] = useState('');
  const [bMemo, setBMemo] = useState('');
  const [newCmdLabel, setNewCmdLabel] = useState('');
  const [newCmdText, setNewCmdText] = useState('');
  const [showCmdForm, setShowCmdForm] = useState(false);

  const saveBgms = (next: BgmItem[]) => { setBgms(next); localStorage.setItem(BGM_KEY, JSON.stringify(next)); };
  const saveFf = (next: FfmpegCommand[]) => { setFfcmds(next); localStorage.setItem(FFM_KEY, JSON.stringify(next)); };

  const openBgmAdd = () => { setEditBgmId(null); setBFileName(''); setBPath(''); setBLicense('CC0'); setBUsedIn(''); setBMemo(''); setShowBgmForm(true); };
  const openBgmEdit = (b: BgmItem) => { setEditBgmId(b.id); setBFileName(b.fileName); setBPath(b.filePath); setBLicense(b.license); setBUsedIn(b.usedIn.join('、')); setBMemo(b.memo); setShowBgmForm(true); };

  const submitBgm = () => {
    if (!bFileName.trim()) return;
    const item: BgmItem = { id: editBgmId ?? Date.now().toString(), fileName: bFileName, filePath: bPath, license: bLicense, usedIn: bUsedIn.split(/[,、]/).map(s => s.trim()).filter(Boolean), memo: bMemo };
    saveBgms(editBgmId ? bgms.map(b => b.id === editBgmId ? item : b) : [item, ...bgms]);
    setShowBgmForm(false);
  };

  const addCmd = () => {
    if (!newCmdLabel.trim() || !newCmdText.trim()) return;
    saveFf([...ffcmds, { id: Date.now().toString(), label: newCmdLabel, command: newCmdText }]);
    setNewCmdLabel(''); setNewCmdText(''); setShowCmdForm(false);
  };

  return (
    <div className="space-y-6">
      {/* BGM素材 */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-800">BGM素材</h3>
          <button onClick={openBgmAdd} className="bg-emerald-600 text-white text-xs px-3 py-1.5 rounded-xl hover:bg-emerald-700 transition-colors">＋ 追加</button>
        </div>

        {showBgmForm && (
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-emerald-200 space-y-3">
            <input value={bFileName} onChange={e => setBFileName(e.target.value)} placeholder="ファイル名（必須）"
              className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300" />
            <input value={bPath} onChange={e => setBPath(e.target.value)} placeholder="ファイルパス（例：C:\Users\kurak\Downloads\bgm\...）"
              className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300" />
            <div className="grid grid-cols-2 gap-3">
              <select value={bLicense} onChange={e => setBLicense(e.target.value as License)}
                className="border border-gray-200 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300">
                <option>CC0</option><option>CC BY</option><option>CC BY-SA</option><option>その他</option>
              </select>
              <input value={bUsedIn} onChange={e => setBUsedIn(e.target.value)} placeholder="使用動画（カンマ区切り）"
                className="border border-gray-200 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300" />
            </div>
            <input value={bMemo} onChange={e => setBMemo(e.target.value)} placeholder="メモ（任意）"
              className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300" />
            <div className="flex gap-2">
              <button onClick={submitBgm} disabled={!bFileName.trim()} className="flex-1 bg-emerald-600 text-white rounded-xl py-2 text-sm font-medium hover:bg-emerald-700 disabled:opacity-50 transition-colors">{editBgmId ? '更新' : '追加'}</button>
              <button onClick={() => setShowBgmForm(false)} className="px-4 py-2 rounded-xl text-sm text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors">キャンセル</button>
            </div>
          </div>
        )}

        {bgms.length === 0 ? (
          <div className="text-center text-sm text-gray-400 py-8 bg-white rounded-2xl border border-gray-100">BGM素材がまだありません</div>
        ) : bgms.map(b => (
          <div key={b.id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800">{b.fileName}</p>
                {b.filePath && <p className="text-xs text-gray-400 mt-0.5 truncate font-mono">{b.filePath}</p>}
                <div className="flex gap-2 mt-1.5 flex-wrap">
                  <span className="text-[10px] bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">{b.license}</span>
                  {b.usedIn.map(u => <span key={u} className="text-[10px] bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">{u}</span>)}
                </div>
                {b.memo && <p className="text-xs text-gray-400 mt-1">{b.memo}</p>}
              </div>
              <div className="flex gap-2 shrink-0">
                <button onClick={() => openBgmEdit(b)} className="text-xs text-gray-400 hover:text-gray-600">編集</button>
                <button onClick={() => { if (confirm('削除しますか？')) saveBgms(bgms.filter(x => x.id !== b.id)); }} className="text-xs text-gray-400 hover:text-red-400">削除</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* FFmpegコマンドメモ */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-800">FFmpegコマンドメモ</h3>
          <button onClick={() => setShowCmdForm(!showCmdForm)} className="bg-gray-700 text-white text-xs px-3 py-1.5 rounded-xl hover:bg-gray-800 transition-colors">＋ 追加</button>
        </div>

        {showCmdForm && (
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-200 space-y-3">
            <input value={newCmdLabel} onChange={e => setNewCmdLabel(e.target.value)} placeholder="ラベル（例：BGMミキシング）"
              className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300" />
            <textarea value={newCmdText} onChange={e => setNewCmdText(e.target.value)} placeholder="ffmpeg コマンド" rows={3}
              className="w-full border border-gray-200 rounded-xl p-2.5 text-xs font-mono resize-none focus:outline-none focus:ring-2 focus:ring-emerald-300" />
            <div className="flex gap-2">
              <button onClick={addCmd} disabled={!newCmdLabel.trim() || !newCmdText.trim()} className="flex-1 bg-gray-700 text-white rounded-xl py-2 text-sm font-medium hover:bg-gray-800 disabled:opacity-50 transition-colors">追加</button>
              <button onClick={() => setShowCmdForm(false)} className="px-4 py-2 rounded-xl text-sm text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors">キャンセル</button>
            </div>
          </div>
        )}

        <div className="space-y-2">
          {ffcmds.map(cmd => (
            <div key={cmd.id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-gray-700">{cmd.label}</span>
                <div className="flex gap-2 items-center">
                  <CopyBtn text={cmd.command} />
                  <button onClick={() => { if (confirm('削除しますか？')) saveFf(ffcmds.filter(x => x.id !== cmd.id)); }} className="text-xs text-gray-300 hover:text-red-400">×</button>
                </div>
              </div>
              <p className="text-[11px] font-mono text-gray-500 bg-gray-50 rounded-lg p-2 leading-relaxed break-all">{cmd.command}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
