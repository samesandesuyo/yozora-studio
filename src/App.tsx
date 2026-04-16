import { useState } from 'react';
import { useAuth } from './hooks/useAuth';
import { useSavedThemes } from './hooks/useSavedThemes';
import { AuthButton } from './components/AuthButton';
import { ThreadsGenerator } from './components/ThreadsGenerator';
import { YoutubeMetaGenerator } from './components/YoutubeMetaGenerator';
import { RecordingScheduler } from './components/RecordingScheduler';
import { HolidayScheduler } from './components/HolidayScheduler';
import { ProductionTools } from './components/ProductionTools';
import { Toast, useToast } from './components/Toast';

type Tab = 'threads' | 'youtube' | 'recording' | 'holiday' | 'production';

const TABS: { id: Tab; label: string; icon: string; requiresAuth: boolean }[] = [
  { id: 'threads',    label: 'Threads投稿',    icon: '✍️',  requiresAuth: false },
  { id: 'youtube',    label: 'YouTubeメタ',    icon: '🎬',  requiresAuth: false },
  { id: 'recording',  label: '収録スケジュール', icon: '🎙️', requiresAuth: true },
  { id: 'holiday',    label: '休日管理',        icon: '🌿',  requiresAuth: true },
  { id: 'production', label: '制作ツール',      icon: '🛠️',  requiresAuth: false },
];

export default function App() {
  const { isAuthenticated, token, isLoading: authLoading, signIn, signOut } = useAuth();
  const { toast, showToast, closeToast } = useToast();
  const savedThemes = useSavedThemes();
  const [activeTab, setActiveTab] = useState<Tab>('threads');

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 shadow-sm sticky top-0 z-30">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🌙</span>
            <div>
              <h1 className="text-lg font-bold text-gray-900 leading-tight">よぞらスタジオ</h1>
              <p className="text-xs text-gray-400">コンテンツ管理 & スケジューラー</p>
            </div>
          </div>
          <AuthButton
            isAuthenticated={isAuthenticated}
            isLoading={authLoading}
            onSignIn={signIn}
            onSignOut={signOut}
          />
        </div>
      </header>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-100 sticky top-[65px] z-20">
        <div className="max-w-3xl mx-auto px-4">
          <nav className="flex overflow-x-auto">
            {TABS.map((tab) => {
              const disabled = tab.requiresAuth && !isAuthenticated;
              return (
                <button
                  key={tab.id}
                  onClick={() => !disabled && setActiveTab(tab.id)}
                  disabled={disabled}
                  className={`flex items-center gap-1.5 px-4 py-3.5 text-sm font-medium whitespace-nowrap border-b-2 transition-colors
                    ${activeTab === tab.id
                      ? 'border-emerald-500 text-emerald-700'
                      : disabled
                      ? 'border-transparent text-gray-300 cursor-not-allowed'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-200'
                    }`}
                >
                  <span>{tab.icon}</span>
                  <span>{tab.label}</span>
                  {disabled && <span className="text-xs text-gray-300">🔒</span>}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Content */}
      <main className="max-w-3xl mx-auto px-4 py-6">
        {activeTab === 'threads' && <ThreadsGenerator />}
        {activeTab === 'youtube' && <YoutubeMetaGenerator savedThemes={savedThemes} />}
        {activeTab === 'recording' && (
          <RecordingScheduler
            token={token}
            isAuthenticated={isAuthenticated}
            showToast={showToast}
            savedThemes={savedThemes}
          />
        )}
        {activeTab === 'holiday' && (
          <HolidayScheduler
            token={token}
            isAuthenticated={isAuthenticated}
            showToast={showToast}
          />
        )}
        {activeTab === 'production' && <ProductionTools />}
      </main>

      {/* Toast */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={closeToast} />}
    </div>
  );
}
