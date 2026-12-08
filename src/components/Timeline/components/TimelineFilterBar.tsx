import React from 'react';
import { TimelineFilters, EventCategory, EventCriticality } from '../types/timelineTypes';
import { Search, Filter, RotateCcw } from 'lucide-react';

interface TimelineFilterBarProps {
  filters: TimelineFilters;
  onUpdateFilter: (key: keyof TimelineFilters, value: string) => void;
  onClearFilters: () => void;
  totalFilteredCount: number;
}

const CATEGORY_OPTIONS: { label: string; value: EventCategory | '' }[] = [
  { label: 'Todas Categorias', value: '' },
  { label: 'Cadastro', value: 'cadastro' },
  { label: 'Jornada', value: 'jornada' },
  { label: 'Atendimento', value: 'atendimento' },
  { label: 'Jurídico', value: 'juridico' },
  { label: 'Operacional', value: 'operacional' },
  { label: 'Logística', value: 'logistica' },
  { label: 'Financeiro', value: 'financeiro' },
  { label: 'Automação', value: 'automacao' },
  { label: 'IA Insight', value: 'ia_insight' }
];

const CRITICALITY_OPTIONS: { label: string; value: EventCriticality | '' }[] = [
  { label: 'Todas Criticidades', value: '' },
  { label: 'Crítica', value: 'critica' },
  { label: 'Alta', value: 'alta' },
  { label: 'Média', value: 'media' },
  { label: 'Baixa', value: 'baixa' }
];

export const TimelineFilterBar: React.FC<TimelineFilterBarProps> = ({
  filters,
  onUpdateFilter,
  onClearFilters,
  totalFilteredCount
}) => {
  const hasActiveFilters = Boolean(
    filters.searchTerm || filters.categoria || filters.criticidade || filters.origem
  );

  return (
    <div className="bg-zinc-900/90 border border-zinc-800 rounded-xl p-3.5 mb-6 shadow-sm">
      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
        {/* Campo de Busca por Texto */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            placeholder="Buscar por título, descrição ou autor..."
            value={filters.searchTerm}
            onChange={(e) => onUpdateFilter('searchTerm', e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg pl-9 pr-3 py-2 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-[#C9A227] transition-colors font-mono"
          />
        </div>

        {/* Dropdown de Categorias */}
        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-zinc-500 hidden sm:inline" />
          <select
            value={filters.categoria}
            onChange={(e) => onUpdateFilter('categoria', e.target.value)}
            className="bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-2 text-xs text-zinc-300 focus:outline-none focus:border-[#C9A227] transition-colors font-mono"
          >
            {CATEGORY_OPTIONS.map(opt => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Dropdown de Criticidade */}
        <div>
          <select
            value={filters.criticidade}
            onChange={(e) => onUpdateFilter('criticidade', e.target.value)}
            className="bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-2 text-xs text-zinc-300 focus:outline-none focus:border-[#C9A227] transition-colors font-mono"
          >
            {CRITICALITY_OPTIONS.map(opt => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Botão de Limpeza e Contador */}
        <div className="flex items-center justify-between md:justify-end gap-2 border-t md:border-t-0 border-zinc-800 pt-2 md:pt-0">
          <span className="text-[11px] font-mono text-zinc-500">
            <strong>{totalFilteredCount}</strong> evento(s)
          </span>

          {hasActiveFilters && (
            <button
              onClick={onClearFilters}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-mono transition-colors"
              title="Resetar filtros"
            >
              <RotateCcw className="w-3 h-3 text-zinc-400" />
              <span>Limpar</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
