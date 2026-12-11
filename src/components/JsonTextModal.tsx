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
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-sm pt-safe-top pb-safe-bottom px-0 sm:px-4 sm:pt-[max(1rem,var(--app-safe-top))] sm:pb-[max(1rem,var(--app-safe-bottom))]"
      role="dialog"
      aria-modal="true"
      aria-label="Copiar ou colar JSON"
      onClick={onClose}
    >
      <div
        className="w-full max-w-full sm:max-w-xl min-w-0 max-h-full flex flex-col rounded-t-[18px] sm:rounded-[18px] surface-card overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-4 py-3 divider-dotted-b min-w-0">
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-display font-extrabold text-[var(--text-primary)] truncate">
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
            className="min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center btn-secondary cursor-pointer"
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
            className="w-full min-w-0 surface-inset p-3 text-xs font-mono-num text-[var(--text-primary)] outline-none resize-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <div className="flex items-center gap-1 p-1 surface-inset shrink-0">
              <button
                type="button"
                onClick={() => setMode('merge')}
                className={`min-h-[40px] px-3 text-xs font-display font-bold cursor-pointer ${
                  mode === 'merge'
                    ? 'chip-active'
                    : 'rounded-[12px] border-2 border-transparent text-[var(--text-secondary)]'
                }`}
              >
                Mesclar
              </button>
              <button
                type="button"
                onClick={() => setMode('replace')}
                className={`min-h-[40px] px-3 rounded-[12px] text-xs font-display font-bold cursor-pointer ${
                  mode === 'replace'
                    ? 'bg-[#C93B62] text-white border-2 border-[#9F2547]'
                    : 'border-2 border-transparent text-[var(--text-secondary)]'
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
                className="min-h-[44px] px-3.5 btn-secondary flex items-center gap-1.5 text-xs font-display font-bold cursor-pointer"
              >
                {copied ? (
                  <Check className="h-4 w-4" style={{ color: 'var(--cat-mint)' }} />
                ) : (
                  <Copy className="h-4 w-4" style={{ color: 'var(--cat-blue)' }} />
                )}
                <span>Copiar</span>
              </button>

              <button
                type="button"
                onClick={handleApply}
                aria-label="Importar JSON colado"
                className="min-h-[44px] px-3.5 btn-primary flex items-center gap-1.5 text-xs font-display font-bold cursor-pointer"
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
