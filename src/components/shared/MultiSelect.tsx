import { useState } from 'react';
import { Check, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { LabelResponse } from '@/types/label';

interface MultiSelectProps {
  labels: LabelResponse[];
  selectedIds: number[];
  onChange: (ids: number[]) => void;
}

export function MultiSelect({ labels, selectedIds, onChange }: MultiSelectProps) {
  const [open, setOpen] = useState(false);

  const selectedLabels = labels.filter((l) => selectedIds.includes(l.id));
  const availableLabels = labels.filter((l) => !selectedIds.includes(l.id));

  const toggleLabel = (id: number) => {
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter((i) => i !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  };

  return (
    <div className="space-y-2">
      {selectedLabels.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {selectedLabels.map((label) => (
            <Badge
              key={label.id}
              variant="secondary"
              className="gap-1"
              style={{ backgroundColor: label.color, color: 'white', borderColor: label.color }}
            >
              {label.name}
              <button
                type="button"
                onClick={() => toggleLabel(label.id)}
                className="ml-1 hover:opacity-70"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-start text-left font-normal"
          >
            {selectedLabels.length === 0 ? "Select labels..." : "Add more labels..."}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0" align="start">
          <Command>
            <CommandInput placeholder="Search labels..." />
            <CommandEmpty>No labels found.</CommandEmpty>
            <CommandGroup className="max-h-64 overflow-auto">
              {availableLabels.map((label) => (
                <CommandItem
                  key={label.id}
                  value={label.name}
                  onSelect={() => toggleLabel(label.id)}
                >
                  <div
                    className="mr-2 h-4 w-4 rounded-full"
                    style={{ backgroundColor: label.color }}
                  />
                  {label.name}
                  <Check
                    className={cn(
                      "ml-auto h-4 w-4",
                      selectedIds.includes(label.id) ? "opacity-100" : "opacity-0"
                    )}
                  />
                </CommandItem>
              ))}
            </CommandGroup>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}
