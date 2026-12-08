import { EventCategory, EventCriticality, TimelineEvent, TimelineGroupedByPeriod } from '../types/timelineTypes';
import { DomainEvent } from '../../../core/events/DomainEvent';
import { DOMAIN_EVENT_TYPES } from '../../../core/events/EventTypes';

/**
 * Formata string ISO ou data para exibição no formato PT-BR (dd/mm/aaaa hh:mm)
 */
export function formatTimelineDateTime(isoStr?: string): string {
  if (!isoStr) return '--/--/---- --:--';
  try {
    const d = new Date(isoStr);
    if (isNaN(d.getTime())) return isoStr;
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    const hours = String(d.getHours()).padStart(2, '0');
    const mins = String(d.getMinutes()).padStart(2, '0');
    return `${day}/${month}/${year} ${hours}:${mins}`;
  } catch (e) {
    return isoStr;
  }
}

/**
 * Retorna rótulo de mês e ano para cabeçalhos de grupo (ex: "Agosto 2026")
 */
export function formatPeriodHeader(isoStr: string): string {
  if (!isoStr) return 'Outros';
  try {
    const d = new Date(isoStr);
    if (isNaN(d.getTime())) return 'Outros';
    const monthNames = [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];
    return `${monthNames[d.getMonth()]} ${d.getFullYear()}`;
  } catch (e) {
    return 'Outros';
  }
}

/**
 * Agrupa eventos em ordem cronológica decrescente por Mês/Ano
 */
export function groupEventsByMonthYear(events: TimelineEvent[]): TimelineGroupedByPeriod[] {
  const groupsMap = new Map<string, TimelineEvent[]>();

  // Ordena eventos decrescente por dataHora
  const sorted = [...events].sort((a, b) => {
    const timeA = new Date(a.dataHora || a.createdAt || 0).getTime();
    const timeB = new Date(b.dataHora || b.createdAt || 0).getTime();
    return timeB - timeA;
  });

  sorted.forEach(evt => {
    const label = formatPeriodHeader(evt.dataHora || evt.createdAt || '');
    if (!groupsMap.has(label)) {
      groupsMap.set(label, []);
    }
    groupsMap.get(label)!.push(evt);
  });

  const result: TimelineGroupedByPeriod[] = [];
  groupsMap.forEach((groupEvents, periodLabel) => {
    result.push({ periodLabel, events: groupEvents });
  });

  return result;
}

/**
 * Retorna classes CSS de cores para categorias de eventos
 */
export function getCategoryBadgeStyle(category: EventCategory): string {
  switch (category) {
    case 'cadastro':
      return 'bg-blue-500/10 text-blue-400 border-blue-500/30';
    case 'jornada':
      return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
    case 'atendimento':
      return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
    case 'juridico':
      return 'bg-purple-500/10 text-purple-400 border-purple-500/30';
    case 'operacional':
      return 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30';
    case 'logistica':
      return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30';
    case 'financeiro':
      return 'bg-[#C9A227]/10 text-[#C9A227] border-[#C9A227]/30';
    case 'automacao':
      return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
    case 'ia_insight':
      return 'bg-fuchsia-500/10 text-fuchsia-400 border-fuchsia-500/30';
    default:
      return 'bg-zinc-500/10 text-zinc-400 border-zinc-500/30';
  }
}

/**
 * Retorna classes CSS de cores para níveis de criticidade
 */
export function getCriticalityBadgeStyle(criticality: EventCriticality): string {
  switch (criticality) {
    case 'critica':
      return 'bg-red-500/20 text-red-400 border-red-500/50 font-bold';
    case 'alta':
      return 'bg-orange-500/20 text-orange-400 border-orange-500/40 font-semibold';
    case 'media':
      return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
    case 'baixa':
    default:
      return 'bg-zinc-800 text-zinc-400 border-zinc-700';
  }
}

/**
 * Mapeia um DomainEvent genérico para os atributos padrão de um TimelineEvent
 */
export function mapDomainEventToTimeline(domainEvent: DomainEvent): {
  titulo: string;
  descricao: string;
  categoria: EventCategory;
  criticidade: EventCriticality;
  icone: string;
} {
  const p = domainEvent.payload || {};

  switch (domainEvent.type) {
    case DOMAIN_EVENT_TYPES.COMISSAO_CREATED:
      return {
        titulo: p.title || 'Turma Cadastrada',
        descricao: p.description || `Nova turma registrada (${p.name || p.course || 'Sem nome'}).`,
        categoria: 'cadastro',
        criticidade: 'media',
        icone: 'FolderPlus'
      };

    case DOMAIN_EVENT_TYPES.COMISSAO_UPDATED:
      return {
        titulo: p.title || 'Turma Atualizada',
        descricao: p.description || `Dados da turma (${p.name || 'Turma'}) foram atualizados.`,
        categoria: 'cadastro',
        criticidade: 'baixa',
        icone: 'FolderPlus'
      };

    case DOMAIN_EVENT_TYPES.COMISSAO_PHASE_CHANGED:
      return {
        titulo: p.title || 'Fase Alterada',
        descricao: p.description || `Fase alterada de ${p.oldPhase || 'anterior'} para ${p.newPhase || 'nova'}.`,
        categoria: 'jornada',
        criticidade: p.newPhase === 'contrato' ? 'critica' : 'alta',
        icone: 'GitCommit'
      };

    case DOMAIN_EVENT_TYPES.CONTACT_REGISTERED:
      return {
        titulo: p.title || 'Contato Registrado',
        descricao: p.description || 'Atendimento / contato comercial registrado com a comissão.',
        categoria: 'atendimento',
        criticidade: 'baixa',
        icone: 'PhoneCall'
      };

    case DOMAIN_EVENT_TYPES.CHECKLIST_UPDATED:
      return {
        titulo: p.title || 'Checklist Atualizado',
        descricao: p.description || 'Item de checklist operacional concluído ou modificado.',
        categoria: 'operacional',
        criticidade: 'baixa',
        icone: 'CheckSquare'
      };

    case DOMAIN_EVENT_TYPES.DOCUMENT_UPDATED:
      return {
        titulo: p.title || 'Status do Documento',
        descricao: p.description || 'Documento contratual ou minuta teve seu status alterado.',
        categoria: 'juridico',
        criticidade: 'alta',
        icone: 'FileText'
      };

    case DOMAIN_EVENT_TYPES.DESLOCAMENTO_CREATED:
    case DOMAIN_EVENT_TYPES.DESLOCAMENTO_UPDATED:
    case DOMAIN_EVENT_TYPES.VISITA_REALIZADA:
      return {
        titulo: p.title || 'Logística de Deslocamento',
        descricao: p.description || 'Viagem técnica ou visita de consultor registrada.',
        categoria: 'logistica',
        criticidade: 'media',
        icone: 'Truck'
      };

    case DOMAIN_EVENT_TYPES.META_UPDATED:
    case DOMAIN_EVENT_TYPES.COMMISSION_RECALCULATED:
    case DOMAIN_EVENT_TYPES.PREVISAO_CHANGED:
    case DOMAIN_EVENT_TYPES.FINANCIAL_STATUS_CHANGED:
    case DOMAIN_EVENT_TYPES.FINANCIAL_VALUES_VISIBILITY_CHANGED:
      return {
        titulo: p.title || 'Atualização Comercial / Financeira',
        descricao: p.description || 'Metas de faturamento, comissão ou previsão ajustadas.',
        categoria: 'financeiro',
        criticidade: 'media',
        icone: 'DollarSign'
      };

    case DOMAIN_EVENT_TYPES.REUNIAO_CREATED:
    case DOMAIN_EVENT_TYPES.REUNIAO_UPDATED:
    case DOMAIN_EVENT_TYPES.REUNIAO_COMPLETED:
      return {
        titulo: p.title || 'Compromisso de Agenda',
        descricao: p.description || 'Reunião ou compromisso agendado/atualizado com a turma.',
        categoria: 'atendimento',
        criticidade: domainEvent.type === DOMAIN_EVENT_TYPES.REUNIAO_COMPLETED ? 'media' : 'baixa',
        icone: 'Calendar'
      };

    case DOMAIN_EVENT_TYPES.TAREFA_CREATED:
    case DOMAIN_EVENT_TYPES.TAREFA_COMPLETED:
    case DOMAIN_EVENT_TYPES.TAREFA_OVERDUE:
      return {
        titulo: p.title || 'Tarefa Operacional',
        descricao: p.description || 'Tarefa registrada ou atualizada na Central de Tarefas.',
        categoria: 'operacional',
        criticidade: domainEvent.type === DOMAIN_EVENT_TYPES.TAREFA_OVERDUE ? 'alta' : 'baixa',
        icone: 'CheckSquare'
      };

    default:
      return {
        titulo: p.title || domainEvent.type,
        descricao: p.description || 'Evento registrado no sistema.',
        categoria: 'automacao',
        criticidade: 'baixa',
        icone: 'Activity'
      };
  }
}
