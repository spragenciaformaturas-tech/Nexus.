import { 
  Comissao, Checklist, Documento, PeriodoJustificativo,
  Turma360Metrics, TimelineEvent, TimelineEventType 
} from '../types/types';
import { calculateCommission, DEFAULT_BONUS_RULES } from '../../../utils/commissionCalcs';
import { daysBetween, getTodayStrSaoPaulo, getNegotiationOverlaps } from '../../../utils/dateUtils';
import { createBaseRecord, generateUUID } from '../../../utils/entityUtils';

/**
 * Calculates complete 360° metrics for a specific Turma (Comissao)
 */
export function calculateTurma360Metrics(comissao: Comissao, todayStr = getTodayStrSaoPaulo()): Turma360Metrics {
  const commCalc = calculateCommission(
    comissao.projectValue || 0,
    comissao.commissionPercent || 10,
    comissao.currentMembershipPercent || 0,
    comissao.bonusRules || DEFAULT_BONUS_RULES
  );

  const daysInactive = comissao.lastContactDate ? daysBetween(comissao.lastContactDate, todayStr) : 0;

  // Checklist completion
  let totalItems = 0;
  let doneItems = 0;
  (comissao.checklists || []).forEach((chk: Checklist) => {
    (chk.items || []).forEach(item => {
      totalItems++;
      if (item.done) doneItems++;
    });
  });
  const checklistProgressPercent = totalItems > 0 ? Math.round((doneItems / totalItems) * 100) : 0;

  // Documents
  const totalDocumentsCount = (comissao.documents || []).length;
  const signedDocumentsCount = (comissao.documents || []).filter((d: Documento) => d.status === 'signed').length;

  return {
    totalStudents: comissao.studentCount || 0,
    expectedStudents: comissao.totalStudentsExpected || 0,
    membershipPercent: comissao.currentMembershipPercent || 0,
    projectValue: comissao.projectValue || 0,
    estimatedCommission: commCalc.totalCommission,
    bonusPercent: commCalc.bonusPercent,
    daysInactive,
    checklistProgressPercent,
    signedDocumentsCount,
    totalDocumentsCount
  };
}

/**
 * Calculates portfolio-wide summary metrics for all active comissoes
 */
export function calculatePortfolioSummary(comissoes: Comissao[]) {
  const activeComissoes = comissoes.filter(c => c.registroStatus !== 'excluido');
  
  const totalTurmas = activeComissoes.length;
  const turmasAssinadas = activeComissoes.filter(c => c.phase === 'contrato').length;
  const turmasNegociacao = activeComissoes.filter(c => c.phase === 'negociacao').length;
  const turmasConfirmadas = activeComissoes.filter(c => c.phase === 'confirmado').length;
  const turmasProspeccao = activeComissoes.filter(c => c.phase === 'prospeccao').length;
  const turmasPerdidas = activeComissoes.filter(c => c.phase === 'perdido').length;

  const totalValorProjetado = activeComissoes.reduce((acc, c) => acc + (c.projectValue || 0), 0);
  const totalValorAssinado = activeComissoes
    .filter(c => c.phase === 'contrato')
    .reduce((acc, c) => acc + (c.projectValue || 0), 0);

  const totalFormandosEsperados = activeComissoes.reduce((acc, c) => acc + (c.totalStudentsExpected || 0), 0);
  const totalFormandosAderidos = activeComissoes.reduce((acc, c) => acc + (c.studentCount || 0), 0);

  return {
    totalTurmas,
    turmasAssinadas,
    turmasNegociacao,
    turmasConfirmadas,
    turmasProspeccao,
    turmasPerdidas,
    totalValorProjetado,
    totalValorAssinado,
    totalFormandosEsperados,
    totalFormandosAderidos,
    taxaConversaoGeral: totalTurmas > 0 ? ((turmasAssinadas / totalTurmas) * 100).toFixed(1) : '0'
  };
}

/**
 * Helper to generate audit timeline event for a Turma (BaseEntity compliance)
 */
export function createTurmaTimelineEvent(
  comissaoId: string,
  eventType: TimelineEventType,
  title: string,
  description: string,
  actor = 'Sistema',
  metadata?: Record<string, any>
): TimelineEvent {
  const nowISO = new Date().toISOString();
  return createBaseRecord<TimelineEvent>({
    id: generateUUID(),
    comissaoId,
    eventType,
    title,
    description,
    actor,
    metadata,
    timestamp: nowISO,
    responsavel: actor,
    registroStatus: 'ativo'
  });
}

/**
 * Checks for negotiation overlaps with academic blackout periods
 */
export function checkAcademicOverlaps(
  comissao: Comissao, 
  periodosJustificativos: PeriodoJustificativo[] = []
) {
  if (!comissao.negotiationStartDate || !comissao.negotiationEndDate) return [];
  return getNegotiationOverlaps(
    comissao.negotiationStartDate,
    comissao.negotiationEndDate,
    periodosJustificativos
  );
}

import { getStoredFinancialPrivacy } from '../../../core/privacy/useFinancialPrivacy';

/**
 * Helper to format currency
 */
export function renderMoney(val: number, decimals = 0): string {
  if (getStoredFinancialPrivacy()) return 'R$ ••••••';
  if (isNaN(val) || val === null || val === undefined) return 'R$ 0';
  return val.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: decimals,
    minimumFractionDigits: decimals
  });
}
