import { useEffect, useRef, useState } from 'react';

const NOTIFY_HOURS = [9, 11, 13, 15, 17, 19, 21, 23];
const STORAGE_KEY = 'threads_notify_enabled';
const LAST_NOTIFIED_KEY = 'threads_last_notified';

export function useNotificationScheduler() {
  const [enabled, setEnabled] = useState(() => localStorage.getItem(STORAGE_KEY) === 'true');
  const [permission, setPermission] = useState<NotificationPermission>(Notification.permission);
  const timerRef = useRef<number | null>(null);

  const requestPermission = async () => {
    const result = await Notification.requestPermission();
    setPermission(result);
    return result;
  };

  const toggle = async () => {
    if (!enabled) {
      const perm = permission === 'granted' ? 'granted' : await requestPermission();
      if (perm !== 'granted') return;
      localStorage.setItem(STORAGE_KEY, 'true');
      setEnabled(true);
    } else {
      localStorage.setItem(STORAGE_KEY, 'false');
      setEnabled(false);
    }
  };

  useEffect(() => {
    if (!enabled) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    const check = () => {
      const now = new Date();
      const h = now.getHours();
      const m = now.getMinutes();

      if (!NOTIFY_HOURS.includes(h) || m !== 0) return;

      const key = `${now.toDateString()}-${h}`;
      if (localStorage.getItem(LAST_NOTIFIED_KEY) === key) return;

      localStorage.setItem(LAST_NOTIFIED_KEY, key);
      new Notification('よぞらスタジオ', {
        body: 'Threadsに投稿する時間です！今日のトレンドをチェックしてみて。',
        icon: '/vite.svg',
        tag: 'threads-reminder',
      });
    };

    check(); // 即時チェック（起動直後にちょうど時刻だった場合）
    timerRef.current = window.setInterval(check, 60 * 1000); // 1分ごとにチェック

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [enabled]);

  return { enabled, toggle, permission };
}
