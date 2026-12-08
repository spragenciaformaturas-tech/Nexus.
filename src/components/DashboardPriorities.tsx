import React from 'react';
import { Comissao, Tarefa, Reuniao, Documento } from '../types';
import { AlertTriangle, Clock, UserCheck, ArrowRight } from 'lucide-react';

interface DashboardPrioritiesProps {
  comissoes: Comissao[];
  tarefas: Tarefa[];
  reunioes: Reuniao[];
  tarefasHoje: Tarefa[];
  tarefasAtrasadas: Tarefa[];
  reunioesHoje: Reuniao[];
  visitasHoje: Reuniao[];
  comissoesPrecisamContato: Comissao[];
  documentosPendentes: { comissao: Comissao; doc: Documento }[];
  onCompleteTask: (id: string) => void;
  onRegisterContact: (id: string) => void;
  onResolveDocument: (comissaoId: string, docId: string) => void;
  onCompleteChecklistItem: (comissaoId: string, checklistId: string, itemId: string) => void;
  onNavigateToTab: (tab: string, arg?: any) => void;
  TODAY_STR: string;
}

export default function DashboardPriorities({
  comissoes,
  tarefas,
  reunioes,
  tarefasHoje,
  tarefasAtrasadas,
  reunioesHoje,
  visitasHoje,
  comissoesPrecisamContato,
  documentosPendentes,
  onCompleteTask,
  onRegisterContact,
  onResolveDocument,
  onCompleteChecklistItem,
  onNavigateToTab,
  TODAY_STR
}: DashboardPrioritiesProps) {

  const [selectedAppointment, setSelectedAppointment] = React.useState<Reuniao | null>(null);

  const formatDisplayDate = (dStr: string) => {
    if (!dStr) return '';
    const [year, month, day] = dStr.split('-');
    return `${day}/${month}/${year}`;
  };

  const getPriorityItems = () => {
    const list: {
      id: string;
      text: string;
      subtext: string;
      priority: 'CRÍTICO' | 'ALTA' | 'MÉDIA';
      type: 'atrasada' | 'hoje' | 'futura';
      action?: () => void;
      linkedComissaoId?: string;
    }[] = [];

    // Gather overdue tasks as CRÍTICO
    tarefasAtrasadas.forEach(t => {
      list.push({
        id: `prior_${t.id}`,
        text: t.text,
        subtext: `Atividade atrasada desde ${formatDisplayDate(t.dueDate)}`,
        priority: 'CRÍTICO',
        type: 'atrasada',
        action: () => onCompleteTask(t.id),
        linkedComissaoId: t.linkedComissaoId
      });
    });

    // Gather tasks due today as ALTA
    tarefasHoje.forEach(t => {
      list.push({
        id: `prior_${t.id}`,
        text: t.text,
        subtext: `Vence hoje, 12:00`,
        priority: 'ALTA',
        type: 'hoje',
        action: () => onCompleteTask(t.id),
        linkedComissaoId: t.linkedComissaoId
      });
    });

    // Gather comissoes sem contato as ALTA
    comissoesPrecisamContato.slice(0, 2).forEach(c => {
      list.push({
        id: `prior_contact_${c.id}`,
        text: `Entrar em contato com ${c.name}`,
        subtext: 'Atenção de relacionamento exigida',
        priority: 'ALTA',
        type: 'hoje',
        action: () => onRegisterContact(c.id),
        linkedComissaoId: c.id
      });
    });

    // Gather pending documents as ALTA
    documentosPendentes.slice(0, 2).forEach(({ comissao, doc }) => {
      list.push({
        id: `prior_doc_${doc.id}`,
        text: `Coletar assinatura do documento: ${doc.name} (${comissao.name})`,
        subtext: `Prazo limite: ${formatDisplayDate(doc.dueDate)}`,
        priority: 'ALTA',
        type: 'hoje',
        action: () => onResolveDocument(comissao.id, doc.id),
        linkedComissaoId: comissao.id
      });
    });

    return list;
  };

  const getTodayCommitments = () => {
    const list: {
      id: string;
      time: string;
      text: string;
      type: 'REUNIÃO' | 'VISITA' | 'PESSOAL';
      status: 'scheduled' | 'completed' | 'cancelled';
      dotColor: string;
      original: Reuniao;
    }[] = [];

    // Filter real meetings for today from 'reunioes' prop
    const todayReunioes = reunioes.filter(r => r.dateTime.startsWith(TODAY_STR));

    todayReunioes.forEach(r => {
      const [_, time] = r.dateTime.split('T');
      let dotColor = 'bg-blue-400';
      if (r.status === 'completed') {
        dotColor = 'bg-emerald-500';
      } else if (r.status === 'cancelled') {
        dotColor = 'bg-red-500';
      } else if (r.type === 'pessoal') {
        dotColor = 'bg-purple-500';
      } else if (r.type === 'presencial') {
        dotColor = 'bg-yellow-400';
      }

      list.push({
        id: r.id,
        time: time ? time.slice(0, 5) : '00:00',
        text: r.title,
        type: r.type === 'meet' ? 'REUNIÃO' : r.type === 'pessoal' ? 'PESSOAL' : 'VISITA',
        status: r.status,
        dotColor,
        original: r
      });
    });

    return list.sort((a, b) => a.time.localeCompare(b.time));
  };

  const priorityItems = getPriorityItems();
  const todayCommitments = getTodayCommitments();

  return (
    <div className="flex flex-col gap-6 h-full">
      
      {/* COMPROMISSOS DE HOJE */}
      <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl p-5 shadow-2xl relative overflow-hidden flex-1" id="compromissos-hoje-card">
        <div className="absolute top-0 right-0 w-24 h-24 bg-[#2E8B57]/5 rounded-bl-full pointer-events-none" />
        
        <div className="flex items-center justify-between border-b border-[#2A2A2A]/60 pb-3 mb-3">
          <div className="flex items-center space-x-2">
            <span className="text-yellow-500 text-xs">⏰</span>
            <h3 className="text-xs font-mono font-bold tracking-[0.2em] text-[#C9A227] uppercase">Compromissos do Dia</h3>
          </div>
          <button 
            onClick={() => onNavigateToTab('planejamento')}
            className="text-[10px] font-mono text-[#C9A227] hover:underline uppercase font-bold"
          >
            Ver todos ({todayCommitments.length})
          </button>
        </div>

        <div className="space-y-3">
          {todayCommitments.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-6 text-center">
              <span className="text-2xl mb-1">📅</span>
              <p className="text-xs font-sans text-slate-200 font-bold">Nenhum compromisso para hoje</p>
              <p className="text-[10px] text-[#7A7A7A] mt-1 max-w-[220px]">Não há reuniões ou visitas agendadas hoje.</p>
              <button
                onClick={() => onNavigateToTab('planejamento')}
                className="mt-3 px-3 py-1.5 bg-[#C9A227]/10 border border-[#C9A227]/30 text-[#C9A227] hover:bg-[#C9A227]/20 rounded-lg text-[10px] font-mono uppercase font-bold transition-all cursor-pointer"
              >
                Adicionar Compromisso
              </button>
            </div>
          ) : (
            todayCommitments.slice(0, 4).map((c, index) => {
              const isReuniao = c.type === 'REUNIÃO';
              const isPessoal = c.type === 'PESSOAL';

              return (
                <div 
                  key={c.id || index} 
                  onClick={() => setSelectedAppointment(c.original)}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-[#0B0B0B] border border-[#2A2A2A] hover:border-[#C9A227]/40 hover:bg-[#121212] transition-all cursor-pointer"
                >
                  <div className="flex items-center space-x-3.5 min-w-0">
                    <div className="flex items-center space-x-2 shrink-0">
                      <span className={`w-2 h-2 rounded-full ${c.dotColor}`} />
                      <span className="text-xs font-mono font-bold text-slate-300">{c.time}</span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#B8B8B8] font-sans truncate" title={c.text}>
                        {c.text}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-1.5 shrink-0">
                    <span className={`text-[8px] font-mono font-bold px-2 py-0.5 rounded border uppercase ${
                      isReuniao 
                        ? 'bg-blue-950/40 text-blue-400 border-blue-900/30' 
                        : isPessoal
                        ? 'bg-purple-950/40 text-purple-400 border-purple-900/30'
                        : 'bg-yellow-950/40 text-yellow-400 border-yellow-900/30'
                    }`}>
                      {c.type}
                    </span>
                    <span className={`text-[8px] font-mono font-bold px-2 py-0.5 rounded border uppercase ${
                      c.status === 'scheduled' 
                        ? 'bg-amber-950/40 text-amber-400 border-amber-900/30' 
                        : c.status === 'completed' 
                        ? 'bg-emerald-950/40 text-emerald-400 border-emerald-900/30' 
                        : 'bg-red-950/40 text-red-400 border-red-900/30'
                    }`}>
                      {c.status === 'scheduled' ? 'Agendado' : c.status === 'completed' ? 'Realizado' : 'Cancelado'}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* PRIORIDADES DO DIA */}
      <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl p-5 shadow-2xl relative overflow-hidden flex-1" id="prioridades-dia-card">
        <div className="absolute top-0 right-0 w-24 h-24 bg-[#C9A227]/5 rounded-bl-full pointer-events-none" />
        
        <div className="flex items-center justify-between border-b border-[#2A2A2A]/60 pb-3 mb-3">
          <h3 className="text-xs font-mono font-bold tracking-[0.2em] text-[#C9A227] uppercase">Prioridades do Dia</h3>
          <button 
            onClick={() => onNavigateToTab('planejamento')}
            className="text-[10px] font-mono text-[#C9A227] hover:underline uppercase font-bold"
          >
            Ver todas ({priorityItems.length})
          </button>
        </div>

        <div className="space-y-3">
          {priorityItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-6 text-center">
              <span className="text-2xl mb-1">✨</span>
              <p className="text-xs font-sans text-slate-200 font-bold">Nenhuma prioridade no momento</p>
              <p className="text-[10px] text-[#7A7A7A] mt-1 max-w-[220px]">Suas atividades e prioridades estão em dia.</p>
              <button
                onClick={() => onNavigateToTab('planejamento')}
                className="mt-3 px-3 py-1.5 bg-[#C9A227]/10 border border-[#C9A227]/30 text-[#C9A227] hover:bg-[#C9A227]/20 rounded-lg text-[10px] font-mono uppercase font-bold transition-all cursor-pointer"
              >
                Criar Atividade
              </button>
            </div>
          ) : (
            priorityItems.slice(0, 4).map((item, index) => {
              const isCritico = item.priority === 'CRÍTICO';
              const isAlta = item.priority === 'ALTA';

              return (
                <div key={item.id || index} className="flex items-center justify-between gap-4 p-2.5 rounded-xl bg-[#0B0B0B] border border-[#2A2A2A] hover:border-[#C9A227]/20 transition-all">
                  <div className="flex items-start space-x-3 min-w-0 flex-1">
                    <div className={`p-2 rounded-lg shrink-0 mt-0.5 ${
                      isCritico ? 'bg-[#C0392B]/10 text-[#C0392B]' : isAlta ? 'bg-[#D4A017]/10 text-[#D4A017]' : 'bg-emerald-950/40 text-emerald-400'
                    }`}>
                      {isCritico ? (
                        <AlertTriangle className="w-4 h-4" />
                      ) : isAlta ? (
                        <Clock className="w-4 h-4" />
                      ) : (
                        <UserCheck className="w-4 h-4" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p 
                        onClick={() => item.linkedComissaoId && onNavigateToTab('turmas', item.linkedComissaoId)}
                        className={`text-xs font-bold text-white font-sans leading-snug truncate ${item.linkedComissaoId ? 'cursor-pointer hover:text-[#C9A227] transition-colors' : ''}`}
                        title={item.text}
                      >
                        {item.text}
                      </p>
                      <p className={`text-[10px] mt-0.5 font-mono ${
                        isCritico ? 'text-red-400' : isAlta ? 'text-amber-400' : 'text-emerald-400'
                      }`}>
                        {item.subtext}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={item.action}
                    className={`shrink-0 text-[9px] font-mono font-bold px-2.5 py-1 rounded-md border transition-all cursor-pointer uppercase ${
                      isCritico 
                        ? 'bg-[#C0392B]/10 hover:bg-[#C0392B] text-red-400 hover:text-white border-red-900/30' 
                        : isAlta 
                        ? 'bg-[#D4A017]/10 hover:bg-[#D4A017] text-amber-400 hover:text-black border-amber-900/30' 
                        : 'bg-emerald-950/40 hover:bg-emerald-600 text-emerald-400 hover:text-white border-emerald-900/30'
                    }`}
                  >
                    {item.priority}
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* DETAIL MODAL FOR CLICKED TODAY COMMITMENT */}
      {selectedAppointment && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[100] p-4 animate-fade-in">
          <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl w-full max-w-md p-6 shadow-2xl relative">
            <button
              onClick={() => setSelectedAppointment(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            
            <div className="flex items-center space-x-2.5 mb-4">
              <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border uppercase ${
                selectedAppointment.type === 'meet' ? 'bg-blue-950/40 text-blue-400 border-blue-900/30' : 'bg-purple-950/40 text-purple-400 border-purple-900/30'
              }`}>
                {selectedAppointment.type === 'meet' ? '📹 Videoconferência' : '🤝 Presencial'}
              </span>
              <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border uppercase ${
                selectedAppointment.status === 'scheduled'
                  ? 'bg-amber-950/40 text-amber-400 border-amber-900/30'
                  : selectedAppointment.status === 'completed'
                  ? 'bg-emerald-950/40 text-emerald-400 border-emerald-900/30'
                  : 'bg-red-950/40 text-red-400 border-red-900/30'
              }`}>
                {selectedAppointment.status === 'scheduled' ? 'Agendado' : selectedAppointment.status === 'completed' ? 'Realizado' : 'Cancelado'}
              </span>
            </div>

            <h4 className="text-base font-bold text-white font-sans mb-4 leading-snug">
              {selectedAppointment.title}
            </h4>

            <div className="space-y-3.5 text-xs">
              <div className="flex justify-between items-center py-2 border-b border-[#2A2A2A]/40">
                <span className="text-[#7A7A7A] font-mono">Data / Horário:</span>
                <span className="text-white font-mono font-bold">
                  {formatDisplayDate(selectedAppointment.dateTime.split('T')[0])} às {selectedAppointment.dateTime.split('T')[1]?.slice(0, 5) || 'Geral'}
                </span>
              </div>

              {selectedAppointment.locationOrLink && (
                <div className="flex flex-col gap-1 py-2 border-b border-[#2A2A2A]/40">
                  <span className="text-[#7A7A7A] font-mono">Local ou Link:</span>
                  <span className="text-white font-sans break-all font-semibold">
                    {selectedAppointment.locationOrLink}
                  </span>
                </div>
              )}

              {selectedAppointment.linkedComissaoId && (
                <div className="flex justify-between items-center py-2 border-b border-[#2A2A2A]/40">
                  <span className="text-[#7A7A7A] font-mono">Turma vinculada:</span>
                  <span className="text-white font-sans font-semibold">
                    {comissoes.find(c => c.id === selectedAppointment.linkedComissaoId)?.name || selectedAppointment.linkedComissaoId}
                  </span>
                </div>
              )}

              {selectedAppointment.customParticipant && (
                <div className="flex justify-between items-center py-2 border-b border-[#2A2A2A]/40">
                  <span className="text-[#7A7A7A] font-mono">Participante extra:</span>
                  <span className="text-white font-sans font-semibold">
                    {selectedAppointment.customParticipant}
                  </span>
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setSelectedAppointment(null)}
                className="px-4 py-2 bg-[#2A2A2A] hover:bg-[#333] text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
