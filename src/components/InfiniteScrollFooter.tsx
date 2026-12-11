import type { RefObject } from 'react';
import { ChevronDown, Disc3 } from 'lucide-react';

interface InfiniteScrollFooterProps {
  visibleCount: number;
  totalCount: number;
  hasMore: boolean;
  isLoadingMore: boolean;
  remainingCount: number;
  stepSize?: number;
  onLoadMore: () => void;
  sentinelRef: RefObject<HTMLDivElement | null>;
}

export function InfiniteScrollFooter({
  visibleCount,
  totalCount,
  hasMore,
  isLoadingMore,
  remainingCount,
  stepSize = 5,
  onLoadMore,
  sentinelRef,
}: InfiniteScrollFooterProps) {
  if (totalCount === 0) return null;

  const nextBatch = Math.min(stepSize, remainingCount);

  return (
    <div className="pt-2 space-y-2 min-w-0">
      {hasMore ? (
        <div ref={sentinelRef} className="flex flex-col items-center gap-2 py-1 min-w-0">
          {isLoadingMore ? (
            <div
              role="status"
              aria-live="polite"
              className="w-full min-h-[48px] px-4 py-2.5 rounded-2xl surface-inset border border-[var(--accent)]/40 flex items-center justify-center gap-2.5"
            >
              <Disc3 className="h-4 w-4 text-[var(--accent)] animate-spin shrink-0" />
              <span className="text-[11px] font-pixel font-bold text-[var(--text-primary)]">
                Carregando mais
              </span>
              <span className="inline-flex items-center gap-1" aria-hidden="true">
                <span className="h-1.5 w-1.5 rounded-xs bg-[var(--accent)] animate-bounce [animation-delay:-0.24s]" />
                <span className="h-1.5 w-1.5 rounded-xs bg-[var(--accent)] animate-bounce [animation-delay:-0.12s]" />
                <span className="h-1.5 w-1.5 rounded-xs bg-[var(--accent)] animate-bounce" />
              </span>
            </div>
          ) : (
            <button
              type="button"
              onClick={onLoadMore}
              className="w-full min-h-[46px] px-4 py-2 rounded-2xl surface-inset hover:border-[var(--border-strong)] flex items-center justify-center gap-2 text-xs font-pixel font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              <ChevronDown className="h-4 w-4 text-[var(--accent)] shrink-0" />
              <span>Carregar mais (+{nextBatch})</span>
              <span className="font-mono-num text-[11px] text-[var(--text-muted)] font-normal">
                · {visibleCount}/{totalCount}
              </span>
            </button>
          )}
        </div>
      ) : (
        <p className="text-center text-[11px] font-mono-num text-[var(--text-muted)] py-1">
          Exibindo todos os {totalCount} registros
        </p>
      )}
    </div>
  );
}
