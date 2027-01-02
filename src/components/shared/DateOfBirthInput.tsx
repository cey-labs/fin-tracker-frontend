import { Ref } from 'react';
import { digits, monthOptions } from '../../lib/date';
import { Input, Select } from '../ui/Input';

interface DateOfBirthInputProps {
  /** "YYYY-MM-DD", where each part can be blank or unfinished, or '' when all are blank. */
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  invalid?: boolean;
  ref?: Ref<HTMLInputElement>;
}

/**
 * Separate day, month and year fields. In a browser's own date input a click usually lands on the month,
 * so typing a year there changes the month and day instead, and its calendar is far from a birth year.
 */
export function DateOfBirthInput({ value, onChange, onBlur, invalid, ref }: DateOfBirthInputProps) {
  const [year = '', month = '', day = ''] = value.split('-');
  const change = (parts: { year?: string; month?: string; day?: string }) => {
    const next = { year, month, day, ...parts };
    onChange(next.year || next.month || next.day ? `${next.year}-${next.month}-${next.day}` : '');
  };

  return (
    <div className="grid grid-cols-[1fr_2fr_1.3fr] gap-2">
      <Input
        ref={ref}
        value={day}
        onChange={(e) => change({ day: digits(e.target.value) })}
        onBlur={onBlur}
        inputMode="numeric"
        maxLength={2}
        placeholder="DD"
        aria-label="Day"
        autoComplete="bday-day"
        invalid={invalid}
      />
      <Select
        value={month}
        onChange={(e) => change({ month: e.target.value })}
        onBlur={onBlur}
        aria-label="Month"
        autoComplete="bday-month"
        invalid={invalid}
      >
        <option value="">Month</option>
        {monthOptions.map((m) => (
          <option key={m.value} value={m.value}>{m.name}</option>
        ))}
      </Select>
      <Input
        value={year}
        onChange={(e) => change({ year: digits(e.target.value) })}
        onBlur={onBlur}
        inputMode="numeric"
        maxLength={4}
        placeholder="YYYY"
        aria-label="Year"
        autoComplete="bday-year"
        invalid={invalid}
      />
    </div>
  );
}
