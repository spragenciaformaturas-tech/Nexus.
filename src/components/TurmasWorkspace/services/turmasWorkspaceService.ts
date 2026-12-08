import { Comissao, Phase, Documento, Checklist, Faculdade } from '../types/types';
import { getTodayStrSaoPaulo } from '../../../utils/dateUtils';
import { createBaseRecord, updateBaseRecord, normalizeEntityList, generateUUID } from '../../../utils/entityUtils';
import { INITIAL_COMISSOES, INITIAL_FACULDADES } from '../../../initialData';
import { eventBus } from '../../../core/events/EventBus';
import { DOMAIN_EVENT_TYPES } from '../../../core/events/EventTypes';

const STORAGE_KEYS = {
  COMISSOES: 'ops_v3_comissoes',
  FACULDADES: 'ops_v3_faculdades'
};

export class TurmasWorkspaceService {
  /**
   * Retrieves all comissoes (turmas) from localStorage with fallback to initial data
   */
  static getComissoes(): Comissao[] {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.COMISSOES);
      if (saved) {
        const parsed = JSON.parse(saved) as Comissao[];
        const sanitized = parsed
          .filter(c => !['com_med_uem', 'com_dir_ufpr', 'com_eng_fag', 'com_adm_int'].includes(c.id))
          .map(c => ({
            ...c,
            courseStartDate: c.courseStartDate ? (c.courseStartDate.includes('-') ? c.courseStartDate.split('-')[0] : c.courseStartDate) : undefined,
            courseEndDate: c.courseEndDate ? (c.courseEndDate.includes('-') ? c.courseEndDate.split('-')[0] : c.courseEndDate) : undefined,
          }));
        return normalizeEntityList<Comissao>(sanitized);
      }
    } catch (e) {
      console.warn('TurmasWorkspaceService: Error reading comissoes from localStorage, using initial data:', e);
    }
    return normalizeEntityList<Comissao>(INITIAL_COMISSOES);
  }

  /**
   * Saves comissoes list to localStorage
   */
  static saveComissoes(comissoes: Comissao[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.COMISSOES, JSON.stringify(comissoes));
    } catch (e) {
      console.error('TurmasWorkspaceService: Error saving comissoes to localStorage:', e);
    }
  }

  /**
   * Creates a new Comissao record wrapped in BaseEntity
   */
  static createComissao(newComissaoData: Omit<Comissao, 'id'>): Comissao {
    const todayStr = getTodayStrSaoPaulo();
    const comissao = createBaseRecord<Comissao>({
      id: generateUUID(),
      ...newComissaoData,
      lastContactDate: newComissaoData.lastContactDate || todayStr,
      nextContactDate: newComissaoData.nextContactDate || todayStr,
      contactFrequencyDays: newComissaoData.contactFrequencyDays || 7,
      statusAlert: newComissaoData.statusAlert || 'green',
      documents: newComissaoData.documents || [],
      checklists: newComissaoData.checklists || [],
      commissionHistory: newComissaoData.commissionHistory || [
        {
          id: `hist_init_${Date.now()}`,
          date: todayStr,
          description: `Turma cadastrada no sistema (${newComissaoData.name}).`
        }
      ]
    });

    eventBus.publish({
      id: generateUUID(),
      type: DOMAIN_EVENT_TYPES.COMISSAO_CREATED,
      timestamp: new Date().toISOString(),
      originModule: 'workspace',
      payload: {
        comissaoId: comissao.id,
        title: 'Turma Criada',
        description: `Nova turma registrada: ${comissao.name}`,
        name: comissao.name,
        course: comissao.course,
        university: comissao.university
      }
    });

    return comissao;
  }

  /**
   * Updates an existing Comissao preserving BaseEntity fields
   */
  static updateComissaoRecord(existing: Comissao, updates: Partial<Comissao>): Comissao {
    const todayStr = getTodayStrSaoPaulo();
    const historyEntry = {
      id: `hist_upd_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      date: todayStr,
      description: `Informações da turma atualizadas.`
    };

    const updated = updateBaseRecord<Comissao>(existing, {
      ...updates,
      commissionHistory: [...(existing.commissionHistory || []), historyEntry]
    });

    eventBus.publish({
      id: generateUUID(),
      type: DOMAIN_EVENT_TYPES.COMISSAO_UPDATED,
      timestamp: new Date().toISOString(),
      originModule: 'workspace',
      payload: {
        comissaoId: updated.id,
        title: 'Turma Atualizada',
        description: `Informações da turma "${updated.name}" foram atualizadas.`,
        name: updated.name
      }
    });

    return updated;
  }

  /**
   * Updates phase for a Comissao and registers history
   */
  static updatePhase(comissao: Comissao, newPhase: Phase, signatureDate?: string): Comissao {
    const todayStr = getTodayStrSaoPaulo();
    const phaseLabels: Record<Phase, string> = {
      prospeccao: 'Prospecção',
      negociacao: 'Negociação',
      confirmado: 'Confirmado',
      contrato: 'Contrato Assinado',
      perdido: 'Perdido',
      arrecadacao: 'Arrecadação',
      pre_evento: 'Pré-Evento',
      concluido: 'Concluído',
      cancelado: 'Cancelado'
    };

    const historyEntry = {
      id: `hist_phase_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      date: todayStr,
      description: `Fase alterada para "${phaseLabels[newPhase]}".`
    };

    const updates: Partial<Comissao> = {
      phase: newPhase,
      signatureDate: signatureDate || comissao.signatureDate,
      commissionHistory: [...(comissao.commissionHistory || []), historyEntry]
    };

    if (newPhase === 'contrato') {
      updates.commissionStatus = 'em_andamento';
    }

    const updated = updateBaseRecord<Comissao>(comissao, updates);

    eventBus.publish({
      id: generateUUID(),
      type: DOMAIN_EVENT_TYPES.COMISSAO_PHASE_CHANGED,
      timestamp: new Date().toISOString(),
      originModule: 'workspace',
      payload: {
        comissaoId: comissao.id,
        title: 'Fase Alterada',
        description: `Fase da turma "${comissao.name}" alterada para "${phaseLabels[newPhase]}".`,
        oldPhase: comissao.phase,
        newPhase: newPhase
      }
    });

    return updated;
  }

  /**
   * Registers a contact today for a Comissao
   */
  static registerContact(comissao: Comissao): Comissao {
    const todayStr = getTodayStrSaoPaulo();
    const freq = comissao.contactFrequencyDays || 7;
    
    // Add frequency days to today
    const [y, m, d] = todayStr.split('-').map(Number);
    const dateObj = new Date(y, m - 1, d);
    dateObj.setDate(dateObj.getDate() + freq);
    const ny = dateObj.getFullYear();
    const nm = String(dateObj.getMonth() + 1).padStart(2, '0');
    const nd = String(dateObj.getDate()).padStart(2, '0');
    const nextDateStr = `${ny}-${nm}-${nd}`;

    const historyEntry = {
      id: `hist_contact_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      date: todayStr,
      description: `Contato registrado pelo consultor. Próximo contato agendado para ${nextDateStr}.`
    };

    const updated = updateBaseRecord<Comissao>(comissao, {
      lastContactDate: todayStr,
      nextContactDate: nextDateStr,
      statusAlert: 'green',
      alertReason: undefined,
      commissionHistory: [...(comissao.commissionHistory || []), historyEntry]
    });

    eventBus.publish({
      id: generateUUID(),
      type: DOMAIN_EVENT_TYPES.CONTACT_REGISTERED,
      timestamp: new Date().toISOString(),
      originModule: 'workspace',
      payload: {
        comissaoId: comissao.id,
        title: 'Contato Registrado',
        description: `Contato registrado com a turma "${comissao.name}". Próximo contato em ${nextDateStr}.`,
        nextContactDate: nextDateStr
      }
    });

    return updated;
  }

  /**
   * Retrieves active Faculdades list
   */
  static getFaculdades(): Faculdade[] {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.FACULDADES);
      if (saved) {
        return normalizeEntityList<Faculdade>(JSON.parse(saved));
      }
    } catch (e) {
      console.warn('TurmasWorkspaceService: Error reading faculdades from localStorage:', e);
    }
    return normalizeEntityList<Faculdade>(INITIAL_FACULDADES);
  }
}
