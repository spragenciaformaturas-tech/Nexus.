import React from 'react';
import { Comissao, Tarefa, Reuniao, Alerta, Documento, CalendarioEvento, PreEvento, AndamentoStatus, AndamentoHistoryEntry } from '../types';
import { 
  CheckSquare, AlertCircle, Calendar, Phone, FileText, 
  CheckSquare as ChecklistIcon, UserCheck, Zap, Sparkles, ArrowRight, MessageSquare, BookOpen, Clock, AlertTriangle,
  Users, GraduationCap, TrendingUp, Star
} from 'lucide-react';
import DashboardPriorities from './DashboardPriorities';
import DashboardCalendar from './DashboardCalendar';
import DashboardResumo from './DashboardResumo';
import DashboardPreEventos from './DashboardPreEventos';
import DashboardInteligencia from './DashboardInteligencia';
import DashboardIndicadoresComerciais from './DashboardIndicadoresComerciais';
import DashboardAgendaResumida from './DashboardAgendaResumida';
import DashboardPrioridadesAlertas from './DashboardPrioridadesAlertas';
import { getTodayStrSaoPaulo } from '../utils/dateUtils';
import { useAuth } from '../core/auth';

interface AcoesIniciativaProps {
  comissoes: Comissao[];
  tarefas: Tarefa[];
  reunioes: Reuniao[];
  alertas: Alerta[];
  eventosAcademicos?: CalendarioEvento[];
  preEventos?: PreEvento[];
  onCompleteTask: (id: string) => void;
  onResolveDocument: (comissaoId: string, docId: string) => void;
  onRegisterContact: (comissaoId: string) => void;
  onCompleteChecklistItem: (comissaoId: string, checklistId: string, itemId: string) => void;
  onNavigateToTab: (tabId: string, arg?: any) => void;
  onResolveAlert: (alertId: string) => void;
  onUpdateComissao: (updated: Comissao) => void;
  onUpdateReuniaoStatus?: (id: string, status: 'scheduled' | 'completed' | 'cancelled') => void;
  onSaveReuniao?: (updated: Reuniao) => void;
  onDeleteReuniao?: (id: string) => void;
}

export default function AcoesIniciativa({
  comissoes,
  tarefas,
  reunioes,
  alertas,
  eventosAcademicos = [],
  preEventos = [],
  onCompleteTask,
  onResolveDocument,
  onRegisterContact,
  onCompleteChecklistItem,
  onNavigateToTab,
  onResolveAlert,
  onUpdateComissao,
  onUpdateReuniaoStatus = () => {},
  onSaveReuniao = () => {},
  onDeleteReuniao = () => {}
}: AcoesIniciativaProps) {
  const { user } = useAuth();
  // Current date in America/Sao_Paulo timezone
  const TODAY_STR = getTodayStrSaoPaulo();
  const [selectedCalendarDate, setSelectedCalendarDate] = React.useState<string>(TODAY_STR);

  // Andamento das Turmas states
  const [selectedAndamentoComissao, setSelectedAndamentoComissao] = React.useState<Comissao | null>(null);
  const [showAndamentoModal, setShowAndamentoModal] = React.useState<boolean>(false);
  const [newAndamentoStatus, setNewAndamentoStatus] = React.useState<AndamentoStatus>('prospeccao');
  const [andamentoResponsible, setAndamentoResponsible] = React.useState<string>(user?.name || '');
  const [andamentoPerdaMotivo, setAndamentoPerdaMotivo] = React.useState<string>('');
  const [andamentoError, setAndamentoError] = React.useState<string>('');
  const [andamentoSearchTerm, setAndamentoSearchTerm] = React.useState<string>('');

  const getComissaoAndamentoStatus = (c: Comissao): AndamentoStatus => {
    if (c.andamentoStatus) return c.andamentoStatus;
    if (c.phase === 'prospeccao') return 'prospeccao';
    if (c.phase === 'negociacao') return 'negociacao';
    if (c.phase === 'contrato' || c.phase === 'arrecadacao' || c.phase === 'pre_evento') return 'assinado';
    return 'prospeccao';
  };

  const getStatusLabelAndStyle = (status: AndamentoStatus) => {
    switch (status) {
      case 'prospeccao':
        return { label: 'Prospecção', badge: 'bg-neutral-800/40 text-neutral-400 border-neutral-700/30' };
      case 'negociacao':
        return { label: 'Negociação', badge: 'bg-amber-950/40 text-amber-400 border-amber-900/30' };
      case 'confirmado':
        return { label: 'Confirmado', badge: 'bg-blue-950/40 text-blue-400 border-blue-900/30' };
      case 'assinado':
        return { label: 'Assinado', badge: 'bg-emerald-950/40 text-emerald-400 border-emerald-900/30' };
      case 'perdido':
        return { label: 'Perdido', badge: 'bg-red-950/40 text-red-400 border-red-900/30' };
      default:
        return { label: status, badge: 'bg-neutral-800/40 text-neutral-400 border-neutral-700/30' };
    }
  };

  const handleOpenAndamentoModal = (comissao: Comissao) => {
    setSelectedAndamentoComissao(comissao);
    const currentStatus = comissao.andamentoStatus || getComissaoAndamentoStatus(comissao);
    setNewAndamentoStatus(currentStatus);
    setAndamentoResponsible(comissao.andamentoResponsible || user?.name || '');
    setAndamentoPerdaMotivo(comissao.andamentoPerdaMotivo || '');
    setAndamentoError('');
    setShowAndamentoModal(true);
  };

  const handleSaveAndamentoStatus = () => {
    if (!selectedAndamentoComissao) return;
    
    if (!andamentoResponsible.trim()) {
      setAndamentoError('Por favor, informe o responsável pela alteração.');
      return;
    }
    
    if (newAndamentoStatus === 'perdido' && !andamentoPerdaMotivo.trim()) {
      setAndamentoError('Por favor, informe o motivo da perda.');
      return;
    }
    
    const currentHistory = selectedAndamentoComissao.andamentoHistory || [];
    const newEntry: AndamentoHistoryEntry = {
      id: `and_hist_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      status: newAndamentoStatus,
      date: TODAY_STR,
      responsible: andamentoResponsible.trim(),
      motivoPerda: newAndamentoStatus === 'perdido' ? andamentoPerdaMotivo.trim() : undefined
    };
    
    const updated: Comissao = {
      ...selectedAndamentoComissao,
      andamentoStatus: newAndamentoStatus,
      andamentoLastUpdate: TODAY_STR,
      andamentoResponsible: andamentoResponsible.trim(),
      andamentoPerdaMotivo: newAndamentoStatus === 'perdido' ? andamentoPerdaMotivo.trim() : undefined,
      andamentoHistory: [newEntry, ...currentHistory]
    };
    
    onUpdateComissao(updated);
    setShowAndamentoModal(false);
    setSelectedAndamentoComissao(null);
  };

  const formatDisplayDate = (dStr: string) => {
    if (!dStr) return '';
    const parts = dStr.split('-');
    if (parts.length !== 3) return dStr;
    const [year, month, day] = parts;
    return `${day}/${month}/${year}`;
  };

  // Helper to sort tasks based on priority (High -> Medium -> Low), then dueDate (ascending)
  const sortTasks = (taskList: Tarefa[]) => {
    return [...taskList].sort((a, b) => {
      const aWeight = a.priority === 'high' ? 3 : a.priority === 'medium' ? 2 : 1;
      const bWeight = b.priority === 'high' ? 3 : b.priority === 'medium' ? 2 : 1;
      if (bWeight !== aWeight) {
        return bWeight - aWeight;
      }
      const aDate = a.dueDate ? new Date(a.dueDate).getTime() : Infinity;
      const bDate = b.dueDate ? new Date(b.dueDate).getTime() : Infinity;
      return aDate - bDate;
    });
  };

  // 1. O que precisa fazer hoje (filtra apenas as pendentes)
  const tarefasHoje = sortTasks(tarefas.filter(t => !t.done && t.dueDate === TODAY_STR));
  
  // 2. Quais tarefas estão atrasadas
  const tarefasAtrasadas = sortTasks(tarefas.filter(t => !t.done && new Date(t.dueDate) < new Date(TODAY_STR)));

  // 3. Quais reuniões acontecerão hoje
  const reunioesHoje = reunioes.filter(r => r.type === 'meet' && r.dateTime.startsWith(TODAY_STR) && r.status === 'scheduled');

  // 4. Quais visitas estão agendadas hoje
  const visitasHoje = reunioes.filter(r => r.type === 'presencial' && r.dateTime.startsWith(TODAY_STR) && r.status === 'scheduled');

  // 5. Quais comissões precisam de contato
  const comissoesPrecisamContato = comissoes.filter(c => {
    const last = new Date(c.lastContactDate);
    const today = new Date(TODAY_STR);
    const diffTime = Math.abs(today.getTime() - last.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const overdueNextContact = new Date(c.nextContactDate) <= new Date(TODAY_STR);
    return diffDays >= c.contactFrequencyDays || overdueNextContact;
  });

  // 6. Eventos que exigem atenção (pre_evento phase with incomplete checklists or active alerts)
  const eventosExigemAtencao = comissoes.filter(c => 
    c.phase === 'pre_evento' && 
    (c.checklists.some(chk => chk.items.some(i => !i.done)) || c.statusAlert === 'red')
  );

  // 7. Quais documentos estão pendentes/enviados e ainda não assinados
  const documentosPendentes = React.useMemo(() => {
    const list: { comissao: Comissao; doc: Documento }[] = [];
    comissoes.forEach(c => {
      c.documents.forEach(doc => {
        if (doc.status === 'pending' || doc.status === 'sent') {
          list.push({ comissao: c, doc });
        }
      });
    });
    return list.sort((a, b) => new Date(a.doc.dueDate).getTime() - new Date(b.doc.dueDate).getTime());
  }, [comissoes]);

  // 8. Checklists incompletos de turmas
  const checklistsIncompletos = React.useMemo(() => {
    const list: { comissao: Comissao; checklist: any }[] = [];
    comissoes.forEach(c => {
      c.checklists.forEach(chk => {
        const hasPending = chk.items.some((i: any) => !i.done);
        if (hasPending) {
          list.push({ comissao: c, checklist: chk });
        }
      });
    });
    return list;
  }, [comissoes]);

  // 9. Oportunidades comerciais que precisam de acompanhamento
  const oportunidadesComerciais = React.useMemo(() => {
    return comissoes.filter(c => c.phase === 'prospeccao' || c.phase === 'negociacao');
  }, [comissoes]);

  // 10. Turmas em alerta crítico ou moderado
  const turmasEmAlerta = React.useMemo(() => {
    return comissoes.filter(c => c.statusAlert === 'red' || c.statusAlert === 'yellow');
  }, [comissoes]);

  // G.O.D. Smart Advices Generator
  const getSmartAdvices = () => {
    const advices: { id: string; title: string; description: string; actionText: string; color: 'rose' | 'amber' | 'emerald'; action: () => void }[] = [];

    if (turmasEmAlerta.length > 0) {
      const redAlert = turmasEmAlerta.find(c => c.statusAlert === 'red');
      if (redAlert) {
        advices.push({
          id: 'adv1',
          title: 'Mitigação de Risco Imediata',
          description: `A turma de ${redAlert.name} está em alerta crítico: "${redAlert.alertReason}". Recomenda-se realizar uma ligação para a comissão hoje.`,
          actionText: 'Registrar Contato Corretivo',
          color: 'rose',
          action: () => onRegisterContact(redAlert.id)
        });
      }
    }

    if (comissoesPrecisamContato.length > 0) {
      const target = comissoesPrecisamContato[0];
      advices.push({
        id: 'adv2',
        title: 'Manutenção de Relacionamento',
        description: `A comissão de ${target.name} não recebe contato há algum tempo. Fortaleça o vínculo antes que surjam atritos de comunicação.`,
        actionText: 'Disparar Mensagem',
        color: 'amber',
        action: () => onRegisterContact(target.id)
      });
    }

    const criticalChecklist = checklistsIncompletos.find(({ comissao }) => comissao.phase === 'pre_evento');
    if (criticalChecklist) {
      const pendingItem = criticalChecklist.checklist.items.find((i: any) => !i.done);
      advices.push({
        id: 'adv3',
        title: 'Controle de Risco: Checklist Crítico',
        description: `O evento de ${criticalChecklist.comissao.name} está na fase de Pré-Evento, mas o item "${pendingItem?.text}" está pendente.`,
        actionText: 'Validar Item de Segurança/Operação',
        color: 'rose',
        action: () => onCompleteChecklistItem(criticalChecklist.comissao.id, criticalChecklist.checklist.id, pendingItem.id)
      });
    }

    eventosAcademicos.forEach(event => {
      if (event.eventType === 'pre_evento') {
        const status = event.preEventoStatus || 'not_started';
        const isNotFinalized = status === 'not_started' || status === 'budgeting' || status === 'pending_approval';
        if (event.deadlineDate && event.deadlineDate <= TODAY_STR && isNotFinalized) {
          const statusLabels: Record<string, string> = {
            not_started: 'Não iniciado',
            budgeting: 'Em orçamento',
            pending_approval: 'Aguardando aprovação da turma'
          };
          advices.push({
            id: `adv-pre-evento-deadline-${event.id}`,
            title: '⚠️ Alerta: Prazo Limite de Pré-Evento Atingido',
            description: `O Pré-Evento "${event.name}" para a faculdade ${event.university} atingiu a data limite (${formatDisplayDate(event.deadlineDate)}) mas permanece com status "${statusLabels[status] || status}". Ação imediata é requerida.`,
            actionText: 'Gerenciar Pré-Eventos',
            color: 'rose',
            action: () => onNavigateToTab('planejamento')
          });
        }
      }
    });

    const getDaysRemaining = (deadlineDateStr: string, todayStr: string = TODAY_STR) => {
      const d1 = new Date(todayStr + 'T12:00:00');
      const d2 = new Date(deadlineDateStr + 'T12:00:00');
      const diffTime = d2.getTime() - d1.getTime();
      return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    };

    preEventos.forEach(pe => {
      const comName = comissoes.find(c => c.id === pe.comissaoId)?.name || pe.comissaoId || 'Turma não identificada';
      const days = getDaysRemaining(pe.deadlineDate, TODAY_STR);
      const isPending = pe.status !== 'confirmado' && pe.status !== 'concluido';
      
      if (days === 7 && isPending) {
        advices.push({
          id: `pe-rem-7-${pe.id}`,
          title: '⚠️ Próximo do prazo (7 dias)',
          description: `A turma de ${comName} tem até ${formatDisplayDate(pe.deadlineDate)} para responder ao pré-evento "${pe.name}".`,
          actionText: 'Ver Detalhes',
          color: 'amber',
          action: () => onNavigateToTab('planejamento', { action: 'editar_pre_evento', id: pe.id })
        });
      } else if (days === 3 && isPending) {
        advices.push({
          id: `pe-rem-3-${pe.id}`,
          title: '⚡ Prazo se aproxima (3 dias)',
          description: `Faltam 3 dias para a turma de ${comName} confirmar as respostas para o pré-evento "${pe.name}".`,
          actionText: 'Cobrar Respostas',
          color: 'amber',
          action: () => onNavigateToTab('planejamento', { action: 'editar_pre_evento', id: pe.id })
        });
      } else if (days === 0 && isPending) {
        advices.push({
          id: `pe-rem-0-${pe.id}`,
          title: '🚨 Prazo vence hoje!',
          description: `Hoje é o prazo final para a turma de ${comName} confirmar as respostas do pré-evento "${pe.name}".`,
          actionText: 'Cobrar Urgente',
          color: 'rose',
          action: () => onNavigateToTab('planejamento', { action: 'editar_pre_evento', id: pe.id })
        });
      } else if (days < 0 && isPending) {
        advices.push({
          id: `pe-rem-vencido-${pe.id}`,
          title: '🚫 Prazo vencido!',
          description: `O prazo para a turma de ${comName} enviar as respostas do pré-evento "${pe.name}" venceu em ${formatDisplayDate(pe.deadlineDate)}.`,
          actionText: 'Gerenciar Atraso',
          color: 'rose',
          action: () => onNavigateToTab('planejamento', { action: 'editar_pre_evento', id: pe.id })
        });
      }
    });

    if (advices.length === 0) {
      advices.push({
        id: 'adv-default',
        title: 'Operação Sob Controle',
        description: 'Tudo flui conforme o planejado. Recomenda-se realizar visitas preventivas de relacionamento comercial e alimentar novas prospecções.',
        actionText: 'Ver Nova Prospecção',
        color: 'emerald',
        action: () => onNavigateToTab('turmas')
      });
    }

    return advices;
  };

  const smartAdvices = getSmartAdvices();

  const upcomingPreEventos = React.useMemo(() => {
    return eventosAcademicos
      .filter(e => e.eventType === 'pre_evento' && e.startDate >= TODAY_STR)
      .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())
      .slice(0, 5);
  }, [eventosAcademicos]);

  return (
    <div className="space-y-6">
      
      {/* 1. INDICADORES COMERCIAIS NO TOPO */}
      <DashboardIndicadoresComerciais
        comissoes={comissoes}
        onNavigateToTab={onNavigateToTab}
      />

      {/* 2. PAINEL DE COMANDO CENTRAL (CALENDÁRIO PRINCIPAL + AGENDA RESUMIDA DO DIA) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 xl:col-span-8">
          <DashboardCalendar
            reunioes={reunioes}
            eventosAcademicos={eventosAcademicos}
            tarefas={tarefas}
            TODAY_STR={TODAY_STR}
            selectedDate={selectedCalendarDate}
            onSelectDate={setSelectedCalendarDate}
          />
        </div>

        <div className="lg:col-span-5 xl:col-span-4">
          <DashboardAgendaResumida
            selectedDate={selectedCalendarDate}
            TODAY_STR={TODAY_STR}
            reunioes={reunioes}
            tarefas={tarefas}
            comissoes={comissoes}
            onCompleteTask={onCompleteTask}
            onRegisterContact={onRegisterContact}
            onNavigateToTab={onNavigateToTab}
            onSelectToday={() => setSelectedCalendarDate(TODAY_STR)}
            onUpdateReuniaoStatus={onUpdateReuniaoStatus}
            onSaveReuniao={onSaveReuniao}
            onDeleteReuniao={onDeleteReuniao}
          />
        </div>
      </div>

      {/* 3. ÁREA DE PRIORIDADES E ALERTAS COM PENDÊNCIAS IMPORTANTES */}
      <DashboardPrioridadesAlertas
        comissoes={comissoes}
        tarefas={tarefas}
        reunioes={reunioes}
        alertas={alertas}
        eventosAcademicos={eventosAcademicos}
        preEventos={preEventos}
        onCompleteTask={onCompleteTask}
        onRegisterContact={onRegisterContact}
        onResolveDocument={onResolveDocument}
        onCompleteChecklistItem={onCompleteChecklistItem}
        onNavigateToTab={onNavigateToTab}
        TODAY_STR={TODAY_STR}
      />



      {/* --- THE NEXUS OPERATIONAL CHECKLIST GRID --- */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center space-x-2">
            <div className="w-1.5 h-4 bg-[#0F4C81] rounded-full" />
            <div>
              <h3 className="text-base font-bold text-white font-display tracking-tight flex items-center gap-2">
                <span>Nexus</span>
                <span className="text-[#C9A227]">•</span>
                <span>Painel de Controle Operacional</span>
              </h3>
              <p className="text-xs text-[#A0A0A0]">Acompanhe as metas e controle de incidentes diários com precisão milimétrica.</p>
            </div>
          </div>
          <span className="font-mono text-[11px] text-[#C9A227] font-bold uppercase bg-[#0B0B0B] px-3 py-1.5 rounded-lg border border-[#0F4C81]/40">
            07 Julho 2026
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          
          {/* 1. Atividades Atrasadas */}
          <div className="bg-[#121212] border border-[#222222] rounded-xl shadow-lg flex flex-col justify-between overflow-hidden" id="card-atrasadas">
            <div className="p-4.5">
              <div className="flex justify-between items-center mb-3.5">
                <div className="flex items-center space-x-2">
                  <div className="p-1.5 bg-rose-500/10 text-rose-400 rounded-lg border border-rose-500/20">
                    <AlertTriangle className="w-4 h-4 stroke-[1.5]" />
                  </div>
                  <h4 className="font-bold text-white text-sm font-sans">Atividades Atrasadas</h4>
                </div>
                <span className="text-[10px] font-mono font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20 px-2.5 py-0.5 rounded-full">
                  {tarefasAtrasadas.length} atrasadas
                </span>
              </div>

              {tarefasAtrasadas.length === 0 ? (
                <p className="text-xs text-emerald-400 font-bold py-6 text-center">✓ Nenhuma atividade atrasada!</p>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {tarefasAtrasadas.map(t => {
                    const comissao = comissoes.find(c => c.id === t.linkedComissaoId);
                    const suffix = comissao ? ` (${comissao.name})` : '';

                    return (
                      <div key={t.id} className="flex items-start justify-between p-2.5 rounded-lg bg-[#0B0B0B] border border-[#222222] gap-2">
                        <div className="flex items-start space-x-2.5 flex-1 min-w-0">
                          <input
                            type="checkbox"
                            id={`chk-overdue-${t.id}`}
                            checked={t.done}
                            onChange={() => onCompleteTask(t.id)}
                            className="mt-0.5 h-3.5 w-3.5 rounded border-[#222222] bg-transparent text-[#C9A227] focus:ring-[#C9A227] cursor-pointer shrink-0"
                          />
                          <div>
                            <span className="text-xs font-bold text-rose-400 font-sans leading-relaxed block">
                              {t.text}{suffix}
                            </span>
                            <span className="text-[9px] text-[#A0A0A0] font-mono block mt-1">Venceu em: {formatDisplayDate(t.dueDate)}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            <div className="bg-[#0B0B0B]/80 border-t border-[#222222] p-3">
              <button 
                onClick={() => onNavigateToTab('planejamento')} 
                className="text-xs text-rose-400 hover:text-white font-bold flex items-center justify-center w-full bg-transparent border border-[#222222] hover:border-rose-500/30 py-1.5 rounded-lg cursor-pointer transition-colors"
              >
                Auditar Todas as Atividades <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </button>
            </div>
          </div>

          {/* 2. Quais comissões precisam de contato */}
          <div className="bg-[#121212] border border-[#222222] rounded-xl shadow-lg flex flex-col justify-between overflow-hidden" id="card-contato">
            <div className="p-4.5">
              <div className="flex justify-between items-center mb-3.5">
                <div className="flex items-center space-x-2">
                  <div className="p-1.5 bg-[#C9A227]/10 text-[#C9A227] rounded-lg border border-[#C9A227]/20">
                    <Phone className="w-4 h-4 stroke-[1.5]" />
                  </div>
                  <h4 className="font-bold text-white text-sm font-sans">Comissões sem Contato</h4>
                </div>
                <span className="text-[10px] font-mono font-bold bg-[#C9A227]/10 text-[#C9A227] border border-[#C9A227]/20 px-2.5 py-0.5 rounded-full">
                  {comissoesPrecisamContato.length} pendentes
                </span>
              </div>

              {comissoesPrecisamContato.length === 0 ? (
                <p className="text-xs text-emerald-400 font-bold py-6 text-center">✓ Relacionamento de todas as comissões em dia!</p>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {comissoesPrecisamContato.map(c => (
                    <div key={c.id} className="p-2.5 bg-[#0B0B0B] border border-[#222222] rounded-lg flex items-center justify-between">
                      <div className="min-w-0 flex-1 pr-2">
                        <h5 
                          onClick={() => onNavigateToTab('turmas', c.id)}
                          className="text-xs font-bold text-white font-sans truncate cursor-pointer hover:text-[#C9A227] transition-colors"
                        >
                          {c.name}
                        </h5>
                        <p className="text-[9px] text-[#A0A0A0] font-mono mt-0.5">Último contato: {formatDisplayDate(c.lastContactDate)}</p>
                        <p className="text-[9px] text-[#C9A227] font-mono mt-0.5">Frequência ideal: {c.contactFrequencyDays} dias</p>
                      </div>
                      <button
                        onClick={() => onRegisterContact(c.id)}
                        className="text-[9px] font-bold bg-[#C9A227] hover:bg-[#B8860B] text-black py-1 px-2.5 rounded cursor-pointer transition-colors shrink-0"
                      >
                        Registrar Contato
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="bg-[#0B0B0B]/80 border-t border-[#222222] p-3">
              <button 
                onClick={() => onNavigateToTab('turmas')} 
                className="text-xs text-[#C9A227] hover:text-[#B8860B] font-bold flex items-center justify-center w-full bg-transparent border border-[#222222] hover:border-[#C9A227]/30 py-1.5 rounded-lg cursor-pointer transition-colors"
              >
                Ver Contatos <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </button>
            </div>
          </div>

          {/* 3. Atenção a Eventos */}
          <div className="bg-[#121212] border border-[#222222] rounded-xl shadow-lg flex flex-col justify-between overflow-hidden" id="card-eventos">
            <div className="p-4.5">
              <div className="flex justify-between items-center mb-3.5">
                <div className="flex items-center space-x-2">
                  <div className="p-1.5 bg-[#0F4C81]/20 text-[#60A5FA] rounded-lg border border-[#0F4C81]/40">
                    <Zap className="w-4 h-4 stroke-[1.5]" />
                  </div>
                  <h4 className="font-bold text-white text-sm font-sans">Atenção a Eventos</h4>
                </div>
                <span className="text-[10px] font-mono font-bold bg-[#0F4C81]/20 text-[#60A5FA] border border-[#0F4C81]/40 px-2.5 py-0.5 rounded-full">
                  {eventosExigemAtencao.length} turmas
                </span>
              </div>

              {eventosExigemAtencao.length === 0 ? (
                <p className="text-xs text-emerald-400 font-bold py-6 text-center">✓ Sem turmas exigindo atenção especial!</p>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {eventosExigemAtencao.map(c => (
                    <div key={c.id} className="p-2.5 bg-[#0B0B0B] border border-[#222222] rounded-lg flex items-center justify-between animate-in fade-in duration-200">
                      <div className="min-w-0 flex-1 pr-2">
                        <h5 
                          onClick={() => onNavigateToTab('turmas', c.id)}
                          className="text-xs font-bold text-white font-sans cursor-pointer hover:text-[#C9A227] transition-colors truncate"
                        >
                          {c.name}
                        </h5>
                        <p className="text-[9px] text-[#A0A0A0] font-mono mt-0.5">Fase: {c.phase === 'pre_evento' ? 'Pré-Evento' : c.phase === 'contrato' ? 'Contrato' : c.phase === 'arrecadacao' ? 'Arrecadação' : c.phase}</p>
                        {c.statusAlert === 'red' && <p className="text-[9px] text-rose-400 font-bold mt-0.5">⚠️ Risco de checklist/alerta</p>}
                      </div>
                      <button
                        onClick={() => onNavigateToTab('turmas', c.id)}
                        className="text-[9px] font-bold bg-[#C9A227] hover:bg-[#B8860B] text-black py-1 px-2.5 rounded cursor-pointer transition-colors shrink-0"
                      >
                        Gerenciar
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="bg-[#0B0B0B]/80 border-t border-[#222222] p-3">
              <button 
                onClick={() => onNavigateToTab('turmas')} 
                className="text-xs text-[#60A5FA] hover:text-white font-bold flex items-center justify-center w-full bg-transparent border border-[#222222] hover:border-[#0F4C81]/40 py-1.5 rounded-lg cursor-pointer transition-colors"
              >
                Gerenciar Lista <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </button>
            </div>
          </div>

          {/* 4. Documentos */}
          <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl shadow-lg flex flex-col justify-between overflow-hidden" id="card-documentos">
            <div className="p-5">
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center space-x-2">
                  <div className="p-1.5 bg-transparent border border-[#2A2A2A] text-white rounded-lg">
                    <FileText className="w-4 h-4 stroke-[1.5]" />
                  </div>
                  <h4 className="font-bold text-white text-sm font-sans">Documentos</h4>
                </div>
                <span className="text-[10px] font-mono font-bold bg-[#2A2A2A] text-[#B8B8B8] border border-[#2A2A2A] px-2.5 py-0.5 rounded-full">
                  {documentosPendentes.length} pendentes
                </span>
              </div>

              {documentosPendentes.length === 0 ? (
                <p className="text-xs text-[#2E8B57] font-bold py-6 text-center">✓ Todos os contratos assinados!</p>
              ) : (
                <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                  {documentosPendentes.map(({ comissao, doc }) => (
                    <div key={doc.id} className="p-3 bg-[#0B0B0B] border border-[#2A2A2A] rounded-lg flex flex-col">
                      <div className="flex items-start justify-between">
                        <div>
                          <h5 className="text-[11px] font-bold text-white leading-tight font-sans">
                            {doc.name === 'Contrato de Parceria Comercial' ? (
                              <>
                                <span 
                                  onClick={() => onNavigateToTab('turmas', comissao.id)}
                                  className="text-[#C9A227] font-bold cursor-pointer hover:underline"
                                >
                                  {comissao.name}
                                </span>
                                <span className="block text-white text-[10px] font-normal mt-0.5">Contrato</span>
                              </>
                            ) : (
                              doc.name
                            )}
                          </h5>
                          {doc.name !== 'Contrato de Parceria Comercial' && (
                            <p 
                              onClick={() => onNavigateToTab('turmas', comissao.id)}
                              className="text-[9px] text-[#7A7A7A] font-mono mt-1 cursor-pointer hover:text-[#C9A227] transition-colors"
                            >
                              {comissao.name}
                            </p>
                          )}
                        </div>
                        <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded border ${
                          doc.status === 'sent' ? 'bg-[#D4A017]/10 border-[#D4A017]/20 text-[#D4A017]' : 'bg-[#C0392B]/10 border-[#C0392B]/20 text-[#C0392B]'
                        }`}>
                          {doc.status === 'sent' ? 'ENVIADO' : 'PENDENTE'}
                        </span>
                      </div>
                      <div className="flex justify-between items-center mt-3 pt-2 border-t border-[#2A2A2A]">
                        <span className="text-[9px] text-[#C0392B] font-mono font-bold">Limite: {doc.dueDate}</span>
                        <button
                          onClick={() => onResolveDocument(comissao.id, doc.id)}
                          className="text-[9px] font-bold bg-[#C9A227] hover:bg-[#B8860B] text-black py-1 px-2.5 rounded cursor-pointer transition-colors"
                        >
                          Assinar
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="bg-[#0B0B0B]/50 border-t border-[#2A2A2A] p-3.5">
              <button 
                onClick={() => onNavigateToTab('turmas')} 
                className="text-xs text-[#B8B8B8] hover:text-white font-bold flex items-center justify-center w-full bg-transparent border border-[#2A2A2A] py-1.5 rounded-lg cursor-pointer transition-colors"
              >
                Repositório Geral <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </button>
            </div>
          </div>

          {/* 5. Checklists incompletos */}
          <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl shadow-lg flex flex-col justify-between overflow-hidden" id="card-checklists">
            <div className="p-5">
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center space-x-2">
                  <div className="p-1.5 bg-[#C9A227]/10 text-[#C9A227] rounded-lg border border-[#C9A227]/20">
                    <ChecklistIcon className="w-4 h-4 stroke-[1.5]" />
                  </div>
                  <h4 className="font-bold text-white text-sm font-sans">Checklists Incompletos</h4>
                </div>
                <span className="text-[10px] font-mono font-bold bg-[#C9A227]/10 text-[#C9A227] border border-[#C9A227]/20 px-2.5 py-0.5 rounded-full">
                  {checklistsIncompletos.length} pendentes
                </span>
              </div>

              {checklistsIncompletos.length === 0 ? (
                <p className="text-xs text-[#2E8B57] font-bold py-6 text-center">✓ Todos os checklists concluídos!</p>
              ) : (
                <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                  {checklistsIncompletos.map(({ comissao, checklist }) => {
                    const doneItems = checklist.items.filter((i: any) => i.done).length;
                    const totalItems = checklist.items.length;
                    const pct = totalItems > 0 ? (doneItems / totalItems) * 100 : 0;
                    const nextPendingItem = checklist.items.find((i: any) => !i.done);

                    return (
                      <div key={checklist.id} className="p-3 bg-[#0B0B0B] border border-[#2A2A2A] rounded-lg flex flex-col">
                        <div className="flex justify-between items-start">
                          <div>
                            <h5 className="text-[11px] font-bold text-white font-sans leading-tight">{checklist.title}</h5>
                            <p 
                              onClick={() => onNavigateToTab('turmas', comissao.id)}
                              className="text-[9px] text-[#7A7A7A] font-mono mt-1 cursor-pointer hover:text-[#C9A227] transition-colors"
                            >
                              {comissao.name}
                            </p>
                          </div>
                          <span className="text-[9px] text-white font-mono font-bold">{doneItems}/{totalItems}</span>
                        </div>
                        
                        <div className="w-full bg-[#2A2A2A] h-1 rounded-full mt-2.5 overflow-hidden">
                          <div className="bg-[#C9A227] h-full transition-all" style={{ width: `${pct}%` }} />
                        </div>

                        {nextPendingItem && (
                          <div className="mt-3 flex justify-between items-center pt-2.5 border-t border-[#2A2A2A]">
                            <span className="text-[10px] text-[#B8B8B8] font-medium truncate max-w-[130px] font-sans">
                              {nextPendingItem.text}
                            </span>
                            <button
                              onClick={() => onCompleteChecklistItem(comissao.id, checklist.id, nextPendingItem.id)}
                              className="text-[9px] font-bold bg-[#C9A227] hover:bg-[#B8860B] text-black py-0.5 px-2.5 rounded cursor-pointer transition-colors"
                            >
                              Baixar
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            <div className="bg-[#0B0B0B]/50 border-t border-[#2A2A2A] p-3.5">
              <button 
                onClick={() => onNavigateToTab('planejamento')} 
                className="text-xs text-[#C9A227] hover:text-[#B8860B] font-bold flex items-center justify-center w-full bg-transparent border border-[#2A2A2A] py-1.5 rounded-lg cursor-pointer transition-colors"
              >
                Configurar Checklists <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </button>
            </div>
          </div>

          {/* 6. Andamento das Turmas */}
          <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl shadow-lg flex flex-col justify-between overflow-hidden" id="card-andamento-turmas">
            <div className="p-5 flex-1 flex flex-col">
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center space-x-2">
                  <div className="p-1.5 bg-[#2E8B57]/10 text-[#2E8B57] rounded-lg border border-[#2E8B57]/20">
                    <CheckSquare className="w-4 h-4 stroke-[1.5] text-[#2E8B57]" />
                  </div>
                  <h4 className="font-bold text-white text-sm font-sans">Andamento das Turmas</h4>
                </div>
                <span className="text-[10px] font-mono font-bold bg-[#2E8B57]/10 text-[#2E8B57] border border-[#2E8B57]/20 px-2.5 py-0.5 rounded-full">
                  {comissoes.length} turmas
                </span>
              </div>

              {/* Search input to easily manage list */}
              {comissoes.length > 0 && (
                <div className="mb-3">
                  <input
                    type="text"
                    placeholder="Buscar turma..."
                    value={andamentoSearchTerm}
                    onChange={(e) => setAndamentoSearchTerm(e.target.value)}
                    className="w-full text-xs bg-[#0B0B0B] border border-[#2A2A2A] rounded-lg px-3 py-1.5 text-white placeholder-[#7A7A7A] focus:outline-none focus:border-[#C9A227] transition-colors font-sans"
                  />
                </div>
              )}

              {comissoes.length === 0 ? (
                <div className="py-8 text-center flex-1 flex flex-col items-center justify-center">
                  <p className="text-xs text-[#7A7A7A] font-sans">Nenhuma turma cadastrada.</p>
                  <button 
                    onClick={() => onNavigateToTab('turmas')}
                    className="mt-2 text-[10px] bg-[#C9A227]/10 text-[#C9A227] border border-[#C9A227]/20 hover:bg-[#C9A227]/20 font-bold px-3 py-1.5 rounded transition-colors cursor-pointer"
                  >
                    Criar Primeira Turma
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1 flex-1">
                  {comissoes
                    .filter(c => c.name.toLowerCase().includes(andamentoSearchTerm.toLowerCase()) || (c.university || '').toLowerCase().includes(andamentoSearchTerm.toLowerCase()))
                    .map(c => {
                      const status = getComissaoAndamentoStatus(c);
                      const statusStyle = getStatusLabelAndStyle(status);
                      return (
                        <div key={c.id} className="p-3 bg-[#0B0B0B] border border-[#2A2A2A] rounded-lg flex flex-col justify-between">
                          <div className="flex justify-between items-start">
                            <div>
                              <h5 
                                onClick={() => onNavigateToTab('turmas', c.id)}
                                className="text-xs font-bold text-white font-sans cursor-pointer hover:text-[#C9A227] transition-colors"
                              >
                                {c.name}
                              </h5>
                              <p className="text-[9px] text-[#7A7A7A] font-sans mt-1">
                                {c.andamentoLastUpdate 
                                  ? `Ult. att: ${formatDisplayDate(c.andamentoLastUpdate)}` 
                                  : 'Não atualizado'}
                                {c.andamentoResponsible && ` por ${c.andamentoResponsible}`}
                              </p>
                              {status === 'perdido' && c.andamentoPerdaMotivo && (
                                <p className="text-[9px] text-red-400 font-sans mt-0.5 line-clamp-1 italic">
                                  Motivo: {c.andamentoPerdaMotivo}
                                </p>
                              )}
                            </div>
                            <span className={`text-[9px] border font-bold font-sans px-2 py-0.5 rounded uppercase ${statusStyle.badge}`}>
                              {statusStyle.label}
                            </span>
                          </div>
                          <div className="flex justify-between items-center mt-3 pt-2 border-t border-[#2A2A2A]/50">
                            <span className="text-[9px] text-[#B8B8B8] font-mono">
                              Histórico: {(c.andamentoHistory || []).length} logs
                            </span>
                            <button
                              onClick={() => handleOpenAndamentoModal(c)}
                              className="text-[10px] font-bold bg-[#C9A227] hover:bg-[#B8860B] text-black py-1 px-3 rounded cursor-pointer transition-colors"
                            >
                              Editar Status
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  {comissoes.filter(c => c.name.toLowerCase().includes(andamentoSearchTerm.toLowerCase()) || (c.university || '').toLowerCase().includes(andamentoSearchTerm.toLowerCase())).length === 0 && (
                    <p className="text-xs text-[#7A7A7A] py-6 font-sans text-center">Nenhuma turma correspondente.</p>
                  )}
                </div>
              )}
            </div>
            <div className="bg-[#0B0B0B]/50 border-t border-[#2A2A2A] p-3.5">
              <button 
                onClick={() => onNavigateToTab('turmas')} 
                className="text-xs text-[#2E8B57] hover:text-white font-bold flex items-center justify-center w-full bg-transparent border border-[#2A2A2A] py-1.5 rounded-lg cursor-pointer transition-colors"
              >
                Gerenciar Painel de Turmas <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </button>
            </div>
          </div>

          {/* 7. Turmas em alerta */}
          <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl shadow-lg flex flex-col justify-between overflow-hidden" id="card-alertas">
            <div className="p-5">
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center space-x-2">
                  <div className="p-1.5 bg-[#C0392B]/10 text-[#C0392B] rounded-lg border border-[#C0392B]/20">
                    <AlertCircle className="w-4 h-4 stroke-[1.5]" />
                  </div>
                  <h4 className="font-bold text-white text-sm font-sans">Turmas em Alerta</h4>
                </div>
                <span className="text-[10px] font-mono font-bold bg-[#C0392B]/10 text-[#C0392B] border border-[#C0392B]/20 px-2.5 py-0.5 rounded-full">
                  {turmasEmAlerta.length} ativas
                </span>
              </div>

              {turmasEmAlerta.length === 0 ? (
                <div className="py-6 text-center">
                  <p className="text-xs text-[#2E8B57] font-bold font-sans">✓ Nenhum alerta no momento.</p>
                </div>
              ) : (
                <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                  {turmasEmAlerta.map(c => (
                    <div key={c.id} className={`p-3 border rounded-lg flex flex-col ${
                      c.statusAlert === 'red' 
                        ? 'bg-[#C0392B]/5 border-[#C0392B]/15 text-rose-200' 
                        : 'bg-[#D4A017]/5 border-[#D4A017]/15 text-amber-200'
                    }`}>
                      <div className="flex justify-between items-center">
                        <h5 
                          onClick={() => onNavigateToTab('turmas', c.id)}
                          className="text-xs font-bold text-white font-sans cursor-pointer hover:text-[#C9A227] transition-colors"
                        >
                          {c.name}
                        </h5>
                        <span className={`w-1.5 h-1.5 rounded-full ${c.statusAlert === 'red' ? 'bg-[#C0392B]' : 'bg-[#D4A017]'}`} />
                      </div>
                      <p className={`text-[10px] mt-2 font-sans ${c.statusAlert === 'red' ? 'text-[#C0392B]/80' : 'text-[#D4A017]/80'}`}>
                        {c.alertReason}
                      </p>
                      
                      <div className="flex justify-end mt-3 pt-2 border-t border-[#2A2A2A]">
                        <button
                          onClick={() => {
                            const alert = alertas.find(a => a.linkedComissaoId === c.id);
                            if (alert) {
                              onResolveAlert(alert.id);
                            } else {
                              onRegisterContact(c.id);
                            }
                          }}
                          className="text-[9px] font-bold bg-[#C9A227] hover:bg-[#B8860B] text-black py-1 px-3 rounded cursor-pointer transition-colors"
                        >
                          Mitigar
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="bg-[#0B0B0B]/50 border-t border-[#2A2A2A] p-3.5">
              <button 
                onClick={() => onNavigateToTab('turmas')} 
                className="text-xs text-[#C0392B] hover:text-[#C0392B]/80 font-bold flex items-center justify-center w-full bg-transparent border border-[#2A2A2A] py-1.5 rounded-lg cursor-pointer transition-colors"
              >
                Auditoria de Risco <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* MODAL: ALTERAR STATUS DE ANDAMENTO */}
      {showAndamentoModal && selectedAndamentoComissao && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 font-sans animate-fadeIn">
          <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            {/* Header */}
            <div className="p-5 border-b border-[#2A2A2A] bg-[#0B0B0B]/50 flex justify-between items-center">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Alterar Status de Andamento</h3>
                <p className="text-[11px] text-[#7A7A7A] mt-0.5">Turma: <span className="text-white font-semibold">{selectedAndamentoComissao.name}</span></p>
              </div>
              <button 
                onClick={() => {
                  setShowAndamentoModal(false);
                  setSelectedAndamentoComissao(null);
                }}
                className="text-[#7A7A7A] hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>

            {/* Content */}
            <div className="p-5 space-y-4 overflow-y-auto flex-1">
              {andamentoError && (
                <div className="p-2.5 bg-red-500/10 border border-red-500/20 rounded-lg text-xs text-red-400">
                  ⚠️ {andamentoError}
                </div>
              )}

              {/* Status Select */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-[#B8B8B8] uppercase tracking-wide">Status</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {(['prospeccao', 'negociacao', 'confirmado', 'assinado', 'perdido'] as AndamentoStatus[]).map((st) => {
                    const info = getStatusLabelAndStyle(st);
                    const isSelected = newAndamentoStatus === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setNewAndamentoStatus(st)}
                        className={`p-2.5 text-xs rounded-xl border text-center font-bold transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                          isSelected
                            ? 'bg-[#C9A227] border-[#C9A227] text-black shadow-lg shadow-[#C9A227]/10'
                            : 'bg-[#0B0B0B] border-[#2A2A2A] text-[#B8B8B8] hover:border-[#7A7A7A]'
                        }`}
                      >
                        <span>{info.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Responsible Operator */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-[#B8B8B8] uppercase tracking-wide">Responsável pela Alteração *</label>
                <input
                  type="text"
                  placeholder="Nome do responsável pela alteração"
                  value={andamentoResponsible}
                  onChange={(e) => setAndamentoResponsible(e.target.value)}
                  className="w-full text-xs bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl px-3.5 py-2.5 text-white placeholder-[#7A7A7A] focus:outline-none focus:border-[#C9A227] transition-colors"
                />
              </div>

              {/* Motivo Perda (Only if status is Perdido) */}
              {newAndamentoStatus === 'perdido' && (
                <div className="space-y-1.5 animate-slideDown">
                  <label className="block text-xs font-bold text-red-400 uppercase tracking-wide">Motivo da perda *</label>
                  <textarea
                    placeholder="Descreva detalhadamente o motivo pelo qual esta oportunidade foi perdida..."
                    value={andamentoPerdaMotivo}
                    onChange={(e) => setAndamentoPerdaMotivo(e.target.value)}
                    rows={3}
                    className="w-full text-xs bg-[#0B0B0B] border border-red-500/30 rounded-xl px-3.5 py-2.5 text-white placeholder-[#7A7A7A] focus:outline-none focus:border-red-500 transition-colors"
                  />
                </div>
              )}

              {/* Histórico das mudanças */}
              <div className="border-t border-[#2A2A2A] pt-4 mt-2">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                  <span>📜</span> Histórico de Mudanças
                </h4>
                {(!selectedAndamentoComissao.andamentoHistory || selectedAndamentoComissao.andamentoHistory.length === 0) ? (
                  <p className="text-[11px] text-[#7A7A7A] italic py-3 text-center">Nenhum registro histórico disponível.</p>
                ) : (
                  <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                    {selectedAndamentoComissao.andamentoHistory.map((hist) => {
                      const style = getStatusLabelAndStyle(hist.status);
                      return (
                        <div key={hist.id} className="p-2.5 bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl flex flex-col gap-1 text-[11px]">
                          <div className="flex justify-between items-center">
                            <span className="font-semibold text-[#B8B8B8]">Resp: {hist.responsible}</span>
                            <span className="text-[10px] text-[#7A7A7A] font-mono">{formatDisplayDate(hist.date)}</span>
                          </div>
                          <div className="flex justify-between items-center mt-0.5">
                            <span className="text-[#7A7A7A]">Status alterado para:</span>
                            <span className={`px-2 py-0.5 text-[9px] font-bold rounded border uppercase ${style.badge}`}>
                              {style.label}
                            </span>
                          </div>
                          {hist.status === 'perdido' && hist.motivoPerda && (
                            <p className="text-[#C0392B] bg-[#C0392B]/5 border border-[#C0392B]/10 p-2 rounded-lg mt-1 italic leading-relaxed text-[10px]">
                              <strong>Motivo:</strong> {hist.motivoPerda}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 bg-[#0B0B0B]/50 border-t border-[#2A2A2A] flex justify-end gap-3 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setShowAndamentoModal(false);
                  setSelectedAndamentoComissao(null);
                }}
                className="text-xs text-[#B8B8B8] hover:text-white px-4 py-2 bg-transparent border border-[#2A2A2A] rounded-xl hover:bg-white/5 transition-all font-semibold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSaveAndamentoStatus}
                className="text-xs text-black bg-[#C9A227] hover:bg-[#B8860B] px-5 py-2 rounded-xl transition-all font-bold cursor-pointer"
              >
                Salvar Status
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
