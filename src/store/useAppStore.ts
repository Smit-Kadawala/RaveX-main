import { create } from 'zustand';

export type GrowlType = 'success' | 'error' | 'info';

export interface GrowlMessage {
  id: string;
  message: string;
  type: GrowlType;
}

export interface OnboardingData {
  profile_setup?: {
    username: string;
    display_name: string;
    bio: string;
    avatar_uri?: string;
    dob?: string;
    gender_pronouns?: string;
    location?: string;
    vibes: string[];
    is_public: boolean;
  };
  frequencies?: {
    selected_items: string[];
    custom_genres?: string[];
    custom_artists?: string[];
    custom_festivals?: string[];
  };
  event_mode?: {
    selected_mode: string;
    custom_mode?: string;
  };
  energy_dials?: {
    energy_level: number;
    scene_familiarity: number;
    crowd_size: number;
  };
  must_haves?: {
    selected_tags: string[];
  };
  crew_role?: {
    selected_role: string;
  };
}

interface AppState {
  isInitialized: boolean;
  setInitialized: (value: boolean) => void;
  userId: string | null;
  setUserId: (id: string) => void;
  onboardingData: OnboardingData;
  updateOnboardingData: (data: Partial<OnboardingData>) => void;
  resetOnboardingData: () => void;
  growls: GrowlMessage[];
  showGrowl: (message: string, type?: GrowlType) => void;
  removeGrowl: (id: string) => void;
}

const initialOnboardingData: OnboardingData = {};

export const useAppStore = create<AppState>(set => ({
  isInitialized: false,
  setInitialized: value => set({ isInitialized: value }),
  userId: null,
  setUserId: id => set({ userId: id }),
  onboardingData: initialOnboardingData,
  updateOnboardingData: data =>
    set(state => ({
      onboardingData: { ...state.onboardingData, ...data },
    })),
  resetOnboardingData: () => set({ onboardingData: initialOnboardingData }),
  growls: [],
  showGrowl: (message, type = 'info') =>
    set(state => ({
      growls: [
        ...state.growls,
        { id: Math.random().toString(36).substring(2, 9), message, type },
      ],
    })),
  removeGrowl: id =>
    set(state => ({
      growls: state.growls.filter(g => g.id !== id),
    })),
}));
