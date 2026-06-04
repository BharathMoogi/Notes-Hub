import { create } from 'zustand';

interface UserInfo {
  email: string;
  uid: string;
  displayName: string | null;
  college?: string;
  year?: string;
  city?: string;
}

interface AuthState {
  user: UserInfo | null;
  loading: boolean;
  setUser: (user: UserInfo | null) => void;
  setLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: true,
  setUser: (user) => set({ user, loading: false }),
  setLoading: (loading) => set({ loading }),
}));
