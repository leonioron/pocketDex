import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Loader2, Shield, Sparkles, Swords, X } from 'lucide-react';
import { getPokemonCardColor, TYPE_META_MAP } from '../data/typesChart';
import { useInfiniteList } from '../hooks/useInfiniteList';
import {
  fetchMoveDetailHybrid,
  getOfficialArtworkUrl,
  getPixelSpriteUrl,
} from '../services/pokeapi';
import type { MoveEntry, PokemonSummary } from '../types/pokemon';
import {
  formatDamageClassPt,
  formatDexId,
  formatDisplayName,
} from '../utils/formatters';
import { InfiniteScrollFooter } from './InfiniteScrollFooter';
import { SpriteImage } from './SpriteImage';

interface MoveDetailModalProps {
  moveName: string | null;
  dexMap: Map<number, PokemonSummary>;
  onClose: () => void;
  onSelectPokemon: (id: number) => void;
}

const LEARNERS_BATCH_SIZE = 5;

export function MoveDetailModal({
  moveName,
  dexMap,
  onClose,
  onSelectPokemon,
}: MoveDetailModalProps) {
  const [move, setMove] = useState<MoveEntry | null>(null);
  const [loading, setLoading] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!moveName) return;
    let cancelled = false;
    setLoading(true);

    fetchMoveDetailHybrid(moveName).then((data) => {
      if (cancelled) return;
      setMove(data);
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [moveName]);

  const learnerIds = move?.learnedByIds ?? [];
  const {
    visibleItems: visibleLearners,
    visibleCount,
    totalCount,
    hasMore,
    isLoadingMore,
    loadMore,
    sentinelRef,
    remainingCount,
  } = useInfiniteList(learnerIds, {
    initialCount: LEARNERS_BATCH_SIZE,
    step: LEARNERS_BATCH_SIZE,
    resetKey: `${moveName ?? ''}|${move?.id ?? 0}|${loading ? 1 : 0}`,
    scrollRootRef: scrollContainerRef,
  });

  if (!moveName) return null;

  const heroColor = move ? TYPE_META_MAP[move.type].color : '#EE7800';
  const DamageIcon =
    move?.damageClass === 'special'
      ? Sparkles
      : move?.damageClass === 'status'
        ? Shield
        : Swords;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-sm pt-safe-top pb-safe-bottom px-0 sm:px-4 sm:pt-[max(1rem,var(--app-safe-top))] sm:pb-[max(1rem,var(--app-safe-bottom))]"
      role="dialog"
      aria-modal="true"
      aria-label="Detalhes do Golpe"
      onClick={onClose}
    >
      <div
        className="w-full max-w-full sm:max-w-xl min-w-0 h-full max-h-full flex flex-col rounded-t-[18px] sm:rounded-[18px] surface-card overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div ref={scrollContainerRef} className="flex-1 overflow-y-auto min-w-0">
          {/* Colored Curved Hero Banner (matching Pokémon & Mainline Game detail views) */}
          <div
            style={{ backgroundColor: heroColor }}
            className="rounded-b-[28px] pixel-grid-overlay px-4 pt-3 pb-6 text-white shadow-[0_4px_0_rgba(74,70,52,0.22)] min-w-0"
          >
            <div className="flex items-center justify-between gap-2 min-w-0">
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Voltar para Golpes"
                  title="Voltar"
                  className="min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center rounded-[14px] bg-black/20 hover:bg-black/30 text-white cursor-pointer"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <span className="font-display font-extrabold text-xs pixel-text-shadow truncate">
                  Golpes
                </span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {move && move.id > 0 && (
                  <span className="font-mono-num text-xs font-bold mr-1 pixel-text-shadow">
                    {formatDexId(move.id)}
                  </span>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Fechar detalhes do golpe"
                  title="Fechar"
                  className="min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center rounded-[14px] bg-black/25 hover:bg-black/40 text-white cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Hero Icon + Title + Badges */}
            <div className="mt-3 flex flex-col items-center text-center gap-3 min-w-0">
              <div className="h-16 w-16 rounded-[18px] bg-black/20 border-2 border-white/35 flex items-center justify-center shadow-[0_3px_0_rgba(0,0,0,0.22)]">
                <DamageIcon className="h-8 w-8 text-white drop-shadow-[0_2px_0_rgba(0,0,0,0.28)]" />
              </div>

              <div className="space-y-2 min-w-0 w-full">
                <h2 className="text-xl sm:text-2xl font-display font-extrabold pixel-text-shadow">
                  {formatDisplayName(moveName)}
                </h2>

                {move && (
                  <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-display font-bold">
                    <span className="px-3 py-1 rounded-[10px] bg-black/22 border border-white/30">
                      {TYPE_META_MAP[move.type].labelPt}
                    </span>
                    <span className="px-3 py-1 rounded-[10px] bg-black/22 border border-white/30">
                      {formatDamageClassPt(move.damageClass)}
                    </span>
                    <span className="px-3 py-1 rounded-[10px] bg-black/22 border border-white/30 font-mono-num">
                      Gen {move.generation}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Content Body */}
          <div className="px-4 py-5 space-y-5 min-w-0">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-14 gap-2 text-[var(--text-secondary)]">
                <Loader2 className="h-6 w-6 animate-spin text-[var(--accent)]" />
                <span className="text-xs font-display font-bold">
                  Carregando dados do golpe...
                </span>
              </div>
            ) : !move ? (
              <div className="surface-inset p-6 text-center text-sm text-[var(--text-secondary)]">
                Não foi possível carregar este golpe offline. Conecte-se uma vez para salvá-lo no cache.
              </div>
            ) : (
              <>
                <div className="grid grid-cols-4 gap-2 min-w-0">
                  {[
                    { label: 'Poder', value: move.power ?? '—' },
                    { label: 'Precisão', value: move.accuracy ? `${move.accuracy}%` : '—' },
                    { label: 'PP', value: move.pp ?? '—' },
                    {
                      label: 'Prioridade',
                      value: move.priority > 0 ? `+${move.priority}` : move.priority,
                    },
                  ].map((metric) => (
                    <div
                      key={metric.label}
                      className="surface-inset p-2.5 text-center min-w-0"
                    >
                      <p className="text-[11px] font-bold text-[var(--text-secondary)] truncate">
                        {metric.label}
                      </p>
                      <p className="text-base font-mono-num font-bold text-[var(--text-primary)] mt-0.5">
                        {metric.value}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="surface-inset p-3.5 space-y-1.5 min-w-0">
                  <h3 className="text-xs font-display font-extrabold text-[var(--text-secondary)]">
                    Efeito
                  </h3>
                  <p className="text-sm text-[var(--text-primary)] leading-relaxed">
                    {move.effect}
                  </p>
                </div>

                {learnerIds.length > 0 && (
                  <div className="space-y-2.5 pt-4 divider-dotted min-w-0">
                    <h3 className="text-xs font-display font-extrabold text-[var(--text-secondary)]">
                      Pokémon que aprendem ({learnerIds.length})
                    </h3>

                    <div className="divide-dotted surface-inset overflow-hidden min-w-0">
                      {visibleLearners.map((pid) => {
                        const info = dexMap.get(pid);
                        return (
                          <button
                            key={pid}
                            type="button"
                            onClick={() => {
                              onClose();
                              onSelectPokemon(pid);
                            }}
                            className="w-full min-h-[56px] px-3 py-2 flex items-center gap-3 text-left hover:bg-black/5 transition-colors cursor-pointer min-w-0"
                          >
                            <div
                              style={{
                                backgroundColor: getPokemonCardColor(pid, info?.types ?? []),
                              }}
                              className="h-11 w-11 rounded-[10px] pixel-grid-overlay flex items-center justify-center shrink-0 border border-white/35"
                            >
                              <SpriteImage
                                src={getPixelSpriteUrl(pid)}
                                fallbackSrc={getOfficialArtworkUrl(pid)}
                                alt={info ? formatDisplayName(info.name) : `Pokemon ${pid}`}
                                isPixelArt
                                className="h-10 w-10"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-display font-bold text-[var(--text-primary)] truncate">
                                {info ? formatDisplayName(info.name) : `Pokémon ${pid}`}
                              </p>
                              <p className="text-xs font-mono-num text-[var(--text-secondary)]">
                                {formatDexId(pid)}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <InfiniteScrollFooter
                      visibleCount={visibleCount}
                      totalCount={totalCount}
                      hasMore={hasMore}
                      isLoadingMore={isLoadingMore}
                      remainingCount={remainingCount}
                      stepSize={LEARNERS_BATCH_SIZE}
                      onLoadMore={loadMore}
                      sentinelRef={sentinelRef}
                    />
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
