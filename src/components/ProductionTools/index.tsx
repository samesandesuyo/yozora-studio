import { useState } from 'react';
import { NetaStock } from './NetaStock';
import { ScriptGenerator } from './ScriptGenerator';
import { MaterialLibrary } from './MaterialLibrary';
import { ThumbnailPreview } from './ThumbnailPreview';
import { PublishChecklist } from './PublishChecklist';

type SubTab = 'neta' | 'script' | 'material' | 'thumbnail' | 'checklist';

const SUB_TABS: { id: SubTab; label: string; icon: string }[] = [
  { id: 'neta',      label: 'ネタストック',   icon: '💡' },
  { id: 'script',    label: '台本生成',       icon: '📝' },
  { id: 'material',  label: '素材ライブラリ', icon: '🎵' },
  { id: 'thumbnail', label: 'サムネ確認',     icon: '🖼️' },
  { id: 'checklist', label: 'チェックリスト', icon: '✅' },
];

export function ProductionTools() {
  const [sub, setSub] = useState<SubTab>('neta');

  return (
    <div className="space-y-4">
      {/* サブタブ */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="flex overflow-x-auto">
          {SUB_TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setSub(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-3 text-xs font-medium whitespace-nowrap border-b-2 transition-colors flex-1 justify-center
                ${sub === tab.id
                  ? 'border-emerald-500 text-emerald-700 bg-emerald-50/50'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* コンテンツ */}
      {sub === 'neta'      && <NetaStock />}
      {sub === 'script'    && <ScriptGenerator />}
      {sub === 'material'  && <MaterialLibrary />}
      {sub === 'thumbnail' && <ThumbnailPreview />}
      {sub === 'checklist' && <PublishChecklist />}
    </div>
  );
}
