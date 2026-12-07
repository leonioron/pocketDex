import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Check,
  Heart,
  Image as ImageIcon,
  Loader2,
  Plus,
  Sparkles,
  Swords,
  X,
} from 'lucide-react';
import {
  getDefensiveProfile,
  getPokemonCardColor,
  TYPE_META_MAP,
} from '../data/typesChart';
import {
  fetchPokemonDetailHybrid,
  getOfficialArtworkUrl,
  getPixelSpriteUrl,
} from '../services/pokeapi';
import type {
  EvolutionStage,
  MoveLearnMethod,
  PokemonDetail,
} from '../types/pokemon';
import {
  formatDamageClassPt,
  formatDexId,
  formatDisplayName,
  formatHeightMeters,
  formatLearnMethodPt,
  formatWeightKg,
} from '../utils/formatters';
import { PaginationBar } from './PaginationBar';
import { SpriteImage } from './SpriteImage';

type DetailTab = 'stats' | 'sprites' | 'evolution' | 'moves';

interface PokemonDetailModalProps {
  pokemonId: number | null;
  isFavorite: boolean;
  isCaptured: boolean;
  isInTeam: boolean;
  teamFull: boolean;
  onClose: () => void;
  onSelectPokemon: (id: number) => void;
  onSelectMove: (moveName: string) => void;
  onToggleFavorite: (id: number) => void;
  onToggleCaptured: (id: number) => void;
  onToggleTeam: (id: number) => void;
}

const MOVES_PER_PAGE = 5;

const STAT_BAR_COLORS: Record<string, string> = {
  hp: '#D53B47',
  attack: '#F59E0B',
  defense: '#0EA5E9',
  'special-attack': '#8B5CF6',
  'special-defense': '#60A5FA',
  speed: '#22C55E',
};

function EvolutionNodeView({
  stage,
  currentId,
  onSelect,
}: {
  stage: EvolutionStage;
  currentId: number;
  onSelect: (id: number) => void;
}) {
  const isCurrent = stage.id === currentId;

  return (
    <div className="flex flex-col gap-3 min-w-0">
      <div className="flex items-center gap-3 min-w-0">
        {stage.triggerLabel && (
          <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] shrink-0">
            <ArrowRight className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span className="max-w-[110px] truncate">{stage.triggerLabel}</span>
          </div>
        )}

        <button
          type="button"
          onClick={() => onSelect(stage.id)}
          className={`flex items-center gap-3 p-2.5 rounded-xl min-h-[56px] min-w-0 flex-1 text-left transition-colors cursor-pointer ${
            isCurrent
              ? 'bg-[var(--accent-soft)] border-2 border-[var(--accent)]'
              : 'surface-inset hover:border-[var(--border-strong)]'
          }`}
        >
          <SpriteImage
            src={getPixelSpriteUrl(stage.id)}
            fallbackSrc={getOfficialArtworkUrl(stage.id)}
            alt={formatDisplayName(stage.name)}
            isPixelArt
            className="h-12 w-12 shrink-0"
          />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-mono-num text-[var(--text-muted)]">
              {formatDexId(stage.id)}
            </p>
            <p className="text-sm font-pixel font-bold text-[var(--text-primary)] truncate">
              {formatDisplayName(stage.name)}
            </p>
          </div>
        </button>
      </div>

      {stage.evolvesTo.length > 0 && (
        <div className="pl-4 sm:pl-6 space-y-2.5 border-l-2 border-[var(--border-subtle)] min-w-0">
          {stage.evolvesTo.map((child) => (
            <EvolutionNodeView
              key={child.id}
              stage={child}
              currentId={currentId}
              onSelect={onSelect}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function PokemonDetailModal({
  pokemonId,
  isFavorite,
  isCaptured,
  isInTeam,
  teamFull,
  onClose,
  onSelectPokemon,
  onSelectMove,
  onToggleFavorite,
  onToggleCaptured,
  onToggleTeam,
}: PokemonDetailModalProps) {
  const [detail, setDetail] = useState<PokemonDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [offlineNotice, setOfflineNotice] = useState(false);
  const [activeTab, setActiveTab] = useState<DetailTab>('stats');
  const [selectedSpriteId, setSelectedSpriteId] = useState<string>('pixel-classic');
  const [shinyMode, setShinyMode] = useState(false);
  const [moveFilter, setMoveFilter] = useState<'all' | MoveLearnMethod>('all');
  const [movePage, setMovePage] = useState(1);

  const movesListTopRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!pokemonId) return;
    let cancelled = false;
    setLoading(true);
    setOfflineNotice(false);
    setActiveTab('stats');
    setMovePage(1);
    setMoveFilter('all');

    fetchPokemonDetailHybrid(pokemonId).then(({ detail: fetched, fromOfflineFallback }) => {
      if (cancelled) return;
      setDetail(fetched);
      setOfflineNotice(fromOfflineFallback);
      if (fetched && fetched.generationSprites.length > 0) {
        setSelectedSpriteId(fetched.generationSprites[0].id);
      }
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [pokemonId]);

  const activeSprite = useMemo(() => {
    if (!detail || detail.generationSprites.length === 0) return null;
    return (
      detail.generationSprites.find((s) => s.id === selectedSpriteId) ??
      detail.generationSprites[0]
    );
  }, [detail, selectedSpriteId]);

  const activeSpriteUrl = useMemo(() => {
    if (!activeSprite) return pokemonId ? getPixelSpriteUrl(pokemonId) : '';
    if (shinyMode && activeSprite.shinyUrl) return activeSprite.shinyUrl;
    return activeSprite.normalUrl;
  }, [activeSprite, shinyMode, pokemonId]);

  const filteredMoves = useMemo(() => {
    if (!detail) return [];
    if (moveFilter === 'all') return detail.moves;
    return detail.moves.filter((m) => m.learnMethod === moveFilter);
  }, [detail, moveFilter]);

  const totalMovePages = Math.max(1, Math.ceil(filteredMoves.length / MOVES_PER_PAGE));
  const paginatedMoves = useMemo(() => {
    const start = (movePage - 1) * MOVES_PER_PAGE;
    return filteredMoves.slice(start, start + MOVES_PER_PAGE);
  }, [filteredMoves, movePage]);

  const defenseProfile = useMemo(() => {
    if (!detail) return null;
    return getDefensiveProfile(detail.types);
  }, [detail]);

  const totalBst = useMemo(() => {
    if (!detail) return 0;
    return detail.stats.reduce((sum, s) => sum + s.value, 0);
  }, [detail]);

  if (!pokemonId) return null;

  const heroColor = getPokemonCardColor(pokemonId, detail?.types ?? []);

  const handleMovePageChange = (nextPage: number) => {
    setMovePage(nextPage);
    movesListTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm pt-safe-top px-0 sm:px-4 pb-0 sm:pb-4"
      role="dialog"
      aria-modal="true"
      aria-label="Detalhes do Pokémon"
      onClick={onClose}
    >
      <div
        className="w-full max-w-full sm:max-w-xl min-w-0 max-h-full flex flex-col rounded-t-3xl sm:rounded-3xl surface-card shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Scrollable Full Detail Sheet (Screenshot-faithful Rounded Colored Hero + Dark Stats Body) */}
        <div className="flex-1 overflow-y-auto min-w-0">
          {/* Colored Curved Hero Header Banner (matching Charizard/Lapras reference screens!) */}
          <div
            style={{ backgroundColor: heroColor }}
            className="rounded-b-[36px] pixel-grid-overlay px-4 pt-3 pb-6 text-white shadow-[0_6px_0_rgba(0,0,0,0.3)] min-w-0"
          >
            {/* Top Navigation Bar inside Colored Banner */}
            <div className="flex items-center justify-between gap-2 min-w-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Voltar para Pokédex"
                  title="Voltar"
                  className="min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center rounded-xl bg-black/20 hover:bg-black/30 text-white cursor-pointer"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <span className="font-pixel font-bold text-sm pixel-text-shadow truncate">
                  DexPocket
                </span>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <span className="font-pixel font-mono-num text-xs font-bold mr-1 pixel-text-shadow">
                  {formatDexId(pokemonId)}
                </span>

                <button
                  type="button"
                  onClick={() => onToggleFavorite(pokemonId)}
                  aria-label={isFavorite ? 'Remover favorito' : 'Favoritar'}
                  title="Favorito"
                  className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl transition-colors cursor-pointer ${
                    isFavorite ? 'bg-black/35 text-[#FFE066]' : 'bg-black/20 text-white/85'
                  }`}
                >
                  <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
                </button>

                <button
                  type="button"
                  onClick={() => onToggleCaptured(pokemonId)}
                  aria-label={isCaptured ? 'Desmarcar capturado' : 'Capturado'}
                  title="Capturado"
                  className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl transition-colors cursor-pointer ${
                    isCaptured ? 'bg-black/35 text-[#6EE7B7]' : 'bg-black/20 text-white/85'
                  }`}
                >
                  <Check className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onToggleTeam(pokemonId)}
                  disabled={!isInTeam && teamFull}
                  aria-label={isInTeam ? 'Remover do time' : 'Adicionar ao time'}
                  title={isInTeam ? 'No time' : teamFull ? 'Time cheio' : 'Adicionar ao time'}
                  className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl transition-colors cursor-pointer disabled:opacity-40 ${
                    isInTeam ? 'bg-black/35 text-[#7DD3FC]' : 'bg-black/20 text-white/85'
                  }`}
                >
                  <Plus className={`h-4 w-4 transition-transform ${isInTeam ? 'rotate-45' : ''}`} />
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Fechar modal"
                  title="Fechar"
                  className="min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center rounded-xl bg-black/25 hover:bg-black/40 text-white cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Centered Hero Pixel Sprite Showcase */}
            <div className="relative mt-2 flex flex-col items-center justify-center min-w-0">
              <div className="h-40 w-40 sm:h-48 sm:w-48 flex items-center justify-center">
                <SpriteImage
                  src={activeSpriteUrl}
                  fallbackSrc={getOfficialArtworkUrl(pokemonId)}
                  alt={detail ? formatDisplayName(detail.name) : `Pokemon ${pokemonId}`}
                  isPixelArt={activeSprite ? activeSprite.isPixelArt : true}
                  className={
                    activeSprite?.isPixelArt !== false
                      ? 'h-40 w-40 sm:h-44 sm:w-44 drop-shadow-[0_6px_0_rgba(0,0,0,0.3)]'
                      : 'h-36 w-36 sm:h-44 sm:w-44 drop-shadow-[0_10px_14px_rgba(0,0,0,0.35)]'
                  }
                />
              </div>

              <div className="flex items-center justify-center gap-2 mt-1 min-w-0">
                <span className="text-[11px] font-pixel text-white/90 pixel-text-shadow truncate">
                  {activeSprite
                    ? `${activeSprite.generationLabel} · ${activeSprite.gameLabel}`
                    : 'Pixel Art'}
                </span>

                <button
                  type="button"
                  onClick={() => setShinyMode((prev) => !prev)}
                  disabled={!activeSprite?.shinyUrl}
                  aria-label={shinyMode ? 'Ver sprite normal' : 'Ver sprite shiny'}
                  title="Alternar Normal / Shiny"
                  className={`min-h-[44px] min-w-[44px] px-2.5 flex items-center justify-center gap-1 rounded-xl text-[11px] font-pixel transition-colors cursor-pointer disabled:opacity-35 shrink-0 ${
                    shinyMode && activeSprite?.shinyUrl
                      ? 'bg-[#FACC15] text-[#1A1204]'
                      : 'bg-black/25 text-white'
                  }`}
                >
                  <Sparkles className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Dark Surface Content Body */}
          <div className="px-4 py-5 space-y-5 min-w-0">
            {loading && !detail ? (
              <div className="flex flex-col items-center justify-center py-12 gap-3 text-[var(--text-secondary)]">
                <Loader2 className="h-7 w-7 animate-spin text-[var(--accent)]" />
                <p className="text-xs font-pixel">Buscando sprites, golpes e evoluções...</p>
              </div>
            ) : !detail ? (
              <div className="flex flex-col items-center justify-center py-12 text-center gap-3">
                <img
                  src="/icons/pokeball-fallback.svg"
                  alt="Offline"
                  className="h-14 w-14 opacity-75"
                />
                <p className="text-sm font-pixel text-[var(--text-primary)]">
                  Indisponível offline para {formatDexId(pokemonId)}
                </p>
                <p className="text-xs text-[var(--text-secondary)] max-w-xs">
                  Conecte-se uma vez à internet para salvar sprites de geração, golpes e evoluções no cache local.
                </p>
              </div>
            ) : (
              <>
                {offlineNotice && (
                  <div className="rounded-xl px-3 py-2 text-xs surface-inset text-[var(--text-secondary)] text-center">
                    Exibindo dados salvos localmente (modo offline).
                  </div>
                )}

                {/* Centered Name + Dual Type Blocks + Weight/Height (Exact Reference Rhythm!) */}
                <div className="text-center space-y-4 min-w-0">
                  <h2 className="text-2xl sm:text-3xl font-pixel font-bold text-[var(--text-primary)] truncate">
                    {formatDisplayName(detail.name)}
                  </h2>

                  {/* Centered Vibrant Type Blocks */}
                  <div className="flex items-center justify-center gap-3 flex-wrap">
                    {detail.types.map((t) => (
                      <span
                        key={t}
                        style={{ backgroundColor: TYPE_META_MAP[t].badgeBg }}
                        className="min-w-[104px] px-4 py-1.5 rounded-xl text-xs font-pixel font-bold text-white shadow-[0_3px_0_rgba(0,0,0,0.35)] border border-white/20"
                      >
                        {TYPE_META_MAP[t].labelPt}
                      </span>
                    ))}
                  </div>

                  {/* Weight & Height 2-Column Readout */}
                  <div className="grid grid-cols-2 gap-4 max-w-xs mx-auto pt-1">
                    <div>
                      <p className="text-lg sm:text-xl font-mono-num font-bold text-[var(--text-primary)]">
                        {formatWeightKg(detail.weightHg).toUpperCase()}
                      </p>
                      <p className="text-xs text-[var(--text-secondary)] mt-0.5">Peso</p>
                    </div>
                    <div>
                      <p className="text-lg sm:text-xl font-mono-num font-bold text-[var(--text-primary)]">
                        {formatHeightMeters(detail.heightDm).toUpperCase()}
                      </p>
                      <p className="text-xs text-[var(--text-secondary)] mt-0.5">Altura</p>
                    </div>
                  </div>
                </div>

                {/* 4 Section Tabs (Status default, Sprites, Evolução, Golpes) */}
                <div className="grid grid-cols-4 gap-1.5 p-1 rounded-2xl surface-inset min-w-0">
                  {(
                    [
                      { id: 'stats', label: 'Status', icon: BarChart3 },
                      { id: 'sprites', label: 'Sprites', icon: ImageIcon },
                      { id: 'evolution', label: 'Evolução', icon: ArrowRight },
                      { id: 'moves', label: 'Golpes', icon: Swords },
                    ] as const
                  ).map((t) => {
                    const Icon = t.icon;
                    const active = activeTab === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setActiveTab(t.id)}
                        className={`min-h-[44px] flex flex-col sm:flex-row items-center justify-center gap-1 rounded-xl text-[10px] sm:text-xs font-pixel font-bold transition-colors cursor-pointer whitespace-nowrap px-1 ${
                          active
                            ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{t.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* TAB: BASE STATS (Screenshot Multi-Color Bars on Crisp White Track!) */}
                {activeTab === 'stats' && (
                  <div className="space-y-5 min-w-0">
                    <div className="space-y-2.5 min-w-0">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-pixel font-bold text-[var(--text-primary)]">
                          Base Stats
                        </h3>
                        <span className="text-xs font-mono-num font-bold text-[var(--text-secondary)]">
                          BST {totalBst}
                        </span>
                      </div>

                      {detail.stats.map((st) => {
                        const pct = Math.min(100, Math.max(14, Math.round((st.value / 255) * 100)));
                        const barColor = STAT_BAR_COLORS[st.key] ?? '#EF4444';
                        return (
                          <div key={st.key} className="flex items-center gap-3 min-w-0">
                            <span className="w-10 text-xs font-pixel font-bold text-[var(--text-secondary)] shrink-0">
                              {st.label}
                            </span>

                            <div
                              className="flex-1 h-5 rounded-full overflow-hidden min-w-0 relative shadow-inner"
                              style={{ backgroundColor: 'var(--stat-track)' }}
                            >
                              <div
                                className="h-full rounded-full flex items-center justify-end pr-2 transition-all duration-300"
                                style={{
                                  width: `${pct}%`,
                                  backgroundColor: barColor,
                                }}
                              >
                                <span className="text-[10px] font-mono-num font-bold text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.6)] whitespace-nowrap">
                                  {st.value}/255
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed surface-inset rounded-2xl p-3.5">
                      {detail.flavorText}
                    </p>

                    {/* Abilities */}
                    <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)] min-w-0">
                      <h3 className="text-xs font-pixel font-bold text-[var(--text-secondary)]">
                        Habilidades
                      </h3>
                      <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-[var(--text-primary)]">
                        {detail.abilities.map((ab) => (
                          <span key={ab.name} className="inline-flex items-center gap-1.5">
                            <span className="font-semibold">{formatDisplayName(ab.name)}</span>
                            {ab.isHidden && (
                              <span className="text-xs text-[var(--text-muted)]">(Oculta)</span>
                            )}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Type Effectiveness */}
                    {defenseProfile && (
                      <div className="space-y-3 pt-2 border-t border-[var(--border-subtle)] min-w-0">
                        <h3 className="text-xs font-pixel font-bold text-[var(--text-secondary)]">
                          Efetividade Defensiva
                        </h3>

                        {defenseProfile.weaknesses.length > 0 && (
                          <div className="space-y-1">
                            <p className="text-xs text-[var(--danger)] font-semibold">Fraquezas</p>
                            <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-[var(--text-primary)]">
                              {defenseProfile.weaknesses.map((w) => (
                                <span key={w.type} className="inline-flex items-center gap-1.5 font-mono-num">
                                  <span
                                    className="h-2.5 w-2.5 rounded-sm"
                                    style={{ backgroundColor: TYPE_META_MAP[w.type].color }}
                                  />
                                  <span>{TYPE_META_MAP[w.type].labelPt}</span>
                                  <span className="text-[var(--text-muted)]">{w.multiplier}×</span>
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {defenseProfile.resistances.length > 0 && (
                          <div className="space-y-1">
                            <p className="text-xs text-[var(--success)] font-semibold">Resistências</p>
                            <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-[var(--text-primary)]">
                              {defenseProfile.resistances.map((r) => (
                                <span key={r.type} className="inline-flex items-center gap-1.5 font-mono-num">
                                  <span
                                    className="h-2.5 w-2.5 rounded-sm"
                                    style={{ backgroundColor: TYPE_META_MAP[r.type].color }}
                                  />
                                  <span>{TYPE_META_MAP[r.type].labelPt}</span>
                                  <span className="text-[var(--text-muted)]">{r.multiplier}×</span>
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {defenseProfile.immunities.length > 0 && (
                          <div className="space-y-1">
                            <p className="text-xs text-[var(--secondary-accent)] font-semibold">Imunidades</p>
                            <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-[var(--text-primary)]">
                              {defenseProfile.immunities.map((im) => (
                                <span key={im} className="inline-flex items-center gap-1.5 font-mono-num">
                                  <span
                                    className="h-2.5 w-2.5 rounded-sm"
                                    style={{ backgroundColor: TYPE_META_MAP[im].color }}
                                  />
                                  <span>{TYPE_META_MAP[im].labelPt}</span>
                                  <span className="text-[var(--text-muted)]">0×</span>
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* TAB: SPRITES BY GENERATION */}
                {activeTab === 'sprites' && (
                  <div className="space-y-3 min-w-0">
                    <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                      <span>Sprites dos jogos por geração</span>
                      <span className="font-mono-num">{detail.generationSprites.length} versões</span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 min-w-0">
                      {detail.generationSprites.map((sprite) => {
                        const selected = activeSprite?.id === sprite.id;
                        const previewUrl =
                          shinyMode && sprite.shinyUrl ? sprite.shinyUrl : sprite.normalUrl;
                        return (
                          <button
                            key={sprite.id}
                            type="button"
                            onClick={() => setSelectedSpriteId(sprite.id)}
                            className={`p-3 rounded-2xl flex flex-col items-center gap-2 text-center transition-colors cursor-pointer min-w-0 ${
                              selected
                                ? 'bg-[var(--accent-soft)] border-2 border-[var(--accent)]'
                                : 'surface-inset hover:border-[var(--border-strong)]'
                            }`}
                          >
                            <div className="h-16 w-16 flex items-center justify-center">
                              <SpriteImage
                                src={previewUrl}
                                fallbackSrc={getOfficialArtworkUrl(detail.id)}
                                alt={`${detail.name} ${sprite.gameLabel}`}
                                isPixelArt={sprite.isPixelArt}
                                className="h-16 w-16"
                              />
                            </div>
                            <div className="w-full min-w-0">
                              <p className="text-[10px] font-pixel text-[var(--text-muted)]">
                                {sprite.generationLabel}
                              </p>
                              <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                                {sprite.gameLabel}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* TAB: EVOLUTION CHAIN */}
                {activeTab === 'evolution' && (
                  <div className="space-y-3 min-w-0">
                    <p className="text-xs text-[var(--text-secondary)]">
                      Toque em qualquer estágio para abrir sua ficha completa.
                    </p>
                    {detail.evolutionChain ? (
                      <EvolutionNodeView
                        stage={detail.evolutionChain}
                        currentId={detail.id}
                        onSelect={onSelectPokemon}
                      />
                    ) : (
                      <div className="surface-inset rounded-2xl p-5 text-center text-sm text-[var(--text-secondary)]">
                        Este Pokémon não possui cadeia evolutiva registrada.
                      </div>
                    )}
                  </div>
                )}

                {/* TAB: MOVES (PAGINATED 5 PER PAGE + SCROLL TO TOP) */}
                {activeTab === 'moves' && (
                  <div ref={movesListTopRef} className="space-y-3 min-w-0">
                    <div className="flex items-center gap-1.5 overflow-x-auto thin-scroll pb-1 min-w-0">
                      {(
                        [
                          { id: 'all', label: 'Todos' },
                          { id: 'level-up', label: 'Nível' },
                          { id: 'machine', label: 'TM/HM' },
                          { id: 'egg', label: 'Ovo' },
                          { id: 'tutor', label: 'Tutor' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setMoveFilter(opt.id);
                            setMovePage(1);
                          }}
                          className={`min-h-[44px] px-3.5 rounded-xl text-[11px] font-pixel font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                            moveFilter === opt.id
                              ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                              : 'surface-inset text-[var(--text-secondary)]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    {paginatedMoves.length === 0 ? (
                      <div className="surface-inset rounded-2xl p-6 text-center text-xs text-[var(--text-secondary)]">
                        Nenhum golpe encontrado neste filtro.
                      </div>
                    ) : (
                      <div className="divide-y divide-[var(--border-subtle)] surface-inset rounded-2xl overflow-hidden min-w-0">
                        {paginatedMoves.map((mv) => (
                          <button
                            key={`${mv.name}-${mv.learnMethod}`}
                            type="button"
                            onClick={() => onSelectMove(mv.name)}
                            className="w-full min-h-[56px] px-3.5 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-white/5 transition-colors cursor-pointer min-w-0"
                          >
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-pixel font-bold text-[var(--text-primary)] truncate">
                                {formatDisplayName(mv.name)}
                              </p>
                              <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)] mt-0.5 truncate">
                                <span>
                                  {mv.learnMethod === 'level-up' && mv.levelLearnedAt > 0
                                    ? `Nv. ${mv.levelLearnedAt}`
                                    : formatLearnMethodPt(mv.learnMethod)}
                                </span>
                                {mv.type && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="inline-flex items-center gap-1">
                                      <span
                                        className="h-2.5 w-2.5 rounded-sm"
                                        style={{ backgroundColor: TYPE_META_MAP[mv.type].color }}
                                      />
                                      {TYPE_META_MAP[mv.type].labelPt}
                                    </span>
                                  </>
                                )}
                                {mv.damageClass && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span>{formatDamageClassPt(mv.damageClass)}</span>
                                  </>
                                )}
                              </div>
                            </div>

                            <div className="text-right font-mono-num text-xs text-[var(--text-secondary)] shrink-0">
                              {mv.power !== undefined ? (
                                <span>{mv.power ? `PWR ${mv.power}` : 'STATUS'}</span>
                              ) : (
                                <span className="text-[var(--accent)] font-pixel">VER</span>
                              )}
                            </div>
                          </button>
                        ))}
                      </div>
                    )}

                    <PaginationBar
                      currentPage={movePage}
                      totalPages={totalMovePages}
                      totalItems={filteredMoves.length}
                      pageSize={MOVES_PER_PAGE}
                      onPageChange={handleMovePageChange}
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
