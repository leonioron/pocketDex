import { useEffect, useMemo, useRef, useState } from 'react';
import { CloudDownload, Loader2, RotateCcw, Search } from 'lucide-react';
import { POKEMON_TYPES, TYPE_META_MAP } from '../data/typesChart';
import { fetchMoveDetailHybrid } from '../services/pokeapi';
import type { MoveDamageClass, MoveEntry, PokemonTypeName } from '../types/pokemon';
import { formatDamageClassPt, formatDisplayName } from '../utils/formatters';
import { PaginationBar } from './PaginationBar';

const MOVES_PAGE_SIZE = 5;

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
  const [page, setPage] = useState(1);
  const [fetchingRemote, setFetchingRemote] = useState(false);

  const listTopRef = useRef<HTMLDivElement>(null);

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

  useEffect(() => {
    setPage(1);
  }, [query, typeFilter, classFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredMoves.length / MOVES_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const paginatedMoves = useMemo(() => {
    const start = (safePage - 1) * MOVES_PAGE_SIZE;
    return filteredMoves.slice(start, start + MOVES_PAGE_SIZE);
  }, [filteredMoves, safePage]);

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
    listTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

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
        <h1 className="text-2xl font-display font-bold tracking-tight text-[var(--text-primary)]">
          Enciclopédia de Golpes
        </h1>
        <p className="text-xs text-[var(--text-secondary)] mt-1 font-mono-num">
          {movesCatalog.length} golpes disponíveis offline + busca sob demanda
        </p>
      </div>

      {/* Search & Filters */}
      <div className="space-y-3 min-w-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex-1 min-w-0 flex items-center gap-2.5 px-3.5 min-h-[46px] rounded-2xl surface-card focus-within:border-[var(--accent)] transition-colors">
            <Search className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar golpe (ex: Thunderbolt, Ice Beam)"
              aria-label="Buscar golpe"
              className="flex-1 min-w-0 w-0 bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none"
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
              className="min-h-[46px] min-w-[46px] shrink-0 flex items-center justify-center rounded-2xl surface-card text-[var(--text-secondary)] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 min-w-0">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as PokemonTypeName | '')}
            aria-label="Filtrar golpe por tipo"
            className="w-full min-h-[44px] px-3 rounded-xl surface-card text-xs font-medium text-[var(--text-primary)] outline-none"
          >
            <option value="">Todos os tipos</option>
            {POKEMON_TYPES.map((t) => (
              <option key={t.name} value={t.name}>
                {t.labelPt}
              </option>
            ))}
          </select>

          <div className="grid grid-cols-4 gap-1 p-1 rounded-xl surface-card min-w-0">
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
                className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  classFilter === opt.id
                    ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Moves List (5 per page + scroll-to-top) */}
      <div ref={listTopRef} className="scroll-mt-28 space-y-3 min-w-0">
        {paginatedMoves.length === 0 ? (
          <div className="surface-card rounded-2xl p-8 text-center space-y-3">
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              Nenhum golpe local corresponde à busca
            </p>
            {query.trim().length >= 3 && (
              <button
                type="button"
                onClick={handleFetchOnlineMove}
                disabled={fetchingRemote}
                className="min-h-[44px] px-4 inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] text-xs font-semibold cursor-pointer disabled:opacity-50"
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
            {paginatedMoves.map((mv) => (
              <button
                key={mv.name}
                type="button"
                onClick={() => onSelectMove(mv.name)}
                className="w-full surface-card rounded-2xl p-3.5 flex items-center justify-between gap-3 text-left hover:border-[var(--border-strong)] transition-colors cursor-pointer min-w-0"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: TYPE_META_MAP[mv.type].color }}
                    />
                    <h2 className="text-sm sm:text-base font-display font-bold text-[var(--text-primary)] truncate">
                      {formatDisplayName(mv.name)}
                    </h2>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)] truncate">
                    <span>{TYPE_META_MAP[mv.type].labelPt}</span>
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

        <PaginationBar
          currentPage={safePage}
          totalPages={totalPages}
          totalItems={filteredMoves.length}
          pageSize={MOVES_PAGE_SIZE}
          onPageChange={handlePageChange}
        />
      </div>
    </section>
  );
}
