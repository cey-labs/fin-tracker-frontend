import { PALETTE } from '../../lib/palette';
import { cn } from '../../lib/cn';

interface ColorPickerProps {
  color: string;
  onChange: (color: string) => void;
}

export function ColorPicker({ color, onChange }: ColorPickerProps) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      {PALETTE.map((c) => (
        <button
          key={c}
          type="button"
          onClick={() => onChange(c)}
          aria-label={`Color ${c}`}
          className={cn(
            'w-[30px] h-[30px] rounded-full cursor-pointer border-[2.5px] box-border transition-transform hover:scale-110',
            color.toLowerCase() === c ? 'border-ink' : 'border-transparent'
          )}
          style={{ backgroundColor: c }}
        />
      ))}
      <input
        type="color"
        value={/^#[0-9A-Fa-f]{6}$/.test(color) ? color : '#1a7f5a'}
        onChange={(e) => onChange(e.target.value)}
        title="Custom color"
        className="w-[30px] h-[30px] rounded-full cursor-pointer border-[1.5px] border-line bg-surface p-0.5"
      />
    </div>
  );
}
