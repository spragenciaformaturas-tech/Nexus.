import { DomainEvent } from '../events/DomainEvent';
import { AutomationActionResult, AutomationContext } from './AutomationTypes';

/**
 * NEXUS v1.4.2 — Interface e Estrutura Oficial de Regra de Automação
 */
export interface AutomationRule {
  /**
   * Identificador único da regra de automação.
   */
  id: string;

  /**
   * Nome legível da regra (ex: "Alerta de Inatividade de Turma em Negociação").
   */
  name: string;

  /**
   * Descrição detalhada do propósito comercial ou operacional da regra.
   */
  description: string;

  /**
   * Tipo do evento de domínio que dispara esta regra (ex: 'COMISSAO_PHASE_CHANGED').
   */
  triggerEvent: string;

  /**
   * Função condicional de validação. Se retornar true (ou Promise<true>), a ação será executada.
   */
  condition?: (event: DomainEvent, context?: AutomationContext) => boolean | Promise<boolean>;

  /**
   * Ação assíncrona executada quando o evento dispara e a condição é atendida.
   */
  action: (event: DomainEvent, context?: AutomationContext) => Promise<AutomationActionResult>;

  /**
   * Estado de ativação da regra. Regras inativas são ignoradas pelo engine.
   */
  active: boolean;

  /**
   * Data de criação do registro em formato ISO 8601.
   */
  createdAt?: string;

  /**
   * Data da última atualização da regra.
   */
  updatedAt?: string;

  /**
   * Metadados configuráveis para expansões futuras (ex: parâmetros de IA, horários de disparo).
   */
  metadata?: Record<string, any>;
}
