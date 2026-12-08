import React from 'react';
import { Comissao, Phase } from '../types/types';
import { 
  Building2, GraduationCap, MapPin, Calendar, Users, DollarSign, 
  ChevronRight, AlertTriangle, AlertCircle, CheckCircle, Clock 
} from 'lucide-react';
import { renderMoney } from '../utils/turmasWorkspaceCalcs';
import { useFinancialPrivacy } from '../../../core/privacy/useFinancialPrivacy';

interface JornadaKanbanProps {
  comissoes: Comissao[];
  selectedClassId: string | null;
  onSelectCommission: (id: string) => void;
  onUpdatePhaseSelect: (comissaoId: string, newPhase: Phase) => void;
  onRegisterContact: (comissaoId: string) => void;
}

const KANBAN_PHASES: { id: Phase; label: string; bg: string; border: string; badge: string }[] = [
  { id: 'prospeccao', label: 'Prospecção', bg: 'bg-neutral-900/40', border: 'border-neutral-800', badge: 'bg-neutral-800 text-neutral-300' },
  { id: 'negociacao', label: 'Negociação', bg: 'bg-[#C9A227]/5', border: 'border-[#C9A227]/20', badge: 'bg-[#C9A227]/10 text-[#C9A227]' },
  { id: 'confirmado', label: 'Confirmado', bg: 'bg-blue-950/20', border: 'border-blue-900/30', badge: 'bg-blue-500/10 text-blue-400' },
  { id: 'contrato', label: 'Assinado', bg: 'bg-emerald-950/20', border: 'border-emerald-900/30', badge: 'bg-emerald-500/10 text-emerald-400' },
  { id: 'perdido', label: 'Perdido', bg: 'bg-rose-950/20', border: 'border-rose-900/30', badge: 'bg-rose-500/10 text-rose-400' },
];

export const JornadaKanban: React.FC<JornadaKanbanProps> = ({
  comissoes,
  selectedClassId,
  onSelectCommission,
  onUpdatePhaseSelect,
  onRegisterContact
}) => {
  const { hideFinancialValues } = useFinancialPrivacy();

  return (
    <div className="space-y-6">
      {/* KANBAN COLUMNS */}
      <div className="overflow-x-auto nexus-scrollbar-x pb-3">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 md:min-w-[1000px]">
        {KANBAN_PHASES.map((col) => {
          const colTurmas = comissoes.filter(c => c.phase === col.id);
          const colValue = colTurmas.reduce((acc, c) => acc + (c.projectValue || 0), 0);

          return (
            <div
              key={col.id}
              className={`${col.bg} border ${col.border} rounded-2xl p-3.5 space-y-3 flex flex-col min-h-[500px]`}
            >
              {/* Column Header */}
              <div className="flex justify-between items-center pb-2.5 border-b border-[#2A2A2A]">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded uppercase ${col.badge}`}>
                      {col.label}
                    </span>
                    <span className="text-xs font-mono font-bold text-white bg-[#0B0B0B] px-2 py-0.5 rounded-full border border-[#2A2A2A]">
                      {colTurmas.length}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-[#7A7A7A] block mt-1">
                    {renderMoney(colValue)}
                  </span>
                </div>
              </div>

              {/* Cards in Column */}
              <div className="space-y-3 flex-1 max-h-[560px] overflow-y-auto nexus-scrollbar pr-1">
                {colTurmas.length === 0 ? (
                  <div className="text-center py-8 text-[#525252] text-[11px] font-mono">
                    Sem turmas
                  </div>
                ) : (
                  colTurmas.map((turma) => {
                    const isSelected = selectedClassId === turma.id;

                    return (
                      <div
                        key={turma.id}
                        onClick={() => onSelectCommission(turma.id)}
                        className={`bg-[#171717] border rounded-xl p-3.5 space-y-2.5 transition-all cursor-pointer relative group ${
                          isSelected 
                            ? 'border-[#C9A227] shadow-lg shadow-[#C9A227]/10' 
                            : 'border-[#2A2A2A] hover:border-[#7A7A7A]'
                        }`}
                      >
                        {/* Title & Uni */}
                        <div>
                          <h4 className="text-xs font-bold text-white group-hover:text-[#C9A227] transition-colors leading-snug">
                            {turma.name}
                          </h4>
                          <p className="text-[10px] text-[#7A7A7A] mt-0.5 truncate">
                            {turma.university} • {turma.course}
                          </p>
                        </div>

                        {/* Financials & Formandos */}
                        <div className="flex justify-between items-center text-[10px] font-mono pt-1 border-t border-[#2A2A2A]/60">
                          <span className="text-white font-bold">{renderMoney(turma.projectValue || 0)}</span>
                          <span className="text-[#C9A227]">{turma.studentCount || 0} formandos</span>
                        </div>

                        {/* Phase Switcher & Actions */}
                        <div className="pt-2 border-t border-[#2A2A2A]/60 flex justify-between items-center">
                          <select
                            value={turma.phase}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => {
                              e.stopPropagation();
                              onUpdatePhaseSelect(turma.id, e.target.value as Phase);
                            }}
                            className="bg-[#0B0B0B] border border-[#2A2A2A] rounded px-1.5 py-0.5 text-[9px] font-mono text-[#B8B8B8] focus:outline-none focus:border-[#C9A227]"
                          >
                            <option value="prospeccao">Prospecção</option>
                            <option value="negociacao">Negociação</option>
                            <option value="confirmado">Confirmado</option>
                            <option value="contrato">Assinado</option>
                            <option value="perdido">Perdido</option>
                          </select>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectCommission(turma.id);
                            }}
                            className="text-[10px] font-mono font-bold text-[#C9A227] hover:underline flex items-center"
                          >
                            360° <ChevronRight className="w-3 h-3 ml-0.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
        </div>
      </div>
    </div>
  );
};
