import { create } from 'zustand';

type UiStore = {
  isGlobalLoading: boolean;
  setGlobalLoading: (isGlobalLoading: boolean) => void;
};

/** App-wide, short-lived presentation state. */
export const useUiStore = create<UiStore>(set => ({
  isGlobalLoading: false,
  setGlobalLoading: isGlobalLoading => set({ isGlobalLoading }),
}));
