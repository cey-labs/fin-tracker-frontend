import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { digits, monthOptions, shiftMonth } from '../../lib/date';
import { Button } from '../ui/Button';
import { Input, Select } from '../ui/Input';

interface MonthPickerProps {
  /** As "YYYY-MM". */
  month: string;
  onChange: (month: string) => void;
}

/** Used instead of the browser's month input, which is hard to type in and is plain text in Safari and Firefox. */
export function MonthPicker({ month, onChange }: MonthPickerProps) {
  const [year, m] = month.split('-');
  // The year while it is being typed, until it has all its digits
  const [unfinishedYear, setUnfinishedYear] = useState<string | null>(null);

  const typeYear = (text: string) => {
    const finished = text.length === 4 && text >= '1900';
    setUnfinishedYear(finished ? null : text);
    if (finished) onChange(`${text}-${m}`);
  };
  const step = (by: number) => {
    setUnfinishedYear(null);
    onChange(shiftMonth(month, by));
  };

  return (
    <div className="flex gap-1.5 items-center">
      <Button variant="ghost" size="sm" className="px-2" aria-label="Previous month" onClick={() => step(-1)}>
        <ChevronLeft size={16} />
      </Button>
      <Select value={m} onChange={(e) => onChange(`${year}-${e.target.value}`)} aria-label="Month" className="w-auto">
        {monthOptions.map((o) => (
          <option key={o.value} value={o.value}>{o.name}</option>
        ))}
      </Select>
      <Input
        value={unfinishedYear ?? year}
        onChange={(e) => typeYear(digits(e.target.value))}
        onFocus={(e) => e.target.select()}
        onBlur={() => setUnfinishedYear(null)}
        inputMode="numeric"
        maxLength={4}
        aria-label="Year"
        className="w-[64px]"
      />
      <Button variant="ghost" size="sm" className="px-2" aria-label="Next month" onClick={() => step(1)}>
        <ChevronRight size={16} />
      </Button>
    </div>
  );
}
