import { useState } from 'react';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const ENDPOINT = `/gemini/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`;

// 503/429 のときは最大3回リトライ（指数バックオフ）
const RETRYABLE = new Set([429, 500, 503]);

async function fetchWithRetry(prompt: string, maxRetries = 3): Promise<string> {
  let lastError: Error = new Error('unknown');

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    if (attempt > 0) {
      // 1回目: 3秒, 2回目: 6秒, 3回目: 12秒
      await new Promise(r => setTimeout(r, 3000 * Math.pow(2, attempt - 1)));
    }

    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.9, maxOutputTokens: 8192 },
      }),
    });

    if (response.ok) {
      const data = await response.json();
      return data.candidates[0].content.parts[0].text;
    }

    lastError = new Error(`API Error: ${response.status}`);

    // リトライ対象でなければ即終了
    if (!RETRYABLE.has(response.status)) break;

    // 最後の試行でも失敗したらループを抜ける
    if (attempt === maxRetries) break;

    console.warn(`Gemini API ${response.status} → ${attempt + 1}回目リトライ中...`);
  }

  throw lastError;
}

export function useGeminiAPI() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retrying, setRetrying] = useState(false);

  const callAPI = async (prompt: string): Promise<string> => {
    setIsLoading(true);
    setError(null);
    setRetrying(false);

    // リトライ状態を遅延で表示（すぐ終われば表示しない）
    const retryTimer = setTimeout(() => setRetrying(true), 3500);

    try {
      const result = await fetchWithRetry(prompt);
      return result;
    } catch (err) {
      const msg = err instanceof Error ? err.message : '不明なエラー';
      const friendly =
        msg.includes('503') ? 'API Error: 503（Geminiサーバーが混んでいます。少し待ってから再度お試しください）' :
        msg.includes('429') ? 'API Error: 429（リクエスト上限です。1分ほど待ってから再度お試しください）' :
        msg;
      setError(friendly);
      throw err;
    } finally {
      clearTimeout(retryTimer);
      setIsLoading(false);
      setRetrying(false);
    }
  };

  return { callAPI, isLoading, error, retrying };
}
