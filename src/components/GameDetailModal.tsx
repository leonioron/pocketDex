import { useEffect, useState } from 'react';
import { ArrowLeft, Calendar, Cpu, MapPin, Sparkles, X } from 'lucide-react';
import { getPokemonCardColor } from '../data/typesChart';
import { getOfficialArtworkUrl, getPixelSpriteUrl } from '../services/pokeapi';
import type { MainlineGame, PokemonSummary } from '../types/pokemon';
import { formatDexId, formatDisplayName } from '../utils/formatters';
import { GameBoxCover, GameCoverLightbox } from './GameMediaVisuals';
import { SpriteImage } from './SpriteImage';

interface GameDetailModalProps {
  game: MainlineGame | null;
  dexMap: Map<number, PokemonSummary>;
  onClose: () => void;
  onSelectPokemon: (id: number) => void;
}

export function GameDetailModal({
  game,
  dexMap,
  onClose,
  onSelectPokemon,
}: GameDetailModalProps) {
  const [coverOpen, setCoverOpen] = useState(false);

  useEffect(() => {
    setCoverOpen(false);
  }, [game?.id]);

  if (!game) return null;

  const renderPokemonStrip = (title: string, ids: number[]) => (
    <div className="space-y-2.5 min-w-0">
      <h3 className="text-xs font-pixel font-bold text-[var(--text-secondary)]">{title}</h3>
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 min-w-0">
        {ids.map((pid) => {
          const info = dexMap.get(pid);
          const bg = getPokemonCardColor(pid, info?.types ?? []);
          return (
            <button
              key={pid}
              type="button"
              onClick={() => {
                onClose();
                onSelectPokemon(pid);
              }}
              style={{ backgroundColor: bg }}
              className="rounded-2xl pixel-card-tile pixel-grid-overlay p-2 flex flex-col items-center justify-center gap-1 min-h-[96px] cursor-pointer min-w-0"
            >
              <SpriteImage
                src={getPixelSpriteUrl(pid)}
                fallbackSrc={getOfficialArtworkUrl(pid)}
                alt={info ? formatDisplayName(info.name) : `Pokemon ${pid}`}
                isPixelArt
                className="h-14 w-14 drop-shadow-[0_3px_0_rgba(0,0,0,0.3)]"
              />
              <span className="text-[10px] font-pixel font-bold text-white pixel-text-shadow truncate max-w-full">
                {info ? formatDisplayName(info.name) : formatDexId(pid)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm pt-safe-top px-0 sm:px-4 pb-0 sm:pb-4"
        role="dialog"
        aria-modal="true"
        aria-label={`Detalhes de ${game.title}`}
        onClick={onClose}
      >
        <div
          className="w-full max-w-full sm:max-w-xl min-w-0 max-h-full flex flex-col rounded-t-3xl sm:rounded-3xl surface-card shadow-2xl overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex-1 overflow-y-auto min-w-0">
            {/* Colored Pixel Hero Banner with Official Cover */}
            <div
              style={{ backgroundColor: game.accentColor }}
              className="rounded-b-[32px] pixel-grid-overlay px-4 pt-3 pb-6 text-white shadow-[0_6px_0_rgba(0,0,0,0.3)] min-w-0"
            >
              <div className="flex items-center justify-between gap-2 min-w-0">
                <div className="flex items-center gap-1.5 min-w-0">
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Voltar para Jogos"
                    className="min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center rounded-xl bg-black/20 hover:bg-black/30 text-white cursor-pointer"
                  >
                    <ArrowLeft className="h-5 w-5" />
                  </button>
                  <span className="font-pixel font-bold text-xs pixel-text-shadow truncate">
                    Geração {game.generationRoman}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Fechar detalhes do jogo"
                  className="min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center rounded-xl bg-black/25 hover:bg-black/40 text-white cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Official Cover + Title Block */}
              <div className="mt-3 flex flex-col items-center text-center gap-3 min-w-0">
                <GameBoxCover game={game} onClick={() => setCoverOpen(true)} />

                <div className="space-y-1.5 min-w-0 w-full">
                  <h2 className="text-xl sm:text-2xl font-pixel font-bold pixel-text-shadow">
                    {game.title}
                  </h2>

                  <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-white/90 font-mono-num">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {game.region}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {game.releaseYear}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Cpu className="h-3.5 w-3.5" />
                      {game.platform}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Content Body */}
            <div className="px-4 py-5 space-y-5 min-w-0">
              {/* Summary */}
              <div className="surface-inset rounded-2xl p-3.5 space-y-2 min-w-0">
                <div className="flex items-center justify-between text-xs font-mono-num text-[var(--text-muted)]">
                  <span>Visão geral</span>
                  <span>Dex {game.dexRange}</span>
                </div>
                <p className="text-sm text-[var(--text-primary)] leading-relaxed">
                  {game.summary}
                </p>
              </div>

              {/* Key Mechanics / Highlights */}
              <div className="space-y-2.5 min-w-0">
                <h3 className="text-xs font-pixel font-bold text-[var(--text-secondary)] flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
                  Principais marcos e mecânicas
                </h3>
                <ul className="space-y-2">
                  {game.highlights.map((item) => (
                    <li
                      key={item}
                      className="surface-inset rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-[var(--text-primary)] leading-snug"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              {renderPokemonStrip('Iniciais da Jornada', game.starterIds)}
              {renderPokemonStrip('Lendários em Destaque', game.legendaryIds)}
            </div>
          </div>
        </div>
      </div>

      <GameCoverLightbox
        game={game}
        open={coverOpen}
        onClose={() => setCoverOpen(false)}
      />
    </>
  );
}
