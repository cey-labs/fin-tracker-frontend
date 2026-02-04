import { HexColorPicker } from 'react-colorful';

interface ColorPickerProps {
  color: string;
  onChange: (color: string) => void;
}

export function ColorPicker({ color, onChange }: ColorPickerProps) {
  return (
    <div className="flex flex-col gap-2">
      <HexColorPicker color={color} onChange={onChange} />
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={color}
          onChange={(e) => {
            const val = e.target.value;
            if (/^#[0-9A-Fa-f]{0,6}$/.test(val)) onChange(val);
          }}
          className="w-full border rounded px-2 py-1 text-sm font-mono"
          placeholder="#000000"
        />
        <div className="w-8 h-8 rounded border" style={{ backgroundColor: color }} />
      </div>
    </div>
  );
}
