import { useCallback, useEffect, useMemo, useState } from 'react';
import { BookOpen, Gamepad2, Settings, Swords } from 'lucide-react';
import { GameDetailModal } from './components/GameDetailModal';
import { GamesView } from './components/GamesView';
import { JsonTextModal } from './components/JsonTextModal';
import { MoveDetailModal } from './components/MoveDetailModal';
import { MovesView } from './components/MovesView';
import { PokedexView } from './components/PokedexView';
import { PokemonDetailModal } from './components/PokemonDetailModal';
import { SettingsView } from './components/SettingsView';
import { SEED_MOVES, SEED_POKEMON_SUMMARIES } from './data/seedCatalog';
import { getInitialMovesCatalog, loadDexIndex } from './services/pokeapi';
import {
  clearApiCache,
  createDefaultState,
  exportFileCrossPlatform,
  getAllCachedMoves,
  getCacheStats,
  loadUserState,
  mergeUserStates,
  saveUserState,
  serializeBackupJson,
} from './services/storage';
import type {
  AppTab,
  CacheStats,
  MainlineGame,
  MoveEntry,
  PokemonSummary,
  ToastMessage,
  UserAppState,
} from './types/pokemon';
import {
  APP_VERSION,
  buildCollectionCsv,
  formatDisplayName,
  getLocalDateISO,
} from './utils/formatters';

export default function App() {
  const [appState, setAppState] = useState<UserAppState>(() => createDefaultState());
  const [hydrated, setHydrated] = useState(false);
  const [activeTab, setActiveTab] = useState<AppTab>('pokedex');
  const [dexList, setDexList] = useState<PokemonSummary[]>(SEED_POKEMON_SUMMARIES);
  const [loadingIndex, setLoadingIndex] = useState(true);
  const [movesCatalog, setMovesCatalog] = useState<MoveEntry[]>(SEED_MOVES);
  const [cacheStats, setCacheStats] = useState<CacheStats>({
    pokemonCached: 0,
    movesCached: 0,
    dexIndexCount: SEED_POKEMON_SUMMARIES.length,
  });

  const [selectedPokemonId, setSelectedPokemonId] = useState<number | null>(null);
  const [selectedMoveName, setSelectedMoveName] = useState<string | null>(null);
  const [selectedGame, setSelectedGame] = useState<MainlineGame | null>(null);
  const [jsonModalOpen, setJsonModalOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const notify = useCallback(
    (message: string, tone: ToastMessage['tone'] = 'info') => {
      const id = `${Date.now()}-${Math.random()}`;
      setToast({ id, message, tone });
      setTimeout(() => {
        setToast((prev) => (prev?.id === id ? null : prev));
      }, 2800);
    },
    []
  );

  const refreshCacheStats = useCallback(async () => {
    const stats = await getCacheStats();
    setCacheStats(stats);
  }, []);

  // Hydrate persisted state + IndexedDB caches on boot
  useEffect(() => {
    let active = true;

    loadUserState().then((loaded) => {
      if (!active) return;
      setAppState(loaded);
      setHydrated(true);
    });

    loadDexIndex((partial) => {
      if (active) setDexList(partial);
    }).then((full) => {
      if (!active) return;
      setDexList(full);
      setLoadingIndex(false);
      refreshCacheStats();
    });

    getAllCachedMoves().then((cached) => {
      if (!active) return;
      setMovesCatalog(getInitialMovesCatalog(cached));
    });

    return () => {
      active = false;
    };
  }, [refreshCacheStats]);

  // Apply theme to document & keep dark #090D14 Android status bar protection color
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', appState.theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', '#090D14');
    }
  }, [appState.theme]);

  // Persist user state on every change after initial hydration
  useEffect(() => {
    if (!hydrated) return;
    saveUserState(appState);
  }, [appState, hydrated]);

  const dexMap = useMemo(() => {
    const map = new Map<number, PokemonSummary>();
    for (const p of dexList) {
      map.set(p.id, p);
    }
    return map;
  }, [dexList]);

  const handleToggleFavorite = useCallback(
    (id: number) => {
      setAppState((prev) => {
        const exists = prev.favorites.includes(id);
        const favorites = exists
          ? prev.favorites.filter((fid) => fid !== id)
          : [...prev.favorites, id];
        const info = dexMap.get(id);
        const label = info ? formatDisplayName(info.name) : `#${id}`;
        notify(exists ? `${label} removido dos favoritos.` : `${label} favoritado.`, 'info');
        return { ...prev, favorites };
      });
    },
    [dexMap, notify]
  );

  const handleToggleCaptured = useCallback(
    (id: number) => {
      setAppState((prev) => {
        const nextCaptured = { ...prev.captured };
        const info = dexMap.get(id);
        const label = info ? formatDisplayName(info.name) : `#${id}`;
        if (nextCaptured[id]) {
          delete nextCaptured[id];
          notify(`${label} desmarcado como capturado.`, 'info');
        } else {
          nextCaptured[id] = getLocalDateISO();
          notify(`${label} registrado como capturado.`, 'success');
        }
        return { ...prev, captured: nextCaptured };
      });
    },
    [dexMap, notify]
  );

  const handleExportJson = useCallback(async () => {
    const content = serializeBackupJson(appState);
    const filename = `dexpocket-backup-${getLocalDateISO()}.json`;
    const res = await exportFileCrossPlatform({
      filename,
      content,
      mimeType: 'application/json',
      title: 'Backup DexPocket JSON',
    });
    if (res.ok) {
      notify(
        res.method === 'native'
          ? 'Folha de compartilhamento aberta com o JSON.'
          : `Arquivo ${filename} baixado.`,
        'success'
      );
    } else {
      notify('Falha ao exportar. Use a opção Texto para copiar o JSON.', 'warning');
    }
  }, [appState, notify]);

  const handleExportCsv = useCallback(async () => {
    const content = buildCollectionCsv(appState, dexMap);
    const filename = `dexpocket-relatorio-${getLocalDateISO()}.csv`;
    const res = await exportFileCrossPlatform({
      filename,
      content,
      mimeType: 'text/csv;charset=utf-8',
      title: 'Relatório DexPocket CSV',
    });
    if (res.ok) {
      notify(
        res.method === 'native'
          ? 'Folha de compartilhamento aberta com o CSV.'
          : `Relatório ${filename} baixado.`,
        'success'
      );
    } else {
      notify('Não foi possível exportar o CSV neste ambiente.', 'error');
    }
  }, [appState, dexMap, notify]);

  const handleImportState = useCallback(
    (incoming: UserAppState, mode: 'merge' | 'replace') => {
      setAppState((prev) =>
        mode === 'merge' ? mergeUserStates(prev, incoming) : incoming
      );
      notify(
        mode === 'merge'
          ? 'Backup mesclado com seus dados atuais.'
          : 'Dados substituídos pelo backup importado.',
        'success'
      );
    },
    [notify]
  );

  const handleClearApiCache = useCallback(async () => {
    await clearApiCache();
    setMovesCatalog(SEED_MOVES);
    setDexList(SEED_POKEMON_SUMMARIES);
    await refreshCacheStats();
    notify('Cache da PokéAPI limpo com sucesso.', 'info');
  }, [notify, refreshCacheStats]);

  const handleMoveDiscovered = useCallback(
    (mv: MoveEntry) => {
      setMovesCatalog((prev) => {
        if (prev.some((m) => m.name === mv.name)) return prev;
        return [...prev, mv].sort((a, b) => a.name.localeCompare(b.name));
      });
      refreshCacheStats();
    },
    [refreshCacheStats]
  );

  const navItems: {
    id: AppTab;
    label: string;
    icon: typeof BookOpen;
    iconColor: string;
  }[] = [
    { id: 'pokedex', label: 'Pokédex', icon: BookOpen, iconColor: 'var(--cat-coral)' },
    { id: 'games', label: 'Jogos', icon: Gamepad2, iconColor: 'var(--cat-purple)' },
    { id: 'moves', label: 'Golpes', icon: Swords, iconColor: 'var(--cat-orange)' },
    { id: 'settings', label: 'Ajustes', icon: Settings, iconColor: 'var(--cat-blue)' },
  ];

  const handleSwitchTab = (tab: AppTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (tab === 'settings') {
      refreshCacheStats();
    }
  };

  return (
    <div className="app-root flex flex-col">
      {/* Fixed Safe-Top Protection Band (>= 32px for Android status bar) */}
      <div
        className="fixed top-0 left-0 right-0 z-50 h-safe-top bg-[#090D14]"
        aria-hidden="true"
      />
      <div className="h-safe-top shrink-0" aria-hidden="true" />

      {/* Sticky Translucent Cream Header positioned below safe-top band */}
      <header
        className="sticky top-safe-top z-40 border-b-2 backdrop-blur-md shadow-[0_2px_8px_rgba(74,70,52,0.08)]"
        style={{
          backgroundColor: 'var(--bg-header)',
          borderColor: 'var(--nav-border)',
          color: 'var(--header-text)',
        }}
      >
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-6 min-w-0">
          {/* Brand Logo + Version ONLY (strict header rule) */}
          <div className="flex items-center gap-2.5 shrink-0">
            <img
              src="/icons/icon-192.png"
              alt="DexPocket"
              className="h-8 w-8 rounded-[10px] object-cover shrink-0 border-2 border-[#B9B28E] shadow-xs"
            />
            <span className="font-display font-extrabold text-lg tracking-tight whitespace-nowrap">
              DexPocket
            </span>
            <span
              className="text-xs font-mono-num font-bold whitespace-nowrap px-1.5 py-0.5 rounded-[10px]"
              style={{ color: 'var(--header-muted)' }}
            >
              {APP_VERSION}
            </span>
          </div>

          {/* Desktop Top Navigation */}
          <nav
            aria-label="Navegação principal"
            className="hidden md:flex items-center gap-2 shrink-0"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSwitchTab(item.id)}
                  className={`min-h-[44px] px-3.5 flex items-center gap-2 text-xs font-display font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'chip-active'
                      : 'rounded-[12px] border-2 border-transparent hover:bg-black/5'
                  }`}
                  style={!active ? { color: 'var(--header-text)' } : undefined}
                >
                  <Icon
                    className="h-4 w-4 shrink-0"
                    style={{ color: active ? 'var(--chip-active-text)' : item.iconColor }}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content Area (sections use pt-8 >= 32px clearance below sticky header) */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 pb-28 md:pb-12 min-w-0">
        {activeTab === 'pokedex' && (
          <PokedexView
            dexList={dexList}
            loadingIndex={loadingIndex}
            favorites={appState.favorites}
            captured={appState.captured}
            onSelectPokemon={(id) => {
              setSelectedPokemonId(id);
              setTimeout(() => refreshCacheStats(), 800);
            }}
          />
        )}

        {activeTab === 'games' && <GamesView onSelectGame={setSelectedGame} />}

        {activeTab === 'moves' && (
          <MovesView
            movesCatalog={movesCatalog}
            onMoveDiscovered={handleMoveDiscovered}
            onSelectMove={setSelectedMoveName}
            onNotify={notify}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            theme={appState.theme}
            cacheStats={cacheStats}
            onChangeTheme={(theme) => setAppState((prev) => ({ ...prev, theme }))}
            onExportJson={handleExportJson}
            onExportCsv={handleExportCsv}
            onImportState={handleImportState}
            onOpenJsonTextModal={() => setJsonModalOpen(true)}
            onClearApiCache={handleClearApiCache}
            onNotify={notify}
          />
        )}
      </main>

      {/* Mobile Fixed Bottom Navigation Bar (4 tabs) */}
      <nav
        aria-label="Navegação inferior"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t-2 backdrop-blur-md pb-safe-bottom shadow-[0_-2px_10px_rgba(74,70,52,0.08)]"
        style={{
          backgroundColor: 'var(--bg-bottom-nav)',
          borderColor: 'var(--nav-border)',
        }}
      >
        <div className="grid grid-cols-4 gap-1 items-center px-2 pt-1.5 min-w-0">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSwitchTab(item.id)}
                className={`min-h-[52px] min-w-[44px] flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                  active
                    ? 'chip-active'
                    : 'rounded-[12px] border-2 border-transparent'
                }`}
                style={!active ? { color: 'var(--header-muted)' } : undefined}
              >
                <Icon
                  className="h-5 w-5 shrink-0"
                  style={{ color: active ? 'var(--chip-active-text)' : item.iconColor }}
                />
                <span className="text-[10px] font-display font-bold tracking-tight leading-none truncate max-w-full px-1">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 md:bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-2rem)] px-4 py-2.5 surface-card text-xs font-bold text-[var(--text-primary)]"
        >
          {toast.message}
        </div>
      )}

      {/* Modals */}
      <PokemonDetailModal
        pokemonId={selectedPokemonId}
        isFavorite={selectedPokemonId ? appState.favorites.includes(selectedPokemonId) : false}
        isCaptured={selectedPokemonId ? Boolean(appState.captured[selectedPokemonId]) : false}
        onClose={() => setSelectedPokemonId(null)}
        onSelectPokemon={(id) => setSelectedPokemonId(id)}
        onSelectMove={(name) => setSelectedMoveName(name)}
        onToggleFavorite={handleToggleFavorite}
        onToggleCaptured={handleToggleCaptured}
      />

      <GameDetailModal
        game={selectedGame}
        dexMap={dexMap}
        onClose={() => setSelectedGame(null)}
        onSelectPokemon={(id) => {
          setSelectedPokemonId(id);
          setTimeout(() => refreshCacheStats(), 800);
        }}
      />

      <MoveDetailModal
        moveName={selectedMoveName}
        dexMap={dexMap}
        onClose={() => setSelectedMoveName(null)}
        onSelectPokemon={(id) => setSelectedPokemonId(id)}
      />

      <JsonTextModal
        open={jsonModalOpen}
        currentJson={serializeBackupJson(appState)}
        onClose={() => setJsonModalOpen(false)}
        onImportState={handleImportState}
        onNotify={notify}
      />
    </div>
  );
}
