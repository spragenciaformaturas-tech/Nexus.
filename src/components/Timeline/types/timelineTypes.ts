import { BaseEntity } from '../../../types';
import { DomainEvent } from '../../../core/events/DomainEvent';

/**
 * NEXUS v1.6.1 — Categorias oficiais de eventos da Timeline
 */
export type EventCategory = 
  | 'cadastro'
  | 'jornada'
  | 'atendimento'
  | 'juridico'
  | 'operacional'
  | 'logistica'
  | 'financeiro'
  | 'automacao'
  | 'ia_insight';

/**
 * Níveis de criticidade operacional ou comercial
 */
export type EventCriticality = 'baixa' | 'media' | 'alta' | 'critica';

/**
 * Interface oficial da entidade TimelineEvent (estende BaseEntity)
 */
export interface TimelineEvent extends BaseEntity {
  id: string;                         // UUID v4 do evento
  comissaoId: string;                 // ID da turma associada
  tipoEvento: string;                 // Tipo do evento de domínio (ex: COMISSAO_PHASE_CHANGED)
  titulo: string;                     // Título curto para exibição no card
  descricao: string;                  // Detalhamento do evento
  origem: string;                     // Módulo de origem (ex: 'turmas_workspace', 'comercial')
  usuario: string;                    // Nome ou ID do usuário / autor do evento
  dataHora: string;                   // ISO 8601 string
  icone?: string;                     // Nome do ícone Lucide
  categoria: EventCategory;           // Categoria funcional
  criticidade: EventCriticality;      // Nível de criticidade
  payload?: Record<string, any>;      // Dados adicionais para auditoria
}

/**
 * Filtros de busca e visualização da Timeline
 */
export interface TimelineFilters {
  searchTerm: string;
  categoria: string;
  criticidade: string;
  origem: string;
  startDate?: string;
  endDate?: string;
}

/**
 * Estrutura de agrupamento por período (Mês/Ano)
 */
export interface TimelineGroupedByPeriod {
  periodLabel: string;
  events: TimelineEvent[];
}

/**
 * Indicadores sumarizados da Timeline de uma Turma
 */
export interface TimelineSummary {
  totalEvents: number;
  criticalEventsCount: number;
  lastEventDate?: string;
  categoriesCount: Record<EventCategory, number>;
}
