import { Button } from './Button';

interface PagerProps {
  /** Numbered from 0. */
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}

/** Previous and next buttons. Shows nothing when everything fits on one page. */
export function Pager({ page, totalPages, onChange }: PagerProps) {
  if (totalPages <= 1) return null;

  return (
    <nav aria-label="Pages" className="flex items-center justify-center gap-3 mt-3.5">
      <Button variant="outline" size="sm" disabled={page === 0} onClick={() => onChange(page - 1)}>
        Previous
      </Button>
      <span className="text-xs text-muted tabular-nums">
        Page {page + 1} of {totalPages}
      </span>
      <Button variant="outline" size="sm" disabled={page >= totalPages - 1} onClick={() => onChange(page + 1)}>
        Next
      </Button>
    </nav>
  );
}
