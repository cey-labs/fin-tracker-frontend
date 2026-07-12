import { ReactNode } from 'react';

interface AuthCardProps {
  subtitle: string;
  error?: string;
  children: ReactNode;
}

export function AuthCard({ subtitle, error, children }: AuthCardProps) {
  return (
    <div className="min-h-screen bg-bg flex items-center justify-center p-5">
      <div className="w-full max-w-[400px] bg-surface rounded-modal shadow-card px-7 py-8 animate-pop-in">
        <div className="flex flex-col items-center gap-2.5 mb-6">
          <div className="w-11 h-11 rounded-[13px] bg-accent text-white flex items-center justify-center font-extrabold text-xl">
            F
          </div>
          <h1 className="text-[22px] font-bold tracking-tight m-0">Fin Tracker</h1>
          <p className="text-[13px] text-muted m-0">{subtitle}</p>
        </div>

        {error && (
          <div className="bg-danger-soft rounded-input p-3 mb-3.5">
            <p className="text-[13px] text-danger m-0">{error}</p>
          </div>
        )}

        {children}
      </div>
    </div>
  );
}
