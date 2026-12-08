import React from 'react';
import { 
  Building2, GraduationCap, Calendar, User, Activity, ChevronDown, 
  ExternalLink, Layers, DollarSign, MapPin, ShieldCheck, AlertCircle 
} from 'lucide-react';
import { Comissao } from '../../../types';
import { HealthScoreResult } from '../types/central360Types';

interface Central360HeaderProps {
  comissoes: Comissao[];
  selectedComissao: Comissao;
  health: HealthScoreResult;
  onSelectComissao: (id: string) => void;
  onNavigateToWorkspace?: (id: string) => void;
  onNavigateToComercial?: (id: string) => void;
  onNavigateToDeslocamentos?: (id: string) => void;
}

export const Central360Header: React.FC<Central360HeaderProps> = ({
  comissoes,
  selectedComissao,
  health,
  onSelectComissao,
  onNavigateToWorkspace,
  onNavigateToComercial,
  onNavigateToDeslocamentos
}) => {
  const phaseLabels: Record<string, string> = {
    prospeccao: 'Prospecção',
    negociacao: 'Negociação',
    confirmado: 'Confirmado',
    contrato: 'Contrato Assinado',
    arrecadacao: 'Arrecadação',
    pre_evento: 'Pré-Evento',
    perdido: 'Perdido'
  };

  const phaseColors: Record<string, string> = {
    prospeccao: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
    negociacao: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
    confirmado: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    contrato: 'bg-[#C9A227]/15 text-[#C9A227] border-[#C9A227]/40',
    arrecadacao: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    pre_evento: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30',
    perdido: 'bg-rose-500/10 text-rose-400 border-rose-500/30'
  };

  return (
    <div className="bg-[#171717] border border-[#222222] rounded-2xl p-5 md:p-6 shadow-xl mb-6 text-white relative overflow-hidden">
      {/* Decorative subtle background gradient glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-[#C9A227]/5 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

      {/* Top Bar: Selector & Action Buttons */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#222222] mb-5">
        <div className="flex items-center space-x-3">
          <span className="text-[10px] font-mono font-bold text-[#A0A0A0] uppercase tracking-widest bg-[#0B0B0B] px-2.5 py-1 rounded-md border border-[#222222]">
            Central 360° NEXUS v1.7
          </span>
          
          {/* Turma Dropdown Selector */}
          <div className="relative">
            <select
              value={selectedComissao.id}
              onChange={(e) => onSelectComissao(e.target.value)}
              className="appearance-none bg-[#0B0B0B] border border-[#C9A227]/40 text-white font-sans text-xs font-semibold py-1.5 pl-3 pr-8 rounded-lg cursor-pointer focus:outline-none focus:border-[#C9A227] transition-all hover:border-[#C9A227]"
            >
              {comissoes.map((c) => (
                <option key={c.id} value={c.id} className="bg-[#171717] text-white">
                  {c.name} ({c.course} - {c.graduationYear})
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-[#C9A227] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* Quick Jump Action Buttons to existing views */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => onNavigateToWorkspace?.(selectedComissao.id)}
            className="px-3 py-1.5 bg-[#0B0B0B] hover:bg-[#222222] border border-[#222222] hover:border-[#C9A227]/40 text-[#A0A0A0] hover:text-white rounded-lg text-xs font-medium transition-all flex items-center space-x-1.5 cursor-pointer shadow-sm"
          >
            <Layers className="w-3.5 h-3.5 text-[#C9A227]" />
            <span>Abrir Workspace</span>
          </button>

          <button
            onClick={() => onNavigateToComercial?.(selectedComissao.id)}
            className="px-3 py-1.5 bg-[#0B0B0B] hover:bg-[#222222] border border-[#222222] hover:border-[#C9A227]/40 text-[#A0A0A0] hover:text-white rounded-lg text-xs font-medium transition-all flex items-center space-x-1.5 cursor-pointer shadow-sm"
          >
            <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
            <span>Abrir Comercial</span>
          </button>

          <button
            onClick={() => onNavigateToDeslocamentos?.(selectedComissao.id)}
            className="px-3 py-1.5 bg-[#0B0B0B] hover:bg-[#222222] border border-[#222222] hover:border-[#C9A227]/40 text-[#A0A0A0] hover:text-white rounded-lg text-xs font-medium transition-all flex items-center space-x-1.5 cursor-pointer shadow-sm"
          >
            <MapPin className="w-3.5 h-3.5 text-sky-400" />
            <span>Abrir Deslocamentos</span>
          </button>
        </div>
      </div>

      {/* Main Executive Info Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-center">
        
        {/* Col 1: Name & Main Details */}
        <div className="lg:col-span-2 space-y-2">
          <div className="flex items-center space-x-2.5">
            <h2 className="text-xl md:text-2xl font-bold font-sans tracking-tight text-white">
              {selectedComissao.name}
            </h2>
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider border ${phaseColors[selectedComissao.phase] || phaseColors.prospeccao}`}>
              {phaseLabels[selectedComissao.phase] || selectedComissao.phase}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-[#A0A0A0]">
            <span className="flex items-center space-x-1">
              <GraduationCap className="w-3.5 h-3.5 text-[#C9A227]" />
              <span>{selectedComissao.course}</span>
            </span>

            <span className="flex items-center space-x-1">
              <Building2 className="w-3.5 h-3.5 text-[#A0A0A0]" />
              <span>{selectedComissao.university}</span>
            </span>

            <span className="flex items-center space-x-1">
              <Calendar className="w-3.5 h-3.5 text-[#A0A0A0]" />
              <span>Ano de Formatura: <strong className="text-white">{selectedComissao.graduationYear}</strong></span>
            </span>
          </div>
        </div>

        {/* Col 2: Responsável */}
        <div className="bg-[#0B0B0B] p-3 rounded-xl border border-[#222222] flex items-center space-x-3">
          <div className="w-9 h-9 rounded-lg bg-[#171717] border border-[#222222] flex items-center justify-center text-[#C9A227] shrink-0">
            <User className="w-4 h-4" />
          </div>
          <div>
            <span className="block text-[10px] font-mono text-[#7A7A7A] uppercase font-semibold">Responsável / Atendimento</span>
            <span className="text-xs font-semibold text-white">
              {selectedComissao.atendimentoResponsavel || selectedComissao.responsavel || selectedComissao.createdBy || 'Equipe NEXUS'}
            </span>
          </div>
        </div>

        {/* Col 3: Status de Saúde (Health Score) */}
        <div className={`p-3 rounded-xl border flex items-center justify-between ${health.badgeColor}`}>
          <div className="space-y-0.5">
            <div className="flex items-center space-x-1.5">
              <Activity className="w-4 h-4" />
              <span className="text-xs font-bold font-sans uppercase tracking-wider">{health.label}</span>
            </div>
            <span className="block text-[10px] opacity-80 line-clamp-1">
              {health.reasons[0]}
            </span>
          </div>

          <div className="text-right shrink-0 pl-2">
            <span className="block text-2xl font-black font-mono leading-none">{health.score}</span>
            <span className="text-[9px] uppercase font-mono tracking-widest opacity-75">/ 100 pts</span>
          </div>
        </div>

      </div>
    </div>
  );
};
