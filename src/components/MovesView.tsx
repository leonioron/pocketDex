import { useMemo, useState } from 'react';
import { CloudDownload, Loader2, RotateCcw, Search } from 'lucide-react';
import { POKEMON_TYPES, TYPE_META_MAP } from '../data/typesChart';
import { useInfiniteList } from '../hooks/useInfiniteList';
import { fetchMoveDetailHybrid } from '../services/pokeapi';
import type { MoveDamageClass, MoveEntry, PokemonTypeName } from '../types/pokemon';
import { formatDamageClassPt, formatDisplayName } from '../utils/formatters';
import { InfiniteScrollFooter } from './InfiniteScrollFooter';

const MOVES_BATCH_SIZE = 5;

interface MovesViewProps {
  movesCatalog: MoveEntry[];
  onMoveDiscovered: (move: MoveEntry) => void;
  onSelectMove: (moveName: string) => void;
  onNotify: (msg: string, tone?: 'info' | 'success' | 'warning' | 'error') => void;
}

export function MovesView({
  movesCatalog,
  onMoveDiscovered,
  onSelectMove,
  onNotify,
}: MovesViewProps) {
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<PokemonTypeName | ''>('');
  const [classFilter, setClassFilter] = useState<'all' | MoveDamageClass>('all');
  const [fetchingRemote, setFetchingRemote] = useState(false);

  const filteredMoves = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/\s+/g, '-');
    return movesCatalog.filter((m) => {
      if (typeFilter && m.type !== typeFilter) return false;
      if (classFilter !== 'all' && m.damageClass !== classFilter) return false;
      if (q) {
        const nameSlug = m.name.toLowerCase();
        const nameSpaced = nameSlug.replace(/-/g, ' ');
        const qSpaced = query.trim().toLowerCase();
        if (!nameSlug.includes(q) && !nameSpaced.includes(qSpaced)) return false;
      }
      return true;
    });
  }, [movesCatalog, query, typeFilter, classFilter]);

  const {
    visibleItems,
    visibleCount,
    totalCount,
    hasMore,
    isLoadingMore,
    loadMore,
    sentinelRef,
    remainingCount,
  } = useInfiniteList(filteredMoves, {
    initialCount: MOVES_BATCH_SIZE,
    step: MOVES_BATCH_SIZE,
    resetKey: `${query}|${typeFilter}|${classFilter}`,
  });

  const handleFetchOnlineMove = async () => {
    const slug = query.trim().toLowerCase().replace(/\s+/g, '-');
    if (!slug) return;
    setFetchingRemote(true);
    const found = await fetchMoveDetailHybrid(slug);
    setFetchingRemote(false);
    if (found) {
      onMoveDiscovered(found);
      onSelectMove(found.name);
      onNotify(`Golpe ${formatDisplayName(found.name)} salvo no cache offline.`, 'success');
    } else {
      onNotify('Golpe não encontrado na PokéAPI (use o nome em inglês, ex: hyper-beam).', 'warning');
    }
  };

  const hasFilters = Boolean(query || typeFilter || classFilter !== 'all');

  return (
    <section className="pt-8 space-y-5 min-w-0">
      <div className="min-w-0">
        <h1 className="text-2xl sm:text-3xl font-display font-extrabold tracking-tight text-[var(--canvas-text)]">
          Enciclopédia de Golpes
        </h1>
        <p className="text-xs text-[var(--canvas-text-muted)] mt-1 font-mono-num">
          {movesCatalog.length} golpes disponíveis offline + busca sob demanda
        </p>
      </div>

      {/* Search & Filters */}
      <div className="space-y-3 min-w-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex-1 min-w-0 flex items-center gap-2.5 px-3.5 min-h-[46px] rounded-[12px] surface-card focus-within:border-[var(--accent)] transition-colors">
            <Search className="h-4 w-4 shrink-0" style={{ color: 'var(--cat-orange)' }} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar golpe (ex: Thunderbolt, Ice Beam)"
              aria-label="Buscar golpe"
              className="flex-1 min-w-0 w-0 bg-transparent text-sm font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none"
            />
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setTypeFilter('');
                setClassFilter('all');
              }}
              aria-label="Limpar filtros de golpes"
              title="Limpar"
              className="min-h-[46px] min-w-[46px] shrink-0 flex items-center justify-center btn-secondary cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" style={{ color: 'var(--cat-coral)' }} />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 min-w-0">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as PokemonTypeName | '')}
            aria-label="Filtrar golpe por tipo"
            className="w-full min-h-[44px] px-3 rounded-[12px] surface-card text-xs font-bold text-[var(--text-primary)] outline-none"
          >
            <option value="">Todos os tipos</option>
            {POKEMON_TYPES.map((t) => (
              <option key={t.name} value={t.name}>
                {t.labelPt}
              </option>
            ))}
          </select>

          <div className="grid grid-cols-4 gap-1 p-1 surface-inset min-w-0">
            {(
              [
                { id: 'all', label: 'Todos' },
                { id: 'physical', label: 'Fís.' },
                { id: 'special', label: 'Esp.' },
                { id: 'status', label: 'Stat.' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setClassFilter(opt.id)}
                className={`min-h-[40px] text-xs font-display font-bold transition-all cursor-pointer whitespace-nowrap ${
                  classFilter === opt.id
                    ? 'chip-active'
                    : 'rounded-[12px] border-2 border-transparent text-[var(--text-secondary)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Moves List with On-Demand Infinite Scroll */}
      <div className="space-y-3 min-w-0">
        {visibleItems.length === 0 ? (
          <div className="surface-card p-8 text-center space-y-3">
            <p className="text-sm font-display font-extrabold text-[var(--text-primary)]">
              Nenhum golpe local corresponde à busca
            </p>
            {query.trim().length >= 3 && (
              <button
                type="button"
                onClick={handleFetchOnlineMove}
                disabled={fetchingRemote}
                className="min-h-[44px] px-4 inline-flex items-center justify-center gap-2 btn-primary text-xs font-display font-bold cursor-pointer disabled:opacity-50"
              >
                {fetchingRemote ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CloudDownload className="h-4 w-4" />
                )}
                <span>Buscar &ldquo;{query.trim()}&rdquo; na PokéAPI</span>
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-2.5 min-w-0">
            {visibleItems.map((mv) => (
              <button
                key={mv.name}
                type="button"
                onClick={() => onSelectMove(mv.name)}
                className="w-full surface-card p-3.5 flex items-center justify-between gap-3 text-left transition-transform active:translate-y-[2px] cursor-pointer min-w-0"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-3 w-3 rounded-[10px] shrink-0 border border-black/15"
                      style={{ backgroundColor: TYPE_META_MAP[mv.type].color }}
                    />
                    <h2 className="text-sm sm:text-base font-display font-extrabold text-[var(--text-primary)] truncate">
                      {formatDisplayName(mv.name)}
                    </h2>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)] truncate">
                    <span className="font-bold">{TYPE_META_MAP[mv.type].labelPt}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatDamageClassPt(mv.damageClass)}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{mv.effect}</span>
                  </div>
                </div>

                <div className="text-right font-mono-num text-xs shrink-0 space-y-0.5">
                  <p className="font-bold text-[var(--text-primary)]">
                    {mv.power ? `${mv.power} PWR` : 'STATUS'}
                  </p>
                  <p className="text-[var(--text-muted)]">
                    {mv.accuracy ? `${mv.accuracy}%` : '—'} · {mv.pp ?? '—'} PP
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}

        <InfiniteScrollFooter
          visibleCount={visibleCount}
          totalCount={totalCount}
          hasMore={hasMore}
          isLoadingMore={isLoadingMore}
          remainingCount={remainingCount}
          stepSize={MOVES_BATCH_SIZE}
          onLoadMore={loadMore}
          sentinelRef={sentinelRef}
        />
      </div>
    </section>
  );
}
