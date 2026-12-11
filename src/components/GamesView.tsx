import { useMemo, useState } from 'react';
import { ChevronRight, Gamepad2, RotateCcw, Search } from 'lucide-react';
import { GAME_PLATFORMS, MAINLINE_GAMES } from '../data/mainlineGames';
import { GENERATIONS } from '../data/typesChart';
import { useInfiniteList } from '../hooks/useInfiniteList';
import type { GamePlatform, MainlineGame } from '../types/pokemon';
import { GameBoxCover } from './GameMediaVisuals';
import { InfiniteScrollFooter } from './InfiniteScrollFooter';

const GAMES_BATCH_SIZE = 5;

interface GamesViewProps {
  onSelectGame: (game: MainlineGame) => void;
}

export function GamesView({ onSelectGame }: GamesViewProps) {
  const [query, setQuery] = useState('');
  const [genFilter, setGenFilter] = useState<number>(0);
  const [platformFilter, setPlatformFilter] = useState<GamePlatform | ''>('');

  const filteredGames = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MAINLINE_GAMES.filter((g) => {
      if (genFilter > 0 && g.generation !== genFilter) return false;
      if (platformFilter && g.platform !== platformFilter) return false;
      if (q) {
        const hay = `${g.title} ${g.region} ${g.platform} ${g.releaseYear} ${g.summary}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [query, genFilter, platformFilter]);

  const {
    visibleItems,
    visibleCount,
    totalCount,
    hasMore,
    isLoadingMore,
    loadMore,
    sentinelRef,
    remainingCount,
  } = useInfiniteList(filteredGames, {
    initialCount: GAMES_BATCH_SIZE,
    step: GAMES_BATCH_SIZE,
    resetKey: `${query}|${genFilter}|${platformFilter}`,
  });

  const hasFilters = Boolean(query || genFilter > 0 || platformFilter);

  return (
    <section className="pt-8 space-y-5 min-w-0">
      <div className="min-w-0">
        <h1 className="text-2xl sm:text-3xl font-display font-extrabold tracking-tight text-[var(--canvas-text)] truncate">
          Jogos Principais
        </h1>
        <p className="text-xs text-[var(--canvas-text-muted)] mt-1 font-mono-num">
          {MAINLINE_GAMES.length} títulos da série principal · Geração I à IX (1996–2022)
        </p>
      </div>

      {/* Search & Filters */}
      <div className="space-y-3 min-w-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex-1 min-w-0 flex items-center gap-2.5 px-3.5 min-h-[46px] rounded-[12px] surface-card focus-within:border-[var(--accent)] transition-colors">
            <Search className="h-4 w-4 shrink-0" style={{ color: 'var(--cat-purple)' }} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar jogo, região ou console (ex: Emerald, Hoenn, DS)"
              aria-label="Buscar jogos principais"
              className="flex-1 min-w-0 w-0 bg-transparent text-sm font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none"
            />
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setGenFilter(0);
                setPlatformFilter('');
              }}
              aria-label="Limpar filtros de jogos"
              title="Limpar filtros"
              className="min-h-[46px] min-w-[46px] shrink-0 flex items-center justify-center btn-secondary cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" style={{ color: 'var(--cat-coral)' }} />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 min-w-0">
          <select
            value={genFilter}
            onChange={(e) => setGenFilter(Number(e.target.value))}
            aria-label="Filtrar por geração"
            className="w-full min-h-[44px] px-3 rounded-[12px] surface-card text-xs font-bold text-[var(--text-primary)] outline-none"
          >
            <option value={0}>Todas as gerações (I–IX)</option>
            {GENERATIONS.map((g) => (
              <option key={g.id} value={g.id}>
                Geração {g.roman} — {g.region}
              </option>
            ))}
          </select>

          <select
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value as GamePlatform | '')}
            aria-label="Filtrar por console"
            className="w-full min-h-[44px] px-3 rounded-[12px] surface-card text-xs font-bold text-[var(--text-primary)] outline-none"
          >
            <option value="">Todos os consoles</option>
            {GAME_PLATFORMS.map((plat) => (
              <option key={plat} value={plat}>
                {plat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Games List with Official Covers & Infinite Scroll */}
      <div className="space-y-3 min-w-0">
        {visibleItems.length === 0 ? (
          <div className="surface-card p-8 text-center space-y-2">
            <Gamepad2 className="h-10 w-10 mx-auto opacity-80" style={{ color: 'var(--cat-purple)' }} />
            <p className="text-sm font-display font-extrabold text-[var(--text-primary)]">
              Nenhum jogo encontrado
            </p>
            <p className="text-xs text-[var(--text-secondary)]">
              Limpe os filtros para ver toda a linha principal da série.
            </p>
          </div>
        ) : (
          <div className="space-y-3 min-w-0">
            {visibleItems.map((game) => (
              <button
                key={game.id}
                type="button"
                onClick={() => onSelectGame(game)}
                className="w-full surface-card overflow-hidden text-left transition-transform active:translate-y-[2px] cursor-pointer min-w-0 block"
              >
                {/* Colored Banner Header Strip */}
                <div
                  style={{ backgroundColor: game.accentColor }}
                  className="pixel-grid-overlay px-3.5 py-2 flex items-center justify-between gap-2 text-white min-w-0"
                >
                  <span className="text-xs font-display font-extrabold pixel-text-shadow truncate">
                    Gen {game.generationRoman} · {game.region}
                  </span>
                  <span className="text-[11px] font-mono-num font-bold pixel-text-shadow shrink-0">
                    {game.releaseYear} · {game.platform}
                  </span>
                </div>

                {/* Card Body with Official Cover */}
                <div className="p-3.5 flex items-center gap-3.5 min-w-0">
                  <GameBoxCover game={game} compact />

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <h2 className="text-base font-display font-extrabold text-[var(--text-primary)] truncate">
                      {game.title}
                    </h2>
                    <p className="text-xs text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
                      {game.summary}
                    </p>
                    <p className="text-[11px] font-mono-num font-semibold text-[var(--text-muted)]">
                      Dex {game.dexRange} · {game.highlights.length} destaques
                    </p>
                  </div>

                  <ChevronRight className="h-5 w-5 text-[var(--text-muted)] shrink-0" />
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
          stepSize={GAMES_BATCH_SIZE}
          onLoadMore={loadMore}
          sentinelRef={sentinelRef}
        />
      </div>
    </section>
  );
}
