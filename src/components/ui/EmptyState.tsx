import { ReactNode } from 'react';
import { LucideIcon } from 'lucide-react';
import { Card } from './Card';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <Card className="flex flex-col items-center justify-center text-center px-6 py-10">
      <div className="w-13 h-13 rounded-full bg-accent-soft text-accent flex items-center justify-center mb-3.5">
        <Icon size={24} />
      </div>
      <h3 className="text-[15px] font-bold m-0 mb-1">{title}</h3>
      <p className="text-[13px] text-muted m-0 mb-4 max-w-[260px]">{description}</p>
      {action}
    </Card>
  );
}
