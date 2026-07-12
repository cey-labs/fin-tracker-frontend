import { cn } from '../../lib/cn';

interface ProgressBarProps {
  percent: number;
  color?: string;
  className?: string;
}

export function ProgressBar({ percent, color, className }: ProgressBarProps) {
  return (
    <div className={cn('h-1.5 rounded-full bg-line-soft overflow-hidden', className)}>
      <div
        className="h-full rounded-full bg-accent transition-all"
        style={{ width: `${Math.min(Math.max(percent, 0), 100)}%`, ...(color ? { backgroundColor: color } : {}) }}
      />
    </div>
  );
}
