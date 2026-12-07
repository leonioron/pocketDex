import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

interface PaginationBarProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize?: number;
  onPageChange: (page: number) => void;
}

export function PaginationBar({
  currentPage,
  totalPages,
  totalItems,
  pageSize = 5,
  onPageChange,
}: PaginationBarProps) {
  if (totalItems <= pageSize) return null;

  const start = (currentPage - 1) * pageSize + 1;
  const end = Math.min(currentPage * pageSize, totalItems);

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-[var(--border-subtle)] min-w-0">
      <span className="text-xs font-mono-num text-[var(--text-secondary)] whitespace-nowrap">
        {start}–{end} / {totalItems}
      </span>

      <div className="flex items-center gap-1 min-w-0">
        <button
          type="button"
          onClick={() => onPageChange(1)}
          disabled={currentPage <= 1}
          aria-label="Primeira página"
          title="Primeira página"
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl surface-inset text-[var(--text-primary)] disabled:opacity-35 active:scale-95 transition-transform cursor-pointer disabled:cursor-not-allowed"
        >
          <ChevronsLeft className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          aria-label="Página anterior"
          title="Página anterior"
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl surface-inset text-[var(--text-primary)] disabled:opacity-35 active:scale-95 transition-transform cursor-pointer disabled:cursor-not-allowed"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <span className="px-2.5 text-xs font-mono-num font-semibold text-[var(--text-primary)] whitespace-nowrap">
          {currentPage} / {totalPages}
        </span>

        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          aria-label="Próxima página"
          title="Próxima página"
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl surface-inset text-[var(--text-primary)] disabled:opacity-35 active:scale-95 transition-transform cursor-pointer disabled:cursor-not-allowed"
        >
          <ChevronRight className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => onPageChange(totalPages)}
          disabled={currentPage >= totalPages}
          aria-label="Última página"
          title="Última página"
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl surface-inset text-[var(--text-primary)] disabled:opacity-35 active:scale-95 transition-transform cursor-pointer disabled:cursor-not-allowed"
        >
          <ChevronsRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
