import { Capacitor } from '@capacitor/core';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import type {
  BackupPayload,
  CacheStats,
  MoveEntry,
  PokemonDetail,
  PokemonSummary,
  UserAppState,
} from '../types/pokemon';
import { APP_VERSION, getLocalDateISO } from '../utils/formatters';

const DB_NAME = 'dexpocket_db';
const DB_VERSION = 1;
const LS_STATE_KEY = 'dexpocket_state_v1';

const STORE_STATE = 'app_state';
const STORE_POKEMON = 'pokemon_cache';
const STORE_MOVES = 'move_cache';
const STORE_META = 'meta_cache';

const THEME_DEFAULT_MIGRATION_KEY = 'dexpocket_theme_pokedex3ds_v2';

export function createDefaultState(): UserAppState {
  return {
    version: APP_VERSION,
    theme: 'pokedex',
    favorites: [25, 6, 131],
    captured: {
      1: getLocalDateISO(),
      4: getLocalDateISO(),
      7: getLocalDateISO(),
      25: getLocalDateISO(),
    },
    updatedAt: getLocalDateISO(),
  };
}

function normalizeLoadedState(raw: Partial<UserAppState>): UserAppState {
  let theme: UserAppState['theme'] =
    raw.theme === 'dark' || raw.theme === 'light' || raw.theme === 'pokedex'
      ? raw.theme
      : 'pokedex';

  // One-time migration so returning users receive Pokédex 3DS as the new default theme
  try {
    if (!localStorage.getItem(THEME_DEFAULT_MIGRATION_KEY)) {
      localStorage.setItem(THEME_DEFAULT_MIGRATION_KEY, '1');
      theme = 'pokedex';
    }
  } catch {
    // Ignore storage access issues
  }

  const favorites = Array.isArray(raw.favorites)
    ? raw.favorites.map(Number).filter((n) => Number.isInteger(n) && n >= 1)
    : [];
  const captured: Record<number, string> = {};
  if (raw.captured && typeof raw.captured === 'object') {
    for (const [k, v] of Object.entries(raw.captured)) {
      const id = Number(k);
      if (Number.isInteger(id) && id >= 1 && typeof v === 'string') {
        captured[id] = v;
      }
    }
  }
  return {
    version: APP_VERSION,
    theme,
    favorites,
    captured,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : getLocalDateISO(),
  };
}

let dbPromise: Promise<IDBDatabase | null> | null = null;

function openDatabase(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_STATE)) {
          db.createObjectStore(STORE_STATE);
        }
        if (!db.objectStoreNames.contains(STORE_POKEMON)) {
          db.createObjectStore(STORE_POKEMON, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORE_MOVES)) {
          db.createObjectStore(STORE_MOVES, { keyPath: 'name' });
        }
        if (!db.objectStoreNames.contains(STORE_META)) {
          db.createObjectStore(STORE_META);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });

  return dbPromise;
}

function readLocalStorageState(): UserAppState | null {
  try {
    const raw = localStorage.getItem(LS_STATE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<UserAppState>;
    if (parsed && typeof parsed === 'object') {
      return normalizeLoadedState(parsed);
    }
  } catch {
    // Ignore storage read errors in restricted WebViews
  }
  return null;
}

function writeLocalStorageState(state: UserAppState): void {
  try {
    localStorage.setItem(LS_STATE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota or WebView errors
  }
}

export async function loadUserState(): Promise<UserAppState> {
  const db = await openDatabase();
  if (db) {
    try {
      const idbState = await new Promise<Partial<UserAppState> | null>((resolve) => {
        const tx = db.transaction(STORE_STATE, 'readonly');
        const req = tx.objectStore(STORE_STATE).get('main');
        req.onsuccess = () => resolve((req.result as Partial<UserAppState> | undefined) ?? null);
        req.onerror = () => resolve(null);
      });
      if (idbState) {
        const normalized = normalizeLoadedState(idbState);
        writeLocalStorageState(normalized);
        return normalized;
      }
    } catch {
      // Fallback to localStorage
    }
  }

  const lsState = readLocalStorageState();
  if (lsState) {
    await saveUserState(lsState);
    return lsState;
  }

  const fresh = createDefaultState();
  await saveUserState(fresh);
  return fresh;
}

export async function saveUserState(state: UserAppState): Promise<void> {
  const nextState: UserAppState = {
    ...state,
    version: APP_VERSION,
    updatedAt: getLocalDateISO(),
  };

  writeLocalStorageState(nextState);

  const db = await openDatabase();
  if (!db) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_STATE, 'readwrite');
      tx.objectStore(STORE_STATE).put(nextState, 'main');
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function getCachedPokemon(id: number): Promise<PokemonDetail | null> {
  const db = await openDatabase();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_POKEMON, 'readonly');
      const req = tx.objectStore(STORE_POKEMON).get(id);
      req.onsuccess = () => resolve((req.result as PokemonDetail | undefined) ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function putCachedPokemon(detail: PokemonDetail): Promise<void> {
  const db = await openDatabase();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_POKEMON, 'readwrite');
      tx.objectStore(STORE_POKEMON).put({ ...detail, cachedAt: getLocalDateISO() });
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function getCachedMove(name: string): Promise<MoveEntry | null> {
  const db = await openDatabase();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_MOVES, 'readonly');
      const req = tx.objectStore(STORE_MOVES).get(name);
      req.onsuccess = () => resolve((req.result as MoveEntry | undefined) ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function putCachedMove(move: MoveEntry): Promise<void> {
  const db = await openDatabase();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_MOVES, 'readwrite');
      tx.objectStore(STORE_MOVES).put(move);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function getAllCachedMoves(): Promise<MoveEntry[]> {
  const db = await openDatabase();
  if (!db) return [];
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_MOVES, 'readonly');
      const req = tx.objectStore(STORE_MOVES).getAll();
      req.onsuccess = () => resolve((req.result as MoveEntry[]) ?? []);
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });
}

export async function getCachedDexIndex(): Promise<PokemonSummary[] | null> {
  const db = await openDatabase();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_META, 'readonly');
      const req = tx.objectStore(STORE_META).get('dex_index');
      req.onsuccess = () => resolve((req.result as PokemonSummary[] | undefined) ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function putCachedDexIndex(index: PokemonSummary[]): Promise<void> {
  const db = await openDatabase();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_META, 'readwrite');
      tx.objectStore(STORE_META).put(index, 'dex_index');
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function getCacheStats(): Promise<CacheStats> {
  const db = await openDatabase();
  if (!db) return { pokemonCached: 0, movesCached: 0, dexIndexCount: 0 };

  const countStore = (storeName: string): Promise<number> =>
    new Promise((resolve) => {
      try {
        const tx = db.transaction(storeName, 'readonly');
        const req = tx.objectStore(storeName).count();
        req.onsuccess = () => resolve(req.result ?? 0);
        req.onerror = () => resolve(0);
      } catch {
        resolve(0);
      }
    });

  const [pokemonCached, movesCached, dexIndex] = await Promise.all([
    countStore(STORE_POKEMON),
    countStore(STORE_MOVES),
    getCachedDexIndex(),
  ]);

  return {
    pokemonCached,
    movesCached,
    dexIndexCount: dexIndex ? dexIndex.length : 0,
  };
}

export async function clearApiCache(): Promise<void> {
  const db = await openDatabase();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction([STORE_POKEMON, STORE_MOVES, STORE_META], 'readwrite');
      tx.objectStore(STORE_POKEMON).clear();
      tx.objectStore(STORE_MOVES).clear();
      tx.objectStore(STORE_META).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export function serializeBackupJson(state: UserAppState): string {
  const payload: BackupPayload = {
    app: 'DexPocket',
    schemaVersion: 1,
    exportedAt: getLocalDateISO(),
    data: state,
  };
  return JSON.stringify(payload, null, 2);
}

export function mergeUserStates(current: UserAppState, incoming: UserAppState): UserAppState {
  const favorites = Array.from(new Set([...current.favorites, ...incoming.favorites]));
  const captured: Record<number, string> = {
    ...incoming.captured,
    ...current.captured,
  };

  return {
    version: APP_VERSION,
    theme: current.theme,
    favorites,
    captured,
    updatedAt: getLocalDateISO(),
  };
}

export async function exportFileCrossPlatform(options: {
  filename: string;
  content: string;
  mimeType: string;
  title: string;
}): Promise<{ method: 'native' | 'web'; ok: boolean }> {
  const { filename, content, mimeType, title } = options;

  if (Capacitor.isNativePlatform()) {
    try {
      const written = await Filesystem.writeFile({
        path: filename,
        data: content,
        directory: Directory.Cache,
        encoding: Encoding.UTF8,
      });

      await Share.share({
        title,
        text: `Exportação ${title} — DexPocket`,
        url: written.uri,
        dialogTitle: title,
      });
      return { method: 'native', ok: true };
    } catch {
      return { method: 'native', ok: false };
    }
  }

  try {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return { method: 'web', ok: true };
  } catch {
    return { method: 'web', ok: false };
  }
}
