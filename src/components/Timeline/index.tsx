import { TimelineContainer } from './components/TimelineContainer';

export default TimelineContainer;
export { TimelineContainer, TimelineContainer as Timeline };

// Re-exportação de Hooks e Serviços
export { useTimeline } from './hooks/useTimeline';
export { timelineService, TimelineService } from './services/timelineService';

// Re-exportação de Tipos e Contratos
export type {
  EventCategory,
  EventCriticality,
  TimelineEvent,
  TimelineFilters,
  TimelineGroupedByPeriod,
  TimelineSummary
} from './types/timelineTypes';

// Re-exportação de Utilitários e Formatadores
export {
  formatTimelineDateTime,
  formatPeriodHeader,
  groupEventsByMonthYear,
  getCategoryBadgeStyle,
  getCriticalityBadgeStyle,
  mapDomainEventToTimeline
} from './utils/timelineFormatters';

// Re-exportação de Sub-componentes
export { TimelineCard } from './components/TimelineCard';
export { TimelineFilterBar } from './components/TimelineFilterBar';
