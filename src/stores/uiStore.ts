import { create } from 'zustand';

const PRIVACY_KEY = 'fin_tracker_privacy_mode';

type ToastTone = 'info' | 'error';

/** Errors stay longer, so there is time to read them. */
const TOAST_DURATION_MS: Record<ToastTone, number> = { info: 2500, error: 6000 };

interface UiState {
  privacyMode: boolean;
  togglePrivacy: () => void;
  newRecordOpen: boolean;
  openNewRecord: () => void;
  closeNewRecord: () => void;
  toast: { message: string; tone: ToastTone } | null;
  showToast: (message: string, tone?: ToastTone) => void;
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
  showToast: (message, tone = 'info') => {
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => set({ toast: null }), TOAST_DURATION_MS[tone]);
    set({ toast: { message, tone } });
  },
  clearToast: () => {
    clearTimeout(toastTimer);
    set({ toast: null });
  },
}));
