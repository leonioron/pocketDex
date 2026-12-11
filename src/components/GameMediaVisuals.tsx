import { useState } from 'react';
import { Expand, X } from 'lucide-react';
import { getOfficialCoverUrl } from '../data/gameMedia';
import type { MainlineGame } from '../types/pokemon';

interface GameBoxCoverProps {
  game: MainlineGame;
  compact?: boolean;
  onClick?: () => void;
}

export function GameBoxCover({ game, compact = false, onClick }: GameBoxCoverProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const coverUrl = getOfficialCoverUrl(game.id);

  const frame = (
    <div
      className={`relative overflow-hidden select-none border-2 border-white/25 bg-black/30 shadow-[0_6px_0_rgba(0,0,0,0.35)] flex items-center justify-center ${
        compact
          ? 'w-[84px] h-[96px] sm:w-[96px] sm:h-[108px] rounded-xl shrink-0 p-1'
          : 'w-full max-w-[270px] min-h-[170px] max-h-[240px] mx-auto rounded-2xl p-2'
      }`}
    >
      {!imgFailed ? (
        <img
          src={coverUrl}
          alt={`Capa oficial de ${game.title}`}
          loading="lazy"
          decoding="async"
          onError={() => setImgFailed(true)}
          className={`w-full h-full object-contain rounded-lg ${
            compact ? 'max-h-[88px] sm:max-h-[100px]' : 'max-h-[220px]'
          }`}
        />
      ) : (
        <div
          style={{ backgroundColor: game.accentColor }}
          className="w-full h-full rounded-lg pixel-grid-overlay flex flex-col items-center justify-center p-2 text-center text-white"
        >
          <span className="text-[10px] font-pixel font-bold pixel-text-shadow leading-tight">
            {game.title}
          </span>
        </div>
      )}

      {onClick && !compact && (
        <span className="absolute bottom-2 right-2 z-10 h-7 w-7 rounded-lg bg-black/65 text-white flex items-center justify-center border border-white/20">
          <Expand className="h-3.5 w-3.5" />
        </span>
      )}
    </div>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={`Ampliar capa oficial de ${game.title}`}
        className="block mx-auto cursor-pointer active:scale-[0.98] transition-transform"
      >
        {frame}
      </button>
    );
  }

  return frame;
}

interface GameCoverLightboxProps {
  game: MainlineGame;
  open: boolean;
  onClose: () => void;
}

export function GameCoverLightbox({ game, open, onClose }: GameCoverLightboxProps) {
  if (!open) return null;

  const coverUrl = getOfficialCoverUrl(game.id);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-md pt-safe-top pb-safe-bottom px-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Capa oficial de ${game.title}`}
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl py-4 flex flex-col gap-4 min-w-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 text-white min-w-0">
          <div className="min-w-0">
            <p className="text-xs font-pixel font-bold truncate">{game.title}</p>
            <p className="text-[11px] text-white/70 font-mono-num">
              Capa Oficial · {game.platform} ({game.releaseYear})
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar visualização da capa"
            className="min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center rounded-xl bg-white/15 hover:bg-white/25 text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="w-full rounded-2xl bg-black/40 border border-white/15 p-3 flex items-center justify-center min-w-0">
          <img
            src={coverUrl}
            alt={`Capa oficial de ${game.title}`}
            className="max-h-[70vh] w-auto max-w-full object-contain rounded-xl shadow-2xl"
          />
        </div>
      </div>
    </div>
  );
}
