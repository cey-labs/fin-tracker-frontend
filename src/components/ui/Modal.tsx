import { ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from '../../lib/cn';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidth?: string;
  children: ReactNode;
}

export function Modal({ isOpen, onClose, title, subtitle, maxWidth = 'max-w-[460px]', children }: ModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-ink/40" onClick={onClose} />
      <div
        className={cn(
          'relative bg-surface rounded-modal shadow-modal w-full max-h-[90vh] overflow-y-auto animate-pop-in',
          maxWidth
        )}
      >
        <div className="flex justify-between items-center px-5 pt-[18px]">
          <div>
            <h3 className="text-[17px] font-bold m-0">{title}</h3>
            {subtitle && <p className="text-[13px] text-muted mt-0.5 m-0">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="border-none bg-line-soft text-muted w-7 h-7 rounded-full cursor-pointer flex items-center justify-center hover:text-ink transition-colors"
          >
            <X size={14} />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}
