export const GAME_OFFICIAL_COVERS: Record<string, string> = {
  'red-blue': '/images/covers/red-blue.webp',
  yellow: '/images/covers/yellow.png',
  'gold-silver': '/images/covers/gold-silver.png',
  crystal: '/images/covers/crystal.png',
  'ruby-sapphire': '/images/covers/ruby-sapphire.jpg',
  'firered-leafgreen': '/images/covers/firered-leafgreen.jpg',
  emerald: '/images/covers/emerald.jpg',
  'diamond-pearl': '/images/covers/diamond-pearl.jpg',
  platinum: '/images/covers/platinum.png',
  'heartgold-soulsilver': '/images/covers/heartgold-soulsilver.jpg',
  'black-white': '/images/covers/black-white.jpg',
  'black2-white2': '/images/covers/black2-white2.png',
  'x-y': '/images/covers/x-y.jpg',
  oras: '/images/covers/oras.jpg',
  'sun-moon': '/images/covers/sun-moon.jpg',
  'ultra-sun-moon': '/images/covers/ultra-sun-moon.jpg',
  'lets-go': '/images/covers/lets-go.jpg',
  'sword-shield': '/images/covers/sword-shield.jpg',
  bdsp: '/images/covers/bdsp.png',
  'legends-arceus': '/images/covers/legends-arceus.jpg',
  'scarlet-violet': '/images/covers/scarlet-violet.png',
};

export function getOfficialCoverUrl(gameId: string): string {
  return GAME_OFFICIAL_COVERS[gameId] ?? '/icons/icon-192.png';
}
