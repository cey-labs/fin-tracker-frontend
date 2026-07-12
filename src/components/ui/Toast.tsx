import { useUiStore } from '../../stores/uiStore';

export function ToastHost() {
  const toast = useUiStore((s) => s.toast);
  if (!toast) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[70] bg-ink text-white text-[13px] font-medium px-5 py-2.5 rounded-full shadow-modal animate-fade-up">
      {toast}
    </div>
  );
}
