import { useState, useCallback } from 'react';
import type { Category, EnergyLevel } from '../utils/activityData';

export type MoodType = 'great' | 'good' | 'neutral' | 'tired' | 'bad';

export interface SatisfactionRecord {
  id: string;
  dateStr: string;          // YYYY-MM-DD
  satisfaction: number;     // 1-5
  activities: string[];     // フリーテキストのアクティビティ名
  category: Category | null;
  energyLevel: EnergyLevel | null;
  mood: MoodType;
  isRainy: boolean | null;  // 天気（記録時）
  memo: string;
  createdAt: string;        // ISO datetime
}

const STORAGE_KEY = 'yozora_satisfaction_records';

function loadRecords(): SatisfactionRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveRecords(records: SatisfactionRecord[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

export function useSatisfactionTracker() {
  const [records, setRecords] = useState<SatisfactionRecord[]>(() => loadRecords());

  const addRecord = useCallback((record: Omit<SatisfactionRecord, 'id' | 'createdAt'>) => {
    const newRecord: SatisfactionRecord = {
      ...record,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
    };
    setRecords((prev) => {
      const updated = [newRecord, ...prev];
      saveRecords(updated);
      return updated;
    });
    return newRecord;
  }, []);

  const deleteRecord = useCallback((id: string) => {
    setRecords((prev) => {
      const updated = prev.filter((r) => r.id !== id);
      saveRecords(updated);
      return updated;
    });
  }, []);

  const updateRecord = useCallback((id: string, patch: Partial<SatisfactionRecord>) => {
    setRecords((prev) => {
      const updated = prev.map((r) => r.id === id ? { ...r, ...patch } : r);
      saveRecords(updated);
      return updated;
    });
  }, []);

  return { records, addRecord, deleteRecord, updateRecord };
}

// ベスト休日パターン分析
export interface PatternInsight {
  label: string;
  emoji: string;
  avgSatisfaction: number;
  count: number;
  description: string;
}

export function analyzePatterns(records: SatisfactionRecord[]): PatternInsight[] {
  if (records.length < 2) return [];

  const insights: PatternInsight[] = [];

  // Weather pattern
  const rainyRecords = records.filter((r) => r.isRainy === true);
  const sunnyRecords = records.filter((r) => r.isRainy === false);
  if (rainyRecords.length >= 1 && sunnyRecords.length >= 1) {
    const avgRainy = rainyRecords.reduce((s, r) => s + r.satisfaction, 0) / rainyRecords.length;
    const avgSunny = sunnyRecords.reduce((s, r) => s + r.satisfaction, 0) / sunnyRecords.length;
    const best = avgSunny >= avgRainy ? { label: '晴れの日', emoji: '☀️', avg: avgSunny, count: sunnyRecords.length } : { label: '雨の日', emoji: '🌧️', avg: avgRainy, count: rainyRecords.length };
    insights.push({
      label: `天気：${best.label}`,
      emoji: best.emoji,
      avgSatisfaction: best.avg,
      count: best.count,
      description: `${best.label}の休日の平均満足度が高めです`,
    });
  }

  // Energy pattern
  const energyGroups: Record<EnergyLevel, SatisfactionRecord[]> = { low: [], medium: [], high: [] };
  for (const r of records) {
    if (r.energyLevel) energyGroups[r.energyLevel].push(r);
  }
  const energyLabels: Record<EnergyLevel, string> = { low: '低（ゆったり）', medium: '中', high: '高（アクティブ）' };
  const energyEmojis: Record<EnergyLevel, string> = { low: '😌', medium: '😊', high: '⚡' };
  const energyWithData = (Object.keys(energyGroups) as EnergyLevel[]).filter((k) => energyGroups[k].length >= 1);
  if (energyWithData.length >= 2) {
    const best = energyWithData.reduce((a, b) => {
      const avgA = energyGroups[a].reduce((s, r) => s + r.satisfaction, 0) / energyGroups[a].length;
      const avgB = energyGroups[b].reduce((s, r) => s + r.satisfaction, 0) / energyGroups[b].length;
      return avgA >= avgB ? a : b;
    });
    const bestGroup = energyGroups[best];
    const avg = bestGroup.reduce((s, r) => s + r.satisfaction, 0) / bestGroup.length;
    insights.push({
      label: `エネルギー：${energyLabels[best]}`,
      emoji: energyEmojis[best],
      avgSatisfaction: avg,
      count: bestGroup.length,
      description: `エネルギーレベルが${energyLabels[best]}のときに満足度が高い傾向`,
    });
  }

  // Category pattern
  const categoryGroups: Partial<Record<Category, SatisfactionRecord[]>> = {};
  for (const r of records) {
    if (r.category) {
      if (!categoryGroups[r.category]) categoryGroups[r.category] = [];
      categoryGroups[r.category]!.push(r);
    }
  }
  const catKeys = (Object.keys(categoryGroups) as Category[]).filter((k) => categoryGroups[k]!.length >= 1);
  if (catKeys.length >= 2) {
    const catLabels: Record<Category, string> = { indoor: 'インドア', outdoor: 'アウトドア', shopping: 'ショッピング', travel: '旅行' };
    const catEmojis: Record<Category, string> = { indoor: '🏠', outdoor: '🌳', shopping: '🛍️', travel: '✈️' };
    const best = catKeys.reduce((a, b) => {
      const avgA = categoryGroups[a]!.reduce((s, r) => s + r.satisfaction, 0) / categoryGroups[a]!.length;
      const avgB = categoryGroups[b]!.reduce((s, r) => s + r.satisfaction, 0) / categoryGroups[b]!.length;
      return avgA >= avgB ? a : b;
    });
    const bestGroup = categoryGroups[best]!;
    const avg = bestGroup.reduce((s, r) => s + r.satisfaction, 0) / bestGroup.length;
    insights.push({
      label: `活動：${catLabels[best]}`,
      emoji: catEmojis[best],
      avgSatisfaction: avg,
      count: bestGroup.length,
      description: `${catLabels[best]}系の活動で満足度が高い傾向`,
    });
  }

  // Mood pattern
  const moodGroups: Partial<Record<MoodType, SatisfactionRecord[]>> = {};
  for (const r of records) {
    if (!moodGroups[r.mood]) moodGroups[r.mood] = [];
    moodGroups[r.mood]!.push(r);
  }

  // Overall best combination
  const highSat = records.filter((r) => r.satisfaction >= 4);
  if (highSat.length >= 2) {
    const avgHigh = highSat.reduce((s, r) => s + r.satisfaction, 0) / highSat.length;
    // Find most common traits in high-sat records
    const categoryCounts: Partial<Record<Category, number>> = {};
    for (const r of highSat) {
      if (r.category) categoryCounts[r.category] = (categoryCounts[r.category] || 0) + 1;
    }
    const topCat = (Object.keys(categoryCounts) as Category[]).sort((a, b) => (categoryCounts[b] || 0) - (categoryCounts[a] || 0))[0];
    const catLabels: Record<Category, string> = { indoor: 'インドア', outdoor: 'アウトドア', shopping: 'ショッピング', travel: '旅行' };
    insights.push({
      label: 'ベスト休日パターン',
      emoji: '🏆',
      avgSatisfaction: avgHigh,
      count: highSat.length,
      description: topCat
        ? `満足度4以上の${highSat.length}件中、${catLabels[topCat]}系が最も多い`
        : `満足度の高い休日が${highSat.length}件あります`,
    });
  }

  return insights.sort((a, b) => b.avgSatisfaction - a.avgSatisfaction);
}
