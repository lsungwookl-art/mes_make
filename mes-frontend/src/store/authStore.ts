import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { LoginResponse, UserRole } from '../types';

interface AuthState {
  token: string | null;
  refreshToken: string | null;
  username: string | null;
  fullName: string | null;
  role: UserRole | null;
  lineNumber: number | null;
  isAuthenticated: boolean;
  login: (resp: LoginResponse) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      refreshToken: null,
      username: null,
      fullName: null,
      role: null,
      lineNumber: null,
      isAuthenticated: false,

      login: (resp: LoginResponse) => {
        localStorage.setItem('mes_token', resp.accessToken);
        localStorage.setItem('mes_refresh', resp.refreshToken);
        set({
          token: resp.accessToken,
          refreshToken: resp.refreshToken,
          username: resp.username,
          fullName: resp.fullName,
          role: resp.role,
          lineNumber: resp.lineNumber,
          isAuthenticated: true,
        });
      },

      logout: () => {
        localStorage.removeItem('mes_token');
        localStorage.removeItem('mes_refresh');
        set({
          token: null, refreshToken: null, username: null,
          fullName: null, role: null, lineNumber: null, isAuthenticated: false,
        });
      },
    }),
    {
      name: 'mes_auth',
      partialize: (s) => ({
        username: s.username, fullName: s.fullName,
        role: s.role, lineNumber: s.lineNumber, isAuthenticated: s.isAuthenticated,
      }),
    }
  )
);
