import React, { useState, useRef, useEffect } from 'react';
import { Cloud, CloudOff, RefreshCw, CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react';
import { useCloudSync } from '../core/supabase/useCloudSync';

export const CloudSyncIndicator: React.FC = () => {
  const {
    status,
    isConfigured,
    hasHydrated,
    hasCompletedWrite,
    lastLoadedAt,
    lastSavedAt,
    lastError,
    pendingKeys,
    loadedKeysCount,
    reloadFromCloud,
    retryOrFlushPending,
  } = useCloudSync();

  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const formatTimestamp = (iso: string | null) => {
    if (!iso) return '—';
    try {
      return new Date(iso).toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
    } catch {
      return iso;
    }
  };

  let label = 'Modo Local';
  let buttonClasses = 'bg-[#141414] border-[#262626] text-[#A0A0A0] hover:text-white hover:border-[#333333]';
  let icon = <CloudOff className="w-3.5 h-3.5 text-amber-400 shrink-0" />;

  if (status === 'loading') {
    label = 'Carregando nuvem...';
    buttonClasses = 'bg-[#141414] border-[#C9A227]/30 text-[#C9A227]';
    icon = <Loader2 className="w-3.5 h-3.5 animate-spin text-[#C9A227] shrink-0" />;
  } else if (status === 'saving') {
    label = 'Salvando na nuvem...';
    buttonClasses = 'bg-amber-500/10 border-amber-500/30 text-amber-300';
    icon = <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-400 shrink-0" />;
  } else if (status === 'saved') {
    label = hasCompletedWrite ? 'Salvo na nuvem' : 'Nuvem conectada';
    buttonClasses = 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/15';
    icon = <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />;
  } else if (status === 'error') {
    label = 'Erro na nuvem';
    buttonClasses = 'bg-rose-500/10 border-rose-500/40 text-rose-400 hover:bg-rose-500/20';
    icon = <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />;
  }

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`px-2 py-1 rounded-md border transition-all cursor-pointer flex items-center space-x-1.5 text-[10px] font-mono font-bold whitespace-nowrap ${buttonClasses}`}
        title={lastError || 'Status da sincronização com o Supabase (public.nexus_kv)'}
      >
        {icon}
        <span className="hidden sm:inline">{label}</span>
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-80 max-w-[calc(100vw-2rem)] bg-[#171717] border border-[#262626] rounded-xl shadow-2xl p-4 z-50 text-white space-y-3">
          <div className="flex items-center justify-between pb-2.5 border-b border-[#222222]">
            <div className="flex items-center gap-2">
              <Cloud className="w-4 h-4 text-[#C9A227]" />
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-white">
                Sincronização Supabase
              </span>
            </div>
            <span className="text-[10px] font-mono text-[#7A7A7A]">public.nexus_kv</span>
          </div>

          <div className="space-y-2 text-[11px] font-mono">
            <div className="flex items-center justify-between">
              <span className="text-[#8A8A8A]">Status:</span>
              <span
                className={
                  status === 'saved'
                    ? 'text-emerald-400 font-bold'
                    : status === 'error'
                    ? 'text-rose-400 font-bold'
                    : status === 'saving' || status === 'loading'
                    ? 'text-amber-300 font-bold'
                    : 'text-[#A0A0A0] font-bold'
                }
              >
                {label}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[#8A8A8A]">Chaves na nuvem:</span>
              <span className="text-white">{hasHydrated ? loadedKeysCount : '—'}</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[#8A8A8A]">Última leitura:</span>
              <span className="text-white">{formatTimestamp(lastLoadedAt)}</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[#8A8A8A]">Último salvamento:</span>
              <span className="text-white">{formatTimestamp(lastSavedAt)}</span>
            </div>

            {pendingKeys.length > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-amber-400">Pendências:</span>
                <span className="text-amber-300 font-bold">{pendingKeys.length} bloco(s)</span>
              </div>
            )}
          </div>

          {lastError && (
            <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-[11px] text-rose-300 leading-relaxed">
              {lastError}
            </div>
          )}

          {!isConfigured && (
            <div className="p-2.5 rounded-lg bg-[#0B0B0B] border border-[#262626] text-[11px] text-[#A0A0A0] leading-relaxed">
              Este ambiente não possui <code className="text-[#C9A227]">VITE_SUPABASE_URL</code> e{' '}
              <code className="text-[#C9A227]">VITE_SUPABASE_ANON_KEY</code>. Os dados estão sendo mantidos apenas localmente no navegador.
            </div>
          )}

          {isConfigured && (
            <div className="flex items-center gap-2 pt-2 border-t border-[#222222]">
              <button
                type="button"
                onClick={() => void reloadFromCloud()}
                disabled={status === 'loading' || status === 'saving'}
                className="flex-1 py-2 px-3 rounded-lg bg-[#0B0B0B] hover:bg-[#222222] border border-[#2A2A2A] text-[11px] font-mono font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-[#C9A227] ${status === 'loading' ? 'animate-spin' : ''}`} />
                <span>Recarregar</span>
              </button>

              {(status === 'error' || pendingKeys.length > 0) && (
                <button
                  type="button"
                  onClick={() => void retryOrFlushPending()}
                  disabled={status === 'loading' || status === 'saving'}
                  className="flex-1 py-2 px-3 rounded-lg bg-[#C9A227] hover:bg-[#D4AC2B] text-[#0B0B0B] text-[11px] font-mono font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <span>Tentar Novamente</span>
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
