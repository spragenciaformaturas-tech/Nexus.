import { TimelineEvent } from '../types/timelineTypes';
import { DomainEvent } from '../../../core/events/DomainEvent';
import { eventBus } from '../../../core/events/EventBus';
import { createBaseRecord, generateUUID } from '../../../utils/entityUtils';
import { mapDomainEventToTimeline } from '../utils/timelineFormatters';
import { nexusCloudSync, CLOUD_HYDRATED_EVENT } from '../../../core/supabase/nexusCloudSync';

const STORAGE_KEY = 'ops_v3_timeline_events';

/**
 * Eventos mock iniciais para semear a Timeline de turmas de demonstração
 */
const INITIAL_MOCK_EVENTS: Partial<TimelineEvent>[] = [];
const LEGACY_DEMO_TIMELINE_COMISSOES = new Set(['com_med_uem_2028', 'com_dir_puc_2027']);

/**
 * Servico de gerenciamento e persistencia da Timeline
 */
export class TimelineService {
  private static instance: TimelineService;
  private listeners: Array<() => void> = [];
  private eventBusUnsubscribe?: () => void;

  private constructor() {
    this.seedInitialEventsIfNeeded();
    this.startEventBusListener();
    if (typeof window !== 'undefined') {
      window.addEventListener(CLOUD_HYDRATED_EVENT, this.handleCloudHydrated);
    }
  }

  private handleCloudHydrated = (): void => {
    this.notifyListeners();
  };

  public static getInstance(): TimelineService {
    if (!TimelineService.instance) {
      TimelineService.instance = new TimelineService();
    }
    return TimelineService.instance;
  }

  /**
   * Semeia eventos iniciais de demonstração se o localStorage estiver vazio
   */
  private seedInitialEventsIfNeeded(): void {
    if (typeof window === 'undefined') return;
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
        return;
      }
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) {
        const cleaned = parsed.filter(
          (evt: TimelineEvent) => !LEGACY_DEMO_TIMELINE_COMISSOES.has(evt.comissaoId)
        );
        if (cleaned.length !== parsed.length) {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(cleaned));
        }
      }
    } catch (e) {
      console.warn('[TimelineService] Erro ao inicializar armazenamento local:', e);
    }
  }

  /**
   * Subscreve automaticamente ao EventBus para registrar eventos de domínio na Timeline
   */
  public startEventBusListener(): void {
    if (this.eventBusUnsubscribe) return;

    this.eventBusUnsubscribe = eventBus.subscribe('*', (domainEvent: DomainEvent) => {
      this.recordEventFromDomainEvent(domainEvent);
    });
  }

  /**
   * Notifica componentes reativos registrados
   */
  private notifyListeners(): void {
    this.listeners.forEach(fn => fn());
  }

  /**
   * Registra um listener para atualizações na Timeline
   */
  public subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  /**
   * Retorna todos os eventos armazenados
   */
  public getAllEvents(): TimelineEvent[] {
    if (typeof window === 'undefined') return [];
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      console.error('[TimelineService] Erro ao ler eventos da Timeline:', e);
      return [];
    }
  }

  /**
   * Retorna eventos filtrados por comissaoId (ordenados por dataHora decrescente)
   */
  public getEventsByComissao(comissaoId: string): TimelineEvent[] {
    const all = this.getAllEvents();
    return all
      .filter(e => e.comissaoId === comissaoId && e.registroStatus !== 'excluido')
      .sort((a, b) => new Date(b.dataHora).getTime() - new Date(a.dataHora).getTime());
  }

  /**
   * Salva um novo evento na Timeline
   */
  public saveEvent(eventData: Partial<TimelineEvent> & { comissaoId: string; titulo: string }): TimelineEvent {
    const all = this.getAllEvents();
    
    const newRecord: TimelineEvent = createBaseRecord<TimelineEvent>({
      id: eventData.id || generateUUID(),
      comissaoId: eventData.comissaoId,
      tipoEvento: eventData.tipoEvento || 'MANUAL_EVENT',
      titulo: eventData.titulo,
      descricao: eventData.descricao || '',
      origem: eventData.origem || 'usuario',
      usuario: eventData.usuario || 'Consultor Comercial',
      dataHora: eventData.dataHora || new Date().toISOString(),
      categoria: eventData.categoria || 'atendimento',
      criticidade: eventData.criticidade || 'baixa',
      icone: eventData.icone || 'Activity',
      payload: eventData.payload || {}
    });

    all.push(newRecord);

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
      nexusCloudSync.queueSaveKey(STORAGE_KEY, all);
      this.notifyListeners();
    } catch (e) {
      console.error('[TimelineService] Erro ao salvar evento na Timeline:', e);
    }

    return newRecord;
  }

  /**
   * Converte um DomainEvent em um TimelineEvent e persiste
   */
  public recordEventFromDomainEvent(domainEvent: DomainEvent): TimelineEvent | null {
    const payload = domainEvent.payload || {};
    const comissaoId = payload.comissaoId || payload.linkedComissaoId || payload.id || 'global';

    const mapped = mapDomainEventToTimeline(domainEvent);

    return this.saveEvent({
      comissaoId,
      tipoEvento: domainEvent.type,
      titulo: mapped.titulo,
      descricao: mapped.descricao,
      origem: domainEvent.originModule || 'event_bus',
      usuario: payload.user || payload.responsible || 'Sistema NEXUS',
      dataHora: domainEvent.timestamp || new Date().toISOString(),
      categoria: mapped.categoria,
      criticidade: mapped.criticidade,
      icone: mapped.icone,
      payload: payload
    });
  }

  /**
   * Limpa recursos ao destruir
   */
  public destroy(): void {
    if (this.eventBusUnsubscribe) {
      this.eventBusUnsubscribe();
      this.eventBusUnsubscribe = undefined;
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener(CLOUD_HYDRATED_EVENT, this.handleCloudHydrated);
    }
    this.listeners = [];
  }
}

export const timelineService = TimelineService.getInstance();
