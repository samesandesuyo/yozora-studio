export type Category = 'indoor' | 'outdoor' | 'shopping' | 'travel';
export type EnergyLevel = 'low' | 'medium' | 'high';
export type CostTier = 'free' | 'low' | 'medium' | 'high';
export type WeatherPref = 'sunny' | 'rainy' | 'any';

export interface Activity {
  id: string;
  name: string;
  description: string;
  category: Category;
  energyLevel: EnergyLevel;
  costTier: CostTier;
  weather: WeatherPref;
  emoji: string;
}

export const CATEGORY_LABELS: Record<Category, string> = {
  indoor: 'インドア',
  outdoor: 'アウトドア',
  shopping: 'ショッピング',
  travel: '旅行',
};

export const CATEGORY_EMOJIS: Record<Category, string> = {
  indoor: '🏠',
  outdoor: '🌳',
  shopping: '🛍️',
  travel: '✈️',
};

export const COST_LABELS: Record<CostTier, string> = {
  free: '無料',
  low: '〜¥1,000',
  medium: '〜¥5,000',
  high: '¥5,000〜',
};

export const ACTIVITIES: Activity[] = [
  // Indoor / Low energy
  { id: 'reading', name: '読書', description: '好きな本や漫画でゆったり過ごす', category: 'indoor', energyLevel: 'low', costTier: 'free', weather: 'any', emoji: '📚' },
  { id: 'movie_home', name: '映画・ドラマ鑑賞', description: '気になっていた作品をイッキ見', category: 'indoor', energyLevel: 'low', costTier: 'low', weather: 'any', emoji: '🎬' },
  { id: 'bath', name: 'ゆっくり入浴', description: '入浴剤を使って長めのバスタイム', category: 'indoor', energyLevel: 'low', costTier: 'free', weather: 'any', emoji: '🛁' },
  { id: 'yoga', name: 'ヨガ・ストレッチ', description: '自宅で体をほぐしてリフレッシュ', category: 'indoor', energyLevel: 'low', costTier: 'free', weather: 'any', emoji: '🧘' },
  { id: 'cooking', name: '料理・お菓子作り', description: '時間をかけてじっくり料理する', category: 'indoor', energyLevel: 'low', costTier: 'low', weather: 'any', emoji: '🍳' },
  { id: 'drawing', name: 'お絵描き・イラスト', description: '好きなものを自由に描く創作時間', category: 'indoor', energyLevel: 'low', costTier: 'free', weather: 'any', emoji: '🎨' },
  { id: 'music_listen', name: '音楽鑑賞', description: 'お気に入りの音楽をじっくり聴く', category: 'indoor', energyLevel: 'low', costTier: 'free', weather: 'any', emoji: '🎵' },
  { id: 'meditation', name: '瞑想・マインドフルネス', description: '静かに心を落ち着かせる時間', category: 'indoor', energyLevel: 'low', costTier: 'free', weather: 'any', emoji: '🌙' },
  { id: 'journaling', name: '日記・手帳タイム', description: '思いを書き出して気持ちを整理', category: 'indoor', energyLevel: 'low', costTier: 'free', weather: 'any', emoji: '✏️' },
  // Indoor / Medium energy
  { id: 'gaming', name: 'ゲーム', description: '気になっていたゲームをプレイ', category: 'indoor', energyLevel: 'medium', costTier: 'free', weather: 'any', emoji: '🎮' },
  { id: 'workout', name: '宅トレ・筋トレ', description: '自宅でできる有酸素・筋力トレーニング', category: 'indoor', energyLevel: 'medium', costTier: 'free', weather: 'any', emoji: '💪' },
  { id: 'instrument', name: '楽器の練習', description: 'ギター・ピアノなど好きな楽器を弾く', category: 'indoor', energyLevel: 'medium', costTier: 'free', weather: 'any', emoji: '🎸' },
  { id: 'cleanup', name: '部屋の片付け・断捨離', description: 'スッキリした空間で気持ちもリフレッシュ', category: 'indoor', energyLevel: 'medium', costTier: 'free', weather: 'any', emoji: '🧹' },
  { id: 'diy', name: 'DIY・ハンドメイド', description: 'モノづくりで創造力を発揮', category: 'indoor', energyLevel: 'medium', costTier: 'medium', weather: 'any', emoji: '🔨' },
  // Outdoor / Low energy
  { id: 'walk', name: '散歩・ウォーキング', description: 'のんびり近所を歩いてリフレッシュ', category: 'outdoor', energyLevel: 'low', costTier: 'free', weather: 'sunny', emoji: '🚶' },
  { id: 'cafe', name: 'カフェでのんびり', description: 'お気に入りカフェでコーヒーと読書', category: 'outdoor', energyLevel: 'low', costTier: 'low', weather: 'any', emoji: '☕' },
  { id: 'library', name: '図書館', description: '静かな空間で本に囲まれて過ごす', category: 'outdoor', energyLevel: 'low', costTier: 'free', weather: 'rainy', emoji: '📖' },
  { id: 'park', name: '公園でのんびり', description: '緑の中でゆっくりピクニック気分', category: 'outdoor', energyLevel: 'low', costTier: 'free', weather: 'sunny', emoji: '🌳' },
  { id: 'botanical', name: '植物園・庭園', description: '季節の花や緑を楽しむ', category: 'outdoor', energyLevel: 'low', costTier: 'low', weather: 'sunny', emoji: '🌸' },
  // Outdoor / Medium energy
  { id: 'cycling', name: 'サイクリング', description: '自転車で知らない道を探索', category: 'outdoor', energyLevel: 'medium', costTier: 'free', weather: 'sunny', emoji: '🚴' },
  { id: 'sightseeing', name: '観光・街歩き', description: '気になるエリアをぶらぶら探索', category: 'outdoor', energyLevel: 'medium', costTier: 'low', weather: 'sunny', emoji: '🗺️' },
  { id: 'museum', name: '博物館・美術館', description: 'アートや歴史を学びながら楽しむ', category: 'outdoor', energyLevel: 'medium', costTier: 'medium', weather: 'rainy', emoji: '🏛️' },
  { id: 'movie_theater', name: '映画館', description: '大画面で映画を楽しむ', category: 'outdoor', energyLevel: 'low', costTier: 'medium', weather: 'rainy', emoji: '🎭' },
  { id: 'aquarium', name: '水族館・動物園', description: '生き物に癒されるのんびりデー', category: 'outdoor', energyLevel: 'medium', costTier: 'medium', weather: 'any', emoji: '🐠' },
  // Outdoor / High energy
  { id: 'hiking', name: 'ハイキング・登山', description: '自然の中を歩いて達成感を得る', category: 'outdoor', energyLevel: 'high', costTier: 'low', weather: 'sunny', emoji: '⛰️' },
  { id: 'sports', name: 'スポーツ', description: '体を思い切り動かしてスッキリ', category: 'outdoor', energyLevel: 'high', costTier: 'low', weather: 'sunny', emoji: '⚽' },
  { id: 'swimming', name: 'プール・水泳', description: '水の中で全身運動', category: 'outdoor', energyLevel: 'high', costTier: 'medium', weather: 'any', emoji: '🏊' },
  // Shopping
  { id: 'grocery', name: 'こだわり食材探し', description: '特別な食材を探してデパ地下めぐり', category: 'shopping', energyLevel: 'low', costTier: 'medium', weather: 'any', emoji: '🛒' },
  { id: 'window_shop', name: 'ウィンドウショッピング', description: 'お金を使わずショップを眺めて楽しむ', category: 'shopping', energyLevel: 'low', costTier: 'free', weather: 'any', emoji: '🏪' },
  { id: 'fashion', name: 'ファッションショッピング', description: '気になる服やアクセサリーを探す', category: 'shopping', energyLevel: 'medium', costTier: 'high', weather: 'any', emoji: '👗' },
  { id: 'book_shop', name: '本屋さん巡り', description: '気になる本を探してゆっくり本屋めぐり', category: 'shopping', energyLevel: 'low', costTier: 'medium', weather: 'rainy', emoji: '📕' },
  { id: 'antique', name: 'アンティーク・古着', description: '一点物との出会いを楽しむ', category: 'shopping', energyLevel: 'medium', costTier: 'medium', weather: 'any', emoji: '🎭' },
  // Travel
  { id: 'hot_spring', name: '日帰り温泉・銭湯', description: 'ゆっくり温泉に浸かって体を癒す', category: 'travel', energyLevel: 'low', costTier: 'medium', weather: 'any', emoji: '♨️' },
  { id: 'day_trip', name: '近場の日帰り旅行', description: '電車で1〜2時間圏内の場所を探訪', category: 'travel', energyLevel: 'medium', costTier: 'medium', weather: 'sunny', emoji: '🚃' },
  { id: 'theme_park', name: 'テーマパーク', description: '非日常の空間でテンションUP', category: 'travel', energyLevel: 'high', costTier: 'high', weather: 'sunny', emoji: '🎡' },
  { id: 'drive', name: 'ドライブ', description: '好きな音楽をかけながらドライブ', category: 'travel', energyLevel: 'low', costTier: 'low', weather: 'sunny', emoji: '🚗' },
  { id: 'camping', name: 'キャンプ・グランピング', description: '自然の中で非日常体験', category: 'travel', energyLevel: 'high', costTier: 'high', weather: 'sunny', emoji: '⛺' },
];

export function filterActivities(
  energyValue: number, // 1-5
  budget: CostTier | 'all',
  categories: Set<Category> | null,
  isRainy: boolean | null, // null = unknown/any
): Activity[] {
  // Map energy slider to level
  const energyLevel: EnergyLevel = energyValue <= 2 ? 'low' : energyValue === 3 ? 'medium' : 'high';

  const costOrder: CostTier[] = ['free', 'low', 'medium', 'high'];

  return ACTIVITIES.filter((a) => {
    // Energy: show activities at or below current energy level
    const aEnergyIdx = ['low', 'medium', 'high'].indexOf(a.energyLevel);
    const targetEnergyIdx = ['low', 'medium', 'high'].indexOf(energyLevel);
    if (aEnergyIdx > targetEnergyIdx) return false;

    // Budget: show activities at or below budget
    if (budget !== 'all') {
      const aCostIdx = costOrder.indexOf(a.costTier);
      const budgetIdx = costOrder.indexOf(budget);
      if (aCostIdx > budgetIdx) return false;
    }

    // Category filter
    if (categories && categories.size > 0 && !categories.has(a.category)) return false;

    // Weather: rainy day → exclude sunny-only activities
    if (isRainy === true && a.weather === 'sunny') return false;

    return true;
  });
}
