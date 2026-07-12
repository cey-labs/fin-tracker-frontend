import { create } from 'zustand';

const PRIVACY_KEY = 'fin_tracker_privacy_mode';

interface UiState {
  privacyMode: boolean;
  togglePrivacy: () => void;
  newRecordOpen: boolean;
  openNewRecord: () => void;
  closeNewRecord: () => void;
  toast: string | null;
  showToast: (message: string) => void;
  clearToast: () => void;
}

let toastTimer: ReturnType<typeof setTimeout> | undefined;

export const useUiStore = create<UiState>((set) => ({
  privacyMode: localStorage.getItem(PRIVACY_KEY) === 'true',
  togglePrivacy: () =>
    set((s) => {
      localStorage.setItem(PRIVACY_KEY, String(!s.privacyMode));
      return { privacyMode: !s.privacyMode };
    }),

  newRecordOpen: false,
  openNewRecord: () => set({ newRecordOpen: true }),
  closeNewRecord: () => set({ newRecordOpen: false }),

  toast: null,
  showToast: (message) => {
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => set({ toast: null }), 2500);
    set({ toast: message });
  },
  clearToast: () => {
    clearTimeout(toastTimer);
    set({ toast: null });
  },
}));
