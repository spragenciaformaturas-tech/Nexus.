import { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  TimelineEvent, 
  TimelineFilters, 
  TimelineGroupedByPeriod, 
  TimelineSummary, 
  EventCategory 
} from '../types/timelineTypes';
import { timelineService } from '../services/timelineService';
import { groupEventsByMonthYear } from '../utils/timelineFormatters';

const DEFAULT_FILTERS: TimelineFilters = {
  searchTerm: '',
  categoria: '',
  criticidade: '',
  origem: ''
};

export function useTimeline(comissaoId?: string, initialFilters?: Partial<TimelineFilters>) {
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [filters, setFilters] = useState<TimelineFilters>({
    ...DEFAULT_FILTERS,
    ...initialFilters
  });
  const [loading, setLoading] = useState<boolean>(true);

  // Recarrega eventos do serviço
  const loadEvents = useCallback(() => {
    setLoading(true);
    try {
      const data = comissaoId 
        ? timelineService.getEventsByComissao(comissaoId)
        : timelineService.getAllEvents();
      setEvents(data);
    } catch (err) {
      console.error('[useTimeline] Erro ao carregar eventos:', err);
    } finally {
      setLoading(false);
    }
  }, [comissaoId]);

  // Efeito de carregamento e subscrição reativa
  useEffect(() => {
    loadEvents();
    const unsubscribe = timelineService.subscribe(() => {
      loadEvents();
    });
    return () => {
      unsubscribe();
    };
  }, [loadEvents]);

  // Atualiza um campo de filtro
  const updateFilter = useCallback((key: keyof TimelineFilters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  }, []);

  // Reseta todos os filtros
  const clearFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  // Adiciona evento manualmente
  const addTimelineEvent = useCallback((
    eventData: Partial<TimelineEvent> & { comissaoId: string; titulo: string }
  ) => {
    return timelineService.saveEvent(eventData);
  }, []);

  // Eventos filtrados
  const filteredEvents = useMemo(() => {
    return events.filter(evt => {
      // Busca por termo
      if (filters.searchTerm) {
        const term = filters.searchTerm.toLowerCase();
        const matchesTitle = evt.titulo.toLowerCase().includes(term);
        const matchesDesc = evt.descricao.toLowerCase().includes(term);
        const matchesUser = evt.usuario.toLowerCase().includes(term);
        if (!matchesTitle && !matchesDesc && !matchesUser) return false;
      }

      // Categoria
      if (filters.categoria && evt.categoria !== filters.categoria) {
        return false;
      }

      // Criticidade
      if (filters.criticidade && evt.criticidade !== filters.criticidade) {
        return false;
      }

      // Origem
      if (filters.origem && evt.origem !== filters.origem) {
        return false;
      }

      return true;
    });
  }, [events, filters]);

  // Eventos agrupados por período (Mês/Ano)
  const groupedEvents: TimelineGroupedByPeriod[] = useMemo(() => {
    return groupEventsByMonthYear(filteredEvents);
  }, [filteredEvents]);

  // Resumo de métricas
  const summary: TimelineSummary = useMemo(() => {
    const categoriesCount: Record<EventCategory, number> = {
      cadastro: 0,
      jornada: 0,
      atendimento: 0,
      juridico: 0,
      operacional: 0,
      logistica: 0,
      financeiro: 0,
      automacao: 0,
      ia_insight: 0
    };

    let criticalEventsCount = 0;

    events.forEach(evt => {
      if (evt.categoria in categoriesCount) {
        categoriesCount[evt.categoria]++;
      }
      if (evt.criticidade === 'critica' || evt.criticidade === 'alta') {
        criticalEventsCount++;
      }
    });

    return {
      totalEvents: events.length,
      criticalEventsCount,
      lastEventDate: events[0]?.dataHora,
      categoriesCount
    };
  }, [events]);

  return {
    events,
    filteredEvents,
    groupedEvents,
    filters,
    summary,
    loading,
    updateFilter,
    clearFilters,
    addTimelineEvent,
    refresh: loadEvents
  };
}
