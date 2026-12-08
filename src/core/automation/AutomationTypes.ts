import { DomainEvent } from '../events/DomainEvent';

/**
 * NEXUS v1.4.2 — Tipos Oficiais de Ações de Automação
 */
export const AUTOMATION_ACTION_TYPES = {
  LEMBRETE_AUTOMATICO: 'LEMBRETE_AUTOMATICO',
  ATUALIZACAO_INDICADORES: 'ATUALIZACAO_INDICADORES',
  GERACAO_TAREFA: 'GERACAO_TAREFA',
  ATUALIZACAO_AGENDA: 'ATUALIZACAO_AGENDA',
  DISPARO_WHATSAPP: 'DISPARO_WHATSAPP',
  DISPARO_EMAIL: 'DISPARO_EMAIL',
  NOTIFICACAO_INTERNA: 'NOTIFICACAO_INTERNA',
  SINCRONIZACAO_MODULOS: 'SINCRONIZACAO_MODULOS',
  AUTOMACAO_OPERACIONAL: 'AUTOMACAO_OPERACIONAL',
  AGENTE_IA_EXECUCAO: 'AGENTE_IA_EXECUCAO',
} as const;

export type AutomationActionType = typeof AUTOMATION_ACTION_TYPES[keyof typeof AUTOMATION_ACTION_TYPES];

/**
 * Resultado da execução de uma ação de automação.
 */
export interface AutomationActionResult {
  success: boolean;
  ruleId: string;
  eventId: string;
  executedAt: string;
  actionType: AutomationActionType | string;
  output?: Record<string, any>;
  error?: string;
}

/**
 * Contexto de execução fornecido para as regras de automação.
 */
export interface AutomationContext {
  executionId: string;
  triggeredAt: string;
  actor?: string;
  environment?: 'browser' | 'cloud' | 'worker';
  extraData?: Record<string, any>;
}
