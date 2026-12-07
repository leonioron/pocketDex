import { useMemo, useRef, useState } from 'react';
import {
  Check,
  Eye,
  Heart,
  Minus,
  Plus,
  ShieldAlert,
  Trash2,
  X,
} from 'lucide-react';
import { SEED_MOVES } from '../data/seedCatalog';
import { analyzeTeamDefense, getPokemonCardColor, TYPE_META_MAP } from '../data/typesChart';
import { getOfficialArtworkUrl, getPixelSpriteUrl } from '../services/pokeapi';
import type { PokemonSummary, PokemonTypeName, TeamMember } from '../types/pokemon';
import {
  clampLevel,
  formatDexId,
  formatDisplayName,
  formatLocalDateBR,
  sanitizeNickname,
} from '../utils/formatters';
import { PaginationBar } from './PaginationBar';
import { SpriteImage } from './SpriteImage';

const COLLECTION_PAGE_SIZE = 5;

interface TeamViewProps {
  team: TeamMember[];
  favorites: number[];
  captured: Record<number, string>;
  dexMap: Map<number, PokemonSummary>;
  onUpdateMember: (slotId: string, patch: Partial<TeamMember>) => void;
  onRemoveMember: (slotId: string) => void;
  onSelectPokemon: (id: number) => void;
  onSelectMove: (moveName: string) => void;
  onToggleTeam: (pokemonId: number) => void;
}

export function TeamView({
  team,
  favorites,
  captured,
  dexMap,
  onUpdateMember,
  onRemoveMember,
  onSelectPokemon,
  onSelectMove,
  onToggleTeam,
}: TeamViewProps) {
  const [confirmRemoveSlot, setConfirmRemoveSlot] = useState<string | null>(null);
  const [collectionTab, setCollectionTab] = useState<'favorites' | 'captured'>('favorites');
  const [collectionPage, setCollectionPage] = useState(1);
  const [moveDraftBySlot, setMoveDraftBySlot] = useState<Record<string, string>>({});

  const collectionTopRef = useRef<HTMLDivElement>(null);

  const teamTypeMatrix = useMemo(() => {
    const typesList: PokemonTypeName[][] = team
      .map((m) => dexMap.get(m.pokemonId)?.types ?? [])
      .filter((t) => t.length > 0);
    return analyzeTeamDefense(typesList);
  }, [team, dexMap]);

  const riskyWeaknesses = useMemo(
    () => teamTypeMatrix.filter((row) => row.weakCount >= 2).sort((a, b) => b.weakCount - a.weakCount),
    [teamTypeMatrix]
  );

  const strongCoverage = useMemo(
    () =>
      teamTypeMatrix
        .filter((row) => row.resistCount + row.immuneCount >= 2)
        .sort((a, b) => b.resistCount + b.immuneCount - (a.resistCount + a.immuneCount))
        .slice(0, 6),
    [teamTypeMatrix]
  );

  const collectionIds = useMemo(() => {
    if (collectionTab === 'favorites') {
      return [...favorites].sort((a, b) => a - b);
    }
    return Object.keys(captured)
      .map(Number)
      .sort((a, b) => a - b);
  }, [collectionTab, favorites, captured]);

  const totalCollectionPages = Math.max(1, Math.ceil(collectionIds.length / COLLECTION_PAGE_SIZE));
  const safeCollectionPage = Math.min(collectionPage, totalCollectionPages);

  const paginatedCollection = useMemo(() => {
    const start = (safeCollectionPage - 1) * COLLECTION_PAGE_SIZE;
    return collectionIds.slice(start, start + COLLECTION_PAGE_SIZE);
  }, [collectionIds, safeCollectionPage]);

  const teamPokemonIds = useMemo(() => new Set(team.map((m) => m.pokemonId)), [team]);

  const handleCollectionPageChange = (nextPage: number) => {
    setCollectionPage(nextPage);
    collectionTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleAddMoveToSlot = (member: TeamMember) => {
    const chosen = (moveDraftBySlot[member.slotId] ?? '').trim().toLowerCase();
    if (!chosen || member.selectedMoves.length >= 4 || member.selectedMoves.includes(chosen)) {
      return;
    }
    onUpdateMember(member.slotId, {
      selectedMoves: [...member.selectedMoves, chosen],
    });
    setMoveDraftBySlot((prev) => ({ ...prev, [member.slotId]: '' }));
  };

  const handleRemoveMoveFromSlot = (member: TeamMember, mv: string) => {
    onUpdateMember(member.slotId, {
      selectedMoves: member.selectedMoves.filter((m) => m !== mv),
    });
  };

  return (
    <section className="pt-8 space-y-6 min-w-0">
      <div className="flex items-end justify-between gap-3 min-w-0">
        <div className="min-w-0">
          <h1 className="text-2xl font-display font-bold tracking-tight text-[var(--text-primary)]">
            Meu Time
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1 font-mono-num">
            {team.length} / 6 slots ativos · cobertura defensiva automática
          </p>
        </div>
      </div>

      {/* Team Slots Grid */}
      {team.length === 0 ? (
        <div className="surface-card rounded-2xl p-8 text-center space-y-2">
          <img
            src="/icons/pokeball-fallback.svg"
            alt="Time vazio"
            className="h-14 w-14 mx-auto opacity-75"
          />
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            Seu time está vazio
          </p>
          <p className="text-xs text-[var(--text-secondary)]">
            Toque no botão + de qualquer Pokémon na Pokédex para montar seu elenco de até 6 membros.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 min-w-0">
          {team.map((member) => {
            const info = dexMap.get(member.pokemonId);
            const displayName = info ? formatDisplayName(info.name) : `Pokémon ${member.pokemonId}`;
            const sprite =
              info?.spriteUrl ??
              `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${member.pokemonId}.png`;
            const isConfirmingDelete = confirmRemoveSlot === member.slotId;

            return (
              <article
                key={member.slotId}
                className="surface-card rounded-2xl p-4 space-y-3.5 min-w-0"
              >
                {/* Header Row */}
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => onSelectPokemon(member.pokemonId)}
                    style={{ backgroundColor: getPokemonCardColor(member.pokemonId, info?.types ?? []) }}
                    className="h-16 w-16 rounded-xl pixel-card-tile pixel-grid-overlay flex items-center justify-center p-1 shrink-0 cursor-pointer"
                    aria-label={`Abrir detalhes de ${displayName}`}
                  >
                    <SpriteImage
                      src={getPixelSpriteUrl(member.pokemonId)}
                      fallbackSrc={sprite}
                      alt={displayName}
                      isPixelArt
                      className="h-14 w-14"
                    />
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-xs font-mono-num text-[var(--text-muted)]">
                      <span>{formatDexId(member.pokemonId)}</span>
                      <span aria-hidden="true">·</span>
                      <span>Nv. {member.level}</span>
                    </div>
                    <h2 className="text-base font-display font-bold text-[var(--text-primary)] truncate">
                      {member.nickname ? `${member.nickname} (${displayName})` : displayName}
                    </h2>
                    {info && info.types.length > 0 && (
                      <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)] mt-0.5">
                        {info.types.map((t, i) => (
                          <span key={t} className="inline-flex items-center gap-1">
                            {i > 0 && <span aria-hidden="true">·</span>}
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{ backgroundColor: TYPE_META_MAP[t].color }}
                            />
                            {TYPE_META_MAP[t].labelPt}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onSelectPokemon(member.pokemonId)}
                      aria-label="Inspecionar Pokémon"
                      title="Ver ficha"
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl surface-inset text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      <Eye className="h-4 w-4" />
                    </button>

                    {isConfirmingDelete ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            onRemoveMember(member.slotId);
                            setConfirmRemoveSlot(null);
                          }}
                          aria-label="Confirmar remoção"
                          title="Confirmar remoção"
                          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-[var(--danger)] text-white cursor-pointer"
                        >
                          <Check className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmRemoveSlot(null)}
                          aria-label="Cancelar remoção"
                          title="Cancelar"
                          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl surface-inset text-[var(--text-primary)] cursor-pointer"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmRemoveSlot(member.slotId)}
                        aria-label="Remover do time"
                        title="Remover do time"
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl surface-inset text-[var(--text-muted)] hover:text-[var(--danger)] cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Nickname + Level Stepper (strict flex-1 min-w-0 w-0 on inputs!) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 min-w-0">
                  <div className="flex items-center min-w-0 surface-inset rounded-xl px-3 min-h-[44px]">
                    <input
                      type="text"
                      value={member.nickname}
                      onChange={(e) =>
                        onUpdateMember(member.slotId, {
                          nickname: sanitizeNickname(e.target.value),
                        })
                      }
                      placeholder="Apelido opcional"
                      aria-label={`Apelido para ${displayName}`}
                      className="flex-1 min-w-0 w-0 bg-transparent text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none"
                    />
                  </div>

                  <div className="flex items-center gap-1 min-w-0">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateMember(member.slotId, {
                          level: clampLevel(member.level - 1),
                        })
                      }
                      aria-label="Diminuir nível"
                      className="min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center rounded-xl surface-inset text-[var(--text-primary)] cursor-pointer"
                    >
                      <Minus className="h-4 w-4" />
                    </button>

                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={member.level}
                      onChange={(e) =>
                        onUpdateMember(member.slotId, {
                          level: clampLevel(Number(e.target.value)),
                        })
                      }
                      aria-label={`Nível de ${displayName}`}
                      className="flex-1 min-w-0 w-0 min-h-[44px] text-center font-mono-num text-sm font-bold surface-inset rounded-xl text-[var(--text-primary)] outline-none"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        onUpdateMember(member.slotId, {
                          level: clampLevel(member.level + 1),
                        })
                      }
                      aria-label="Aumentar nível"
                      className="min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center rounded-xl surface-inset text-[var(--text-primary)] cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Selected Moves (up to 4) */}
                <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)] min-w-0">
                  <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                    <span>Golpes equipados</span>
                    <span className="font-mono-num">{member.selectedMoves.length} / 4</span>
                  </div>

                  {member.selectedMoves.length > 0 && (
                    <div className="grid grid-cols-2 gap-1.5 min-w-0">
                      {member.selectedMoves.map((mv) => (
                        <div
                          key={mv}
                          className="flex items-center justify-between gap-1 surface-inset rounded-xl pl-2.5 pr-1 min-h-[44px] min-w-0"
                        >
                          <button
                            type="button"
                            onClick={() => onSelectMove(mv)}
                            className="text-xs font-medium text-[var(--text-primary)] truncate text-left flex-1 min-w-0 cursor-pointer hover:text-[var(--accent)]"
                          >
                            {formatDisplayName(mv)}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveMoveFromSlot(member, mv)}
                            aria-label={`Remover golpe ${mv}`}
                            className="min-h-[36px] min-w-[36px] shrink-0 flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--danger)] cursor-pointer"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {member.selectedMoves.length < 4 && (
                    <div className="flex items-center gap-1.5 min-w-0">
                      <select
                        value={moveDraftBySlot[member.slotId] ?? ''}
                        onChange={(e) =>
                          setMoveDraftBySlot((prev) => ({
                            ...prev,
                            [member.slotId]: e.target.value,
                          }))
                        }
                        aria-label="Selecionar golpe para equipar"
                        className="flex-1 min-w-0 w-0 min-h-[44px] px-2.5 rounded-xl surface-inset text-xs text-[var(--text-primary)] outline-none"
                      >
                        <option value="">Adicionar golpe...</option>
                        {SEED_MOVES.filter((m) => !member.selectedMoves.includes(m.name)).map(
                          (m) => (
                            <option key={m.name} value={m.name}>
                              {formatDisplayName(m.name)} ({TYPE_META_MAP[m.type].labelPt})
                            </option>
                          )
                        )}
                      </select>

                      <button
                        type="button"
                        onClick={() => handleAddMoveToSlot(member)}
                        disabled={!moveDraftBySlot[member.slotId]}
                        aria-label="Equipar golpe selecionado"
                        className="min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] disabled:opacity-35 cursor-pointer"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Defensive Coverage Matrix */}
      {team.length > 0 && (
        <div className="surface-card rounded-2xl p-4 space-y-3 min-w-0">
          <div className="flex items-center gap-2 text-sm font-display font-bold text-[var(--text-primary)]">
            <ShieldAlert className="h-4 w-4 text-[var(--accent)] shrink-0" />
            <span>Análise Defensiva do Time</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 min-w-0">
            <div className="space-y-1.5 min-w-0">
              <p className="text-xs font-semibold text-[var(--danger)]">
                Fraquezas compartilhadas (2+ membros)
              </p>
              {riskyWeaknesses.length === 0 ? (
                <p className="text-xs text-[var(--text-secondary)]">
                  Nenhuma fraqueza crítica acumulada no elenco atual.
                </p>
              ) : (
                <div className="flex flex-wrap gap-x-3 gap-y-1.5 text-xs text-[var(--text-primary)]">
                  {riskyWeaknesses.map((row) => (
                    <span key={row.type} className="inline-flex items-center gap-1.5 font-mono-num">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: TYPE_META_MAP[row.type].color }}
                      />
                      <span>{TYPE_META_MAP[row.type].labelPt}</span>
                      <span className="text-[var(--danger)]">({row.weakCount})</span>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-1.5 min-w-0">
              <p className="text-xs font-semibold text-[var(--success)]">
                Principais resistências e imunidades
              </p>
              {strongCoverage.length === 0 ? (
                <p className="text-xs text-[var(--text-secondary)]">
                  Adicione mais Pokémon com tipos variados para ampliar a cobertura.
                </p>
              ) : (
                <div className="flex flex-wrap gap-x-3 gap-y-1.5 text-xs text-[var(--text-primary)]">
                  {strongCoverage.map((row) => (
                    <span key={row.type} className="inline-flex items-center gap-1.5 font-mono-num">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: TYPE_META_MAP[row.type].color }}
                      />
                      <span>{TYPE_META_MAP[row.type].labelPt}</span>
                      <span className="text-[var(--success)]">
                        ({row.resistCount + row.immuneCount})
                      </span>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Collection Section (5 items per page + scroll-to-top) */}
      <div ref={collectionTopRef} className="scroll-mt-28 space-y-3 pt-2 min-w-0">
        <div className="flex items-center justify-between gap-2 min-w-0">
          <h2 className="text-lg font-display font-bold text-[var(--text-primary)]">
            Coleção Salva
          </h2>

          <div className="flex items-center gap-1 p-1 rounded-xl surface-card shrink-0">
            <button
              type="button"
              onClick={() => {
                setCollectionTab('favorites');
                setCollectionPage(1);
              }}
              className={`min-h-[44px] px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                collectionTab === 'favorites'
                  ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              <Heart className="h-3.5 w-3.5" />
              <span className="font-mono-num">{favorites.length}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setCollectionTab('captured');
                setCollectionPage(1);
              }}
              className={`min-h-[44px] px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                collectionTab === 'captured'
                  ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              <Check className="h-3.5 w-3.5" />
              <span className="font-mono-num">{Object.keys(captured).length}</span>
            </button>
          </div>
        </div>

        {paginatedCollection.length === 0 ? (
          <div className="surface-card rounded-2xl p-6 text-center text-xs text-[var(--text-secondary)]">
            Nenhum Pokémon salvo nesta lista ainda.
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-subtle)] surface-card rounded-2xl overflow-hidden min-w-0">
            {paginatedCollection.map((pid) => {
              const info = dexMap.get(pid);
              const inTeam = teamPokemonIds.has(pid);
              const sprite =
                info?.spriteUrl ??
                `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${pid}.png`;

              return (
                <div
                  key={pid}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 min-w-0"
                >
                  <button
                    type="button"
                    onClick={() => onSelectPokemon(pid)}
                    className="flex items-center gap-3 flex-1 min-w-0 text-left cursor-pointer"
                  >
                    <div
                      style={{ backgroundColor: getPokemonCardColor(pid, info?.types ?? []) }}
                      className="h-12 w-12 rounded-xl pixel-grid-overlay flex items-center justify-center shrink-0 border border-white/20"
                    >
                      <SpriteImage
                        src={getPixelSpriteUrl(pid)}
                        fallbackSrc={getOfficialArtworkUrl(pid)}
                        alt={info ? formatDisplayName(info.name) : `Pokemon ${pid}`}
                        isPixelArt
                        className="h-11 w-11"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                        {info ? formatDisplayName(info.name) : `Pokémon ${pid}`}
                      </p>
                      <p className="text-xs font-mono-num text-[var(--text-muted)]">
                        {formatDexId(pid)}
                        {captured[pid] ? ` · Capturado em ${formatLocalDateBR(captured[pid])}` : ''}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleTeam(pid)}
                    disabled={!inTeam && team.length >= 6}
                    aria-label={inTeam ? 'Remover do time' : 'Adicionar ao time'}
                    title={inTeam ? 'Remover do time' : 'Adicionar ao time'}
                    className={`min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center rounded-xl transition-colors cursor-pointer disabled:opacity-35 ${
                      inTeam
                        ? 'bg-[var(--secondary-soft)] text-[var(--secondary-accent)]'
                        : 'surface-inset text-[var(--text-secondary)]'
                    }`}
                  >
                    <Plus className={`h-4 w-4 transition-transform ${inTeam ? 'rotate-45' : ''}`} />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        <PaginationBar
          currentPage={safeCollectionPage}
          totalPages={totalCollectionPages}
          totalItems={collectionIds.length}
          pageSize={COLLECTION_PAGE_SIZE}
          onPageChange={handleCollectionPageChange}
        />
      </div>
    </section>
  );
}
