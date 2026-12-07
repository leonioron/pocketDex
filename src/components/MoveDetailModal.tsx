import { useEffect, useMemo, useRef, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import { getPokemonCardColor, TYPE_META_MAP } from '../data/typesChart';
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
import { PaginationBar } from './PaginationBar';
import { SpriteImage } from './SpriteImage';

interface MoveDetailModalProps {
  moveName: string | null;
  dexMap: Map<number, PokemonSummary>;
  onClose: () => void;
  onSelectPokemon: (id: number) => void;
}

const LEARNERS_PER_PAGE = 5;

export function MoveDetailModal({
  moveName,
  dexMap,
  onClose,
  onSelectPokemon,
}: MoveDetailModalProps) {
  const [move, setMove] = useState<MoveEntry | null>(null);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const learnersTopRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!moveName) return;
    let cancelled = false;
    setLoading(true);
    setPage(1);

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
  const totalPages = Math.max(1, Math.ceil(learnerIds.length / LEARNERS_PER_PAGE));
  const paginatedLearners = useMemo(() => {
    const start = (page - 1) * LEARNERS_PER_PAGE;
    return learnerIds.slice(start, start + LEARNERS_PER_PAGE);
  }, [learnerIds, page]);

  if (!moveName) return null;

  const handlePageChange = (next: number) => {
    setPage(next);
    learnersTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm pt-safe-top px-0 sm:px-4 pb-0 sm:pb-4"
      role="dialog"
      aria-modal="true"
      aria-label="Detalhes do Golpe"
      onClick={onClose}
    >
      <div
        className="w-full max-w-full sm:max-w-lg min-w-0 max-h-full flex flex-col rounded-t-3xl sm:rounded-3xl surface-card shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[var(--border-subtle)] min-w-0">
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-display font-bold text-[var(--text-primary)] truncate">
              {formatDisplayName(moveName)}
            </h2>
            {move && (
              <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)] mt-0.5">
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: TYPE_META_MAP[move.type].color }}
                  />
                  {TYPE_META_MAP[move.type].labelPt}
                </span>
                <span aria-hidden="true">·</span>
                <span>{formatDamageClassPt(move.damageClass)}</span>
                <span aria-hidden="true">·</span>
                <span>Gen {move.generation}</span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar detalhes do golpe"
            title="Fechar"
            className="min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center rounded-xl surface-inset text-[var(--text-primary)] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5 min-w-0">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 gap-2 text-[var(--text-secondary)]">
              <Loader2 className="h-6 w-6 animate-spin text-[var(--accent)]" />
              <span className="text-xs">Carregando dados do golpe...</span>
            </div>
          ) : !move ? (
            <div className="surface-inset rounded-2xl p-6 text-center text-sm text-[var(--text-secondary)]">
              Não foi possível carregar este golpe offline. Conecte-se uma vez para salvá-lo no cache.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-4 gap-2 min-w-0">
                {[
                  { label: 'Poder', value: move.power ?? '—' },
                  { label: 'Precisão', value: move.accuracy ? `${move.accuracy}%` : '—' },
                  { label: 'PP', value: move.pp ?? '—' },
                  { label: 'Prioridade', value: move.priority > 0 ? `+${move.priority}` : move.priority },
                ].map((metric) => (
                  <div
                    key={metric.label}
                    className="surface-inset rounded-xl p-2.5 text-center min-w-0"
                  >
                    <p className="text-[11px] text-[var(--text-muted)] truncate">{metric.label}</p>
                    <p className="text-base font-mono-num font-bold text-[var(--text-primary)] mt-0.5">
                      {metric.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="space-y-1.5 min-w-0">
                <h3 className="text-xs font-semibold text-[var(--text-secondary)]">Efeito</h3>
                <p className="text-sm text-[var(--text-primary)] leading-relaxed">{move.effect}</p>
              </div>

              {learnerIds.length > 0 && (
                <div ref={learnersTopRef} className="space-y-2.5 pt-3 border-t border-[var(--border-subtle)] min-w-0">
                  <h3 className="text-xs font-semibold text-[var(--text-secondary)]">
                    Pokémon que aprendem ({learnerIds.length})
                  </h3>

                  <div className="divide-y divide-[var(--border-subtle)] surface-inset rounded-2xl overflow-hidden min-w-0">
                    {paginatedLearners.map((pid) => {
                      const info = dexMap.get(pid);
                      const sprite =
                        info?.spriteUrl ??
                        `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${pid}.png`;
                      return (
                        <button
                          key={pid}
                          type="button"
                          onClick={() => {
                            onClose();
                            onSelectPokemon(pid);
                          }}
                          className="w-full min-h-[56px] px-3 py-2 flex items-center gap-3 text-left hover:bg-white/5 transition-colors cursor-pointer min-w-0"
                        >
                          <div
                            style={{ backgroundColor: getPokemonCardColor(pid, info?.types ?? []) }}
                            className="h-11 w-11 rounded-xl pixel-grid-overlay flex items-center justify-center shrink-0 border border-white/20"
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
                            <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                              {info ? formatDisplayName(info.name) : `Pokémon ${pid}`}
                            </p>
                            <p className="text-xs font-mono-num text-[var(--text-muted)]">
                              {formatDexId(pid)}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <PaginationBar
                    currentPage={page}
                    totalPages={totalPages}
                    totalItems={learnerIds.length}
                    pageSize={LEARNERS_PER_PAGE}
                    onPageChange={handlePageChange}
                  />
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
