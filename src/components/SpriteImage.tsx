import { useEffect, useState } from 'react';

interface SpriteImageProps {
  src: string;
  fallbackSrc?: string;
  alt: string;
  className?: string;
  isPixelArt?: boolean;
}

export function SpriteImage({
  src,
  fallbackSrc,
  alt,
  className = '',
  isPixelArt = false,
}: SpriteImageProps) {
  const [stage, setStage] = useState<'primary' | 'fallback' | 'offline'>('primary');

  useEffect(() => {
    setStage('primary');
  }, [src, fallbackSrc]);

  const activeSrc =
    stage === 'primary'
      ? src
      : stage === 'fallback' && fallbackSrc
        ? fallbackSrc
        : '';

  if (stage === 'offline' || !activeSrc) {
    return (
      <div
        className={`flex items-center justify-center rounded-xl bg-black/15 p-2 ${className}`}
        aria-label={alt}
      >
        <img
          src="/icons/pokeball-fallback.svg"
          alt={alt}
          className="h-full w-full object-contain opacity-85"
        />
      </div>
    );
  }

  return (
    <img
      src={activeSrc}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => {
        if (stage === 'primary' && fallbackSrc && fallbackSrc !== src) {
          setStage('fallback');
        } else {
          setStage('offline');
        }
      }}
      className={`object-contain select-none ${
        isPixelArt && stage === 'primary' ? 'pixel-sprite' : ''
      } ${className}`}
    />
  );
}
