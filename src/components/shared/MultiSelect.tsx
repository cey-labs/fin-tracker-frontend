import { LabelResponse } from '../../types/label';
import { cn } from '../../lib/cn';

interface MultiSelectProps {
  labels: LabelResponse[];
  selectedIds: number[];
  onChange: (ids: number[]) => void;
}

/** Label picker as toggle chips, per the Mint prototype's record modal. */
export function MultiSelect({ labels, selectedIds, onChange }: MultiSelectProps) {
  const toggle = (id: number) => {
    onChange(selectedIds.includes(id) ? selectedIds.filter((i) => i !== id) : [...selectedIds, id]);
  };

  if (labels.length === 0) {
    return <p className="text-xs text-faint m-0">No labels yet — create some on the Labels page.</p>;
  }

  return (
    <div className="flex gap-1.5 flex-wrap">
      {labels.map((l) => {
        const selected = selectedIds.includes(l.id);
        return (
          <button
            key={l.id}
            type="button"
            onClick={() => toggle(l.id)}
            className={cn(
              'border-[1.5px] rounded-full px-3 py-1 text-xs font-semibold cursor-pointer transition-colors',
              selected ? '' : 'border-line bg-surface text-muted hover:border-faint'
            )}
            style={selected ? { borderColor: l.color, color: l.color, backgroundColor: `${l.color}1a` } : undefined}
          >
            {l.name}
          </button>
        );
      })}
    </div>
  );
}
