import React from 'react';
import { AlertTriangle, CheckCircle, Flame, UserCheck, ChevronRight, Target, ArrowRight } from 'lucide-react';
import { CommercialAlerts, Comissao } from '../types/types';
import { daysBetween, formatLocalDate } from '../../../utils/dateUtils';

interface AlertasComerciaisProps {
  commercialAlerts: CommercialAlerts;
  todayStr: string;
  renderMoney: (val: number, decimals?: number) => string;
  setSelectedTurmaForContact: (turma: Comissao) => void;
  onNavigateToTab?: (tab: string, entityId?: string) => void;
}

export const AlertasComerciais: React.FC<AlertasComerciaisProps> = ({
  commercialAlerts,
  todayStr,
  renderMoney,
  setSelectedTurmaForContact,
  onNavigateToTab,
}) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      
      {/* 1. TURMAS SEM MOVIMENTAÇÃO (RISCO DE ESFRIAMENTO) */}
      <div className="bg-[#171717] border border-amber-500/20 rounded-2xl p-5 shadow-lg space-y-4 relative overflow-hidden">
        <div className="flex justify-between items-center pb-3 border-b border-[#2A2A2A]">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-amber-500/10 text-amber-400 rounded-lg border border-amber-500/20">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-white uppercase font-sans tracking-wide">Turmas sem Movimentação</h3>
              <p className="text-[10px] text-[#7A7A7A]">Atenção: Turmas sem interação há &ge; 15 dias</p>
            </div>
          </div>
          <span className="text-[10px] font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2.5 py-0.5 rounded-full">
            {commercialAlerts.semMovimentacao.length} turmas
          </span>
        </div>

        {commercialAlerts.semMovimentacao.length === 0 ? (
          <div className="py-8 text-center bg-[#0B0B0B] rounded-xl border border-[#2A2A2A]">
            <CheckCircle className="w-6 h-6 text-emerald-400 mx-auto mb-2 opacity-80" />
            <p className="text-xs text-[#7A7A7A] font-semibold">✓ Nenhuma turma sem movimentação recente!</p>
            <p className="text-[10px] text-[#7A7A7A] mt-0.5">Todas as negociações estão com contatos em dia.</p>
          </div>
        ) : (
          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {commercialAlerts.semMovimentacao.map(turma => {
              const last = turma.lastContactDate || turma.andamentoLastUpdate || turma.negotiationStartDate || todayStr;
              const days = daysBetween(last, todayStr);
              return (
                <div 
                  key={turma.id} 
                  className="p-3 bg-[#0B0B0B] border border-[#2A2A2A] hover:border-amber-500/30 rounded-xl transition-all flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3"
                >
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-bold text-white font-sans">{turma.name}</span>
                      <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 bg-amber-500/10 text-amber-400 rounded">
                        {days}d sem contato
                      </span>
                    </div>
                    <p className="text-[10px] text-[#7A7A7A]">{turma.university} • {turma.course}</p>
                    <div className="text-[9px] font-mono text-[#7A7A7A] flex items-center space-x-3">
                      <span>Projeto: <strong className="text-white">{renderMoney(turma.projectValue || 0)}</strong></span>
                      <span>Último: {formatLocalDate(last)}</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 self-end sm:self-center shrink-0">
                    <button
                      onClick={() => setSelectedTurmaForContact(turma)}
                      className="px-2.5 py-1.5 bg-[#2A2A2A] hover:bg-[#C9A227] text-white hover:text-black rounded-lg text-[10px] font-mono font-bold uppercase transition-all cursor-pointer flex items-center"
                    >
                      <UserCheck className="w-3 h-3 mr-1" /> Registrar Contato
                    </button>
                    {onNavigateToTab && (
                      <button
                        onClick={() => onNavigateToTab('turmas', turma.id)}
                        className="p-1.5 bg-[#171717] hover:bg-[#2A2A2A] text-[#7A7A7A] hover:text-white rounded-lg transition-colors cursor-pointer"
                        title="Ver Turma no Workspace"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. OPORTUNIDADES QUENTES (HOT LEADS) */}
      <div className="bg-[#171717] border border-[#C9A227]/30 rounded-2xl p-5 shadow-lg space-y-4 relative overflow-hidden">
        <div className="flex justify-between items-center pb-3 border-b border-[#2A2A2A]">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-[#C9A227]/10 text-[#C9A227] rounded-lg border border-[#C9A227]/20">
              <Flame className="w-4 h-4 text-[#C9A227]" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-white uppercase font-sans tracking-wide">Oportunidades Quentes</h3>
              <p className="text-[10px] text-[#7A7A7A]">Turmas de alto valor ou negociação avançada</p>
            </div>
          </div>
          <span className="text-[10px] font-mono font-bold bg-[#C9A227]/10 text-[#C9A227] border border-[#C9A227]/20 px-2.5 py-0.5 rounded-full">
            {commercialAlerts.oportunidadesQuentes.length} oport.
          </span>
        </div>

        {commercialAlerts.oportunidadesQuentes.length === 0 ? (
          <div className="py-8 text-center bg-[#0B0B0B] rounded-xl border border-[#2A2A2A]">
            <Target className="w-6 h-6 text-[#C9A227] mx-auto mb-2 opacity-80" />
            <p className="text-xs text-[#7A7A7A] font-semibold">Nenhuma oportunidade quente mapeada no momento.</p>
            <p className="text-[10px] text-[#7A7A7A] mt-0.5">Avance turmas para a fase de negociação.</p>
          </div>
        ) : (
          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {commercialAlerts.oportunidadesQuentes.map(turma => (
              <div 
                key={turma.id} 
                className="p-3 bg-[#0B0B0B] border border-[#2A2A2A] hover:border-[#C9A227]/40 rounded-xl transition-all flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3"
              >
                <div className="space-y-1 flex-1">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold text-white font-sans">{turma.name}</span>
                    <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 bg-[#C9A227]/10 text-[#C9A227] rounded border border-[#C9A227]/20">
                      {turma.currentMembershipPercent || 0}% Adesão
                    </span>
                  </div>
                  <p className="text-[10px] text-[#7A7A7A]">{turma.university} • {turma.course}</p>
                  <div className="text-[9px] font-mono text-[#7A7A7A] flex items-center space-x-3">
                    <span>Projeto: <strong className="text-[#C9A227]">{renderMoney(turma.projectValue || 0)}</strong></span>
                    <span>Alunos: <strong className="text-white">{turma.studentCount || 0}/{turma.totalStudentsExpected || 0}</strong></span>
                  </div>
                </div>

                <div className="flex items-center space-x-2 self-end sm:self-center shrink-0">
                  {onNavigateToTab && (
                    <button
                      onClick={() => onNavigateToTab('turmas', turma.id)}
                      className="px-3 py-1.5 bg-[#C9A227] hover:bg-[#B8860B] text-black rounded-lg text-[10px] font-mono font-bold uppercase transition-all cursor-pointer flex items-center shadow-md"
                    >
                      Acelerar Fechamento <ArrowRight className="w-3 h-3 ml-1" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
