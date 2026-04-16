import { useState, useCallback } from 'react';

export interface SavedTheme {
  id: string;
  title: string;
  content: string; // 動画内容メモ
  savedAt: string;
}

const KEY = 'yozora_saved_themes';

function load(): SavedTheme[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]');
  } catch {
    return [];
  }
}

function save(themes: SavedTheme[]) {
  localStorage.setItem(KEY, JSON.stringify(themes));
}

export function useSavedThemes() {
  const [themes, setThemes] = useState<SavedTheme[]>(load);

  const addTheme = useCallback((title: string, content: string) => {
    const next: SavedTheme = {
      id: Date.now().toString(),
      title,
      content,
      savedAt: new Date().toLocaleDateString('ja-JP'),
    };
    setThemes(prev => {
      const updated = [next, ...prev.filter(t => t.title !== title)];
      save(updated);
      return updated;
    });
  }, []);

  const removeTheme = useCallback((id: string) => {
    setThemes(prev => {
      const updated = prev.filter(t => t.id !== id);
      save(updated);
      return updated;
    });
  }, []);

  const isSaved = useCallback((title: string) => {
    return themes.some(t => t.title === title);
  }, [themes]);

  return { themes, addTheme, removeTheme, isSaved };
}
