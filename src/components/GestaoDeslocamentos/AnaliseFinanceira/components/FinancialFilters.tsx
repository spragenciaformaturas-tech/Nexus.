import React, { useState, useEffect } from 'react';
import { Filter, RotateCcw, Calendar, MapPin, School, Users, UserCheck, Bookmark, BookmarkCheck } from 'lucide-react';
import { Comissao, Faculdade } from '../../../../types';
import { saveFavoriteFilter, getFavoriteFilters, saveLastFilter, restoreLastFilter } from '../../../../utils/filterStorage';

export interface FinancialFilterState {
  periodoMeses: number;
  cidade: string;
  instituicao: string;
  comissaoId: string;
  responsavel: string;
}

interface FinancialFiltersProps {
  filters: FinancialFilterState;
  availableCidades: string[];
  availableInstituicoes: string[];
  availableResponsaveis: string[];
  comissoes?: Comissao[];
  faculdades?: Faculdade[];
  onChangeFilters: (filters: FinancialFilterState) => void;
  onResetFilters: () => void;
}

export const FinancialFilters: React.FC<FinancialFiltersProps> = ({
  filters,
  availableCidades,
  availableInstituicoes,
  availableResponsaveis,
  comissoes = [],
  onChangeFilters,
  onResetFilters
}) => {
  const [favorites, setFavorites] = useState(() => getFavoriteFilters('financial'));
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Persist current filters as last used
  useEffect(() => {
    saveLastFilter('financial', filters);
  }, [filters]);

  const handleChange = (key: keyof FinancialFilterState, value: any) => {
    onChangeFilters({
      ...filters,
      [key]: value
    });
  };

  const handleSaveFavorite = () => {
    const updated = saveFavoriteFilter('financial', 'Filtro Padrão', filters);
    setFavorites(updated);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  const handleRestoreFavorite = () => {
    if (favorites.length > 0) {
      onChangeFilters(favorites[0].filters as FinancialFilterState);
    }
  };

  const hasActiveFilters =
    filters.periodoMeses !== 12 ||
    filters.cidade !== '' ||
    filters.instituicao !== '' ||
    filters.comissaoId !== '' ||
    filters.responsavel !== '';

  return (
    <div className="bg-[#121212] border border-[#222222] rounded-xl p-4 shadow-lg space-y-3">
      <div className="flex flex-wrap items-center justify-between border-b border-[#222222] pb-2.5 gap-2">
        <div className="flex items-center space-x-2">
          <Filter className="w-4 h-4 text-[#C9A227]" />
          <span className="text-xs font-bold text-white uppercase tracking-wider">
            Filtros Inteligentes de Deslocamentos
          </span>
        </div>

        <div className="flex items-center space-x-3 text-[11px]">
          {favorites.length > 0 && (
            <button
              onClick={handleRestoreFavorite}
              className="flex items-center space-x-1 text-[#C9A227] hover:text-[#D4AC2B] transition cursor-pointer font-medium"
              title="Restaurar filtro favorito salvo"
            >
              <Bookmark className="w-3 h-3" />
              <span>Restaurar Favorito</span>
            </button>
          )}

          <button
            onClick={handleSaveFavorite}
            className="flex items-center space-x-1 text-[#A0A0A0] hover:text-white transition cursor-pointer font-medium"
            title="Salvar configuração de filtros atual como favorita"
          >
            {savedSuccess ? <BookmarkCheck className="w-3 h-3 text-emerald-400" /> : <Bookmark className="w-3 h-3" />}
            <span>{savedSuccess ? 'Salvo!' : 'Salvar Favorito'}</span>
          </button>

          {hasActiveFilters && (
            <button
              onClick={onResetFilters}
              className="flex items-center space-x-1 text-[#A0A0A0] hover:text-[#C0392B] transition cursor-pointer font-medium"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Limpar Filtros</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
        {/* 1. Período */}
        <div className="space-y-1">
          <label className="text-[10px] text-[#A0A0A0] flex items-center gap-1 font-semibold">
            <Calendar className="w-3 h-3 text-[#C9A227]" />
            <span>Período:</span>
          </label>
          <select
            value={filters.periodoMeses}
            onChange={(e) => handleChange('periodoMeses', Number(e.target.value))}
            className="w-full bg-[#181818] border border-[#2A2A2A] text-xs text-white rounded-lg px-2.5 py-1.5 focus:border-[#C9A227] outline-none cursor-pointer"
          >
            <option value={1}>Último Mês (30 dias)</option>
            <option value={3}>Últimos 3 Meses</option>
            <option value={6}>Últimos 6 Meses</option>
            <option value={12}>Últimos 12 Meses</option>
            <option value={0}>Todo o Histórico (Acumulado)</option>
          </select>
        </div>

        {/* 2. Cidade */}
        <div className="space-y-1">
          <label className="text-[10px] text-[#A0A0A0] flex items-center gap-1 font-semibold">
            <MapPin className="w-3 h-3 text-sky-400" />
            <span>Cidade:</span>
          </label>
          <select
            value={filters.cidade}
            onChange={(e) => handleChange('cidade', e.target.value)}
            className="w-full bg-[#181818] border border-[#2A2A2A] text-xs text-white rounded-lg px-2.5 py-1.5 focus:border-[#C9A227] outline-none cursor-pointer"
          >
            <option value="">Todas as Cidades</option>
            {availableCidades.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {/* 3. Faculdade / Instituição */}
        <div className="space-y-1">
          <label className="text-[10px] text-[#A0A0A0] flex items-center gap-1 font-semibold">
            <School className="w-3 h-3 text-indigo-400" />
            <span>Faculdade / Inst.:</span>
          </label>
          <select
            value={filters.instituicao}
            onChange={(e) => handleChange('instituicao', e.target.value)}
            className="w-full bg-[#181818] border border-[#2A2A2A] text-xs text-white rounded-lg px-2.5 py-1.5 focus:border-[#C9A227] outline-none cursor-pointer"
          >
            <option value="">Todas as Instituições</option>
            {availableInstituicoes.map((inst) => (
              <option key={inst} value={inst}>
                {inst}
              </option>
            ))}
          </select>
        </div>

        {/* 4. Comissão / Turma */}
        <div className="space-y-1">
          <label className="text-[10px] text-[#A0A0A0] flex items-center gap-1 font-semibold">
            <Users className="w-3 h-3 text-amber-400" />
            <span>Comissão / Turma:</span>
          </label>
          <select
            value={filters.comissaoId}
            onChange={(e) => handleChange('comissaoId', e.target.value)}
            className="w-full bg-[#181818] border border-[#2A2A2A] text-xs text-white rounded-lg px-2.5 py-1.5 focus:border-[#C9A227] outline-none cursor-pointer"
          >
            <option value="">Todas as Comissões</option>
            {comissoes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nomeTurma || c.codigo || c.id} ({c.curso})
              </option>
            ))}
          </select>
        </div>

        {/* 5. Consultor / Responsável */}
        <div className="space-y-1">
          <label className="text-[10px] text-[#A0A0A0] flex items-center gap-1 font-semibold">
            <UserCheck className="w-3 h-3 text-emerald-400" />
            <span>Consultor / Resp.:</span>
          </label>
          <select
            value={filters.responsavel}
            onChange={(e) => handleChange('responsavel', e.target.value)}
            className="w-full bg-[#181818] border border-[#2A2A2A] text-xs text-white rounded-lg px-2.5 py-1.5 focus:border-[#C9A227] outline-none cursor-pointer"
          >
            <option value="">Todos os Consultores</option>
            {availableResponsaveis.map((resp) => (
              <option key={resp} value={resp}>
                {resp}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};
