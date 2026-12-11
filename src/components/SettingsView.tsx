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

  const themes: {
    id: AppTheme;
    label: string;
    desc: string;
    icon: typeof Sun;
    iconColor: string;
    swatch: string[];
  }[] = [
    {
      id: 'pokedex',
      label: 'Pokédex 3DS',
      desc: 'Padrão • Vermelho retrô',
      icon: Palette,
      iconColor: 'var(--cat-coral)',
      swatch: ['#C43741', '#FDF8F5', '#EE7800'],
    },
    {
      id: 'light',
      label: 'Creme 3DS',
      desc: 'Pastel perolado #EFE7A3',
      icon: Sun,
      iconColor: 'var(--cat-orange)',
      swatch: ['#EFE7A3', '#FAF8F0', '#EE7800'],
    },
    {
      id: 'dark',
      label: 'Escuro 3DS',
      desc: 'Grafite oliva #1C1B17',
      icon: Moon,
      iconColor: 'var(--cat-blue)',
      swatch: ['#1C1B17', '#282620', '#FF9933'],
    },
  ];

  return (
    <section className="pt-8 space-y-6 min-w-0">
      <div className="min-w-0">
        <h1 className="text-2xl sm:text-3xl font-display font-extrabold tracking-tight text-[var(--canvas-text)]">
          Ajustes &amp; Dados
        </h1>
        <p className="text-xs text-[var(--canvas-text-muted)] mt-1">
          Temas, backup offline JSON/CSV e cache local do DexPocket v{APP_VERSION}
        </p>
      </div>

      {/* Theme Selector */}
      <div className="surface-card p-4 space-y-3 min-w-0">
        <h2 className="text-sm font-display font-extrabold text-[var(--text-primary)]">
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
                className={`p-3 text-left flex items-center justify-between gap-3 min-h-[64px] cursor-pointer min-w-0 ${
                  active ? 'chip-active' : 'btn-secondary'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="h-10 w-10 rounded-[10px] surface-inset flex items-center justify-center shrink-0">
                    <Icon className="h-4 w-4" style={{ color: t.iconColor }} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-display font-bold truncate">{t.label}</p>
                    <p className="text-[11px] opacity-80 truncate">{t.desc}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {t.swatch.map((hex) => (
                    <span
                      key={hex}
                      className="h-3.5 w-3.5 rounded-full border border-black/20"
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
      <div className="surface-card p-4 space-y-4 min-w-0">
        <div className="min-w-0">
          <h2 className="text-sm font-display font-extrabold text-[var(--text-primary)]">
            Portabilidade Offline (JSON &amp; CSV)
          </h2>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            No Android nativo usa compartilhamento do sistema; na Web realiza download direto.
          </p>
        </div>

        {/* Export actions */}
        <div className="grid grid-cols-3 gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onExportJson}
            aria-label="Exportar backup JSON"
            title="Exportar JSON"
            className="min-h-[56px] px-2 btn-primary flex flex-col items-center justify-center gap-1 text-xs font-display font-bold cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>JSON</span>
          </button>

          <button
            type="button"
            onClick={onExportCsv}
            aria-label="Exportar relatório CSV"
            title="Exportar CSV"
            className="min-h-[56px] px-2 btn-secondary flex flex-col items-center justify-center gap-1 text-xs font-display font-bold cursor-pointer"
          >
            <FileSpreadsheet className="h-4 w-4" style={{ color: 'var(--cat-mint)' }} />
            <span>CSV</span>
          </button>

          <button
            type="button"
            onClick={onOpenJsonTextModal}
            aria-label="Copiar ou colar JSON em texto"
            title="Copiar / Colar JSON"
            className="min-h-[56px] px-2 btn-secondary flex flex-col items-center justify-center gap-1 text-xs font-display font-bold cursor-pointer"
          >
            <ClipboardCopy className="h-4 w-4" style={{ color: 'var(--cat-blue)' }} />
            <span>Texto</span>
          </button>
        </div>

        {/* Import JSON controls with 3DS Dotted Divider */}
        <div className="pt-4 divider-dotted space-y-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <span className="text-xs font-bold text-[var(--text-secondary)]">
              Modo de importação (.json)
            </span>

            <div className="flex items-center gap-1 p-1 surface-inset shrink-0">
              <button
                type="button"
                onClick={() => setImportMode('merge')}
                className={`min-h-[40px] px-3 text-xs font-display font-bold cursor-pointer ${
                  importMode === 'merge'
                    ? 'chip-active'
                    : 'rounded-[12px] border-2 border-transparent text-[var(--text-secondary)]'
                }`}
              >
                Mesclar
              </button>
              <button
                type="button"
                onClick={() => setImportMode('replace')}
                className={`min-h-[40px] px-3 rounded-[12px] text-xs font-display font-bold cursor-pointer ${
                  importMode === 'replace'
                    ? 'bg-[#C93B62] text-white border-2 border-[#9F2547]'
                    : 'border-2 border-transparent text-[var(--text-secondary)]'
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
            className="w-full min-h-[48px] px-4 btn-secondary flex items-center justify-center gap-2 text-xs font-display font-bold cursor-pointer"
          >
            <Upload className="h-4 w-4" style={{ color: 'var(--cat-orange)' }} />
            <span>Selecionar arquivo .json</span>
          </button>

          {/* Inline confirmation for Replace All */}
          {pendingReplaceState && (
            <div className="rounded-[12px] p-3 bg-[#C93B62]/12 border-2 border-[#C93B62]/45 flex items-center justify-between gap-3 min-w-0">
              <p className="text-xs font-bold text-[var(--text-primary)] min-w-0">
                Substituir favoritos e capturados atuais pelo backup?
              </p>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    onImportState(pendingReplaceState, 'replace');
                    setPendingReplaceState(null);
                  }}
                  aria-label="Confirmar substituição"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-[14px] bg-[#C93B62] border-2 border-[#A22649] border-b-4 text-white cursor-pointer"
                >
                  <Check className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPendingReplaceState(null)}
                  aria-label="Cancelar substituição"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center btn-secondary cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Offline IndexedDB Cache Manager */}
      <div className="surface-card p-4 space-y-3 min-w-0">
        <div className="flex items-center justify-between gap-3 min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <div className="h-8 w-8 rounded-[10px] surface-inset flex items-center justify-center shrink-0">
              <Database className="h-4 w-4" style={{ color: 'var(--cat-blue)' }} />
            </div>
            <h2 className="text-sm font-display font-extrabold text-[var(--text-primary)] truncate">
              Cache Offline (IndexedDB)
            </h2>
          </div>

          {confirmClearCache ? (
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  onClearApiCache();
                  setConfirmClearCache(false);
                }}
                aria-label="Confirmar limpeza de cache"
                title="Confirmar limpeza"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-[14px] bg-[#C93B62] border-2 border-[#A22649] border-b-4 text-white cursor-pointer"
              >
                <Check className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setConfirmClearCache(false)}
                aria-label="Cancelar limpeza"
                title="Cancelar"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center btn-secondary cursor-pointer"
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
              className="min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center btn-secondary cursor-pointer"
            >
              <Trash2 className="h-4 w-4" style={{ color: 'var(--cat-coral)' }} />
            </button>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2 min-w-0">
          <div className="surface-inset p-2.5 text-center">
            <p className="text-[11px] font-bold text-[var(--text-secondary)]">Índice</p>
            <p className="text-base font-mono-num font-bold text-[var(--text-primary)]">
              {cacheStats.dexIndexCount}
            </p>
          </div>
          <div className="surface-inset p-2.5 text-center">
            <p className="text-[11px] font-bold text-[var(--text-secondary)]">Fichas</p>
            <p className="text-base font-mono-num font-bold text-[var(--text-primary)]">
              {cacheStats.pokemonCached}
            </p>
          </div>
          <div className="surface-inset p-2.5 text-center">
            <p className="text-[11px] font-bold text-[var(--text-secondary)]">Golpes</p>
            <p className="text-base font-mono-num font-bold text-[var(--text-primary)]">
              {cacheStats.movesCached}
            </p>
          </div>
        </div>

        <p className="text-[11px] text-[var(--text-secondary)] pt-2 divider-dotted">
          Limpar o cache remove apenas dados baixados da PokéAPI; seus favoritos e capturados permanecem intactos.
        </p>
      </div>
    </section>
  );
}
