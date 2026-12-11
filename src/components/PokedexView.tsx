import { useEffect, useMemo, useState } from 'react';
import {
  Filter,
  Grid2x2,
  Image as ImageIcon,
  Loader2,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import {
  GENERATIONS,
  getPokemonCardColor,
  POKEMON_TYPES,
} from '../data/typesChart';
import { useInfiniteList } from '../hooks/useInfiniteList';
import {
  fetchPokemonIdsByType,
  getOfficialArtworkUrl,
  getPixelSpriteUrl,
} from '../services/pokeapi';
import type { PokemonSummary, PokemonTypeName } from '../types/pokemon';
import { formatDexId, formatDisplayName } from '../utils/formatters';
import { InfiniteScrollFooter } from './InfiniteScrollFooter';
import { SpriteImage } from './SpriteImage';

const POKEDEX_BATCH_SIZE = 50;

interface PokedexViewProps {
  dexList: PokemonSummary[];
  loadingIndex: boolean;
  favorites: number[];
  captured: Record<number, string>;
  onSelectPokemon: (id: number) => void;
}

export function PokedexView({
  dexList,
  loadingIndex,
  favorites,
  captured,
  onSelectPokemon,
}: PokedexViewProps) {
  const [query, setQuery] = useState('');
  const [genFilter, setGenFilter] = useState<number>(0);
  const [typeFilter, setTypeFilter] = useState<PokemonTypeName | ''>('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'favorites' | 'captured'>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [pixelMode, setPixelMode] = useState(true);
  const [typeAllowedIds, setTypeAllowedIds] = useState<Set<number> | null>(null);
  const [loadingType, setLoadingType] = useState(false);

  useEffect(() => {
    if (!typeFilter) {
      setTypeAllowedIds(null);
      setLoadingType(false);
      return;
    }
    let cancelled = false;
    setLoadingType(true);
    fetchPokemonIdsByType(typeFilter).then((ids) => {
      if (cancelled) return;
      setTypeAllowedIds(ids);
      setLoadingType(false);
    });
    return () => {
      cancelled = true;
    };
  }, [typeFilter]);

  const favoriteSet = useMemo(() => new Set(favorites), [favorites]);

  const filteredList = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/^#/, '');
    return dexList.filter((p) => {
      if (genFilter > 0 && p.generation !== genFilter) return false;
      if (statusFilter === 'favorites' && !favoriteSet.has(p.id)) return false;
      if (statusFilter === 'captured' && !captured[p.id]) return false;
      if (typeFilter) {
        if (p.types.length > 0) {
          if (!p.types.includes(typeFilter)) return false;
        } else if (typeAllowedIds && !typeAllowedIds.has(p.id)) {
          return false;
        }
      }
      if (q) {
        const idStr = String(p.id);
        const paddedId = String(p.id).padStart(4, '0');
        const nameMatch = p.name.toLowerCase().includes(q);
        if (!nameMatch && !idStr.includes(q) && !paddedId.includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [dexList, query, genFilter, statusFilter, favoriteSet, captured, typeFilter, typeAllowedIds]);

  const {
    visibleItems,
    visibleCount,
    totalCount,
    hasMore,
    isLoadingMore,
    loadMore,
    sentinelRef,
    remainingCount,
  } = useInfiniteList(filteredList, {
    initialCount: POKEDEX_BATCH_SIZE,
    step: POKEDEX_BATCH_SIZE,
    resetKey: `${query}|${genFilter}|${typeFilter}|${statusFilter}|${loadingIndex ? 1 : 0}|${loadingType ? 1 : 0}`,
  });

  const hasActiveFilters = Boolean(
    query || genFilter > 0 || typeFilter || statusFilter !== 'all'
  );

  const handleResetFilters = () => {
    setQuery('');
    setGenFilter(0);
    setTypeFilter('');
    setStatusFilter('all');
  };

  return (
    <section className="pt-8 space-y-5 min-w-0">
      {/* Compact Header Summary + Tactile Mode & Filter Buttons */}
      <div className="flex items-end justify-between gap-3 min-w-0">
        <div className="min-w-0">
          <h1 className="text-2xl sm:text-3xl font-display font-extrabold tracking-tight text-[var(--canvas-text)] truncate">
            Pokédex
          </h1>
          <p className="text-xs text-[var(--canvas-text-muted)] mt-1 font-mono-num">
            {dexList.length} espécies · {Object.keys(captured).length} capturados · {favorites.length} fav
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setPixelMode((v) => !v)}
            aria-label={pixelMode ? 'Mudar para Artwork Oficial' : 'Mudar para Pixel Art'}
            title={
              pixelMode
                ? 'Modo Pixel Art (toque para Artwork)'
                : 'Modo Artwork (toque para Pixel Art)'
            }
            className={`min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer ${
              pixelMode ? 'btn-primary' : 'btn-secondary'
            }`}
          >
            {pixelMode ? (
              <Grid2x2 className="h-5 w-5" />
            ) : (
              <ImageIcon className="h-5 w-5" style={{ color: 'var(--cat-purple)' }} />
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            aria-label="Alternar filtros avançados"
            title="Filtros"
            className={`min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer ${
              showFilters || genFilter > 0 || typeFilter ? 'btn-primary' : 'btn-secondary'
            }`}
          >
            <SlidersHorizontal
              className="h-5 w-5"
              style={
                !(showFilters || genFilter > 0 || typeFilter)
                  ? { color: 'var(--cat-blue)' }
                  : undefined
              }
            />
          </button>
        </div>
      </div>

      {/* Search & Quick Filter Controls */}
      <div className="space-y-3 min-w-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex-1 min-w-0 flex items-center gap-2.5 px-3.5 min-h-[46px] rounded-[12px] surface-card focus-within:border-[var(--accent)] transition-colors">
            <Search className="h-4 w-4 shrink-0" style={{ color: 'var(--cat-orange)' }} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar Pokémon ou # (ex: 6, Charizard, 131)"
              aria-label="Buscar Pokémon"
              className="flex-1 min-w-0 w-0 bg-transparent text-sm font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none"
            />
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              aria-label="Limpar filtros"
              title="Limpar filtros"
              className="min-h-[46px] min-w-[46px] shrink-0 flex items-center justify-center btn-secondary cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" style={{ color: 'var(--cat-coral)' }} />
            </button>
          )}
        </div>

        {/* Status Segmented Control */}
        <div className="grid grid-cols-3 gap-1.5 p-1.5 surface-inset min-w-0">
          {(
            [
              { id: 'all', label: 'Todos' },
              { id: 'favorites', label: 'Favoritos' },
              { id: 'captured', label: 'Capturados' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setStatusFilter(item.id)}
              className={`min-h-[44px] text-xs font-display font-bold transition-all cursor-pointer whitespace-nowrap ${
                statusFilter === item.id
                  ? 'chip-active'
                  : 'rounded-[12px] border-2 border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Expandable Generation & Type Filters */}
        {showFilters && (
          <div className="surface-card p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
            <div className="space-y-1.5 min-w-0">
              <label
                htmlFor="gen-select"
                className="text-xs font-bold text-[var(--text-secondary)] flex items-center gap-1.5"
              >
                <Filter className="h-3.5 w-3.5" style={{ color: 'var(--cat-blue)' }} />
                Geração
              </label>
              <select
                id="gen-select"
                value={genFilter}
                onChange={(e) => setGenFilter(Number(e.target.value))}
                className="w-full min-h-[44px] px-3 surface-inset text-sm font-medium text-[var(--text-primary)] outline-none"
              >
                <option value={0}>Todas as gerações (I–IX)</option>
                {GENERATIONS.map((g) => (
                  <option key={g.id} value={g.id}>
                    Geração {g.roman} — {g.region} (#{g.minId}–#{g.maxId})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5 min-w-0">
              <label
                htmlFor="type-select"
                className="text-xs font-bold text-[var(--text-secondary)]"
              >
                Tipo elemental
              </label>
              <select
                id="type-select"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as PokemonTypeName | '')}
                className="w-full min-h-[44px] px-3 surface-inset text-sm font-medium text-[var(--text-primary)] outline-none"
              >
                <option value="">Todos os tipos</option>
                {POKEMON_TYPES.map((t) => (
                  <option key={t.name} value={t.name}>
                    {t.labelPt}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Pokédex Grid with On-Demand Infinite Scroll (50 per batch) */}
      <div className="space-y-4 min-w-0">
        {loadingIndex || loadingType ? (
          <div className="surface-card p-10 flex flex-col items-center justify-center gap-2 text-[var(--text-secondary)]">
            <Loader2 className="h-6 w-6 animate-spin text-[var(--accent)]" />
            <span className="text-xs font-display font-bold">
              {loadingType ? 'Filtrando tipos...' : 'Carregando Pokédex...'}
            </span>
          </div>
        ) : visibleItems.length === 0 ? (
          <div className="surface-card p-10 text-center space-y-3">
            <img
              src="/icons/pokeball-fallback.svg"
              alt="Nenhum resultado"
              className="h-14 w-14 mx-auto opacity-80"
            />
            <p className="text-sm font-display font-extrabold text-[var(--text-primary)]">
              Nenhum Pokémon encontrado
            </p>
            <p className="text-xs text-[var(--text-secondary)]">
              Ajuste sua busca ou limpe os filtros para explorar a National Dex.
            </p>
          </div>
        ) : (
          /* Minimalist Colorful Tiles: ONLY Sprite + Number */
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5 sm:gap-3 min-w-0">
            {visibleItems.map((poke) => {
              const cardBg = getPokemonCardColor(poke.id, poke.types);
              const primarySrc = pixelMode
                ? getPixelSpriteUrl(poke.id)
                : getOfficialArtworkUrl(poke.id);
              const fallbackSrc = getOfficialArtworkUrl(poke.id);

              return (
                <button
                  key={poke.id}
                  type="button"
                  onClick={() => onSelectPokemon(poke.id)}
                  style={{ backgroundColor: cardBg }}
                  aria-label={`${formatDexId(poke.id)} ${formatDisplayName(poke.name)}`}
                  className="pixel-card-tile pixel-grid-overlay p-2.5 flex flex-col items-center justify-center gap-1 min-h-[108px] sm:min-h-[124px] min-w-0 cursor-pointer"
                >
                  <div className="h-16 w-16 sm:h-20 sm:w-20 flex items-center justify-center shrink-0">
                    <SpriteImage
                      src={primarySrc}
                      fallbackSrc={fallbackSrc}
                      alt={formatDisplayName(poke.name)}
                      isPixelArt={pixelMode}
                      className={
                        pixelMode
                          ? 'h-16 w-16 sm:h-20 sm:w-20 drop-shadow-[0_3px_0_rgba(0,0,0,0.28)]'
                          : 'h-14 w-14 sm:h-16 sm:w-16 drop-shadow-[0_4px_5px_rgba(0,0,0,0.28)]'
                      }
                    />
                  </div>

                  <span className="text-xs font-mono-num font-bold text-white pixel-text-shadow leading-none">
                    {formatDexId(poke.id)}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {!loadingIndex && !loadingType && (
          <InfiniteScrollFooter
            visibleCount={visibleCount}
            totalCount={totalCount}
            hasMore={hasMore}
            isLoadingMore={isLoadingMore}
            remainingCount={remainingCount}
            stepSize={POKEDEX_BATCH_SIZE}
            onLoadMore={loadMore}
            sentinelRef={sentinelRef}
          />
        )}
      </div>
    </section>
  );
}
