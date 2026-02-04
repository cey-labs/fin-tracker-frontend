import { useState, useRef, useEffect } from 'react';
import { LabelResponse } from '../../types/label';

interface MultiSelectProps {
  labels: LabelResponse[];
  selectedIds: number[];
  onChange: (ids: number[]) => void;
}

export function MultiSelect({ labels, selectedIds, onChange }: MultiSelectProps) {
  const [search, setSearch] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setIsOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const filtered = labels.filter(
    (l) => l.name.toLowerCase().includes(search.toLowerCase()) && !selectedIds.includes(l.id)
  );
  const selected = labels.filter((l) => selectedIds.includes(l.id));

  const toggle = (id: number) => {
    onChange(selectedIds.includes(id) ? selectedIds.filter((i) => i !== id) : [...selectedIds, id]);
  };

  return (
    <div ref={ref} className="relative">
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="min-h-[38px] flex flex-wrap gap-1.5 items-center border rounded-md px-2 py-1 cursor-pointer bg-white"
      >
        {selected.map((l) => (
          <span
            key={l.id}
            className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full text-white"
            style={{ backgroundColor: l.color }}
          >
            {l.name}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggle(l.id);
              }}
              className="hover:opacity-70"
            >
              ×
            </button>
          </span>
        ))}
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onFocus={() => setIsOpen(true)}
          placeholder={selected.length === 0 ? 'Select labels...' : ''}
          className="flex-1 min-w-[60px] text-sm outline-none border-none"
        />
      </div>

      {isOpen && (
        <div className="absolute z-10 mt-1 w-full bg-white border rounded-md shadow-lg max-h-48 overflow-y-auto">
          {filtered.length === 0 ? (
            <p className="px-3 py-2 text-sm text-gray-500">No labels found</p>
          ) : (
            filtered.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => toggle(l.id)}
                className="w-full text-left px-3 py-1.5 text-sm hover:bg-gray-50 flex items-center gap-2"
              >
                <span className="w-3 h-3 rounded-full inline-block" style={{ backgroundColor: l.color }} />
                {l.name}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
