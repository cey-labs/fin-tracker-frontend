import { cn } from '../../lib/cn';
import { useUiStore } from '../../stores/uiStore';

export function ToastHost() {
  const toast = useUiStore((s) => s.toast);
  if (!toast) return null;

  const isError = toast.tone === 'error';
  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={cn(
        'fixed bottom-6 left-1/2 -translate-x-1/2 z-[70] w-max max-w-[calc(100vw-2rem)] text-white text-[13px] font-medium px-5 py-2.5 rounded-modal shadow-modal animate-fade-up',
        isError ? 'bg-danger' : 'bg-ink'
      )}
    >
      {toast.message}
    </div>
  );
}
