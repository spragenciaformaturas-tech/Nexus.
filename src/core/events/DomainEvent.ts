/**
 * NEXUS v1.4.1 — Contrato base de Eventos de Domínio (Domain Events)
 */

export interface DomainEvent<T = Record<string, any>> {
  /**
   * Identificador único do evento para auditoria e idempotência.
   */
  id: string;

  /**
   * Tipo do evento de domínio registrado em DomainEventType.
   */
  type: string;

  /**
   * Timestamp em formato ISO 8601 da ocorrência do evento.
   */
  timestamp: string;

  /**
   * Módulo de origem que disparou o evento (ex: 'turmas_workspace', 'deslocamentos', 'comercial').
   */
  originModule: string;

  /**
   * Carga de dados (payload) do evento, fortemente tipada por tipo de evento.
   */
  payload: T;
}
