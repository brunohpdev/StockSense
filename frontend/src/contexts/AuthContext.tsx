import {
  createContext,
  useContext,
  useEffect,
  useState
} from 'react';

import type { ReactNode } from 'react';
import { api } from '../services/api';
import type { LoginResponse, User } from '../types';

interface Session {
  token: string;
  user: User;
  expiresAt: number;
}

interface AuthValue {
  user: User | null;
  token: string;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({
  children
}: {
  children: ReactNode;
}) {
  const [session, setSession] = useState<Session | null>(null);

  async function login(email: string, password: string) {
    const response = await api<LoginResponse>('/auth/login', {
      method: 'POST',
      body: { email, password }
    });

    setSession({
      token: response.token,
      user: response.user,
      expiresAt: Date.now() + response.expiresIn * 1000
    });
  }

  function logout() {
    setSession(null);
  }

  useEffect(() => {
    if (!session) return;

    const timer = window.setTimeout(
      () => setSession(null),
      Math.max(0, session.expiresAt - Date.now())
    );

    const onUnauthorized = (event: Event) => {
      if (
        (event as CustomEvent<string>).detail === session.token
      ) {
        setSession(null);
      }
    };

    window.addEventListener(
      'stocksense:unauthorized',
      onUnauthorized
    );

    return () => {
      clearTimeout(timer);

      window.removeEventListener(
        'stocksense:unauthorized',
        onUnauthorized
      );
    };
  }, [session]);

  return (
    <AuthContext.Provider
      value={{
        user: session?.user ?? null,
        token: session?.token ?? '',
        login,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('AuthProvider ausente');
  }

  return context;
}