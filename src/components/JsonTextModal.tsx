import { useEffect, useState } from 'react';
import { Check, Copy, Upload, X } from 'lucide-react';
import type { UserAppState } from '../types/pokemon';
import { validateBackupJson } from '../utils/formatters';

interface JsonTextModalProps {
  open: boolean;
  currentJson: string;
  onClose: () => void;
  onImportState: (incoming: UserAppState, mode: 'merge' | 'replace') => void;
  onNotify: (msg: string, tone?: 'info' | 'success' | 'warning' | 'error') => void;
}

export function JsonTextModal({
  open,
  currentJson,
  onClose,
  onImportState,
  onNotify,
}: JsonTextModalProps) {
  const [textValue, setTextValue] = useState('');
  const [mode, setMode] = useState<'merge' | 'replace'>('merge');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (open) {
      setTextValue(currentJson);
      setCopied(false);
    }
  }, [open, currentJson]);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(textValue);
      setCopied(true);
      onNotify('JSON copiado para a área de transferência.', 'success');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotify('Selecione o texto manualmente para copiar neste WebView.', 'warning');
    }
  };

  const handleApply = () => {
    const validated = validateBackupJson(textValue);
    if (!validated.valid || !validated.state) {
      onNotify(validated.error ?? 'JSON inválido.', 'error');
      return;
    }
    onImportState(validated.state, mode);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm pt-safe-top px-0 sm:px-4 pb-0 sm:pb-4"
      role="dialog"
      aria-modal="true"
      aria-label="Copiar ou colar JSON"
      onClick={onClose}
    >
      <div
        className="w-full max-w-full sm:max-w-xl min-w-0 max-h-full flex flex-col rounded-t-3xl sm:rounded-3xl surface-card shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[var(--border-subtle)] min-w-0">
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-display font-bold text-[var(--text-primary)] truncate">
              Backup JSON em Texto
            </h2>
            <p className="text-xs text-[var(--text-secondary)] truncate">
              Alternativa compatível com qualquer WebView Android
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar modal JSON"
            className="min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center rounded-xl surface-inset text-[var(--text-primary)] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-4 space-y-3 overflow-y-auto min-w-0">
          <textarea
            value={textValue}
            onChange={(e) => setTextValue(e.target.value)}
            rows={10}
            aria-label="Conteúdo JSON de backup"
            className="w-full min-w-0 rounded-2xl surface-inset p-3 text-xs font-mono-num text-[var(--text-primary)] outline-none resize-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <div className="flex items-center gap-1 p-1 rounded-xl surface-inset shrink-0">
              <button
                type="button"
                onClick={() => setMode('merge')}
                className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                  mode === 'merge'
                    ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                Mesclar
              </button>
              <button
                type="button"
                onClick={() => setMode('replace')}
                className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                  mode === 'replace'
                    ? 'bg-[var(--danger)] text-white'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                Substituir
              </button>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopy}
                aria-label="Copiar JSON"
                className="min-h-[44px] px-3.5 rounded-xl surface-inset flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
              >
                {copied ? <Check className="h-4 w-4 text-[var(--success)]" /> : <Copy className="h-4 w-4" />}
                <span>Copiar</span>
              </button>

              <button
                type="button"
                onClick={handleApply}
                aria-label="Importar JSON colado"
                className="min-h-[44px] px-3.5 rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
              >
                <Upload className="h-4 w-4" />
                <span>Importar</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
