import { DomainEvent } from '../events/DomainEvent';
import { EventBus } from '../events/EventBus';
import { AutomationRule } from './AutomationRule';
import { AutomationActionResult, AutomationContext } from './AutomationTypes';

/**
 * NEXUS v1.4.2 — Motor Central de Automações (Automation Engine)
 * 
 * Responsável por escutar eventos do EventBus, avaliar regras registradas
 * e disparar ações automáticas de forma totalmente desacoplada.
 */
export class AutomationEngine {
  private static instance: AutomationEngine;
  private rules: Map<string, AutomationRule> = new Map();
  private eventSubscriptions: Array<() => void> = [];
  private isRunning: boolean = false;

  private constructor() {}

  /**
   * Obtém a instância Singleton do AutomationEngine.
   */
  public static getInstance(): AutomationEngine {
    if (!AutomationEngine.instance) {
      AutomationEngine.instance = new AutomationEngine();
    }
    return AutomationEngine.instance;
  }

  /**
   * Registra uma nova regra de automação no motor.
   */
  public registerRule(rule: AutomationRule): void {
    this.rules.set(rule.id, rule);
  }

  /**
   * Remove uma regra previamente cadastrada.
   */
  public unregisterRule(ruleId: string): void {
    this.rules.delete(ruleId);
  }

  /**
   * Alterna o estado de ativação de uma regra.
   */
  public toggleRule(ruleId: string, active: boolean): void {
    const rule = this.rules.get(ruleId);
    if (rule) {
      rule.active = active;
      rule.updatedAt = new Date().toISOString();
    }
  }

  /**
   * Retorna a lista completa de regras cadastradas.
   */
  public getRules(): AutomationRule[] {
    return Array.from(this.rules.values());
  }

  /**
   * Retorna apenas as regras ativas no momento.
   */
  public getActiveRules(): AutomationRule[] {
    return this.getRules().filter(r => r.active);
  }

  /**
   * Inicializa a escuta de eventos através do EventBus informado.
   */
  public init(eventBus: EventBus): void {
    if (this.isRunning) return;

    const unsubscribe = eventBus.subscribe('*', (event: DomainEvent) => {
      this.processEvent(event);
    });
    this.eventSubscriptions.push(unsubscribe);
    this.isRunning = true;
  }

  /**
   * Interrompe a escuta e limpa subscrições ativas.
   */
  public stop(): void {
    this.eventSubscriptions.forEach(unsubscribe => unsubscribe());
    this.eventSubscriptions = [];
    this.isRunning = false;
  }

  /**
   * Processa um evento de domínio contra todas as regras cadastradas.
   */
  public async processEvent(event: DomainEvent): Promise<AutomationActionResult[]> {
    const results: AutomationActionResult[] = [];
    const matchingRules = this.getActiveRules().filter(
      rule => rule.triggerEvent === event.type || rule.triggerEvent === '*'
    );

    const context: AutomationContext = {
      executionId: `exec_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      triggeredAt: new Date().toISOString(),
      actor: event.originModule
    };

    for (const rule of matchingRules) {
      try {
        let shouldExecute = true;
        if (rule.condition) {
          shouldExecute = await rule.condition(event, context);
        }

        if (shouldExecute) {
          const result = await rule.action(event, context);
          results.push(result);
        }
      } catch (error: any) {
        console.error(`[AutomationEngine] Erro ao executar regra "${rule.name}" (${rule.id}):`, error);
        results.push({
          success: false,
          ruleId: rule.id,
          eventId: event.id,
          executedAt: new Date().toISOString(),
          actionType: 'ERRO_EXECUCAO',
          error: error?.message || String(error)
        });
      }
    }

    return results;
  }
}

import { eventBus } from '../events/EventBus';

// Instância padrão do Singleton para exportação conveniente
export const automationEngine = AutomationEngine.getInstance();
automationEngine.init(eventBus);
