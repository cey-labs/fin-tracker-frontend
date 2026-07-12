import { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/cn';

export const fieldClasses =
  'w-full box-border bg-surface border-[1.5px] border-line rounded-input px-3 py-2 text-[13px] text-ink ' +
  'focus:outline-none focus:border-accent focus:ring-[3px] focus:ring-accent-soft ' +
  'disabled:bg-line-soft disabled:text-muted transition-colors';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

export function Input({ invalid, className, ...props }: InputProps) {
  return <input className={cn(fieldClasses, invalid && 'border-danger', className)} {...props} />;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  invalid?: boolean;
}

export function Select({ invalid, className, ...props }: SelectProps) {
  return (
    <select
      className={cn(
        fieldClasses,
        'appearance-none pr-8 bg-no-repeat bg-[right_10px_center]',
        "bg-[url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%2378716c' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E\")]",
        invalid && 'border-danger',
        className
      )}
      {...props}
    />
  );
}

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
}

export function Textarea({ invalid, className, ...props }: TextareaProps) {
  return <textarea className={cn(fieldClasses, invalid && 'border-danger', className)} {...props} />;
}

interface FieldProps {
  label: string;
  error?: string;
  hint?: string;
  className?: string;
  children: ReactNode;
}

export function Field({ label, error, hint, className, children }: FieldProps) {
  return (
    <div className={className}>
      <label className="block text-[13px] font-semibold mb-1.5">{label}</label>
      {children}
      {error && <p className="text-xs text-danger mt-1">{error}</p>}
      {!error && hint && <p className="text-xs text-muted mt-1">{hint}</p>}
    </div>
  );
}
