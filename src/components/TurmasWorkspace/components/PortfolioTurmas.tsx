import React from 'react';
import { 
  Comissao, TurmaWorkspaceFilters, Phase 
} from '../types/types';
import { 
  Filter, RotateCcw, Building2, GraduationCap, MapPin, Calendar, 
  DollarSign, Users, ChevronRight, Edit, Trash2, AlertCircle, AlertTriangle, CheckCircle 
} from 'lucide-react';
import { renderMoney } from '../utils/turmasWorkspaceCalcs';
import { useFinancialPrivacy } from '../../../core/privacy/useFinancialPrivacy';

interface PortfolioTurmasProps {
  comissoes: Comissao[];
  filters: TurmaWorkspaceFilters;
  updateFilter: (key: keyof TurmaWorkspaceFilters, value: string) => void;
  clearFilters: () => void;
  availableCourses: string[];
  availableUniversities: string[];
  availableCities: string[];
  portfolioSummary: {
    totalTurmas: number;
    turmasAssinadas: number;
    turmasNegociacao: number;
    turmasConfirmadas: number;
    turmasProspeccao: number;
    turmasPerdidas: number;
    totalValorProjetado: number;
    totalValorAssinado: number;
    totalFormandosEsperados: number;
    totalFormandosAderidos: number;
    taxaConversaoGeral: string;
  };
  onSelectCommission: (id: string) => void;
  onEditComissao: (comissao: Comissao) => void;
  onDeleteComissao: (id: string) => void;
}

const PHASE_LABELS: Record<Phase, { label: string; bg: string; text: string }> = {
  prospeccao: { label: 'Prospecção', bg: 'bg-neutral-800', text: 'text-neutral-300' },
  negociacao: { label: 'Negociação', bg: 'bg-[#C9A227]/10', text: 'text-[#C9A227]' },
  confirmado: { label: 'Confirmado', bg: 'bg-blue-500/10', text: 'text-blue-400' },
  contrato: { label: 'Assinado', bg: 'bg-emerald-500/10', text: 'text-emerald-400' },
  perdido: { label: 'Perdido', bg: 'bg-rose-500/10', text: 'text-rose-400' },
  arrecadacao: { label: 'Arrecadação', bg: 'bg-purple-500/10', text: 'text-purple-400' },
  pre_evento: { label: 'Pré-Evento', bg: 'bg-indigo-500/10', text: 'text-indigo-400' },
  concluido: { label: 'Concluído', bg: 'bg-teal-500/10', text: 'text-teal-400' },
  cancelado: { label: '🔴 Cancelado', bg: 'bg-rose-500/20', text: 'text-rose-400' }
};

export const PortfolioTurmas: React.FC<PortfolioTurmasProps> = ({
  comissoes,
  filters,
  updateFilter,
  clearFilters,
  availableCourses,
  availableUniversities,
  availableCities,
  portfolioSummary,
  onSelectCommission,
  onEditComissao,
  onDeleteComissao
}) => {
  const { hideFinancialValues } = useFinancialPrivacy();

  const hasActiveFilters = 
    filters.searchTerm !== '' ||
    filters.phaseFilter !== 'all' ||
    filters.statusFilter !== 'all' ||
    filters.courseFilter !== 'all' ||
    filters.universityFilter !== 'all' ||
    filters.cityFilter !== 'all';

  return (
    <div className="space-y-6">
      {/* 1. TOP SUMMARY METRICS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-[#171717] border border-[#2A2A2A] rounded-xl p-4 space-y-1">
          <span className="text-[10px] font-mono text-[#7A7A7A] uppercase font-bold block">Total de Turmas</span>
          <span className="text-2xl font-black text-white font-sans block">{portfolioSummary.totalTurmas}</span>
          <span className="text-[10px] text-[#7A7A7A] block">
            {portfolioSummary.turmasAssinadas} assinadas • {portfolioSummary.turmasNegociacao} em negociação
          </span>
        </div>

        <div className="bg-[#171717] border border-[#2A2A2A] rounded-xl p-4 space-y-1">
          <span className="text-[10px] font-mono text-[#7A7A7A] uppercase font-bold block">Valor Total Projetado</span>
          <span className="text-2xl font-black text-[#C9A227] font-sans block">
            {renderMoney(portfolioSummary.totalValorProjetado)}
          </span>
          <span className="text-[10px] text-[#7A7A7A] block">Pipeline geral em carteira</span>
        </div>

        <div className="bg-[#171717] border border-emerald-500/20 rounded-xl p-4 space-y-1">
          <span className="text-[10px] font-mono text-emerald-400 uppercase font-bold block">Valor Fechado / Assinado</span>
          <span className="text-2xl font-black text-emerald-400 font-sans block">
            {renderMoney(portfolioSummary.totalValorAssinado)}
          </span>
          <span className="text-[10px] text-emerald-500/80 block">Contratos garantidos</span>
        </div>

        <div className="bg-[#171717] border border-[#2A2A2A] rounded-xl p-4 space-y-1">
          <span className="text-[10px] font-mono text-[#7A7A7A] uppercase font-bold block">Taxa de Conversão</span>
          <span className="text-2xl font-black text-white font-sans block">{portfolioSummary.taxaConversaoGeral}%</span>
          <span className="text-[10px] text-[#7A7A7A] block">Assinados vs. Total</span>
        </div>
      </div>

      {/* 2. FILTERS BAR */}
      <div className="bg-[#171717] border border-[#2A2A2A] rounded-xl p-4 space-y-3">
        <div className="flex justify-between items-center pb-2 border-b border-[#2A2A2A]">
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-[#C9A227]" />
            <span className="text-xs font-mono font-bold text-white uppercase">Filtros Avançados</span>
          </div>
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="text-[10px] font-mono text-[#C9A227] hover:underline flex items-center cursor-pointer"
            >
              <RotateCcw className="w-3 h-3 mr-1" /> Limpar Filtros
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {/* Phase Filter */}
          <div>
            <label className="block text-[9px] font-mono text-[#7A7A7A] uppercase mb-1">Fase da Jornada</label>
            <select
              value={filters.phaseFilter}
              onChange={(e) => updateFilter('phaseFilter', e.target.value)}
              className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-lg p-2 text-xs text-white focus:outline-none focus:border-[#C9A227]"
            >
              <option value="all">Todas as Fases</option>
              <option value="prospeccao">Prospecção</option>
              <option value="negociacao">Negociação</option>
              <option value="confirmado">Confirmado</option>
              <option value="contrato">Assinado</option>
              <option value="arrecadacao">Arrecadação</option>
              <option value="pre_evento">Pré-Evento</option>
              <option value="concluido">Concluído</option>
              <option value="cancelado">🔴 Cancelado</option>
              <option value="perdido">Perdido</option>
            </select>
          </div>

          {/* Status Alert Filter */}
          <div>
            <label className="block text-[9px] font-mono text-[#7A7A7A] uppercase mb-1">Alerta de Status</label>
            <select
              value={filters.statusFilter}
              onChange={(e) => updateFilter('statusFilter', e.target.value)}
              className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-lg p-2 text-xs text-white focus:outline-none focus:border-[#C9A227]"
            >
              <option value="all">Todos os Status</option>
              <option value="green">🟢 Normal / Regular</option>
              <option value="yellow">🟡 Atenção</option>
              <option value="red">🔴 Crítico / Atrasado</option>
            </select>
          </div>

          {/* University Filter */}
          <div>
            <label className="block text-[9px] font-mono text-[#7A7A7A] uppercase mb-1">Universidade</label>
            <select
              value={filters.universityFilter}
              onChange={(e) => updateFilter('universityFilter', e.target.value)}
              className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-lg p-2 text-xs text-white focus:outline-none focus:border-[#C9A227]"
            >
              <option value="all">Todas as IES</option>
              {availableUniversities.map(u => (
                <option key={u} value={u}>{u}</option>
              ))}
            </select>
          </div>

          {/* Course Filter */}
          <div>
            <label className="block text-[9px] font-mono text-[#7A7A7A] uppercase mb-1">Curso</label>
            <select
              value={filters.courseFilter}
              onChange={(e) => updateFilter('courseFilter', e.target.value)}
              className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-lg p-2 text-xs text-white focus:outline-none focus:border-[#C9A227]"
            >
              <option value="all">Todos os Cursos</option>
              {availableCourses.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* City Filter */}
          <div>
            <label className="block text-[9px] font-mono text-[#7A7A7A] uppercase mb-1">Cidade</label>
            <select
              value={filters.cityFilter}
              onChange={(e) => updateFilter('cityFilter', e.target.value)}
              className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-lg p-2 text-xs text-white focus:outline-none focus:border-[#C9A227]"
            >
              <option value="all">Todas as Cidades</option>
              {availableCities.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 3. TURMAS GRID */}
      {comissoes.length === 0 ? (
        <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl p-12 text-center space-y-3">
          <p className="text-sm font-bold text-[#7A7A7A]">Nenhuma turma encontrada no portfólio.</p>
          <p className="text-xs text-[#525252]">Clique em "Nova Turma" para cadastrar uma nova comissão de formatura.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {comissoes.map((turma) => {
            const phaseBadge = PHASE_LABELS[turma.phase] || PHASE_LABELS.prospeccao;

            return (
              <div
                key={turma.id}
                className="bg-[#171717] border border-[#2A2A2A] hover:border-[#C9A227]/50 rounded-2xl p-5 shadow-lg space-y-4 transition-all group flex flex-col justify-between"
              >
                <div className="space-y-3">
                  {/* Top Bar Badges */}
                  <div className="flex justify-between items-start gap-2">
                    <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-md uppercase border border-current ${phaseBadge.bg} ${phaseBadge.text}`}>
                      {phaseBadge.label}
                    </span>

                    <div className="flex items-center space-x-1">
                      {turma.statusAlert === 'red' && (
                        <span className="p-1 bg-rose-500/10 text-rose-400 rounded-md" title="Status Crítico / Atrasado">
                          <AlertCircle className="w-3.5 h-3.5" />
                        </span>
                      )}
                      {turma.statusAlert === 'yellow' && (
                        <span className="p-1 bg-amber-500/10 text-amber-400 rounded-md" title="Status em Atenção">
                          <AlertTriangle className="w-3.5 h-3.5" />
                        </span>
                      )}
                      {turma.statusAlert === 'green' && (
                        <span className="p-1 bg-emerald-500/10 text-emerald-400 rounded-md" title="Status Regular">
                          <CheckCircle className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Title & Subtitle */}
                  <div>
                    <h3 className="text-sm font-bold text-white group-hover:text-[#C9A227] transition-colors font-sans">
                      {turma.name}
                    </h3>
                    <div className="flex items-center text-xs text-[#7A7A7A] mt-1 space-x-2">
                      <span className="flex items-center"><Building2 className="w-3 h-3 mr-1" /> {turma.university}</span>
                      <span>•</span>
                      <span className="flex items-center"><GraduationCap className="w-3 h-3 mr-1" /> {turma.course}</span>
                    </div>
                  </div>

                  {/* Location & Year */}
                  <div className="flex items-center justify-between text-[11px] text-[#A3A3A3] pt-2 border-t border-[#2A2A2A]/60">
                    <span className="flex items-center">
                      <MapPin className="w-3 h-3 mr-1 text-[#7A7A7A]" />
                      {turma.cidade || 'Não informada'}
                    </span>
                    <span className="flex items-center font-mono font-bold text-white">
                      <Calendar className="w-3 h-3 mr-1 text-[#C9A227]" />
                      Formatura {turma.graduationYear}
                    </span>
                  </div>

                  {/* Financial Values */}
                  <div className="bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-3 flex justify-between items-center">
                    <div>
                      <span className="text-[9px] font-mono text-[#7A7A7A] uppercase block">Valor do Projeto</span>
                      <span className="text-xs font-mono font-bold text-white block">
                        {renderMoney(turma.projectValue || 0)}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-[9px] font-mono text-[#7A7A7A] uppercase block">Formandos</span>
                      <span className="text-xs font-mono font-bold text-[#C9A227] block">
                        {turma.studentCount || 0} / {turma.totalStudentsExpected || 0} ({turma.currentMembershipPercent || 0}%)
                      </span>
                    </div>
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="pt-3 border-t border-[#2A2A2A] flex justify-between items-center gap-2">
                  <div className="flex space-x-1">
                    <button
                      onClick={() => onEditComissao(turma)}
                      className="p-2 bg-[#0B0B0B] hover:bg-[#2A2A2A] text-[#7A7A7A] hover:text-white rounded-lg transition-colors cursor-pointer"
                      title="Editar Turma"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDeleteComissao(turma.id)}
                      className="p-2 bg-[#0B0B0B] hover:bg-rose-500/20 text-[#7A7A7A] hover:text-rose-400 rounded-lg transition-colors cursor-pointer"
                      title="Excluir Turma"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    onClick={() => onSelectCommission(turma.id)}
                    className="px-3 py-1.5 bg-[#0B0B0B] hover:bg-[#C9A227] text-[#C9A227] hover:text-black font-mono font-bold text-[11px] rounded-lg transition-all flex items-center cursor-pointer border border-[#C9A227]/30 hover:border-[#C9A227]"
                  >
                    <span>Jornada 360°</span>
                    <ChevronRight className="w-3.5 h-3.5 ml-1" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
