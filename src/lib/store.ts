import { create } from 'zustand';

type Profile = 'admin' | 'user' | 'driver' | null;

interface AppStore {
  profile: Profile;
  setProfile: (p: Profile) => void;
}

export const useAppStore = create<AppStore>((set) => ({
  profile: null,
  setProfile: (profile) => set({ profile }),
}));
