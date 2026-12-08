import { ChevronLeft, ChevronRight } from 'lucide-react';

function pagesToShow(current: number, total: number): Array<number | 'gap-a' | 'gap-b'> {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  if (current <= 4) return [1, 2, 3, 4, 5, 'gap-a', total];
  if (current >= total - 3) return [1, 'gap-a', total - 4, total - 3, total - 2, total - 1, total];
  return [1, 'gap-a', current - 1, current, current + 1, 'gap-b', total];
}

interface PaginationProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}

export default function Pagination({ page, totalPages, onChange }: PaginationProps) {
  if (totalPages <= 1) return null;
  return (
    <nav className="pagination" aria-label="Pagination">
      <button type="button" className="page-btn" disabled={page === 1} onClick={() => onChange(page - 1)} aria-label="Previous page">
        <ChevronLeft size={16} />
      </button>
      {pagesToShow(page, totalPages).map((p) =>
        typeof p === 'number' ? (
          <button
            type="button"
            key={p}
            className={`page-btn${p === page ? ' is-current' : ''}`}
            aria-current={p === page ? 'page' : undefined}
            onClick={() => onChange(p)}
          >
            {p}
          </button>
        ) : (
          <span key={p} className="page-gap" aria-hidden>…</span>
        ),
      )}
      <button type="button" className="page-btn" disabled={page === totalPages} onClick={() => onChange(page + 1)} aria-label="Next page">
        <ChevronRight size={16} />
      </button>
    </nav>
  );
}
