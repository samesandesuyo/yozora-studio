import { useState, useCallback } from 'react';

export interface WeatherInfo {
  dateStr: string;
  weatherCode: number;
  isRainy: boolean;
  isSunny: boolean;
  description: string;
  emoji: string;
}

// WMO Weather codes → description
function interpretWeatherCode(code: number): { description: string; emoji: string; isRainy: boolean; isSunny: boolean } {
  if (code === 0) return { description: '快晴', emoji: '☀️', isRainy: false, isSunny: true };
  if (code <= 2) return { description: '晴れ時々曇り', emoji: '⛅', isRainy: false, isSunny: true };
  if (code === 3) return { description: '曇り', emoji: '☁️', isRainy: false, isSunny: false };
  if (code <= 49) return { description: '霧', emoji: '🌫️', isRainy: false, isSunny: false };
  if (code <= 59) return { description: '霧雨', emoji: '🌦️', isRainy: true, isSunny: false };
  if (code <= 69) return { description: '雨', emoji: '🌧️', isRainy: true, isSunny: false };
  if (code <= 79) return { description: '雪', emoji: '❄️', isRainy: true, isSunny: false };
  if (code <= 84) return { description: 'にわか雨', emoji: '🌦️', isRainy: true, isSunny: false };
  if (code <= 99) return { description: '雷雨', emoji: '⛈️', isRainy: true, isSunny: false };
  return { description: '不明', emoji: '🌡️', isRainy: false, isSunny: false };
}

export function useWeather() {
  const [weatherMap, setWeatherMap] = useState<Map<string, WeatherInfo>>(new Map());
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchWeather = useCallback(async (latitude: number, longitude: number, days = 14) => {
    setIsLoading(true);
    setError(null);
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=weathercode&timezone=Asia%2FTokyo&forecast_days=${days}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('天気予報の取得に失敗しました');
      const data = await res.json();

      const map = new Map<string, WeatherInfo>();
      const dates: string[] = data.daily.time;
      const codes: number[] = data.daily.weathercode;

      dates.forEach((dateStr, i) => {
        const code = codes[i];
        const { description, emoji, isRainy, isSunny } = interpretWeatherCode(code);
        map.set(dateStr, { dateStr, weatherCode: code, isRainy, isSunny, description, emoji });
      });

      setWeatherMap(map);
    } catch (e) {
      setError(e instanceof Error ? e.message : '天気取得エラー');
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { weatherMap, fetchWeather, isLoading, error };
}
