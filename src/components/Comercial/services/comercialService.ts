import { Comissao, Faculdade } from '../types/types';
import { normalizeEntityList, createBaseRecord, updateBaseRecord, generateUUID } from '../../../utils/entityUtils';
import { eventBus } from '../../../core/events/EventBus';
import { DOMAIN_EVENT_TYPES } from '../../../core/events/EventTypes';
import { nexusCloudSync } from '../../../core/supabase/nexusCloudSync';

export const STORAGE_KEYS = {
  COMISSOES: 'ops_v3_comissoes',
  FACULDADES: 'ops_v3_faculdades',
  HIDE_FINANCIAL: 'ops_v3_hide_financial_values',
  ANNUAL_GOAL: 'ops_v3_annual_goal',
  MONTHLY_GOAL: 'ops_v3_monthly_goal'
};

export class ComercialService {
  /**
   * Obtém todas as comissões/turmas comerciais cadastradas.
   */
  static getComissoes(): Comissao[] {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.COMISSOES);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return normalizeEntityList(parsed);
    } catch (e) {
      console.error('Erro ao ler comissões do localStorage:', e);
      return [];
    }
  }

  /**
   * Salva a lista completa de comissões.
   */
  static saveComissoes(comissoes: Comissao[]): void {
    try {
      const normalized = normalizeEntityList(comissoes);
      localStorage.setItem(STORAGE_KEYS.COMISSOES, JSON.stringify(normalized));
      nexusCloudSync.queueSaveKey(STORAGE_KEYS.COMISSOES, normalized);
    } catch (e) {
      console.error('Erro ao salvar comissões no localStorage:', e);
    }
  }

  /**
   * Cria um novo registro de comissão.
   */
  static createComissao(data: Omit<Comissao, 'id'>, user: string = 'AS'): Comissao {
    const newRecord = createBaseRecord(data, user) as Comissao;
    const current = this.getComissoes();
    const updated = [newRecord, ...current];
    this.saveComissoes(updated);

    eventBus.publish({
      id: generateUUID(),
      type: DOMAIN_EVENT_TYPES.COMISSAO_CREATED,
      timestamp: new Date().toISOString(),
      originModule: 'comercial',
      payload: {
        comissaoId: newRecord.id,
        title: 'Comissão Comercial Criada',
        description: `Oportunidade comercial cadastrada: ${newRecord.name}`,
        name: newRecord.name
      }
    });

    return newRecord;
  }

  /**
   * Atualiza uma comissão existente.
   */
  static updateComissao(existing: Comissao, updates: Partial<Comissao>, user: string = 'AS'): Comissao {
    const updated = updateBaseRecord(existing, updates, user) as Comissao;
    const current = this.getComissoes();
    const newComissoes = current.map(c => c.id === updated.id ? updated : c);
    this.saveComissoes(newComissoes);

    // Se houve recalculo ou alteracao de previsao / valores
    if (updates.projectValue !== undefined || updates.commissionPercent !== undefined) {
      eventBus.publish({
        id: generateUUID(),
        type: DOMAIN_EVENT_TYPES.COMMISSION_RECALCULATED,
        timestamp: new Date().toISOString(),
        originModule: 'comercial',
        payload: {
          comissaoId: updated.id,
          title: 'Comissão Recalculada',
          description: `Comissão e valores contratuais da turma "${updated.name}" foram recalculados.`,
          contractValue: updated.projectValue,
          commissionPercentage: updated.commissionPercent
        }
      });
    } else if (updates.negotiationEndDate !== undefined || updates.phase !== undefined) {
      eventBus.publish({
        id: generateUUID(),
        type: DOMAIN_EVENT_TYPES.PREVISAO_CHANGED,
        timestamp: new Date().toISOString(),
        originModule: 'comercial',
        payload: {
          comissaoId: updated.id,
          title: 'Previsão Alterada',
          description: `Previsão de fechamento para a turma "${updated.name}" foi atualizada.`,
          expectedClosingDate: updated.negotiationEndDate
        }
      });
    } else {
      eventBus.publish({
        id: generateUUID(),
        type: DOMAIN_EVENT_TYPES.COMISSAO_UPDATED,
        timestamp: new Date().toISOString(),
        originModule: 'comercial',
        payload: {
          comissaoId: updated.id,
          title: 'Dados Comerciais Atualizados',
          description: `Registro comercial da turma "${updated.name}" foi atualizado.`,
          name: updated.name
        }
      });
    }

    return updated;
  }

  /**
   * Remove/arquiva uma comissão por ID.
   */
  static deleteComissao(id: string): void {
    const current = this.getComissoes();
    const filtered = current.filter(c => c.id !== id);
    this.saveComissoes(filtered);
  }

  /**
   * Obtém a lista de faculdades cadastradas.
   */
  static getFaculdades(): Faculdade[] {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.FACULDADES);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return normalizeEntityList(parsed);
    } catch (e) {
      console.error('Erro ao ler faculdades do localStorage:', e);
      return [];
    }
  }

  /**
   * Salva a lista de faculdades.
   */
  static saveFaculdades(faculdades: Faculdade[]): void {
    try {
      const normalized = normalizeEntityList(faculdades);
      localStorage.setItem(STORAGE_KEYS.FACULDADES, JSON.stringify(normalized));
    } catch (e) {
      console.error('Erro ao salvar faculdades no localStorage:', e);
    }
  }

  /**
   * Retorna se a ocultação de valores financeiros está ativa.
   */
  static getHideFinancialValues(): boolean {
    return localStorage.getItem(STORAGE_KEYS.HIDE_FINANCIAL) === 'true';
  }

  /**
   * Altera a preferência de ocultação de valores financeiros.
   */
  static saveHideFinancialValues(hide: boolean): void {
    localStorage.setItem(STORAGE_KEYS.HIDE_FINANCIAL, String(hide));
    window.dispatchEvent(new Event('ops_financial_values_toggle'));

    eventBus.publish({
      id: generateUUID(),
      type: DOMAIN_EVENT_TYPES.FINANCIAL_VALUES_VISIBILITY_CHANGED,
      timestamp: new Date().toISOString(),
      originModule: 'comercial',
      payload: {
        title: 'Visibilidade Financeira Alterada',
        description: `Exibição de valores financeiros foi ${hide ? 'ocultada' : 'exibida'}.`,
        hide
      }
    });
  }

  /**
   * Obtém as metas comerciais salvas (Anual e Mensal).
   */
  static getGoals(): { annualGoal: number; monthlyGoal: number } {
    const savedAnnual = localStorage.getItem(STORAGE_KEYS.ANNUAL_GOAL);
    const savedMonthly = localStorage.getItem(STORAGE_KEYS.MONTHLY_GOAL);
    return {
      annualGoal: savedAnnual ? Number(savedAnnual) : 0,
      monthlyGoal: savedMonthly ? Number(savedMonthly) : 0
    };
  }

  /**
   * Salva as metas comerciais.
   */
  static saveGoals(annualGoal: number, monthlyGoal: number): void {
    localStorage.setItem(STORAGE_KEYS.ANNUAL_GOAL, annualGoal.toString());
    localStorage.setItem(STORAGE_KEYS.MONTHLY_GOAL, monthlyGoal.toString());
    nexusCloudSync.queueSaveKey(STORAGE_KEYS.ANNUAL_GOAL, annualGoal);
    nexusCloudSync.queueSaveKey(STORAGE_KEYS.MONTHLY_GOAL, monthlyGoal);

    eventBus.publish({
      id: generateUUID(),
      type: DOMAIN_EVENT_TYPES.META_UPDATED,
      timestamp: new Date().toISOString(),
      originModule: 'comercial',
      payload: {
        title: 'Metas Comerciais Atualizadas',
        description: `Metas atualizadas: Anual R$ ${annualGoal.toLocaleString('pt-BR')}, Mensal R$ ${monthlyGoal.toLocaleString('pt-BR')}.`,
        annualGoal,
        monthlyGoal
      }
    });
  }
}
