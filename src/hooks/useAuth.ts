import { useState, useEffect } from 'react';

const SCOPES = 'https://www.googleapis.com/auth/calendar';
const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const TOKEN_KEY = 'google_access_token';
const TOKEN_EXPIRY_KEY = 'google_token_expiry';

declare global {
  interface Window {
    google: {
      accounts: {
        oauth2: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (response: { access_token: string; expires_in: number; error?: string }) => void;
          }) => { requestAccessToken: () => void };
        };
      };
    };
  }
}

export function useAuth() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const savedToken = localStorage.getItem(TOKEN_KEY);
    const expiry = localStorage.getItem(TOKEN_EXPIRY_KEY);
    if (savedToken && expiry && Date.now() < parseInt(expiry)) {
      setToken(savedToken);
      setIsAuthenticated(true);
    }
  }, []);

  const signIn = () => {
    if (!window.google) {
      alert('Google APIが読み込まれていません。ページを再読み込みしてください。');
      return;
    }
    setIsLoading(true);
    const tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: CLIENT_ID,
      scope: SCOPES,
      callback: (response) => {
        setIsLoading(false);
        if (response.error) {
          console.error('Auth error:', response.error);
          return;
        }
        const expiry = Date.now() + response.expires_in * 1000;
        localStorage.setItem(TOKEN_KEY, response.access_token);
        localStorage.setItem(TOKEN_EXPIRY_KEY, expiry.toString());
        setToken(response.access_token);
        setIsAuthenticated(true);
      },
    });
    tokenClient.requestAccessToken();
  };

  const signOut = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(TOKEN_EXPIRY_KEY);
    setToken(null);
    setIsAuthenticated(false);
  };

  return { isAuthenticated, token, isLoading, signIn, signOut };
}
