import { DomainEvent } from './DomainEvent';

export type EventHandler<T = any> = (event: DomainEvent<T>) => void | Promise<void>;

/**
 * NEXUS v1.4.1 — EventBus Central de Eventos de Domínio
 * 
 * Barramento centralizado para publicação e subscrição de eventos assíncronos e desacoplados.
 * Implementa padrão Pub/Sub sem nenhuma dependência de biblioteca externa.
 */
export class EventBus {
  private static instance: EventBus;
  private handlers: Map<string, Set<EventHandler>> = new Map();

  private constructor() {}

  /**
   * Obtém a instância única (Singleton) do EventBus.
   */
  public static getInstance(): EventBus {
    if (!EventBus.instance) {
      EventBus.instance = new EventBus();
    }
    return EventBus.instance;
  }

  /**
   * Inscreve um manipulador (handler) para escutar eventos de um determinado tipo.
   * Retorna uma função de cancelamento de inscrição (unsubscribe).
   */
  public subscribe<T = any>(type: string, handler: EventHandler<T>): () => void {
    if (!this.handlers.has(type)) {
      this.handlers.set(type, new Set());
    }
    this.handlers.get(type)!.add(handler as EventHandler);

    return () => {
      this.unsubscribe(type, handler);
    };
  }

  /**
   * Remove um manipulador cadastrado previamente.
   */
  public unsubscribe<T = any>(type: string, handler: EventHandler<T>): void {
    const typeHandlers = this.handlers.get(type);
    if (typeHandlers) {
      typeHandlers.delete(handler as EventHandler);
      if (typeHandlers.size === 0) {
        this.handlers.delete(type);
      }
    }
  }

  /**
   * Publica um evento de domínio para todos os inscritos cadastrados.
   */
  public publish<T = any>(event: DomainEvent<T>): void {
    const typeHandlers = this.handlers.get(event.type);
    const wildcardHandlers = this.handlers.get('*');

    const allHandlers = new Set<EventHandler>([
      ...(typeHandlers ? Array.from(typeHandlers) : []),
      ...(wildcardHandlers ? Array.from(wildcardHandlers) : [])
    ]);

    if (allHandlers.size > 0) {
      allHandlers.forEach(handler => {
        try {
          handler(event);
        } catch (error) {
          console.error(`[EventBus] Erro ao processar evento ${event.type} (ID: ${event.id}):`, error);
        }
      });
    }
  }

  /**
   * Limpa todas as inscrições cadastradas. Útil para testes ou redefinição da aplicação.
   */
  public clearAllHandlers(): void {
    this.handlers.clear();
  }
}

// Instância padrão do Singleton para exportação conveniente
export const eventBus = EventBus.getInstance();
