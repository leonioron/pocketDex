import { useRef, useState } from 'react';
import {
  Check,
  ClipboardCopy,
  Database,
  Download,
  FileSpreadsheet,
  Moon,
  Palette,
  Sun,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { AppTheme, CacheStats, UserAppState } from '../types/pokemon';
import { APP_VERSION, validateBackupJson } from '../utils/formatters';

interface SettingsViewProps {
  theme: AppTheme;
  cacheStats: CacheStats;
  onChangeTheme: (theme: AppTheme) => void;
  onExportJson: () => void;
  onExportCsv: () => void;
  onImportState: (incoming: UserAppState, mode: 'merge' | 'replace') => void;
  onOpenJsonTextModal: () => void;
  onClearApiCache: () => void;
  onNotify: (msg: string, tone?: 'info' | 'success' | 'warning' | 'error') => void;
}

export function SettingsView({
  theme,
  cacheStats,
  onChangeTheme,
  onExportJson,
  onExportCsv,
  onImportState,
  onOpenJsonTextModal,
  onClearApiCache,
  onNotify,
}: SettingsViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [pendingReplaceState, setPendingReplaceState] = useState<UserAppState | null>(null);
  const [confirmClearCache, setConfirmClearCache] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const result = validateBackupJson(text);
      if (!result.valid || !result.state) {
        onNotify(result.error ?? 'Arquivo JSON inválido.', 'error');
        return;
      }

      if (importMode === 'replace') {
        setPendingReplaceState(result.state);
      } else {
        onImportState(result.state, 'merge');
      }
    } catch {
      onNotify('Não foi possível ler o arquivo selecionado.', 'error');
    }
  };

  const themes: { id: AppTheme; label: string; desc: string; icon: typeof Moon; swatch: string[] }[] = [
    {
      id: 'dark',
      label: 'Escuro',
      desc: 'Alto contraste #090D14',
      icon: Moon,
      swatch: ['#090D14', '#121824', '#EF4444'],
    },
    {
      id: 'light',
      label: 'Claro',
      desc: 'Leitura diurna nítida',
      icon: Sun,
      swatch: ['#F4F6FA', '#FFFFFF', '#DC2626'],
    },
    {
      id: 'pokedex',
      label: 'Pokédex Clássico',
      desc: 'Vermelho portátil retrô',
      icon: Palette,
      swatch: ['#7F0D18', '#9E1421', '#FACC15'],
    },
  ];

  return (
    <section className="pt-8 space-y-6 min-w-0">
      <div className="min-w-0">
        <h1 className="text-2xl font-display font-bold tracking-tight text-[var(--text-primary)]">
          Ajustes &amp; Dados
        </h1>
        <p className="text-xs text-[var(--text-secondary)] mt-1">
          Temas, backup offline JSON/CSV e cache local do DexPocket v{APP_VERSION}
        </p>
      </div>

      {/* Theme Selector */}
      <div className="surface-card rounded-2xl p-4 space-y-3 min-w-0">
        <h2 className="text-sm font-display font-bold text-[var(--text-primary)]">
          Aparência do Aplicativo
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 min-w-0">
          {themes.map((t) => {
            const Icon = t.icon;
            const active = theme === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onChangeTheme(t.id)}
                className={`p-3 rounded-2xl text-left flex items-center justify-between gap-3 min-h-[64px] transition-colors cursor-pointer min-w-0 ${
                  active
                    ? 'bg-[var(--accent-soft)] border border-[var(--accent)]'
                    : 'surface-inset hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="h-10 w-10 rounded-xl surface-card flex items-center justify-center shrink-0">
                    <Icon className="h-4 w-4 text-[var(--accent)]" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                      {t.label}
                    </p>
                    <p className="text-[11px] text-[var(--text-secondary)] truncate">{t.desc}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {t.swatch.map((hex) => (
                    <span
                      key={hex}
                      className="h-3.5 w-3.5 rounded-full border border-white/25"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Data Portability (JSON / CSV / Text Fallback) */}
      <div className="surface-card rounded-2xl p-4 space-y-4 min-w-0">
        <div className="min-w-0">
          <h2 className="text-sm font-display font-bold text-[var(--text-primary)]">
            Portabilidade Offline (JSON &amp; CSV)
          </h2>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            No Android nativo usa compartilhamento do sistema; na Web realiza download direto.
          </p>
        </div>

        {/* Export actions */}
        <div className="grid grid-cols-3 gap-2 min-w-0">
          <button
            type="button"
            onClick={onExportJson}
            aria-label="Exportar backup JSON"
            title="Exportar JSON"
            className="min-h-[52px] px-2 rounded-2xl bg-[var(--accent)] text-[var(--accent-contrast)] flex flex-col items-center justify-center gap-1 text-[11px] font-semibold cursor-pointer active:scale-[0.98] transition-transform"
          >
            <Download className="h-4 w-4" />
            <span>JSON</span>
          </button>

          <button
            type="button"
            onClick={onExportCsv}
            aria-label="Exportar relatório CSV"
            title="Exportar CSV"
            className="min-h-[52px] px-2 rounded-2xl surface-inset text-[var(--text-primary)] flex flex-col items-center justify-center gap-1 text-[11px] font-semibold cursor-pointer active:scale-[0.98] transition-transform"
          >
            <FileSpreadsheet className="h-4 w-4 text-[var(--success)]" />
            <span>CSV</span>
          </button>

          <button
            type="button"
            onClick={onOpenJsonTextModal}
            aria-label="Copiar ou colar JSON em texto"
            title="Copiar / Colar JSON"
            className="min-h-[52px] px-2 rounded-2xl surface-inset text-[var(--text-primary)] flex flex-col items-center justify-center gap-1 text-[11px] font-semibold cursor-pointer active:scale-[0.98] transition-transform"
          >
            <ClipboardCopy className="h-4 w-4 text-[var(--secondary-accent)]" />
            <span>Texto</span>
          </button>
        </div>

        {/* Import JSON controls */}
        <div className="pt-3 border-t border-[var(--border-subtle)] space-y-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">
              Modo de importação (.json)
            </span>

            <div className="flex items-center gap-1 p-1 rounded-xl surface-inset shrink-0">
              <button
                type="button"
                onClick={() => setImportMode('merge')}
                className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                  importMode === 'merge'
                    ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                Mesclar
              </button>
              <button
                type="button"
                onClick={() => setImportMode('replace')}
                className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                  importMode === 'replace'
                    ? 'bg-[var(--danger)] text-white'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                Substituir
              </button>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full min-h-[46px] px-4 rounded-xl surface-inset hover:border-[var(--border-strong)] flex items-center justify-center gap-2 text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
          >
            <Upload className="h-4 w-4 text-[var(--accent)]" />
            <span>Selecionar arquivo .json</span>
          </button>

          {/* Inline confirmation for Replace All */}
          {pendingReplaceState && (
            <div className="rounded-xl p-3 bg-rose-500/15 border border-rose-500/40 flex items-center justify-between gap-3 min-w-0">
              <p className="text-xs text-[var(--text-primary)] min-w-0">
                Substituir time, favoritos e capturados atuais pelo backup?
              </p>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    onImportState(pendingReplaceState, 'replace');
                    setPendingReplaceState(null);
                  }}
                  aria-label="Confirmar substituição"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-[var(--danger)] text-white cursor-pointer"
                >
                  <Check className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPendingReplaceState(null)}
                  aria-label="Cancelar substituição"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl surface-card text-[var(--text-primary)] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Offline IndexedDB Cache Manager */}
      <div className="surface-card rounded-2xl p-4 space-y-3 min-w-0">
        <div className="flex items-center justify-between gap-3 min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <Database className="h-4 w-4 text-[var(--secondary-accent)] shrink-0" />
            <h2 className="text-sm font-display font-bold text-[var(--text-primary)] truncate">
              Cache Offline (IndexedDB)
            </h2>
          </div>

          {confirmClearCache ? (
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => {
                  onClearApiCache();
                  setConfirmClearCache(false);
                }}
                aria-label="Confirmar limpeza de cache"
                title="Confirmar limpeza"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-[var(--danger)] text-white cursor-pointer"
              >
                <Check className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setConfirmClearCache(false)}
                aria-label="Cancelar limpeza"
                title="Cancelar"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl surface-inset text-[var(--text-primary)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClearCache(true)}
              aria-label="Limpar cache da PokéAPI"
              title="Limpar cache da PokéAPI"
              className="min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center rounded-xl surface-inset text-[var(--text-secondary)] hover:text-[var(--danger)] cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2 min-w-0">
          <div className="surface-inset rounded-xl p-2.5 text-center">
            <p className="text-[11px] text-[var(--text-muted)]">Índice</p>
            <p className="text-base font-mono-num font-bold text-[var(--text-primary)]">
              {cacheStats.dexIndexCount}
            </p>
          </div>
          <div className="surface-inset rounded-xl p-2.5 text-center">
            <p className="text-[11px] text-[var(--text-muted)]">Fichas</p>
            <p className="text-base font-mono-num font-bold text-[var(--text-primary)]">
              {cacheStats.pokemonCached}
            </p>
          </div>
          <div className="surface-inset rounded-xl p-2.5 text-center">
            <p className="text-[11px] text-[var(--text-muted)]">Golpes</p>
            <p className="text-base font-mono-num font-bold text-[var(--text-primary)]">
              {cacheStats.movesCached}
            </p>
          </div>
        </div>

        <p className="text-[11px] text-[var(--text-muted)]">
          Limpar o cache remove apenas dados baixados da PokéAPI; seu time, favoritos e capturados permanecem intactos.
        </p>
      </div>
    </section>
  );
}
