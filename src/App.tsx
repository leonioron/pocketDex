import { useCallback, useEffect, useMemo, useState } from 'react';
import { BookOpen, Settings, Shield, Swords } from 'lucide-react';
import { JsonTextModal } from './components/JsonTextModal';
import { MoveDetailModal } from './components/MoveDetailModal';
import { MovesView } from './components/MovesView';
import { PokedexView } from './components/PokedexView';
import { PokemonDetailModal } from './components/PokemonDetailModal';
import { SettingsView } from './components/SettingsView';
import { TeamView } from './components/TeamView';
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
  AppTheme,
  CacheStats,
  MoveEntry,
  PokemonSummary,
  TeamMember,
  ToastMessage,
  UserAppState,
} from './types/pokemon';
import {
  APP_VERSION,
  buildCollectionCsv,
  formatDisplayName,
  getLocalDateISO,
} from './utils/formatters';

const THEME_META_COLORS: Record<AppTheme, string> = {
  dark: '#D53B47',
  light: '#D53B47',
  pokedex: '#650912',
};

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

  // Apply theme to document & meta theme-color
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', appState.theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', THEME_META_COLORS[appState.theme]);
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

  const teamIds = useMemo(() => appState.team.map((m) => m.pokemonId), [appState.team]);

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

  const handleToggleTeam = useCallback(
    (id: number) => {
      setAppState((prev) => {
        const existing = prev.team.find((m) => m.pokemonId === id);
        const info = dexMap.get(id);
        const label = info ? formatDisplayName(info.name) : `#${id}`;

        if (existing) {
          notify(`${label} removido do time.`, 'info');
          return { ...prev, team: prev.team.filter((m) => m.pokemonId !== id) };
        }
        if (prev.team.length >= 6) {
          notify('Seu time já possui 6 Pokémon.', 'warning');
          return prev;
        }
        const newMember: TeamMember = {
          slotId: `slot-${Date.now()}-${id}`,
          pokemonId: id,
          nickname: '',
          level: 50,
          selectedMoves: [],
          notes: '',
          addedAt: getLocalDateISO(),
        };
        notify(`${label} adicionado ao time.`, 'success');
        return { ...prev, team: [...prev.team, newMember] };
      });
    },
    [dexMap, notify]
  );

  const handleUpdateTeamMember = useCallback(
    (slotId: string, patch: Partial<TeamMember>) => {
      setAppState((prev) => ({
        ...prev,
        team: prev.team.map((m) => (m.slotId === slotId ? { ...m, ...patch } : m)),
      }));
    },
    []
  );

  const handleRemoveTeamMember = useCallback(
    (slotId: string) => {
      setAppState((prev) => ({
        ...prev,
        team: prev.team.filter((m) => m.slotId !== slotId),
      }));
      notify('Membro removido do time.', 'info');
    },
    [notify]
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

  const navItems: { id: AppTab; label: string; icon: typeof BookOpen }[] = [
    { id: 'pokedex', label: 'Pokédex', icon: BookOpen },
    { id: 'team', label: 'Meu Time', icon: Shield },
    { id: 'moves', label: 'Golpes', icon: Swords },
    { id: 'settings', label: 'Ajustes', icon: Settings },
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
        className="fixed top-0 left-0 right-0 z-50 h-safe-top"
        style={{ backgroundColor: 'var(--bg-header)' }}
        aria-hidden="true"
      />
      <div className="h-safe-top shrink-0" aria-hidden="true" />

      {/* Sticky Header positioned below safe-top band */}
      <header
        className="sticky top-safe-top z-40 border-b-2 border-black/25 shadow-[0_3px_0_rgba(0,0,0,0.28)]"
        style={{ backgroundColor: 'var(--bg-header)', color: 'var(--header-text)' }}
      >
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-6 min-w-0">
          {/* Brand Logo + Version ONLY (strict header rule) */}
          <div className="flex items-center gap-2.5 shrink-0">
            <img
              src="/icons/icon-192.png"
              alt="DexPocket"
              className="h-8 w-8 rounded-lg object-cover shrink-0 border-2 border-white/30"
            />
            <span className="font-pixel font-bold text-base tracking-tight whitespace-nowrap pixel-text-shadow">
              DexPocket
            </span>
            <span
              className="text-xs font-mono-num font-bold whitespace-nowrap"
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
                  className={`min-h-[44px] px-3.5 rounded-xl flex items-center gap-2 text-xs font-pixel font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-black/30 text-white border-2 border-white/35'
                      : 'text-white/80 hover:text-white hover:bg-black/15'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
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

        {activeTab === 'team' && (
          <TeamView
            team={appState.team}
            favorites={appState.favorites}
            captured={appState.captured}
            dexMap={dexMap}
            onUpdateMember={handleUpdateTeamMember}
            onRemoveMember={handleRemoveTeamMember}
            onSelectPokemon={setSelectedPokemonId}
            onSelectMove={setSelectedMoveName}
            onToggleTeam={handleToggleTeam}
          />
        )}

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
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t-2 border-[var(--border-subtle)] pb-safe-bottom"
        style={{ backgroundColor: 'var(--bg-bottom-nav)' }}
      >
        <div className="grid grid-cols-4 items-center px-1 pt-1 min-w-0">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSwitchTab(item.id)}
                className={`min-h-[52px] min-w-[44px] flex flex-col items-center justify-center gap-1 rounded-xl transition-colors cursor-pointer ${
                  active ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span className="text-[9px] font-pixel font-bold tracking-tight leading-none truncate max-w-full px-1">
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
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-2rem)] px-4 py-2.5 rounded-2xl surface-card shadow-xl border border-[var(--border-strong)] text-xs font-medium text-[var(--text-primary)]"
        >
          {toast.message}
        </div>
      )}

      {/* Modals */}
      <PokemonDetailModal
        pokemonId={selectedPokemonId}
        isFavorite={selectedPokemonId ? appState.favorites.includes(selectedPokemonId) : false}
        isCaptured={selectedPokemonId ? Boolean(appState.captured[selectedPokemonId]) : false}
        isInTeam={selectedPokemonId ? teamIds.includes(selectedPokemonId) : false}
        teamFull={appState.team.length >= 6}
        onClose={() => setSelectedPokemonId(null)}
        onSelectPokemon={(id) => setSelectedPokemonId(id)}
        onSelectMove={(name) => setSelectedMoveName(name)}
        onToggleFavorite={handleToggleFavorite}
        onToggleCaptured={handleToggleCaptured}
        onToggleTeam={handleToggleTeam}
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
