import { 
  BaseEntity, EntityStatus, Phase, AndamentoStatus, AndamentoHistoryEntry,
  Documento, ChecklistItem, Checklist, BonusRule, CommissionHistoryEntry,
  Comissao, CalendarioEvento, Faculdade, PeriodoJustificativo, CancelamentoInfo
} from '../../../types';

export type { 
  BaseEntity, EntityStatus, Phase, AndamentoStatus, AndamentoHistoryEntry,
  Documento, ChecklistItem, Checklist, BonusRule, CommissionHistoryEntry,
  Comissao, CalendarioEvento, Faculdade, PeriodoJustificativo, CancelamentoInfo
};

// Types for 360° Visão da Turma and Audit Timeline (NEXUS v1.4)
export type TimelineEventType = 
  | 'criacao'
  | 'fase_alterada'
  | 'contato_registrado'
  | 'reuniao_agendada'
  | 'reuniao_concluida'
  | 'checklist_atualizado'
  | 'documento_status'
  | 'contrato_assinado'
  | 'financeiro_alterado'
  | 'deslocamento_vinculado'
  | 'observacao_adicionada';

export interface TimelineEvent extends BaseEntity {
  comissaoId: string;
  eventType: TimelineEventType;
  title: string;
  description: string;
  actor?: string;
  metadata?: Record<string, any>;
  timestamp: string; // ISO String
}

export interface Turma360Metrics {
  totalStudents: number;
  expectedStudents: number;
  membershipPercent: number;
  projectValue: number;
  estimatedCommission: number;
  bonusPercent: number;
  daysInactive: number;
  checklistProgressPercent: number;
  signedDocumentsCount: number;
  totalDocumentsCount: number;
}

export interface TurmaWorkspaceFilters {
  searchTerm: string;
  phaseFilter: string;
  statusFilter: string;
  courseFilter: string;
  universityFilter: string;
  cityFilter: string;
}

export type WorkspaceTab = 'portfolio' | 'jornada';
