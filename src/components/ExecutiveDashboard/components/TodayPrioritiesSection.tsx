import React from 'react';
import { Calendar, Clock, MapPin, AlertTriangle, CheckSquare, MessageSquare, ChevronRight, FileText } from 'lucide-react';
import { TodayPriorities } from '../types/executiveDashboardTypes';
import { Comissao, Reuniao, Tarefa } from '../../../types';
import ReuniaoDetailModal from '../../ReuniaoDetailModal';
import TarefaDetailModal from '../../TarefaDetailModal';
import { getTodayStrSaoPaulo } from '../../../utils/dateUtils';

interface TodayPrioritiesSectionProps {
  priorities: TodayPriorities;
  comissoes?: Comissao[];
  onNavigateToTab?: (tab: string, arg?: any) => void;
  onUpdateReuniaoStatus?: (id: string, status: 'scheduled' | 'completed' | 'cancelled') => void;
  onSaveReuniao?: (updated: Reuniao) => void;
  onDeleteReuniao?: (id: string) => void;
  onToggleTask?: (id: string) => void;
  onSaveTask?: (updatedTask: Tarefa) => void;
  onDeleteTask?: (id: string) => void;
}

export const TodayPrioritiesSection: React.FC<TodayPrioritiesSectionProps> = ({
  priorities,
  comissoes = [],
  onNavigateToTab,
  onUpdateReuniaoStatus,
  onSaveReuniao,
  onDeleteReuniao,
  onToggleTask,
  onSaveTask,
  onDeleteTask
}) => {
  const [selectedReuniao, setSelectedReuniao] = React.useState<Reuniao | null>(null);
  const [selectedTask, setSelectedTask] = React.useState<Tarefa | null>(null);
  const TODAY_STR = getTodayStrSaoPaulo();

  const renderAppointmentCard = (r: Reuniao, isToday: boolean) => {
    const linkedComissao = r.linkedComissaoId ? comissoes.find(c => c.id === r.linkedComissaoId) : null;
    const timeStr = r.dateTime ? r.dateTime.split('T')[1]?.slice(0, 5) || '' : '';
    const dateStr = r.dateTime ? r.dateTime.split('T')[0] : '';
    const formattedDateDisplay = dateStr ? dateStr.split('-').reverse().join('/') : '';

    return (
      <div 
        key={r.id} 
        onClick={() => setSelectedReuniao(r)}
        className="bg-[#171717] hover:bg-[#1f1f1f] border border-[#222222] hover:border-[#C9A227]/60 p-3 rounded-xl transition-all cursor-pointer group space-y-2 shadow-sm"
        title="Clique para ver detalhes, editar ou atualizar o compromisso"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-0.5">
            <span className="text-xs font-bold text-white group-hover:text-[#C9A227] transition-colors block">
              {r.title}
            </span>
            <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono text-[#A0A0A0]">
              <span className="text-[#C9A227] font-bold">
                {isToday ? `⏰ ${timeStr || 'Horário a definir'}` : `📅 ${formattedDateDisplay} às ${timeStr || 'a definir'}`}
              </span>
              {linkedComissao && (
                <span className="text-stone-300 font-sans">• Turma: {linkedComissao.name}</span>
              )}
              {!linkedComissao && r.customParticipant && (
                <span className="text-stone-300 font-sans">• Com: {r.customParticipant}</span>
              )}
            </div>
          </div>
          <span className={`text-[9px] font-mono px-2 py-0.5 rounded border uppercase shrink-0 ${
            r.status === 'completed'
              ? 'text-emerald-400 bg-emerald-400/10 border-emerald-400/30'
              : r.status === 'cancelled'
              ? 'text-rose-400 bg-rose-400/10 border-rose-400/30'
              : 'text-sky-400 bg-sky-400/10 border-sky-400/30'
          }`}>
            {r.status === 'completed' ? 'Concluído' : r.status === 'cancelled' ? 'Cancelado' : r.type === 'meet' ? 'Online (Meet)' : 'Presencial'}
          </span>
        </div>

        {r.observations && (
          <p className="text-[11px] text-[#A0A0A0] font-sans line-clamp-2 bg-[#0B0B0B]/80 p-2 rounded-lg border border-[#222222] italic">
            "{r.observations}"
          </p>
        )}

        {r.locationOrLink && (
          <div className="text-[10px] font-mono text-[#888888] flex items-center space-x-1 truncate pt-0.5">
            <span className="text-[#7A7A7A] shrink-0">{r.type === 'meet' ? 'Link:' : 'Local:'}</span>
            <span className="text-stone-300 truncate">{r.locationOrLink}</span>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="bg-[#171717] border border-[#222222] rounded-2xl p-5 md:p-6 shadow-xl mb-6">
      <div className="flex items-center justify-between pb-4 border-b border-[#222222] mb-5">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#C9A227]/10 border border-[#C9A227]/30 flex items-center justify-center text-[#C9A227]">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">Prioridades & Compromissos do Calendário</h2>
            <p className="text-xs text-[#7A7A7A] font-mono">Agendamentos, deslocamentos e pendências sincronizadas em tempo real</p>
          </div>
        </div>
        <span className="text-xs font-mono font-bold text-[#C9A227] bg-[#C9A227]/10 px-3 py-1 rounded-md border border-[#C9A227]/30">
          {priorities.totalPrioridadesCount} Ações
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        
        {/* COMPROMISSOS DO CALENDÁRIO (HOJE + PRÓXIMOS) */}
        <div className="space-y-4">
          
          {/* COMPROMISSOS DE HOJE */}
          <div className="bg-[#0B0B0B] border border-[#222222] rounded-xl p-4">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#222222]">
              <div className="flex items-center space-x-2 text-xs font-bold font-mono text-[#C9A227]">
                <Calendar className="w-4 h-4" />
                <span>COMPROMISSOS DE HOJE ({priorities.reunioesHoje.length})</span>
              </div>
              <button
                onClick={() => onNavigateToTab?.('planejamento')}
                className="text-[10px] font-mono text-[#A0A0A0] hover:text-[#C9A227] underline cursor-pointer"
              >
                Gerenciar Calendário
              </button>
            </div>

            {priorities.reunioesHoje.length === 0 ? (
              <div className="py-4 text-center">
                <p className="text-xs text-[#7A7A7A] font-mono italic">Nenhum compromisso agendado para o dia de hoje.</p>
                <button
                  onClick={() => onNavigateToTab?.('planejamento')}
                  className="mt-2.5 px-3 py-1 bg-[#C9A227]/10 border border-[#C9A227]/30 text-[#C9A227] hover:bg-[#C9A227]/20 rounded-lg text-[10px] font-mono uppercase font-bold transition-all cursor-pointer"
                >
                  + Agendar no Calendário
                </button>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {priorities.reunioesHoje.map(r => renderAppointmentCard(r, true))}
              </div>
            )}
          </div>

          {/* PRÓXIMOS COMPROMISSOS */}
          <div className="bg-[#0B0B0B] border border-[#222222] rounded-xl p-4">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#222222]">
              <div className="flex items-center space-x-2 text-xs font-bold font-mono text-sky-400">
                <Clock className="w-4 h-4" />
                <span>PRÓXIMOS COMPROMISSOS ({priorities.proximasReunioes.length})</span>
              </div>
              <button
                onClick={() => onNavigateToTab?.('planejamento')}
                className="text-[10px] font-mono text-[#A0A0A0] hover:text-white underline cursor-pointer"
              >
                Ver Todos
              </button>
            </div>

            {priorities.proximasReunioes.length === 0 ? (
              <p className="text-xs text-[#7A7A7A] font-mono italic py-2">Nenhum próximo compromisso agendado.</p>
            ) : (
              <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {priorities.proximasReunioes.map(r => renderAppointmentCard(r, false))}
              </div>
            )}
          </div>

        </div>

        {/* OUTRAS PRIORIDADES: VISITAS, TAREFAS & CONTATOS */}
        <div className="space-y-4">
          
          {/* Visitas & Deslocamentos de Hoje */}
          <div className="bg-[#0B0B0B] border border-[#222222] rounded-xl p-4">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#222222]">
              <div className="flex items-center space-x-2 text-xs font-bold font-mono text-purple-400">
                <MapPin className="w-4 h-4" />
                <span>Visitas & Rotas de Hoje ({priorities.visitasHoje.length})</span>
              </div>
              <button
                onClick={() => onNavigateToTab?.('deslocamentos')}
                className="text-[10px] font-mono text-[#A0A0A0] hover:text-white underline cursor-pointer"
              >
                Ver Deslocamentos
              </button>
            </div>

            {priorities.visitasHoje.length === 0 ? (
              <p className="text-xs text-[#7A7A7A] font-mono italic py-2">Nenhuma rota de deslocamento agendada para hoje.</p>
            ) : (
              <div className="space-y-2">
                {priorities.visitasHoje.map(v => (
                  <div key={v.id} className="bg-[#171717] border border-[#222222] p-2.5 rounded-lg flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-white block">{v.cidade} {v.instituicao ? `(${v.instituicao})` : ''}</span>
                      <span className="text-[10px] font-mono text-[#7A7A7A] block">
                        Responsável: {v.responsavel || 'A definir'} • Motivo: {v.motivo || 'Visita'}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-purple-400 bg-purple-400/10 px-2 py-0.5 rounded border border-purple-400/30">
                      {v.distanciaKmIda ? `${v.distanciaKmIda * (v.eIdaEVolta ? 2 : 1)} km` : 'Em rota'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Tarefas no Prazo ou Atrasadas */}
          <div className="bg-[#0B0B0B] border border-[#222222] rounded-xl p-4">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#222222]">
              <div className="flex items-center space-x-2 text-xs font-bold font-mono text-amber-400">
                <CheckSquare className="w-4 h-4" />
                <span>Tarefas do Dia ou Atrasadas ({priorities.tarefasHojeOuAtrasadas.length})</span>
              </div>
              <button
                onClick={() => onNavigateToTab?.('tarefas')}
                className="text-[10px] font-mono text-[#A0A0A0] hover:text-white underline cursor-pointer"
              >
                Central Tarefas
              </button>
            </div>

            {priorities.tarefasHojeOuAtrasadas.length === 0 ? (
              <p className="text-xs text-[#7A7A7A] font-mono italic py-2">Todas as tarefas operacionais estão em dia!</p>
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {priorities.tarefasHojeOuAtrasadas.map(t => {
                  const linkedTurma = t.linkedComissaoId ? comissoes.find(c => c.id === t.linkedComissaoId) : null;
                  const formattedDate = t.dueDate ? t.dueDate.split('-').reverse().join('/') : '';
                  const taskTitle = t.text || (t as any).title || 'Sem título';

                  return (
                    <div 
                      key={t.id} 
                      onClick={() => setSelectedTask(t)}
                      className="bg-[#171717] hover:bg-[#1f1f1f] border border-[#222222] hover:border-amber-400/60 p-2.5 rounded-lg flex items-center justify-between transition-all cursor-pointer group shadow-sm"
                      title="Clique para ver detalhes, editar ou concluir a tarefa"
                    >
                      <div className="flex items-center space-x-2.5 flex-1 min-w-0 pr-2">
                        <input
                          type="checkbox"
                          checked={t.done}
                          onClick={e => e.stopPropagation()}
                          onChange={() => {
                            if (onToggleTask) onToggleTask(t.id);
                          }}
                          className="h-4 w-4 rounded border-[#222222] bg-[#0B0B0B] text-amber-400 focus:ring-amber-400 cursor-pointer shrink-0"
                          title="Marcar como concluída"
                        />
                        <div className="space-y-0.5 min-w-0 flex-1">
                          <span className={`text-xs block truncate ${t.done ? 'line-through text-[#7A7A7A]' : 'text-white font-medium group-hover:text-amber-400 transition-colors'}`}>
                            {taskTitle}
                          </span>
                          <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#7A7A7A]">
                            <span>Vencimento: {formattedDate}</span>
                            {linkedTurma && (
                              <span className="text-[#C9A227] font-sans truncate">• {linkedTurma.name}</span>
                            )}
                          </div>
                        </div>
                      </div>

                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded border shrink-0 ${
                        t.done
                          ? 'text-emerald-400 bg-emerald-400/10 border-emerald-400/30'
                          : t.dueDate < TODAY_STR 
                          ? 'text-rose-400 bg-rose-400/10 border-rose-400/30' 
                          : 'text-amber-400 bg-amber-400/10 border-amber-400/30'
                      }`}>
                        {t.done ? 'Concluída' : t.dueDate < TODAY_STR ? 'Atrasada' : 'Hoje'}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Turmas com Contato Excedido */}
          <div className="bg-[#0B0B0B] border border-[#222222] rounded-xl p-4">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#222222]">
              <div className="flex items-center space-x-2 text-xs font-bold font-mono text-rose-400">
                <MessageSquare className="w-4 h-4" />
                <span>Turmas Sem Contato Recente ({priorities.turmasSemContato.length})</span>
              </div>
              <button
                onClick={() => onNavigateToTab?.('turmas')}
                className="text-[10px] font-mono text-[#A0A0A0] hover:text-white underline cursor-pointer"
              >
                Ver Turmas
              </button>
            </div>

            {priorities.turmasSemContato.length === 0 ? (
              <p className="text-xs text-[#7A7A7A] font-mono italic py-2">Frequência de contato em conformidade com todas as turmas.</p>
            ) : (
              <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                {priorities.turmasSemContato.slice(0, 4).map(item => (
                  <div key={item.comissao.id} className="bg-[#171717] border border-[#222222] p-2.5 rounded-lg flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-white block">{item.comissao.name}</span>
                      <span className="text-[10px] font-mono text-[#7A7A7A] block">{item.comissao.university} • {item.comissao.course}</span>
                    </div>
                    <span className="text-[10px] font-mono text-rose-400 bg-rose-400/10 px-2 py-0.5 rounded border border-rose-400/30">
                      {item.diasSemContato} dias sem contato
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>

      {/* MODAL DE DETALHES / EDIÇÃO DE COMPROMISSO DO CALENDÁRIO */}
      <ReuniaoDetailModal
        reuniao={selectedReuniao}
        comissoes={comissoes}
        isOpen={!!selectedReuniao}
        onClose={() => setSelectedReuniao(null)}
        onUpdateStatus={(id, status) => {
          if (onUpdateReuniaoStatus) onUpdateReuniaoStatus(id, status);
        }}
        onSaveReuniao={(updated) => {
          if (onSaveReuniao) onSaveReuniao(updated);
          setSelectedReuniao(null);
        }}
        onDeleteReuniao={(id) => {
          if (onDeleteReuniao) onDeleteReuniao(id);
          setSelectedReuniao(null);
        }}
        onNavigateToTab={(tab, arg) => {
          setSelectedReuniao(null);
          if (onNavigateToTab) onNavigateToTab(tab, arg);
        }}
      />

      {/* MODAL DE DETALHES / EDIÇÃO DE TAREFAS */}
      <TarefaDetailModal
        task={selectedTask}
        comissoes={comissoes}
        isOpen={!!selectedTask}
        onClose={() => setSelectedTask(null)}
        onToggleTask={(id) => {
          if (onToggleTask) onToggleTask(id);
          // Refresh selectedTask done state locally
          setSelectedTask(prev => prev ? { ...prev, done: !prev.done } : null);
        }}
        onSaveTask={(updatedTask) => {
          if (onSaveTask) onSaveTask(updatedTask);
          setSelectedTask(null);
        }}
        onDeleteTask={(id) => {
          if (onDeleteTask) onDeleteTask(id);
          setSelectedTask(null);
        }}
        onNavigateToTab={(tab, arg) => {
          setSelectedTask(null);
          if (onNavigateToTab) onNavigateToTab(tab, arg);
        }}
      />
    </div>
  );
};
