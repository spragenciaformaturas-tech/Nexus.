import { TimelineEvent } from '../types/timelineTypes';
import { DomainEvent } from '../../../core/events/DomainEvent';
import { eventBus } from '../../../core/events/EventBus';
import { createBaseRecord, generateUUID } from '../../../utils/entityUtils';
import { mapDomainEventToTimeline } from '../utils/timelineFormatters';

const STORAGE_KEY = 'ops_v3_timeline_events';

/**
 * Eventos mock iniciais para semear a Timeline de turmas de demonstração
 */
const INITIAL_MOCK_EVENTS: Partial<TimelineEvent>[] = [
  {
    comissaoId: 'com_med_uem_2028',
    tipoEvento: 'COMISSAO_CREATED',
    titulo: 'Turma Prospectada',
    descricao: 'Primeiro registro da turma Medicina UEM 2028 realizado por consultor comercial.',
    origem: 'comercial',
    usuario: 'Carlos Silva',
    dataHora: '2026-03-10T10:00:00.000Z',
    categoria: 'cadastro',
    criticidade: 'baixa',
    icone: 'FolderPlus',
    payload: { course: 'Medicina', university: 'UEM', year: 2028 }
  },
  {
    comissaoId: 'com_med_uem_2028',
    tipoEvento: 'CONTACT_REGISTERED',
    titulo: 'Reunião de Apresentação',
    descricao: 'Apresentação comercial do portfólio realizada com o Presidente da Comissão.',
    origem: 'comercial',
    usuario: 'Carlos Silva',
    dataHora: '2026-04-15T14:30:00.000Z',
    categoria: 'atendimento',
    criticidade: 'media',
    icone: 'PhoneCall',
    payload: { contactName: 'Dr. Lucas (Pres.)', channel: 'Presencial' }
  },
  {
    comissaoId: 'com_med_uem_2028',
    tipoEvento: 'COMISSAO_PHASE_CHANGED',
    titulo: 'Avanço para Negociação',
    descricao: 'Proposta aceita para elaboração de minuta de contrato customizada.',
    origem: 'turmas_workspace',
    usuario: 'Carlos Silva',
    dataHora: '2026-05-02T11:15:00.000Z',
    categoria: 'jornada',
    criticidade: 'alta',
    icone: 'GitCommit',
    payload: { oldPhase: 'prospeccao', newPhase: 'negociacao' }
  },
  {
    comissaoId: 'com_med_uem_2028',
    tipoEvento: 'DESLOCAMENTO_CREATED',
    titulo: 'Visita Técnica Realizada',
    descricao: 'Viagem técnica do consultor a Maringá/PR para reunião presencial.',
    origem: 'deslocamentos',
    usuario: 'Mariana Costa',
    dataHora: '2026-06-18T09:00:00.000Z',
    categoria: 'logistica',
    criticidade: 'media',
    icone: 'Truck',
    payload: { originCity: 'Curitiba', destinationCity: 'Maringá', km: 420 }
  },
  {
    comissaoId: 'com_med_uem_2028',
    tipoEvento: 'DOCUMENT_UPDATED',
    titulo: 'Minuta de Contrato Assinada',
    descricao: 'Assinatura digital efetuada por todos os membros da comissão!',
    origem: 'turmas_workspace',
    usuario: 'Jurídico NEXUS',
    dataHora: '2026-07-20T16:45:00.000Z',
    categoria: 'juridico',
    criticidade: 'critica',
    icone: 'FileText',
    payload: { documentType: 'Contrato Oficial', status: 'signed' }
  },
  {
    comissaoId: 'com_dir_puc_2027',
    tipoEvento: 'COMISSAO_CREATED',
    titulo: 'Turma Cadastrada',
    descricao: 'Cadastro inicial de Direito PUCPR 2027 no sistema.',
    origem: 'comercial',
    usuario: 'Ana Paula',
    dataHora: '2026-02-01T15:00:00.000Z',
    categoria: 'cadastro',
    criticidade: 'baixa',
    icone: 'FolderPlus'
  }
];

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
  }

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
        const seeded: TimelineEvent[] = INITIAL_MOCK_EVENTS.map(evt => 
          createBaseRecord<TimelineEvent>({
            id: generateUUID(),
            comissaoId: evt.comissaoId || 'com_med_uem_2028',
            tipoEvento: evt.tipoEvento || 'COMISSAO_UPDATED',
            titulo: evt.titulo || 'Evento Registrado',
            descricao: evt.descricao || '',
            origem: evt.origem || 'sistema',
            usuario: evt.usuario || 'Sistema NEXUS',
            dataHora: evt.dataHora || new Date().toISOString(),
            categoria: evt.categoria || 'cadastro',
            criticidade: evt.criticidade || 'baixa',
            icone: evt.icone || 'Activity',
            payload: evt.payload || {}
          })
        );
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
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
    this.listeners = [];
  }
}

export const timelineService = TimelineService.getInstance();
