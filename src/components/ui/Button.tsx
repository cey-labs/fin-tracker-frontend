import { ButtonHTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type Size = 'md' | 'sm';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const variants: Record<Variant, string> = {
  primary: 'bg-accent text-white hover:bg-accent-hover',
  secondary: 'bg-surface text-accent border-[1.5px] border-accent hover:bg-accent-soft',
  outline: 'bg-surface text-ink border-[1.5px] border-line hover:bg-line-soft',
  ghost: 'bg-transparent text-muted hover:bg-line-soft hover:text-ink',
  danger: 'bg-surface text-danger border-[1.5px] border-danger hover:bg-danger hover:text-white',
};

const sizes: Record<Size, string> = {
  md: 'px-[18px] py-2 text-[13px]',
  sm: 'px-3.5 py-1.5 text-xs',
};

export function Button({ variant = 'primary', size = 'md', className, type = 'button', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center gap-1.5 rounded-full font-semibold cursor-pointer transition-colors',
        'disabled:opacity-45 disabled:pointer-events-none',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    />
  );
}
