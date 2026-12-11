import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { RefObject } from 'react';

interface UseInfiniteListOptions {
  initialCount?: number;
  step?: number;
  delayMs?: number;
  resetKey?: string | number;
  scrollRootRef?: RefObject<HTMLElement | null>;
}

export function useInfiniteList<T>(items: T[], options: UseInfiniteListOptions = {}) {
  const { initialCount = 5, step = 5, delayMs = 360, resetKey, scrollRootRef } = options;

  const [visibleCount, setVisibleCount] = useState(initialCount);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const sentinelRef = useRef<HTMLDivElement>(null);
  const loadingRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  const clearPendingTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // Reset batch when filter/entity/tab changes
  useEffect(() => {
    clearPendingTimer();
    loadingRef.current = false;
    setIsLoadingMore(false);
    setVisibleCount(initialCount);
  }, [resetKey, initialCount, clearPendingTimer]);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      clearPendingTimer();
    };
  }, [clearPendingTimer]);

  const totalCount = items.length;
  const clampedVisible = Math.min(visibleCount, totalCount);
  const hasMore = clampedVisible < totalCount;

  const loadMore = useCallback(() => {
    if (loadingRef.current || !hasMore) return;
    loadingRef.current = true;
    setIsLoadingMore(true);

    clearPendingTimer();
    timerRef.current = window.setTimeout(() => {
      setVisibleCount((prev) => Math.min(prev + step, totalCount));
      loadingRef.current = false;
      setIsLoadingMore(false);
      timerRef.current = null;
    }, delayMs);
  }, [hasMore, step, totalCount, delayMs, clearPendingTimer]);

  // Trigger infinite scroll automatically on the very first scroll gesture or sentinel intersection
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasMore) return;

    const rootEl = scrollRootRef?.current ?? null;
    const scrollTarget: EventTarget = rootEl ?? window;

    const isSentinelNearBottom = () => {
      const currentNode = sentinelRef.current;
      if (!currentNode) return false;
      const rect = currentNode.getBoundingClientRect();
      // Element not laid out / hidden
      if (rect.width === 0 && rect.height === 0) return false;
      const containerBottom = rootEl
        ? rootEl.getBoundingClientRect().bottom
        : window.innerHeight;
      return rect.top <= containerBottom + 96;
    };

    const handleScroll = () => {
      if (isSentinelNearBottom()) {
        loadMore();
      }
    };

    const handleWheel = (e: Event) => {
      const wheelEvent = e as WheelEvent;
      if (wheelEvent.deltaY > 0 && isSentinelNearBottom()) {
        loadMore();
      }
    };

    const handleTouchMove = () => {
      if (isSentinelNearBottom()) {
        loadMore();
      }
    };

    scrollTarget.addEventListener('scroll', handleScroll, { passive: true });
    scrollTarget.addEventListener('wheel', handleWheel, { passive: true });
    scrollTarget.addEventListener('touchmove', handleTouchMove, { passive: true });

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      let skipInitialVisibleCallback = true;
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          if (skipInitialVisibleCallback) {
            skipInitialVisibleCallback = false;
            // If user already scrolled before observer attached, allow immediate trigger
            const alreadyScrolled = rootEl ? rootEl.scrollTop > 0 : window.scrollY > 0;
            if (entry.isIntersecting && alreadyScrolled) {
              loadMore();
            }
            return;
          }
          if (entry.isIntersecting) {
            loadMore();
          }
        },
        {
          root: rootEl,
          rootMargin: '80px 0px',
          threshold: 0,
        }
      );
      observer.observe(node);
    }

    return () => {
      scrollTarget.removeEventListener('scroll', handleScroll);
      scrollTarget.removeEventListener('wheel', handleWheel);
      scrollTarget.removeEventListener('touchmove', handleTouchMove);
      observer?.disconnect();
    };
  }, [hasMore, loadMore, clampedVisible, scrollRootRef, resetKey]);

  const visibleItems = useMemo(
    () => items.slice(0, clampedVisible),
    [items, clampedVisible]
  );

  return {
    visibleItems,
    visibleCount: clampedVisible,
    totalCount,
    hasMore,
    isLoadingMore,
    loadMore,
    sentinelRef,
    remainingCount: Math.max(0, totalCount - clampedVisible),
  };
}
