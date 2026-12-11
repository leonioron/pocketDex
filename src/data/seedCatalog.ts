import type {
  EvolutionStage,
  GenerationSpriteEntry,
  MoveEntry,
  PokemonDetail,
  PokemonSummary,
} from '../types/pokemon';
import { SEED_ENCOUNTERS_BY_ID } from './mainlineGames';

const PIXEL_SPRITE = (id: number) =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;
const PIXEL_SPRITE_SHINY = (id: number) =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/shiny/${id}.png`;
const OFFICIAL_ART = (id: number) =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
const OFFICIAL_ART_SHINY = (id: number) =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/${id}.png`;
const SHOWDOWN_ANIM = (id: number) =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/${id}.gif`;
const SHOWDOWN_SHINY = (id: number) =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/shiny/${id}.gif`;
const HOME_ART = (id: number) =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/home/${id}.png`;
const HOME_SHINY = (id: number) =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/home/shiny/${id}.png`;

export function buildSeedGenerationSprites(id: number, minGen: number): GenerationSpriteEntry[] {
  const list: GenerationSpriteEntry[] = [
    {
      id: 'pixel-classic',
      generationLabel: 'Pixel Art',
      gameLabel: 'Sprite Clássico',
      normalUrl: PIXEL_SPRITE(id),
      shinyUrl: PIXEL_SPRITE_SHINY(id),
      isPixelArt: true,
    },
    ...(minGen <= 5
      ? [
          {
            id: 'gen5-bw-anim-hero',
            generationLabel: 'Gen V',
            gameLabel: 'Black / White (Animado)',
            normalUrl: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/${id}.gif`,
            shinyUrl: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/shiny/${id}.gif`,
            isPixelArt: true,
            isAnimated: true,
          },
        ]
      : []),
    {
      id: 'official',
      generationLabel: 'Oficial',
      gameLabel: 'Artwork Oficial',
      normalUrl: OFFICIAL_ART(id),
      shinyUrl: OFFICIAL_ART_SHINY(id),
      isPixelArt: false,
    },
    {
      id: 'showdown',
      generationLabel: 'Animado',
      gameLabel: 'Showdown 3D',
      normalUrl: SHOWDOWN_ANIM(id),
      shinyUrl: SHOWDOWN_SHINY(id),
      isPixelArt: false,
      isAnimated: true,
    },
    {
      id: 'home',
      generationLabel: 'Moderno',
      gameLabel: 'Pokémon HOME',
      normalUrl: HOME_ART(id),
      shinyUrl: HOME_SHINY(id),
      isPixelArt: false,
    },
  ];

  if (minGen <= 1) {
    list.push(
      {
        id: 'gen1-rb',
        generationLabel: 'Gen I',
        gameLabel: 'Red / Blue',
        normalUrl: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-i/red-blue/transparent/${id}.png`,
        shinyUrl: null,
        isPixelArt: true,
      },
      {
        id: 'gen1-yellow',
        generationLabel: 'Gen I',
        gameLabel: 'Yellow',
        normalUrl: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-i/yellow/transparent/${id}.png`,
        shinyUrl: null,
        isPixelArt: true,
      }
    );
  }
  if (minGen <= 2) {
    list.push({
      id: 'gen2-crystal',
      generationLabel: 'Gen II',
      gameLabel: 'Crystal',
      normalUrl: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-ii/crystal/transparent/${id}.png`,
      shinyUrl: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-ii/crystal/shiny/transparent/${id}.png`,
      isPixelArt: true,
    });
  }
  if (minGen <= 3) {
    list.push(
      {
        id: 'gen3-emerald',
        generationLabel: 'Gen III',
        gameLabel: 'Emerald',
        normalUrl: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-iii/emerald/${id}.png`,
        shinyUrl: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-iii/emerald/shiny/${id}.png`,
        isPixelArt: true,
      },
      {
        id: 'gen3-frlg',
        generationLabel: 'Gen III',
        gameLabel: 'FireRed / LeafGreen',
        normalUrl: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-iii/firered-leafgreen/${id}.png`,
        shinyUrl: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-iii/firered-leafgreen/shiny/${id}.png`,
        isPixelArt: true,
      }
    );
  }
  if (minGen <= 4) {
    list.push({
      id: 'gen4-platinum',
      generationLabel: 'Gen IV',
      gameLabel: 'Platinum',
      normalUrl: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-iv/platinum/${id}.png`,
      shinyUrl: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-iv/platinum/shiny/${id}.png`,
      isPixelArt: true,
    });
  }
  if (minGen <= 5) {
    list.push({
      id: 'gen5-bw-anim',
      generationLabel: 'Gen V',
      gameLabel: 'Black / White (Animado)',
      normalUrl: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/${id}.gif`,
      shinyUrl: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/shiny/${id}.gif`,
      isPixelArt: true,
      isAnimated: true,
    });
  }
  if (minGen <= 6) {
    list.push({
      id: 'gen6-xy',
      generationLabel: 'Gen VI',
      gameLabel: 'X / Y',
      normalUrl: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-vi/x-y/${id}.png`,
      shinyUrl: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-vi/x-y/shiny/${id}.png`,
      isPixelArt: false,
    });
  }
  if (minGen <= 7) {
    list.push({
      id: 'gen7-usum',
      generationLabel: 'Gen VII',
      gameLabel: 'Ultra Sun / Moon',
      normalUrl: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-vii/ultra-sun-ultra-moon/${id}.png`,
      shinyUrl: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-vii/ultra-sun-ultra-moon/shiny/${id}.png`,
      isPixelArt: false,
    });
  }

  return list;
}

const BULBASAUR_CHAIN: EvolutionStage = {
  id: 1,
  name: 'bulbasaur',
  spriteUrl: OFFICIAL_ART(1),
  triggerLabel: null,
  evolvesTo: [
    {
      id: 2,
      name: 'ivysaur',
      spriteUrl: OFFICIAL_ART(2),
      triggerLabel: 'Nível 16',
      evolvesTo: [
        {
          id: 3,
          name: 'venusaur',
          spriteUrl: OFFICIAL_ART(3),
          triggerLabel: 'Nível 32',
          evolvesTo: [],
        },
      ],
    },
  ],
};

const CHARMANDER_CHAIN: EvolutionStage = {
  id: 4,
  name: 'charmander',
  spriteUrl: OFFICIAL_ART(4),
  triggerLabel: null,
  evolvesTo: [
    {
      id: 5,
      name: 'charmeleon',
      spriteUrl: OFFICIAL_ART(5),
      triggerLabel: 'Nível 16',
      evolvesTo: [
        {
          id: 6,
          name: 'charizard',
          spriteUrl: OFFICIAL_ART(6),
          triggerLabel: 'Nível 36',
          evolvesTo: [],
        },
      ],
    },
  ],
};

const SQUIRTLE_CHAIN: EvolutionStage = {
  id: 7,
  name: 'squirtle',
  spriteUrl: OFFICIAL_ART(7),
  triggerLabel: null,
  evolvesTo: [
    {
      id: 8,
      name: 'wartortle',
      spriteUrl: OFFICIAL_ART(8),
      triggerLabel: 'Nível 16',
      evolvesTo: [
        {
          id: 9,
          name: 'blastoise',
          spriteUrl: OFFICIAL_ART(9),
          triggerLabel: 'Nível 36',
          evolvesTo: [],
        },
      ],
    },
  ],
};

const PIKACHU_CHAIN: EvolutionStage = {
  id: 172,
  name: 'pichu',
  spriteUrl: OFFICIAL_ART(172),
  triggerLabel: null,
  evolvesTo: [
    {
      id: 25,
      name: 'pikachu',
      spriteUrl: OFFICIAL_ART(25),
      triggerLabel: 'Amizade',
      evolvesTo: [
        {
          id: 26,
          name: 'raichu',
          spriteUrl: OFFICIAL_ART(26),
          triggerLabel: 'Thunder Stone',
          evolvesTo: [],
        },
      ],
    },
  ],
};

const GENGAR_CHAIN: EvolutionStage = {
  id: 92,
  name: 'gastly',
  spriteUrl: OFFICIAL_ART(92),
  triggerLabel: null,
  evolvesTo: [
    {
      id: 93,
      name: 'haunter',
      spriteUrl: OFFICIAL_ART(93),
      triggerLabel: 'Nível 25',
      evolvesTo: [
        {
          id: 94,
          name: 'gengar',
          spriteUrl: OFFICIAL_ART(94),
          triggerLabel: 'Troca',
          evolvesTo: [],
        },
      ],
    },
  ],
};

const EEVEE_CHAIN: EvolutionStage = {
  id: 133,
  name: 'eevee',
  spriteUrl: OFFICIAL_ART(133),
  triggerLabel: null,
  evolvesTo: [
    { id: 134, name: 'vaporeon', spriteUrl: OFFICIAL_ART(134), triggerLabel: 'Water Stone', evolvesTo: [] },
    { id: 135, name: 'jolteon', spriteUrl: OFFICIAL_ART(135), triggerLabel: 'Thunder Stone', evolvesTo: [] },
    { id: 136, name: 'flareon', spriteUrl: OFFICIAL_ART(136), triggerLabel: 'Fire Stone', evolvesTo: [] },
    { id: 196, name: 'espeon', spriteUrl: OFFICIAL_ART(196), triggerLabel: 'Amizade (Dia)', evolvesTo: [] },
    { id: 197, name: 'umbreon', spriteUrl: OFFICIAL_ART(197), triggerLabel: 'Amizade (Noite)', evolvesTo: [] },
    { id: 700, name: 'sylveon', spriteUrl: OFFICIAL_ART(700), triggerLabel: 'Amizade + Golpe Fada', evolvesTo: [] },
  ],
};

const DRAGONITE_CHAIN: EvolutionStage = {
  id: 147,
  name: 'dratini',
  spriteUrl: OFFICIAL_ART(147),
  triggerLabel: null,
  evolvesTo: [
    {
      id: 148,
      name: 'dragonair',
      spriteUrl: OFFICIAL_ART(148),
      triggerLabel: 'Nível 30',
      evolvesTo: [
        {
          id: 149,
          name: 'dragonite',
          spriteUrl: OFFICIAL_ART(149),
          triggerLabel: 'Nível 55',
          evolvesTo: [],
        },
      ],
    },
  ],
};

const LUCARIO_CHAIN: EvolutionStage = {
  id: 447,
  name: 'riolu',
  spriteUrl: OFFICIAL_ART(447),
  triggerLabel: null,
  evolvesTo: [
    {
      id: 448,
      name: 'lucario',
      spriteUrl: OFFICIAL_ART(448),
      triggerLabel: 'Amizade (Dia)',
      evolvesTo: [],
    },
  ],
};

const GARCHOMP_CHAIN: EvolutionStage = {
  id: 443,
  name: 'gible',
  spriteUrl: OFFICIAL_ART(443),
  triggerLabel: null,
  evolvesTo: [
    {
      id: 444,
      name: 'gabite',
      spriteUrl: OFFICIAL_ART(444),
      triggerLabel: 'Nível 24',
      evolvesTo: [
        {
          id: 445,
          name: 'garchomp',
          spriteUrl: OFFICIAL_ART(445),
          triggerLabel: 'Nível 48',
          evolvesTo: [],
        },
      ],
    },
  ],
};

const GRENINJA_CHAIN: EvolutionStage = {
  id: 656,
  name: 'froakie',
  spriteUrl: OFFICIAL_ART(656),
  triggerLabel: null,
  evolvesTo: [
    {
      id: 657,
      name: 'frogadier',
      spriteUrl: OFFICIAL_ART(657),
      triggerLabel: 'Nível 16',
      evolvesTo: [
        {
          id: 658,
          name: 'greninja',
          spriteUrl: OFFICIAL_ART(658),
          triggerLabel: 'Nível 36',
          evolvesTo: [],
        },
      ],
    },
  ],
};

const RAW_SEED_POKEMON_DETAILS: Omit<PokemonDetail, 'encounters'>[] = [
  {
    id: 1,
    name: 'bulbasaur',
    types: ['grass', 'poison'],
    generation: 1,
    spriteUrl: OFFICIAL_ART(1),
    isOfflineSeed: true,
    heightDm: 7,
    weightHg: 69,
    genus: 'Pokémon Semente',
    flavorText: 'Uma semente estranha foi plantada em suas costas ao nascer. A planta brota e cresce com este Pokémon.',
    stats: [
      { key: 'hp', label: 'HP', value: 45 },
      { key: 'attack', label: 'ATK', value: 49 },
      { key: 'defense', label: 'DEF', value: 49 },
      { key: 'special-attack', label: 'SPA', value: 65 },
      { key: 'special-defense', label: 'SPD', value: 65 },
      { key: 'speed', label: 'SPE', value: 45 },
    ],
    abilities: [
      { name: 'overgrow', isHidden: false },
      { name: 'chlorophyll', isHidden: true },
    ],
    generationSprites: buildSeedGenerationSprites(1, 1),
    moves: [
      { name: 'tackle', learnMethod: 'level-up', levelLearnedAt: 1, type: 'normal', damageClass: 'physical', power: 40, accuracy: 100, pp: 35 },
      { name: 'vine-whip', learnMethod: 'level-up', levelLearnedAt: 3, type: 'grass', damageClass: 'physical', power: 45, accuracy: 100, pp: 25 },
      { name: 'leech-seed', learnMethod: 'level-up', levelLearnedAt: 9, type: 'grass', damageClass: 'status', power: null, accuracy: 90, pp: 10 },
      { name: 'razor-leaf', learnMethod: 'level-up', levelLearnedAt: 12, type: 'grass', damageClass: 'physical', power: 55, accuracy: 95, pp: 25 },
      { name: 'sleep-powder', learnMethod: 'level-up', levelLearnedAt: 15, type: 'grass', damageClass: 'status', power: null, accuracy: 75, pp: 15 },
      { name: 'solar-beam', learnMethod: 'machine', levelLearnedAt: 0, type: 'grass', damageClass: 'special', power: 120, accuracy: 100, pp: 10 },
      { name: 'sludge-bomb', learnMethod: 'machine', levelLearnedAt: 0, type: 'poison', damageClass: 'special', power: 90, accuracy: 100, pp: 10 },
    ],
    evolutionChain: BULBASAUR_CHAIN,
  },
  {
    id: 2,
    name: 'ivysaur',
    types: ['grass', 'poison'],
    generation: 1,
    spriteUrl: OFFICIAL_ART(2),
    isOfflineSeed: true,
    heightDm: 10,
    weightHg: 130,
    genus: 'Pokémon Semente',
    flavorText: 'Quando o bulbo em suas costas cresce, parece perder a capacidade de ficar sobre as patas traseiras.',
    stats: [
      { key: 'hp', label: 'HP', value: 60 },
      { key: 'attack', label: 'ATK', value: 62 },
      { key: 'defense', label: 'DEF', value: 63 },
      { key: 'special-attack', label: 'SPA', value: 80 },
      { key: 'special-defense', label: 'SPD', value: 80 },
      { key: 'speed', label: 'SPE', value: 60 },
    ],
    abilities: [
      { name: 'overgrow', isHidden: false },
      { name: 'chlorophyll', isHidden: true },
    ],
    generationSprites: buildSeedGenerationSprites(2, 1),
    moves: [
      { name: 'vine-whip', learnMethod: 'level-up', levelLearnedAt: 1, type: 'grass', damageClass: 'physical', power: 45, accuracy: 100, pp: 25 },
      { name: 'razor-leaf', learnMethod: 'level-up', levelLearnedAt: 12, type: 'grass', damageClass: 'physical', power: 55, accuracy: 95, pp: 25 },
      { name: 'sleep-powder', learnMethod: 'level-up', levelLearnedAt: 15, type: 'grass', damageClass: 'status', power: null, accuracy: 75, pp: 15 },
      { name: 'sludge-bomb', learnMethod: 'machine', levelLearnedAt: 0, type: 'poison', damageClass: 'special', power: 90, accuracy: 100, pp: 10 },
      { name: 'solar-beam', learnMethod: 'level-up', levelLearnedAt: 42, type: 'grass', damageClass: 'special', power: 120, accuracy: 100, pp: 10 },
    ],
    evolutionChain: BULBASAUR_CHAIN,
  },
  {
    id: 3,
    name: 'venusaur',
    types: ['grass', 'poison'],
    generation: 1,
    spriteUrl: OFFICIAL_ART(3),
    isOfflineSeed: true,
    heightDm: 20,
    weightHg: 1000,
    genus: 'Pokémon Semente',
    flavorText: 'A flor em suas costas libera um aroma calmante que suaviza as emoções de quem está em batalha.',
    stats: [
      { key: 'hp', label: 'HP', value: 80 },
      { key: 'attack', label: 'ATK', value: 82 },
      { key: 'defense', label: 'DEF', value: 83 },
      { key: 'special-attack', label: 'SPA', value: 100 },
      { key: 'special-defense', label: 'SPD', value: 100 },
      { key: 'speed', label: 'SPE', value: 80 },
    ],
    abilities: [
      { name: 'overgrow', isHidden: false },
      { name: 'chlorophyll', isHidden: true },
    ],
    generationSprites: buildSeedGenerationSprites(3, 1),
    moves: [
      { name: 'petal-blizzard', learnMethod: 'level-up', levelLearnedAt: 32, type: 'grass', damageClass: 'physical', power: 90, accuracy: 100, pp: 15 },
      { name: 'solar-beam', learnMethod: 'level-up', levelLearnedAt: 50, type: 'grass', damageClass: 'special', power: 120, accuracy: 100, pp: 10 },
      { name: 'sludge-bomb', learnMethod: 'machine', levelLearnedAt: 0, type: 'poison', damageClass: 'special', power: 90, accuracy: 100, pp: 10 },
      { name: 'earthquake', learnMethod: 'machine', levelLearnedAt: 0, type: 'ground', damageClass: 'physical', power: 100, accuracy: 100, pp: 10 },
      { name: 'giga-drain', learnMethod: 'machine', levelLearnedAt: 0, type: 'grass', damageClass: 'special', power: 75, accuracy: 100, pp: 10 },
      { name: 'leech-seed', learnMethod: 'level-up', levelLearnedAt: 9, type: 'grass', damageClass: 'status', power: null, accuracy: 90, pp: 10 },
    ],
    evolutionChain: BULBASAUR_CHAIN,
  },
  {
    id: 4,
    name: 'charmander',
    types: ['fire'],
    generation: 1,
    spriteUrl: OFFICIAL_ART(4),
    isOfflineSeed: true,
    heightDm: 6,
    weightHg: 85,
    genus: 'Pokémon Lagarto',
    flavorText: 'A chama na ponta de sua cauda indica sua força vital. Se estiver saudável, a chama arde intensamente.',
    stats: [
      { key: 'hp', label: 'HP', value: 39 },
      { key: 'attack', label: 'ATK', value: 52 },
      { key: 'defense', label: 'DEF', value: 43 },
      { key: 'special-attack', label: 'SPA', value: 60 },
      { key: 'special-defense', label: 'SPD', value: 50 },
      { key: 'speed', label: 'SPE', value: 65 },
    ],
    abilities: [
      { name: 'blaze', isHidden: false },
      { name: 'solar-power', isHidden: true },
    ],
    generationSprites: buildSeedGenerationSprites(4, 1),
    moves: [
      { name: 'scratch', learnMethod: 'level-up', levelLearnedAt: 1, type: 'normal', damageClass: 'physical', power: 40, accuracy: 100, pp: 35 },
      { name: 'ember', learnMethod: 'level-up', levelLearnedAt: 4, type: 'fire', damageClass: 'special', power: 40, accuracy: 100, pp: 25 },
      { name: 'dragon-breath', learnMethod: 'level-up', levelLearnedAt: 12, type: 'dragon', damageClass: 'special', power: 60, accuracy: 100, pp: 20 },
      { name: 'flamethrower', learnMethod: 'level-up', levelLearnedAt: 24, type: 'fire', damageClass: 'special', power: 90, accuracy: 100, pp: 15 },
      { name: 'dragon-claw', learnMethod: 'machine', levelLearnedAt: 0, type: 'dragon', damageClass: 'physical', power: 80, accuracy: 100, pp: 15 },
    ],
    evolutionChain: CHARMANDER_CHAIN,
  },
  {
    id: 5,
    name: 'charmeleon',
    types: ['fire'],
    generation: 1,
    spriteUrl: OFFICIAL_ART(5),
    isOfflineSeed: true,
    heightDm: 11,
    weightHg: 190,
    genus: 'Pokémon Chama',
    flavorText: 'Quando balança sua cauda em chamas, eleva a temperatura ao redor para níveis insuportáveis.',
    stats: [
      { key: 'hp', label: 'HP', value: 58 },
      { key: 'attack', label: 'ATK', value: 64 },
      { key: 'defense', label: 'DEF', value: 58 },
      { key: 'special-attack', label: 'SPA', value: 80 },
      { key: 'special-defense', label: 'SPD', value: 65 },
      { key: 'speed', label: 'SPE', value: 80 },
    ],
    abilities: [
      { name: 'blaze', isHidden: false },
      { name: 'solar-power', isHidden: true },
    ],
    generationSprites: buildSeedGenerationSprites(5, 1),
    moves: [
      { name: 'ember', learnMethod: 'level-up', levelLearnedAt: 1, type: 'fire', damageClass: 'special', power: 40, accuracy: 100, pp: 25 },
      { name: 'flamethrower', learnMethod: 'level-up', levelLearnedAt: 30, type: 'fire', damageClass: 'special', power: 90, accuracy: 100, pp: 15 },
      { name: 'dragon-claw', learnMethod: 'machine', levelLearnedAt: 0, type: 'dragon', damageClass: 'physical', power: 80, accuracy: 100, pp: 15 },
      { name: 'fire-blast', learnMethod: 'machine', levelLearnedAt: 0, type: 'fire', damageClass: 'special', power: 110, accuracy: 85, pp: 5 },
    ],
    evolutionChain: CHARMANDER_CHAIN,
  },
  {
    id: 6,
    name: 'charizard',
    types: ['fire', 'flying'],
    generation: 1,
    spriteUrl: OFFICIAL_ART(6),
    isOfflineSeed: true,
    heightDm: 17,
    weightHg: 905,
    genus: 'Pokémon Chama',
    flavorText: 'Voa pelos céus em busca de oponentes poderosos. Seu sopro de fogo é quente o bastante para derreter rochas.',
    stats: [
      { key: 'hp', label: 'HP', value: 78 },
      { key: 'attack', label: 'ATK', value: 84 },
      { key: 'defense', label: 'DEF', value: 78 },
      { key: 'special-attack', label: 'SPA', value: 109 },
      { key: 'special-defense', label: 'SPD', value: 85 },
      { key: 'speed', label: 'SPE', value: 100 },
    ],
    abilities: [
      { name: 'blaze', isHidden: false },
      { name: 'solar-power', isHidden: true },
    ],
    generationSprites: buildSeedGenerationSprites(6, 1),
    moves: [
      { name: 'flamethrower', learnMethod: 'level-up', levelLearnedAt: 30, type: 'fire', damageClass: 'special', power: 90, accuracy: 100, pp: 15 },
      { name: 'air-slash', learnMethod: 'level-up', levelLearnedAt: 36, type: 'flying', damageClass: 'special', power: 75, accuracy: 95, pp: 15 },
      { name: 'dragon-claw', learnMethod: 'level-up', levelLearnedAt: 1, type: 'dragon', damageClass: 'physical', power: 80, accuracy: 100, pp: 15 },
      { name: 'fire-blast', learnMethod: 'machine', levelLearnedAt: 0, type: 'fire', damageClass: 'special', power: 110, accuracy: 85, pp: 5 },
      { name: 'earthquake', learnMethod: 'machine', levelLearnedAt: 0, type: 'ground', damageClass: 'physical', power: 100, accuracy: 100, pp: 10 },
      { name: 'roost', learnMethod: 'machine', levelLearnedAt: 0, type: 'flying', damageClass: 'status', power: null, accuracy: null, pp: 5 },
    ],
    evolutionChain: CHARMANDER_CHAIN,
  },
  {
    id: 7,
    name: 'squirtle',
    types: ['water'],
    generation: 1,
    spriteUrl: OFFICIAL_ART(7),
    isOfflineSeed: true,
    heightDm: 5,
    weightHg: 90,
    genus: 'Pokémon Tartaruga',
    flavorText: 'Quando retrai o pescoço longo para dentro do casco, dispara água com força vigorosa.',
    stats: [
      { key: 'hp', label: 'HP', value: 44 },
      { key: 'attack', label: 'ATK', value: 48 },
      { key: 'defense', label: 'DEF', value: 65 },
      { key: 'special-attack', label: 'SPA', value: 50 },
      { key: 'special-defense', label: 'SPD', value: 64 },
      { key: 'speed', label: 'SPE', value: 43 },
    ],
    abilities: [
      { name: 'torrent', isHidden: false },
      { name: 'rain-dish', isHidden: true },
    ],
    generationSprites: buildSeedGenerationSprites(7, 1),
    moves: [
      { name: 'tackle', learnMethod: 'level-up', levelLearnedAt: 1, type: 'normal', damageClass: 'physical', power: 40, accuracy: 100, pp: 35 },
      { name: 'water-gun', learnMethod: 'level-up', levelLearnedAt: 3, type: 'water', damageClass: 'special', power: 40, accuracy: 100, pp: 25 },
      { name: 'water-pulse', learnMethod: 'level-up', levelLearnedAt: 15, type: 'water', damageClass: 'special', power: 60, accuracy: 100, pp: 20 },
      { name: 'surf', learnMethod: 'machine', levelLearnedAt: 0, type: 'water', damageClass: 'special', power: 90, accuracy: 100, pp: 15 },
      { name: 'ice-beam', learnMethod: 'machine', levelLearnedAt: 0, type: 'ice', damageClass: 'special', power: 90, accuracy: 100, pp: 10 },
    ],
    evolutionChain: SQUIRTLE_CHAIN,
  },
  {
    id: 8,
    name: 'wartortle',
    types: ['water'],
    generation: 1,
    spriteUrl: OFFICIAL_ART(8),
    isOfflineSeed: true,
    heightDm: 10,
    weightHg: 225,
    genus: 'Pokémon Tartaruga',
    flavorText: 'É reconhecido como símbolo de longevidade. Se seu casco tiver algas, esse Wartortle é muito antigo.',
    stats: [
      { key: 'hp', label: 'HP', value: 59 },
      { key: 'attack', label: 'ATK', value: 63 },
      { key: 'defense', label: 'DEF', value: 80 },
      { key: 'special-attack', label: 'SPA', value: 65 },
      { key: 'special-defense', label: 'SPD', value: 80 },
      { key: 'speed', label: 'SPE', value: 58 },
    ],
    abilities: [
      { name: 'torrent', isHidden: false },
      { name: 'rain-dish', isHidden: true },
    ],
    generationSprites: buildSeedGenerationSprites(8, 1),
    moves: [
      { name: 'water-pulse', learnMethod: 'level-up', levelLearnedAt: 15, type: 'water', damageClass: 'special', power: 60, accuracy: 100, pp: 20 },
      { name: 'surf', learnMethod: 'machine', levelLearnedAt: 0, type: 'water', damageClass: 'special', power: 90, accuracy: 100, pp: 15 },
      { name: 'ice-beam', learnMethod: 'machine', levelLearnedAt: 0, type: 'ice', damageClass: 'special', power: 90, accuracy: 100, pp: 10 },
      { name: 'hydro-pump', learnMethod: 'level-up', levelLearnedAt: 40, type: 'water', damageClass: 'special', power: 110, accuracy: 80, pp: 5 },
    ],
    evolutionChain: SQUIRTLE_CHAIN,
  },
  {
    id: 9,
    name: 'blastoise',
    types: ['water'],
    generation: 1,
    spriteUrl: OFFICIAL_ART(9),
    isOfflineSeed: true,
    heightDm: 16,
    weightHg: 855,
    genus: 'Pokémon Marisco',
    flavorText: 'Os jatos pressurizados dos canhões em seu casco conseguem perfurar chapas espessas de aço.',
    stats: [
      { key: 'hp', label: 'HP', value: 79 },
      { key: 'attack', label: 'ATK', value: 83 },
      { key: 'defense', label: 'DEF', value: 100 },
      { key: 'special-attack', label: 'SPA', value: 85 },
      { key: 'special-defense', label: 'SPD', value: 105 },
      { key: 'speed', label: 'SPE', value: 78 },
    ],
    abilities: [
      { name: 'torrent', isHidden: false },
      { name: 'rain-dish', isHidden: true },
    ],
    generationSprites: buildSeedGenerationSprites(9, 1),
    moves: [
      { name: 'hydro-pump', learnMethod: 'level-up', levelLearnedAt: 42, type: 'water', damageClass: 'special', power: 110, accuracy: 80, pp: 5 },
      { name: 'surf', learnMethod: 'machine', levelLearnedAt: 0, type: 'water', damageClass: 'special', power: 90, accuracy: 100, pp: 15 },
      { name: 'ice-beam', learnMethod: 'machine', levelLearnedAt: 0, type: 'ice', damageClass: 'special', power: 90, accuracy: 100, pp: 10 },
      { name: 'flash-cannon', learnMethod: 'machine', levelLearnedAt: 0, type: 'steel', damageClass: 'special', power: 80, accuracy: 100, pp: 10 },
      { name: 'aura-sphere', learnMethod: 'egg', levelLearnedAt: 0, type: 'fighting', damageClass: 'special', power: 80, accuracy: null, pp: 20 },
      { name: 'dark-pulse', learnMethod: 'machine', levelLearnedAt: 0, type: 'dark', damageClass: 'special', power: 80, accuracy: 100, pp: 15 },
    ],
    evolutionChain: SQUIRTLE_CHAIN,
  },
  {
    id: 25,
    name: 'pikachu',
    types: ['electric'],
    generation: 1,
    spriteUrl: OFFICIAL_ART(25),
    isOfflineSeed: true,
    heightDm: 4,
    weightHg: 60,
    genus: 'Pokémon Rato',
    flavorText: 'Quando vários destes Pokémon se reúnem, sua eletricidade pode gerar tempestades de raios.',
    stats: [
      { key: 'hp', label: 'HP', value: 35 },
      { key: 'attack', label: 'ATK', value: 55 },
      { key: 'defense', label: 'DEF', value: 40 },
      { key: 'special-attack', label: 'SPA', value: 50 },
      { key: 'special-defense', label: 'SPD', value: 50 },
      { key: 'speed', label: 'SPE', value: 90 },
    ],
    abilities: [
      { name: 'static', isHidden: false },
      { name: 'lightning-rod', isHidden: true },
    ],
    generationSprites: buildSeedGenerationSprites(25, 1),
    moves: [
      { name: 'quick-attack', learnMethod: 'level-up', levelLearnedAt: 4, type: 'normal', damageClass: 'physical', power: 40, accuracy: 100, pp: 30 },
      { name: 'thunder-wave', learnMethod: 'level-up', levelLearnedAt: 8, type: 'electric', damageClass: 'status', power: null, accuracy: 90, pp: 20 },
      { name: 'thunderbolt', learnMethod: 'level-up', levelLearnedAt: 36, type: 'electric', damageClass: 'special', power: 90, accuracy: 100, pp: 15 },
      { name: 'iron-tail', learnMethod: 'machine', levelLearnedAt: 0, type: 'steel', damageClass: 'physical', power: 100, accuracy: 75, pp: 15 },
      { name: 'volt-tackle', learnMethod: 'egg', levelLearnedAt: 0, type: 'electric', damageClass: 'physical', power: 120, accuracy: 100, pp: 15 },
      { name: 'surf', learnMethod: 'machine', levelLearnedAt: 0, type: 'water', damageClass: 'special', power: 90, accuracy: 100, pp: 15 },
    ],
    evolutionChain: PIKACHU_CHAIN,
  },
  {
    id: 26,
    name: 'raichu',
    types: ['electric'],
    generation: 1,
    spriteUrl: OFFICIAL_ART(26),
    isOfflineSeed: true,
    heightDm: 8,
    weightHg: 300,
    genus: 'Pokémon Rato',
    flavorText: 'Sua longa cauda funciona como fio terra para se proteger da própria voltagem elevada.',
    stats: [
      { key: 'hp', label: 'HP', value: 60 },
      { key: 'attack', label: 'ATK', value: 90 },
      { key: 'defense', label: 'DEF', value: 55 },
      { key: 'special-attack', label: 'SPA', value: 90 },
      { key: 'special-defense', label: 'SPD', value: 80 },
      { key: 'speed', label: 'SPE', value: 110 },
    ],
    abilities: [
      { name: 'static', isHidden: false },
      { name: 'lightning-rod', isHidden: true },
    ],
    generationSprites: buildSeedGenerationSprites(26, 1),
    moves: [
      { name: 'thunderbolt', learnMethod: 'level-up', levelLearnedAt: 1, type: 'electric', damageClass: 'special', power: 90, accuracy: 100, pp: 15 },
      { name: 'quick-attack', learnMethod: 'level-up', levelLearnedAt: 1, type: 'normal', damageClass: 'physical', power: 40, accuracy: 100, pp: 30 },
      { name: 'thunder-wave', learnMethod: 'machine', levelLearnedAt: 0, type: 'electric', damageClass: 'status', power: null, accuracy: 90, pp: 20 },
      { name: 'iron-tail', learnMethod: 'machine', levelLearnedAt: 0, type: 'steel', damageClass: 'physical', power: 100, accuracy: 75, pp: 15 },
    ],
    evolutionChain: PIKACHU_CHAIN,
  },
  {
    id: 94,
    name: 'gengar',
    types: ['ghost', 'poison'],
    generation: 1,
    spriteUrl: OFFICIAL_ART(94),
    isOfflineSeed: true,
    heightDm: 15,
    weightHg: 405,
    genus: 'Pokémon Sombra',
    flavorText: 'Em noites de lua cheia, este Pokémon gosta de imitar as sombras das pessoas e rir de seu susto.',
    stats: [
      { key: 'hp', label: 'HP', value: 60 },
      { key: 'attack', label: 'ATK', value: 65 },
      { key: 'defense', label: 'DEF', value: 60 },
      { key: 'special-attack', label: 'SPA', value: 130 },
      { key: 'special-defense', label: 'SPD', value: 75 },
      { key: 'speed', label: 'SPE', value: 110 },
    ],
    abilities: [{ name: 'cursed-body', isHidden: false }],
    generationSprites: buildSeedGenerationSprites(94, 1),
    moves: [
      { name: 'shadow-ball', learnMethod: 'level-up', levelLearnedAt: 36, type: 'ghost', damageClass: 'special', power: 80, accuracy: 100, pp: 15 },
      { name: 'sludge-bomb', learnMethod: 'machine', levelLearnedAt: 0, type: 'poison', damageClass: 'special', power: 90, accuracy: 100, pp: 10 },
      { name: 'dark-pulse', learnMethod: 'level-up', levelLearnedAt: 42, type: 'dark', damageClass: 'special', power: 80, accuracy: 100, pp: 15 },
      { name: 'psychic', learnMethod: 'machine', levelLearnedAt: 0, type: 'psychic', damageClass: 'special', power: 90, accuracy: 100, pp: 10 },
      { name: 'dazzling-gleam', learnMethod: 'machine', levelLearnedAt: 0, type: 'fairy', damageClass: 'special', power: 80, accuracy: 100, pp: 10 },
      { name: 'will-o-wisp', learnMethod: 'machine', levelLearnedAt: 0, type: 'fire', damageClass: 'status', power: null, accuracy: 85, pp: 15 },
    ],
    evolutionChain: GENGAR_CHAIN,
  },
  {
    id: 131,
    name: 'lapras',
    types: ['water', 'ice'],
    generation: 1,
    spriteUrl: OFFICIAL_ART(131),
    isOfflineSeed: true,
    heightDm: 25,
    weightHg: 2200,
    genus: 'Pokémon Transporte',
    flavorText: 'Um Pokémon gentil e inteligente que compreende a fala humana e gosta de transportar pessoas pelos mares.',
    stats: [
      { key: 'hp', label: 'HP', value: 130 },
      { key: 'attack', label: 'ATK', value: 85 },
      { key: 'defense', label: 'DEF', value: 80 },
      { key: 'special-attack', label: 'SPA', value: 85 },
      { key: 'special-defense', label: 'SPD', value: 95 },
      { key: 'speed', label: 'SPE', value: 60 },
    ],
    abilities: [
      { name: 'water-absorb', isHidden: false },
      { name: 'shell-armor', isHidden: false },
      { name: 'hydration', isHidden: true },
    ],
    generationSprites: buildSeedGenerationSprites(131, 1),
    moves: [
      { name: 'ice-beam', learnMethod: 'level-up', levelLearnedAt: 32, type: 'ice', damageClass: 'special', power: 90, accuracy: 100, pp: 10 },
      { name: 'surf', learnMethod: 'machine', levelLearnedAt: 0, type: 'water', damageClass: 'special', power: 90, accuracy: 100, pp: 15 },
      { name: 'hydro-pump', learnMethod: 'level-up', levelLearnedAt: 50, type: 'water', damageClass: 'special', power: 110, accuracy: 80, pp: 5 },
      { name: 'thunderbolt', learnMethod: 'machine', levelLearnedAt: 0, type: 'electric', damageClass: 'special', power: 90, accuracy: 100, pp: 15 },
      { name: 'psychic', learnMethod: 'machine', levelLearnedAt: 0, type: 'psychic', damageClass: 'special', power: 90, accuracy: 100, pp: 10 },
      { name: 'protect', learnMethod: 'machine', levelLearnedAt: 0, type: 'normal', damageClass: 'status', power: null, accuracy: null, pp: 10 },
    ],
    evolutionChain: null,
  },
  {
    id: 133,
    name: 'eevee',
    types: ['normal'],
    generation: 1,
    spriteUrl: OFFICIAL_ART(133),
    isOfflineSeed: true,
    heightDm: 3,
    weightHg: 65,
    genus: 'Pokémon Evolução',
    flavorText: 'Seu código genético instável permite que evolua para diversas formas adaptadas ao ambiente.',
    stats: [
      { key: 'hp', label: 'HP', value: 55 },
      { key: 'attack', label: 'ATK', value: 55 },
      { key: 'defense', label: 'DEF', value: 50 },
      { key: 'special-attack', label: 'SPA', value: 45 },
      { key: 'special-defense', label: 'SPD', value: 65 },
      { key: 'speed', label: 'SPE', value: 55 },
    ],
    abilities: [
      { name: 'run-away', isHidden: false },
      { name: 'adaptability', isHidden: false },
      { name: 'anticipation', isHidden: true },
    ],
    generationSprites: buildSeedGenerationSprites(133, 1),
    moves: [
      { name: 'tackle', learnMethod: 'level-up', levelLearnedAt: 1, type: 'normal', damageClass: 'physical', power: 40, accuracy: 100, pp: 35 },
      { name: 'quick-attack', learnMethod: 'level-up', levelLearnedAt: 10, type: 'normal', damageClass: 'physical', power: 40, accuracy: 100, pp: 30 },
      { name: 'shadow-ball', learnMethod: 'machine', levelLearnedAt: 0, type: 'ghost', damageClass: 'special', power: 80, accuracy: 100, pp: 15 },
      { name: 'iron-tail', learnMethod: 'machine', levelLearnedAt: 0, type: 'steel', damageClass: 'physical', power: 100, accuracy: 75, pp: 15 },
      { name: 'protect', learnMethod: 'machine', levelLearnedAt: 0, type: 'normal', damageClass: 'status', power: null, accuracy: null, pp: 10 },
    ],
    evolutionChain: EEVEE_CHAIN,
  },
  {
    id: 149,
    name: 'dragonite',
    types: ['dragon', 'flying'],
    generation: 1,
    spriteUrl: OFFICIAL_ART(149),
    isOfflineSeed: true,
    heightDm: 22,
    weightHg: 2100,
    genus: 'Pokémon Dragão',
    flavorText: 'Capaz de dar a volta ao globo em apenas 16 horas, é conhecido por resgatar marinheiros perdidos.',
    stats: [
      { key: 'hp', label: 'HP', value: 91 },
      { key: 'attack', label: 'ATK', value: 134 },
      { key: 'defense', label: 'DEF', value: 95 },
      { key: 'special-attack', label: 'SPA', value: 100 },
      { key: 'special-defense', label: 'SPD', value: 100 },
      { key: 'speed', label: 'SPE', value: 80 },
    ],
    abilities: [
      { name: 'inner-focus', isHidden: false },
      { name: 'multiscale', isHidden: true },
    ],
    generationSprites: buildSeedGenerationSprites(149, 1),
    moves: [
      { name: 'extreme-speed', learnMethod: 'level-up', levelLearnedAt: 1, type: 'normal', damageClass: 'physical', power: 80, accuracy: 100, pp: 5 },
      { name: 'dragon-dance', learnMethod: 'level-up', levelLearnedAt: 46, type: 'dragon', damageClass: 'status', power: null, accuracy: null, pp: 20 },
      { name: 'outrage', learnMethod: 'level-up', levelLearnedAt: 53, type: 'dragon', damageClass: 'physical', power: 120, accuracy: 100, pp: 10 },
      { name: 'earthquake', learnMethod: 'machine', levelLearnedAt: 0, type: 'ground', damageClass: 'physical', power: 100, accuracy: 100, pp: 10 },
      { name: 'ice-beam', learnMethod: 'machine', levelLearnedAt: 0, type: 'ice', damageClass: 'special', power: 90, accuracy: 100, pp: 10 },
      { name: 'roost', learnMethod: 'machine', levelLearnedAt: 0, type: 'flying', damageClass: 'status', power: null, accuracy: null, pp: 5 },
    ],
    evolutionChain: DRAGONITE_CHAIN,
  },
  {
    id: 150,
    name: 'mewtwo',
    types: ['psychic'],
    generation: 1,
    spriteUrl: OFFICIAL_ART(150),
    isOfflineSeed: true,
    heightDm: 20,
    weightHg: 1220,
    genus: 'Pokémon Genético',
    flavorText: 'Criado por manipulação genética avançada, possui um dos poderes psíquicos mais intensos já registrados.',
    stats: [
      { key: 'hp', label: 'HP', value: 106 },
      { key: 'attack', label: 'ATK', value: 110 },
      { key: 'defense', label: 'DEF', value: 90 },
      { key: 'special-attack', label: 'SPA', value: 154 },
      { key: 'special-defense', label: 'SPD', value: 90 },
      { key: 'speed', label: 'SPE', value: 130 },
    ],
    abilities: [
      { name: 'pressure', isHidden: false },
      { name: 'unnerve', isHidden: true },
    ],
    generationSprites: buildSeedGenerationSprites(150, 1),
    moves: [
      { name: 'psychic', learnMethod: 'level-up', levelLearnedAt: 48, type: 'psychic', damageClass: 'special', power: 90, accuracy: 100, pp: 10 },
      { name: 'psystrike', learnMethod: 'level-up', levelLearnedAt: 80, type: 'psychic', damageClass: 'special', power: 100, accuracy: 100, pp: 10 },
      { name: 'aura-sphere', learnMethod: 'level-up', levelLearnedAt: 40, type: 'fighting', damageClass: 'special', power: 80, accuracy: null, pp: 20 },
      { name: 'shadow-ball', learnMethod: 'machine', levelLearnedAt: 0, type: 'ghost', damageClass: 'special', power: 80, accuracy: 100, pp: 15 },
      { name: 'ice-beam', learnMethod: 'machine', levelLearnedAt: 0, type: 'ice', damageClass: 'special', power: 90, accuracy: 100, pp: 10 },
      { name: 'calm-mind', learnMethod: 'machine', levelLearnedAt: 0, type: 'psychic', damageClass: 'status', power: null, accuracy: null, pp: 20 },
    ],
    evolutionChain: null,
  },
  {
    id: 197,
    name: 'umbreon',
    types: ['dark'],
    generation: 2,
    spriteUrl: OFFICIAL_ART(197),
    isOfflineSeed: true,
    heightDm: 10,
    weightHg: 270,
    genus: 'Pokémon Luar',
    flavorText: 'Quando exposto à aura da lua, os anéis em seu corpo brilham fracamente e despertam poder misterioso.',
    stats: [
      { key: 'hp', label: 'HP', value: 95 },
      { key: 'attack', label: 'ATK', value: 65 },
      { key: 'defense', label: 'DEF', value: 110 },
      { key: 'special-attack', label: 'SPA', value: 60 },
      { key: 'special-defense', label: 'SPD', value: 130 },
      { key: 'speed', label: 'SPE', value: 65 },
    ],
    abilities: [
      { name: 'synchronize', isHidden: false },
      { name: 'inner-focus', isHidden: true },
    ],
    generationSprites: buildSeedGenerationSprites(197, 2),
    moves: [
      { name: 'dark-pulse', learnMethod: 'level-up', levelLearnedAt: 45, type: 'dark', damageClass: 'special', power: 80, accuracy: 100, pp: 15 },
      { name: 'moonlight', learnMethod: 'level-up', levelLearnedAt: 35, type: 'fairy', damageClass: 'status', power: null, accuracy: null, pp: 5 },
      { name: 'toxic', learnMethod: 'machine', levelLearnedAt: 0, type: 'poison', damageClass: 'status', power: null, accuracy: 90, pp: 10 },
      { name: 'protect', learnMethod: 'machine', levelLearnedAt: 0, type: 'normal', damageClass: 'status', power: null, accuracy: null, pp: 10 },
      { name: 'shadow-ball', learnMethod: 'machine', levelLearnedAt: 0, type: 'ghost', damageClass: 'special', power: 80, accuracy: 100, pp: 15 },
    ],
    evolutionChain: EEVEE_CHAIN,
  },
  {
    id: 445,
    name: 'garchomp',
    types: ['dragon', 'ground'],
    generation: 4,
    spriteUrl: OFFICIAL_ART(445),
    isOfflineSeed: true,
    heightDm: 19,
    weightHg: 950,
    genus: 'Pokémon Mach',
    flavorText: 'Quando dobra o corpo e estende as asas, parece um jato e consegue voar em velocidade supersônica.',
    stats: [
      { key: 'hp', label: 'HP', value: 108 },
      { key: 'attack', label: 'ATK', value: 130 },
      { key: 'defense', label: 'DEF', value: 95 },
      { key: 'special-attack', label: 'SPA', value: 80 },
      { key: 'special-defense', label: 'SPD', value: 85 },
      { key: 'speed', label: 'SPE', value: 102 },
    ],
    abilities: [
      { name: 'sand-veil', isHidden: false },
      { name: 'rough-skin', isHidden: true },
    ],
    generationSprites: buildSeedGenerationSprites(445, 4),
    moves: [
      { name: 'earthquake', learnMethod: 'machine', levelLearnedAt: 0, type: 'ground', damageClass: 'physical', power: 100, accuracy: 100, pp: 10 },
      { name: 'dragon-claw', learnMethod: 'level-up', levelLearnedAt: 34, type: 'dragon', damageClass: 'physical', power: 80, accuracy: 100, pp: 15 },
      { name: 'outrage', learnMethod: 'level-up', levelLearnedAt: 62, type: 'dragon', damageClass: 'physical', power: 120, accuracy: 100, pp: 10 },
      { name: 'swords-dance', learnMethod: 'machine', levelLearnedAt: 0, type: 'normal', damageClass: 'status', power: null, accuracy: null, pp: 20 },
      { name: 'stone-edge', learnMethod: 'machine', levelLearnedAt: 0, type: 'rock', damageClass: 'physical', power: 100, accuracy: 80, pp: 5 },
      { name: 'crunch', learnMethod: 'level-up', levelLearnedAt: 48, type: 'dark', damageClass: 'physical', power: 80, accuracy: 100, pp: 15 },
    ],
    evolutionChain: GARCHOMP_CHAIN,
  },
  {
    id: 448,
    name: 'lucario',
    types: ['fighting', 'steel'],
    generation: 4,
    spriteUrl: OFFICIAL_ART(448),
    isOfflineSeed: true,
    heightDm: 12,
    weightHg: 540,
    genus: 'Pokémon Aura',
    flavorText: 'Capaz de captar a aura de todas as criaturas vivas, consegue prever movimentos inimigos com precisão.',
    stats: [
      { key: 'hp', label: 'HP', value: 70 },
      { key: 'attack', label: 'ATK', value: 110 },
      { key: 'defense', label: 'DEF', value: 70 },
      { key: 'special-attack', label: 'SPA', value: 115 },
      { key: 'special-defense', label: 'SPD', value: 70 },
      { key: 'speed', label: 'SPE', value: 90 },
    ],
    abilities: [
      { name: 'steadfast', isHidden: false },
      { name: 'inner-focus', isHidden: false },
      { name: 'justified', isHidden: true },
    ],
    generationSprites: buildSeedGenerationSprites(448, 4),
    moves: [
      { name: 'aura-sphere', learnMethod: 'level-up', levelLearnedAt: 1, type: 'fighting', damageClass: 'special', power: 80, accuracy: null, pp: 20 },
      { name: 'close-combat', learnMethod: 'level-up', levelLearnedAt: 48, type: 'fighting', damageClass: 'physical', power: 120, accuracy: 100, pp: 5 },
      { name: 'flash-cannon', learnMethod: 'machine', levelLearnedAt: 0, type: 'steel', damageClass: 'special', power: 80, accuracy: 100, pp: 10 },
      { name: 'extreme-speed', learnMethod: 'level-up', levelLearnedAt: 52, type: 'normal', damageClass: 'physical', power: 80, accuracy: 100, pp: 5 },
      { name: 'swords-dance', learnMethod: 'level-up', levelLearnedAt: 36, type: 'normal', damageClass: 'status', power: null, accuracy: null, pp: 20 },
      { name: 'bullet-punch', learnMethod: 'egg', levelLearnedAt: 0, type: 'steel', damageClass: 'physical', power: 40, accuracy: 100, pp: 30 },
    ],
    evolutionChain: LUCARIO_CHAIN,
  },
  {
    id: 658,
    name: 'greninja',
    types: ['water', 'dark'],
    generation: 6,
    spriteUrl: OFFICIAL_ART(658),
    isOfflineSeed: true,
    heightDm: 15,
    weightHg: 400,
    genus: 'Pokémon Ninja',
    flavorText: 'Cria shurikens de água comprimida que giram em altíssima velocidade e cortam metal ao meio.',
    stats: [
      { key: 'hp', label: 'HP', value: 72 },
      { key: 'attack', label: 'ATK', value: 95 },
      { key: 'defense', label: 'DEF', value: 67 },
      { key: 'special-attack', label: 'SPA', value: 103 },
      { key: 'special-defense', label: 'SPD', value: 71 },
      { key: 'speed', label: 'SPE', value: 122 },
    ],
    abilities: [
      { name: 'torrent', isHidden: false },
      { name: 'protean', isHidden: true },
    ],
    generationSprites: buildSeedGenerationSprites(658, 6),
    moves: [
      { name: 'water-shuriken', learnMethod: 'level-up', levelLearnedAt: 36, type: 'water', damageClass: 'special', power: 15, accuracy: 100, pp: 20 },
      { name: 'dark-pulse', learnMethod: 'machine', levelLearnedAt: 0, type: 'dark', damageClass: 'special', power: 80, accuracy: 100, pp: 15 },
      { name: 'surf', learnMethod: 'machine', levelLearnedAt: 0, type: 'water', damageClass: 'special', power: 90, accuracy: 100, pp: 15 },
      { name: 'ice-beam', learnMethod: 'machine', levelLearnedAt: 0, type: 'ice', damageClass: 'special', power: 90, accuracy: 100, pp: 10 },
      { name: 'u-turn', learnMethod: 'machine', levelLearnedAt: 0, type: 'bug', damageClass: 'physical', power: 70, accuracy: 100, pp: 20 },
      { name: 'hydro-pump', learnMethod: 'level-up', levelLearnedAt: 60, type: 'water', damageClass: 'special', power: 110, accuracy: 80, pp: 5 },
    ],
    evolutionChain: GRENINJA_CHAIN,
  },
  {
    id: 700,
    name: 'sylveon',
    types: ['fairy'],
    generation: 6,
    spriteUrl: OFFICIAL_ART(700),
    isOfflineSeed: true,
    heightDm: 10,
    weightHg: 235,
    genus: 'Pokémon Entrelaçado',
    flavorText: 'Envia uma aura calmante por suas fitas sensoriais para encerrar conflitos rapidamente.',
    stats: [
      { key: 'hp', label: 'HP', value: 95 },
      { key: 'attack', label: 'ATK', value: 65 },
      { key: 'defense', label: 'DEF', value: 65 },
      { key: 'special-attack', label: 'SPA', value: 110 },
      { key: 'special-defense', label: 'SPD', value: 130 },
      { key: 'speed', label: 'SPE', value: 60 },
    ],
    abilities: [
      { name: 'cute-charm', isHidden: false },
      { name: 'pixilate', isHidden: true },
    ],
    generationSprites: buildSeedGenerationSprites(700, 6),
    moves: [
      { name: 'moonblast', learnMethod: 'level-up', levelLearnedAt: 50, type: 'fairy', damageClass: 'special', power: 95, accuracy: 100, pp: 15 },
      { name: 'dazzling-gleam', learnMethod: 'machine', levelLearnedAt: 0, type: 'fairy', damageClass: 'special', power: 80, accuracy: 100, pp: 10 },
      { name: 'calm-mind', learnMethod: 'machine', levelLearnedAt: 0, type: 'psychic', damageClass: 'status', power: null, accuracy: null, pp: 20 },
      { name: 'shadow-ball', learnMethod: 'machine', levelLearnedAt: 0, type: 'ghost', damageClass: 'special', power: 80, accuracy: 100, pp: 15 },
      { name: 'protect', learnMethod: 'machine', levelLearnedAt: 0, type: 'normal', damageClass: 'status', power: null, accuracy: null, pp: 10 },
    ],
    evolutionChain: EEVEE_CHAIN,
  },
];

export const SEED_POKEMON_DETAILS: PokemonDetail[] = RAW_SEED_POKEMON_DETAILS.map((p) => ({
  ...p,
  encounters: SEED_ENCOUNTERS_BY_ID[p.id] ?? [],
}));

export const SEED_POKEMON_SUMMARIES: PokemonSummary[] = SEED_POKEMON_DETAILS.map((p) => ({
  id: p.id,
  name: p.name,
  types: p.types,
  generation: p.generation,
  spriteUrl: p.spriteUrl,
  isOfflineSeed: true,
}));

export const SEED_MOVES: MoveEntry[] = [
  { id: 33, name: 'tackle', type: 'normal', damageClass: 'physical', power: 40, accuracy: 100, pp: 35, priority: 0, generation: 1, effect: 'Investida física básica contra o alvo.', learnedByIds: [1, 7, 133], isOfflineSeed: true },
  { id: 10, name: 'scratch', type: 'normal', damageClass: 'physical', power: 40, accuracy: 100, pp: 35, priority: 0, generation: 1, effect: 'Arranha o alvo com garras afiadas.', learnedByIds: [4, 5, 6], isOfflineSeed: true },
  { id: 98, name: 'quick-attack', type: 'normal', damageClass: 'physical', power: 40, accuracy: 100, pp: 30, priority: 1, generation: 1, effect: 'Ataca em altíssima velocidade com prioridade +1.', learnedByIds: [25, 26, 133], isOfflineSeed: true },
  { id: 245, name: 'extreme-speed', type: 'normal', damageClass: 'physical', power: 80, accuracy: 100, pp: 5, priority: 2, generation: 2, effect: 'Ataque veloz que quase sempre acerta primeiro (prioridade +2).', learnedByIds: [149, 448], isOfflineSeed: true },
  { id: 14, name: 'swords-dance', type: 'normal', damageClass: 'status', power: null, accuracy: null, pp: 20, priority: 0, generation: 1, effect: 'Dança frenética que eleva drasticamente o Ataque (+2 estágios).', learnedByIds: [3, 6, 445, 448], isOfflineSeed: true },
  { id: 182, name: 'protect', type: 'normal', damageClass: 'status', power: null, accuracy: null, pp: 10, priority: 4, generation: 2, effect: 'Bloqueia completamente ataques neste turno (prioridade +4).', learnedByIds: [1, 6, 9, 25, 133, 197, 700], isOfflineSeed: true },
  { id: 52, name: 'ember', type: 'fire', damageClass: 'special', power: 40, accuracy: 100, pp: 25, priority: 0, generation: 1, effect: 'Lança brasas com 10% de chance de queimar o alvo.', learnedByIds: [4, 5, 6], isOfflineSeed: true },
  { id: 53, name: 'flamethrower', type: 'fire', damageClass: 'special', power: 90, accuracy: 100, pp: 15, priority: 0, generation: 1, effect: 'Rajada intensa de fogo com 10% de chance de queimadura.', learnedByIds: [4, 5, 6, 149, 150], isOfflineSeed: true },
  { id: 126, name: 'fire-blast', type: 'fire', damageClass: 'special', power: 110, accuracy: 85, pp: 5, priority: 0, generation: 1, effect: 'Explosão de fogo de altíssimo dano com 10% de chance de queimar.', learnedByIds: [5, 6, 149, 150, 445], isOfflineSeed: true },
  { id: 261, name: 'will-o-wisp', type: 'fire', damageClass: 'status', power: null, accuracy: 85, pp: 15, priority: 0, generation: 3, effect: 'Chama espectral que inflige queimadura e reduz dano físico inimigo.', learnedByIds: [6, 94], isOfflineSeed: true },
  { id: 55, name: 'water-gun', type: 'water', damageClass: 'special', power: 40, accuracy: 100, pp: 25, priority: 0, generation: 1, effect: 'Dispara um jato rápido de água contra o oponente.', learnedByIds: [7, 8, 9], isOfflineSeed: true },
  { id: 352, name: 'water-pulse', type: 'water', damageClass: 'special', power: 60, accuracy: 100, pp: 20, priority: 0, generation: 3, effect: 'Onda aquática com 20% de chance de confundir o alvo.', learnedByIds: [7, 8, 9, 658], isOfflineSeed: true },
  { id: 57, name: 'surf', type: 'water', damageClass: 'special', power: 90, accuracy: 100, pp: 15, priority: 0, generation: 1, effect: 'Onda gigante que atinge todos os Pokémon adjacentes em batalha.', learnedByIds: [7, 8, 9, 25, 149, 658], isOfflineSeed: true },
  { id: 56, name: 'hydro-pump', type: 'water', damageClass: 'special', power: 110, accuracy: 80, pp: 5, priority: 0, generation: 1, effect: 'Dispara um volume massivo de água sob extrema pressão.', learnedByIds: [8, 9, 658], isOfflineSeed: true },
  { id: 594, name: 'water-shuriken', type: 'water', damageClass: 'special', power: 15, accuracy: 100, pp: 20, priority: 1, generation: 6, effect: 'Acerta de 2 a 5 vezes seguidas com prioridade +1.', learnedByIds: [658], isOfflineSeed: true },
  { id: 85, name: 'thunderbolt', type: 'electric', damageClass: 'special', power: 90, accuracy: 100, pp: 15, priority: 0, generation: 1, effect: 'Descarga elétrica potente com 10% de chance de paralisia.', learnedByIds: [25, 26, 94, 149, 150], isOfflineSeed: true },
  { id: 86, name: 'thunder-wave', type: 'electric', damageClass: 'status', power: null, accuracy: 90, pp: 20, priority: 0, generation: 1, effect: 'Onda elétrica fraca que paralisa o alvo.', learnedByIds: [25, 26, 149, 150], isOfflineSeed: true },
  { id: 344, name: 'volt-tackle', type: 'electric', damageClass: 'physical', power: 120, accuracy: 100, pp: 15, priority: 0, generation: 3, effect: 'Investida eletrificada massiva com recuo e 10% de paralisia.', learnedByIds: [25, 26], isOfflineSeed: true },
  { id: 22, name: 'vine-whip', type: 'grass', damageClass: 'physical', power: 45, accuracy: 100, pp: 25, priority: 0, generation: 1, effect: 'Golpeia o alvo com cipós finos e ágeis.', learnedByIds: [1, 2, 3], isOfflineSeed: true },
  { id: 75, name: 'razor-leaf', type: 'grass', damageClass: 'physical', power: 55, accuracy: 95, pp: 25, priority: 0, generation: 1, effect: 'Lança folhas cortantes com alta taxa de acerto crítico.', learnedByIds: [1, 2, 3], isOfflineSeed: true },
  { id: 73, name: 'leech-seed', type: 'grass', damageClass: 'status', power: null, accuracy: 90, pp: 10, priority: 0, generation: 1, effect: 'Planta uma semente que drena HP do alvo a cada turno.', learnedByIds: [1, 2, 3], isOfflineSeed: true },
  { id: 79, name: 'sleep-powder', type: 'grass', damageClass: 'status', power: null, accuracy: 75, pp: 15, priority: 0, generation: 1, effect: 'Espalha pó sonífero que coloca o alvo para dormir.', learnedByIds: [1, 2, 3], isOfflineSeed: true },
  { id: 202, name: 'giga-drain', type: 'grass', damageClass: 'special', power: 75, accuracy: 100, pp: 10, priority: 0, generation: 2, effect: 'Recupera metade do dano causado ao oponente.', learnedByIds: [1, 2, 3], isOfflineSeed: true },
  { id: 76, name: 'solar-beam', type: 'grass', damageClass: 'special', power: 120, accuracy: 100, pp: 10, priority: 0, generation: 1, effect: 'Absorve luz no 1º turno e dispara feixe solar no 2º (instantâneo sob sol forte).', learnedByIds: [1, 2, 3, 6], isOfflineSeed: true },
  { id: 572, name: 'petal-blizzard', type: 'grass', damageClass: 'physical', power: 90, accuracy: 100, pp: 15, priority: 0, generation: 6, effect: 'Tempestade violenta de pétalas que atinge todos ao redor.', learnedByIds: [3], isOfflineSeed: true },
  { id: 58, name: 'ice-beam', type: 'ice', damageClass: 'special', power: 90, accuracy: 100, pp: 10, priority: 0, generation: 1, effect: 'Feixe congelante com 10% de chance de congelar o alvo.', learnedByIds: [7, 8, 9, 149, 150, 658], isOfflineSeed: true },
  { id: 396, name: 'aura-sphere', type: 'fighting', damageClass: 'special', power: 80, accuracy: null, pp: 20, priority: 0, generation: 4, effect: 'Dispara esfera de aura concentrada que nunca erra o alvo.', learnedByIds: [9, 150, 448], isOfflineSeed: true },
  { id: 370, name: 'close-combat', type: 'fighting', damageClass: 'physical', power: 120, accuracy: 100, pp: 5, priority: 0, generation: 4, effect: 'Ataque corpo a corpo devastador que reduz Def e Sp.Def do usuário.', learnedByIds: [448], isOfflineSeed: true },
  { id: 188, name: 'sludge-bomb', type: 'poison', damageClass: 'special', power: 90, accuracy: 100, pp: 10, priority: 0, generation: 2, effect: 'Arremessa lama tóxica com 30% de chance de envenenar.', learnedByIds: [1, 2, 3, 94], isOfflineSeed: true },
  { id: 92, name: 'toxic', type: 'poison', damageClass: 'status', power: null, accuracy: 90, pp: 10, priority: 0, generation: 1, effect: 'Inflige envenenamento grave cujo dano cresce a cada turno.', learnedByIds: [3, 94, 197], isOfflineSeed: true },
  { id: 89, name: 'earthquake', type: 'ground', damageClass: 'physical', power: 100, accuracy: 100, pp: 10, priority: 0, generation: 1, effect: 'Terremoto poderoso que atinge todos os Pokémon no solo.', learnedByIds: [3, 6, 149, 445], isOfflineSeed: true },
  { id: 403, name: 'air-slash', type: 'flying', damageClass: 'special', power: 75, accuracy: 95, pp: 15, priority: 0, generation: 4, effect: 'Lâmina de ar com 30% de chance de fazer o alvo recuar (flinch).', learnedByIds: [6, 149], isOfflineSeed: true },
  { id: 355, name: 'roost', type: 'flying', damageClass: 'status', power: null, accuracy: null, pp: 5, priority: 0, generation: 4, effect: 'Pousa para recuperar metade do HP máximo.', learnedByIds: [6, 149], isOfflineSeed: true },
  { id: 94, name: 'psychic', type: 'psychic', damageClass: 'special', power: 90, accuracy: 100, pp: 10, priority: 0, generation: 1, effect: 'Onda telecinética com 10% de chance de reduzir Sp.Def.', learnedByIds: [94, 150], isOfflineSeed: true },
  { id: 540, name: 'psystrike', type: 'psychic', damageClass: 'special', power: 100, accuracy: 100, pp: 10, priority: 0, generation: 5, effect: 'Materializa onda psíquica que calcula dano na Defesa física do alvo.', learnedByIds: [150], isOfflineSeed: true },
  { id: 347, name: 'calm-mind', type: 'psychic', damageClass: 'status', power: null, accuracy: null, pp: 20, priority: 0, generation: 3, effect: 'Foca a mente aumentando Sp.Atk e Sp.Def em +1 estágio.', learnedByIds: [150, 700], isOfflineSeed: true },
  { id: 369, name: 'u-turn', type: 'bug', damageClass: 'physical', power: 70, accuracy: 100, pp: 20, priority: 0, generation: 4, effect: 'Após atacar, o usuário troca de lugar com outro Pokémon do time.', learnedByIds: [658], isOfflineSeed: true },
  { id: 444, name: 'stone-edge', type: 'rock', damageClass: 'physical', power: 100, accuracy: 80, pp: 5, priority: 0, generation: 4, effect: 'Golpeia com pedras afiadas e alta chance de acerto crítico.', learnedByIds: [445, 448], isOfflineSeed: true },
  { id: 247, name: 'shadow-ball', type: 'ghost', damageClass: 'special', power: 80, accuracy: 100, pp: 15, priority: 0, generation: 2, effect: 'Esfera sombria com 20% de chance de reduzir Sp.Def.', learnedByIds: [94, 133, 150, 197, 700], isOfflineSeed: true },
  { id: 225, name: 'dragon-breath', type: 'dragon', damageClass: 'special', power: 60, accuracy: 100, pp: 20, priority: 0, generation: 2, effect: 'Sopro dracônico com 30% de chance de paralisar.', learnedByIds: [4, 5, 6, 149], isOfflineSeed: true },
  { id: 337, name: 'dragon-claw', type: 'dragon', damageClass: 'physical', power: 80, accuracy: 100, pp: 15, priority: 0, generation: 3, effect: 'Golpeia com garras dracônicas afiadas.', learnedByIds: [4, 5, 6, 149, 445], isOfflineSeed: true },
  { id: 200, name: 'outrage', type: 'dragon', damageClass: 'physical', power: 120, accuracy: 100, pp: 10, priority: 0, generation: 2, effect: 'Ataca furiosamente por 2 a 3 turnos, ficando confuso depois.', learnedByIds: [6, 149, 445], isOfflineSeed: true },
  { id: 349, name: 'dragon-dance', type: 'dragon', damageClass: 'status', power: null, accuracy: null, pp: 20, priority: 0, generation: 3, effect: 'Dança mística que aumenta Ataque e Velocidade em +1 estágio.', learnedByIds: [149], isOfflineSeed: true },
  { id: 399, name: 'dark-pulse', type: 'dark', damageClass: 'special', power: 80, accuracy: 100, pp: 15, priority: 0, generation: 4, effect: 'Aura sombria com 20% de chance de causar recuo (flinch).', learnedByIds: [9, 94, 197, 658], isOfflineSeed: true },
  { id: 242, name: 'crunch', type: 'dark', damageClass: 'physical', power: 80, accuracy: 100, pp: 15, priority: 0, generation: 2, effect: 'Mordida feroz com 20% de chance de reduzir a Defesa do alvo.', learnedByIds: [9, 445, 448], isOfflineSeed: true },
  { id: 231, name: 'iron-tail', type: 'steel', damageClass: 'physical', power: 100, accuracy: 75, pp: 15, priority: 0, generation: 2, effect: 'Cauda metálica com 30% de chance de reduzir Defesa.', learnedByIds: [25, 26, 133, 149], isOfflineSeed: true },
  { id: 430, name: 'flash-cannon', type: 'steel', damageClass: 'special', power: 80, accuracy: 100, pp: 10, priority: 0, generation: 4, effect: 'Feixe de energia luminosa com 10% de chance de reduzir Sp.Def.', learnedByIds: [9, 448], isOfflineSeed: true },
  { id: 418, name: 'bullet-punch', type: 'steel', damageClass: 'physical', power: 40, accuracy: 100, pp: 30, priority: 1, generation: 4, effect: 'Soco metálico veloz com prioridade +1.', learnedByIds: [448], isOfflineSeed: true },
  { id: 585, name: 'moonblast', type: 'fairy', damageClass: 'special', power: 95, accuracy: 100, pp: 15, priority: 0, generation: 6, effect: 'Energia lunar com 30% de chance de reduzir Sp.Atk do alvo.', learnedByIds: [700], isOfflineSeed: true },
  { id: 605, name: 'dazzling-gleam', type: 'fairy', damageClass: 'special', power: 80, accuracy: 100, pp: 10, priority: 0, generation: 6, effect: 'Clarão poderoso que atinge todos os oponentes.', learnedByIds: [94, 700], isOfflineSeed: true },
  { id: 236, name: 'moonlight', type: 'fairy', damageClass: 'status', power: null, accuracy: null, pp: 5, priority: 0, generation: 2, effect: 'Restaura HP de acordo com o clima atual.', learnedByIds: [197, 700], isOfflineSeed: true },
];

export const SEED_MOVES_BY_NAME: Record<string, MoveEntry> = SEED_MOVES.reduce(
  (acc, m) => {
    acc[m.name] = m;
    return acc;
  },
  {} as Record<string, MoveEntry>
);
