import { useEffect, useMemo, useRef, useState } from 'react';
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
import {
  fetchPokemonIdsByType,
  getOfficialArtworkUrl,
  getPixelSpriteUrl,
} from '../services/pokeapi';
import type { PokemonSummary, PokemonTypeName } from '../types/pokemon';
import { formatDexId, formatDisplayName } from '../utils/formatters';
import { PaginationBar } from './PaginationBar';
import { SpriteImage } from './SpriteImage';

const PAGE_SIZE = 50;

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
  const [page, setPage] = useState(1);

  const listTopRef = useRef<HTMLDivElement>(null);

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

  useEffect(() => {
    setPage(1);
  }, [query, genFilter, typeFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredList.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const paginatedList = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredList.slice(start, start + PAGE_SIZE);
  }, [filteredList, safePage]);

  const hasActiveFilters = Boolean(
    query || genFilter > 0 || typeFilter || statusFilter !== 'all'
  );

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
    listTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleResetFilters = () => {
    setQuery('');
    setGenFilter(0);
    setTypeFilter('');
    setStatusFilter('all');
    setPage(1);
  };

  return (
    <section className="pt-8 space-y-5 min-w-0">
      {/* Compact Header Summary + Mode & Filter Icon Buttons */}
      <div className="flex items-end justify-between gap-3 min-w-0">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-pixel font-bold tracking-tight text-[var(--text-primary)] truncate">
            Pokédex
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1 font-mono-num">
            {dexList.length} espécies · {Object.keys(captured).length} capturados · {favorites.length} fav
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setPixelMode((v) => !v)}
            aria-label={pixelMode ? 'Mudar para Artwork Oficial' : 'Mudar para Pixel Art'}
            title={
              pixelMode
                ? 'Modo Pixel Art (toque para Artwork)'
                : 'Modo Artwork (toque para Pixel Art)'
            }
            className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl pixel-btn cursor-pointer ${
              pixelMode
                ? 'bg-[var(--accent)] text-[var(--accent-contrast)] border-white/25'
                : 'surface-card text-[var(--text-primary)]'
            }`}
          >
            {pixelMode ? <Grid2x2 className="h-5 w-5" /> : <ImageIcon className="h-5 w-5" />}
          </button>

          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            aria-label="Alternar filtros avançados"
            title="Filtros"
            className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl pixel-btn cursor-pointer ${
              showFilters || genFilter > 0 || typeFilter
                ? 'bg-[var(--accent)] text-[var(--accent-contrast)] border-white/25'
                : 'surface-card text-[var(--text-primary)]'
            }`}
          >
            <SlidersHorizontal className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Search & Quick Filter Row */}
      <div className="space-y-3 min-w-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex-1 min-w-0 flex items-center gap-2.5 px-3.5 min-h-[46px] rounded-2xl surface-card focus-within:border-[var(--accent)] transition-colors">
            <Search className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar Pokémon ou # (ex: 6, Charizard, 131)"
              aria-label="Buscar Pokémon"
              className="flex-1 min-w-0 w-0 bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none"
            />
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              aria-label="Limpar filtros"
              title="Limpar filtros"
              className="min-h-[46px] min-w-[46px] shrink-0 flex items-center justify-center rounded-2xl surface-card text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Status Segmented Control */}
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl surface-card min-w-0">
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
              className={`min-h-[44px] rounded-xl text-[11px] font-pixel font-bold transition-colors cursor-pointer whitespace-nowrap ${
                statusFilter === item.id
                  ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Expandable Generation & Type Filters */}
        {showFilters && (
          <div className="surface-card rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
            <div className="space-y-1.5 min-w-0">
              <label
                htmlFor="gen-select"
                className="text-xs font-semibold text-[var(--text-secondary)] flex items-center gap-1.5"
              >
                <Filter className="h-3.5 w-3.5" />
                Geração
              </label>
              <select
                id="gen-select"
                value={genFilter}
                onChange={(e) => setGenFilter(Number(e.target.value))}
                className="w-full min-h-[44px] px-3 rounded-xl surface-inset text-sm text-[var(--text-primary)] outline-none"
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
                className="text-xs font-semibold text-[var(--text-secondary)]"
              >
                Tipo elemental
              </label>
              <select
                id="type-select"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as PokemonTypeName | '')}
                className="w-full min-h-[44px] px-3 rounded-xl surface-inset text-sm text-[var(--text-primary)] outline-none"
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

      {/* Anchor for scroll-to-top on pagination */}
      <div ref={listTopRef} className="scroll-mt-28 space-y-4 min-w-0">
        {loadingIndex || loadingType ? (
          <div className="surface-card rounded-2xl p-10 flex flex-col items-center justify-center gap-2 text-[var(--text-secondary)]">
            <Loader2 className="h-6 w-6 animate-spin text-[var(--accent)]" />
            <span className="text-xs font-pixel">
              {loadingType ? 'Filtrando tipos...' : 'Carregando Pokédex...'}
            </span>
          </div>
        ) : paginatedList.length === 0 ? (
          <div className="surface-card rounded-2xl p-10 text-center space-y-3">
            <img
              src="/icons/pokeball-fallback.svg"
              alt="Nenhum resultado"
              className="h-14 w-14 mx-auto opacity-75"
            />
            <p className="text-sm font-pixel text-[var(--text-primary)]">
              Nenhum Pokémon encontrado
            </p>
            <p className="text-xs text-[var(--text-secondary)]">
              Ajuste sua busca ou limpe os filtros para explorar a National Dex.
            </p>
          </div>
        ) : (
          /* Minimalist Colorful Pixel Grid: 50 per page, ONLY Sprite + Number */
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5 sm:gap-3 min-w-0">
            {paginatedList.map((poke) => {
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
                  className="rounded-2xl pixel-card-tile pixel-grid-overlay p-2.5 flex flex-col items-center justify-center gap-1 min-h-[108px] sm:min-h-[124px] min-w-0 cursor-pointer"
                >
                  <div className="h-16 w-16 sm:h-20 sm:w-20 flex items-center justify-center shrink-0">
                    <SpriteImage
                      src={primarySrc}
                      fallbackSrc={fallbackSrc}
                      alt={formatDisplayName(poke.name)}
                      isPixelArt={pixelMode}
                      className={
                        pixelMode
                          ? 'h-16 w-16 sm:h-20 sm:w-20 drop-shadow-[0_3px_0_rgba(0,0,0,0.3)]'
                          : 'h-14 w-14 sm:h-16 sm:w-16 drop-shadow-[0_5px_6px_rgba(0,0,0,0.3)]'
                      }
                    />
                  </div>

                  <span className="text-[11px] sm:text-xs font-pixel font-mono-num font-bold text-white pixel-text-shadow leading-none">
                    {formatDexId(poke.id)}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        <PaginationBar
          currentPage={safePage}
          totalPages={totalPages}
          totalItems={filteredList.length}
          pageSize={PAGE_SIZE}
          onPageChange={handlePageChange}
        />
      </div>
    </section>
  );
}
