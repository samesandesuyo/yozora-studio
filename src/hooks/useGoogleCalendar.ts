import { useState, useCallback } from 'react';

interface CalendarEvent {
  id: string;
  summary: string;
  start: { date?: string; dateTime?: string };
  end: { date?: string; dateTime?: string };
  htmlLink?: string;
}

export function useGoogleCalendar(token: string | null) {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const authHeaders = {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  };

  const fetchEvents = useCallback(async (days = 28) => {
    if (!token) return;
    setIsLoading(true);
    setError(null);
    try {
      const now = new Date();
      const future = new Date();
      future.setDate(future.getDate() + days);
      const url = new URL('https://www.googleapis.com/calendar/v3/calendars/primary/events');
      url.searchParams.set('timeMin', now.toISOString());
      url.searchParams.set('timeMax', future.toISOString());
      url.searchParams.set('singleEvents', 'true');
      url.searchParams.set('orderBy', 'startTime');
      url.searchParams.set('maxResults', '200');

      const res = await fetch(url.toString(), { headers: authHeaders });
      if (!res.ok) throw new Error(`Calendar API Error: ${res.status}`);
      const data = await res.json();
      setEvents(data.items || []);
      return data.items || [];
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'カレンダーの取得に失敗しました';
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  const createEvent = async (event: {
    summary: string;
    description?: string;
    start: { dateTime?: string; date?: string; timeZone?: string };
    end: { dateTime?: string; date?: string; timeZone?: string };
    reminders?: { useDefault: boolean; overrides?: { method: string; minutes: number }[] };
  }) => {
    if (!token) throw new Error('未認証です');
    const res = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify(event),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error?.message || 'イベント作成に失敗しました');
    }
    return await res.json();
  };

  return { events, isLoading, error, fetchEvents, createEvent };
}
