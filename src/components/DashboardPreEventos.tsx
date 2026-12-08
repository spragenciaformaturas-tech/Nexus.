import React from 'react';
import { Comissao, PreEvento } from '../types';
import { Calendar, PlusCircle, Clock, ArrowRight, User, AlertCircle, CheckCircle2, AlertTriangle, Play } from 'lucide-react';
import { getTodayStrSaoPaulo } from '../utils/dateUtils';

interface DashboardPreEventosProps {
  preEventos: PreEvento[];
  comissoes: Comissao[];
  onNavigateToTab: (tab: string, arg?: any) => void;
}

export default function DashboardPreEventos({
  preEventos = [],
  comissoes = [],
  onNavigateToTab
}: DashboardPreEventosProps) {

  // Sort pre-events by date ascending
  const sortedPreEventos = React.useMemo(() => {
    return [...preEventos].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [preEventos]);

  const getDaysRemaining = (deadlineDateStr: string, todayStr: string = getTodayStrSaoPaulo()) => {
    const d1 = new Date(todayStr + 'T12:00:00');
    const d2 = new Date(deadlineDateStr + 'T12:00:00');
    const diffTime = d2.getTime() - d1.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const getDeadlineAlert = (deadlineDateStr: string, status: string) => {
    const days = getDaysRemaining(deadlineDateStr);
    const isPending = status !== 'confirmado' && status !== 'concluido';
    
    if (!isPending) return null;

    if (days === 7) {
      return { label: 'Próximo do prazo', color: 'bg-amber-500/10 text-amber-400 border border-amber-500/30' };
    } else if (days === 3) {
      return { label: 'Prazo se aproxima', color: 'bg-orange-500/10 text-orange-400 border border-orange-500/30' };
    } else if (days === 0) {
      return { label: 'Prazo vence hoje', color: 'bg-orange-600/15 text-orange-500 border border-orange-600/40 font-bold' };
    } else if (days < 0) {
      return { label: 'Prazo vencido', color: 'bg-rose-500/10 text-rose-400 border border-rose-500/30' };
    }
    return null;
  };

  const formatDisplayDate = (dStr: string) => {
    if (!dStr) return '';
    const parts = dStr.split('-');
    if (parts.length !== 3) return dStr;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  };

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string, style: string }> = {
      planejado: { label: 'Planejado', style: 'bg-blue-500/10 text-blue-400 border border-blue-500/20' },
      aguardando_resposta: { label: 'Aguardando Resposta', style: 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' },
      confirmado: { label: 'Confirmado', style: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' },
      concluido: { label: 'Concluído', style: 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' },
      cancelado: { label: 'Cancelado', style: 'bg-stone-500/10 text-stone-400 border border-stone-500/20' }
    };
    return map[status] || { label: status, style: 'bg-stone-500/10 text-stone-400 border border-stone-500/20' };
  };

  return (
    <div className="pt-2" id="card-dashboard-pre-eventos">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-4 border-b border-[#2A2A2A]/40 pb-3">
        <div 
          onClick={() => onNavigateToTab('planejamento', { action: 'ver_pre_eventos' })}
          className="cursor-pointer group flex items-center space-x-2"
        >
          <h3 className="text-xs font-mono font-bold tracking-[0.2em] text-[#C9A227] uppercase group-hover:text-white transition-colors">
            Gestão de Pré-Eventos
          </h3>
          <ArrowRight className="w-3.5 h-3.5 text-[#C9A227] opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
        </div>
        
        <div className="flex items-center space-x-3.5">
          <button
            onClick={() => onNavigateToTab('planejamento', { action: 'cadastrar_pre_evento' })}
            className="flex items-center space-x-2 bg-[#C9A227] hover:bg-[#A3811D] text-black text-xs font-bold py-1.5 px-3.5 rounded-lg transition-colors cursor-pointer"
          >
            <PlusCircle className="w-3.5 h-3.5 stroke-[2]" />
            <span>Cadastrar Pré-Evento</span>
          </button>
          
          {sortedPreEventos.length > 0 && (
            <button 
              onClick={() => onNavigateToTab('planejamento', { action: 'ver_pre_eventos' })}
              className="text-[10px] font-mono text-[#7A7A7A] hover:text-white uppercase font-bold transition-colors"
            >
              Ver todos ({sortedPreEventos.length})
            </button>
          )}
        </div>
      </div>

      {sortedPreEventos.length === 0 ? (
        <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl p-8 text-center flex flex-col items-center justify-center">
          <span className="text-3xl mb-2">🎉</span>
          <p className="text-xs font-sans text-slate-200 font-bold">Nenhum pré-evento programado</p>
          <p className="text-[10px] text-[#7A7A7A] mt-1 max-w-sm">Insira novos pré-eventos na central de planejamento para gerenciar a cobrança de respostas das turmas.</p>
          <button
            onClick={() => onNavigateToTab('planejamento', { action: 'cadastrar_pre_evento' })}
            className="mt-4 px-4 py-2 bg-[#C9A227]/10 border border-[#C9A227]/30 text-[#C9A227] hover:bg-[#C9A227]/20 rounded-lg text-[10px] font-mono uppercase font-bold transition-all cursor-pointer"
          >
            Começar Agora
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {sortedPreEventos.slice(0, 4).map(pe => {
            const comName = comissoes.find(c => c.id === pe.comissaoId)?.name || pe.comissaoId || 'Turma Geral';
            const alert = getDeadlineAlert(pe.deadlineDate, pe.status);
            const statusBadge = getStatusBadge(pe.status);
            
            // Extract month and day for layout
            const months = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"];
            let monthAbbr = "AGO";
            let dayNum = "15";
            if (pe.date) {
              const parts = pe.date.split('-');
              if (parts.length === 3) {
                const mIdx = Number(parts[1]) - 1;
                monthAbbr = months[mIdx] || "AGO";
                dayNum = String(Number(parts[2]));
              }
            }

            return (
              <div 
                key={pe.id} 
                onClick={() => onNavigateToTab('planejamento', { action: 'editar_pre_evento', id: pe.id })}
                className="bg-[#171717] border border-[#2A2A2A] rounded-2xl p-4 shadow-md hover:border-[#C9A227]/30 cursor-pointer transition-all flex flex-col justify-between group h-full"
              >
                <div>
                  {/* Date and Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-2.5">
                      <div className="flex flex-col items-center justify-center bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-1.5 w-11 text-center shrink-0">
                        <span className="text-[8px] font-mono text-[#C9A227] font-extrabold tracking-wider">{monthAbbr}</span>
                        <span className="text-sm font-bold text-white font-mono leading-none mt-0.5">{dayNum}</span>
                      </div>
                      <div className="min-w-0">
                        <span className="text-[9px] font-mono text-[#7A7A7A] uppercase font-semibold block truncate">PRÉ-EVENTO</span>
                        <h4 className="text-xs font-bold text-white font-sans leading-tight truncate group-hover:text-[#C9A227] transition-colors" title={pe.name}>
                          {pe.name}
                        </h4>
                      </div>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="space-y-1.5 mb-3.5">
                    <div className="text-[10.5px] text-[#B8B8B8] font-sans flex items-center gap-1.5">
                      <span className="text-stone-500">🎓</span>
                      <span className="truncate font-medium">{comName}</span>
                    </div>
                    <div className="text-[10.5px] text-[#7A7A7A] font-sans flex items-center gap-1.5">
                      <span className="text-stone-500">👤</span>
                      <span className="truncate">Resp: {pe.responsavel || 'Não definido'}</span>
                    </div>
                  </div>
                </div>

                {/* Status Badges Row */}
                <div className="space-y-2 pt-2 border-t border-[#2A2A2A]/40 mt-auto">
                  <div className="flex flex-wrap gap-1.5">
                    <span className={`text-[9px] font-bold font-mono px-2 py-0.5 rounded-full ${statusBadge.style}`}>
                      {statusBadge.label}
                    </span>
                    {alert && (
                      <span className={`text-[9px] font-bold font-mono px-2 py-0.5 rounded-full ${alert.color}`}>
                        {alert.label}
                      </span>
                    )}
                  </div>
                  
                  <div className="flex justify-between items-center text-[10px] text-[#7A7A7A] font-mono pt-1">
                    <span>Prazo Resp:</span>
                    <span className="text-white font-semibold">{formatDisplayDate(pe.deadlineDate)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
