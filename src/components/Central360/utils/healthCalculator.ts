import { Comissao, Tarefa, Alerta } from '../../../types';
import { HealthScoreResult, HealthStatusLevel } from '../types/central360Types';
import { getTodayStrSaoPaulo } from '../../../utils/dateUtils';

/**
 * Calculador de Índice de Saúde 360° (Health Score)
 * Algoritmo transparente que pondera contatos, tarefas, documentos e alertas da turma.
 */
export function calculateHealthScore(
  comissao: Comissao,
  tarefas: Tarefa[] = [],
  alertas: Alerta[] = []
): HealthScoreResult {
  let score = 100;
  const reasons: string[] = [];

  const TODAY = new Date(getTodayStrSaoPaulo());
  const lastContact = comissao.lastContactDate ? new Date(comissao.lastContactDate) : TODAY;
  const diffTime = Math.abs(TODAY.getTime() - lastContact.getTime());
  const diasSemContato = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  // 1. Penalidade por Dias sem Contato vs Frequência Desejada
  const freq = comissao.contactFrequencyDays || 7;
  if (diasSemContato > freq * 2) {
    score -= 30;
    reasons.push(`Sem contato há ${diasSemContato} dias (frequência meta: ${freq} dias)`);
  } else if (diasSemContato > freq) {
    score -= 15;
    reasons.push(`Atraso no contato com a comissão (${diasSemContato} dias)`);
  }

  // 2. Penalidade por Alerta de Status
  if (comissao.statusAlert === 'red') {
    score -= 30;
    reasons.push(`Alerta crítico na comissão: ${comissao.alertReason || 'Intervenção urgente requerida'}`);
  } else if (comissao.statusAlert === 'yellow') {
    score -= 15;
    reasons.push(`Alerta de atenção na comissão: ${comissao.alertReason || 'Pendente de acompanhamento'}`);
  }

  // 3. Penalidade por Tarefas Atrasadas
  const comissaoTarefas = tarefas.filter(t => t.linkedComissaoId === comissao.id);
  const tarefasAtrasadas = comissaoTarefas.filter(t => !t.done && new Date(t.dueDate) < TODAY);
  if (tarefasAtrasadas.length > 0) {
    const penalty = Math.min(25, tarefasAtrasadas.length * 10);
    score -= penalty;
    reasons.push(`${tarefasAtrasadas.length} tarefa(s) operacional(is) atrasada(s)`);
  }

  // 4. Penalidade por Documentos Pendentes em fase de Contrato
  if (comissao.documents && comissao.documents.length > 0) {
    const pendingDocs = comissao.documents.filter(d => d.status === 'pending');
    if (pendingDocs.length > 0) {
      score -= 10;
      reasons.push(`${pendingDocs.length} documento(s) pendente(s) de envio ou assinatura`);
    }
  }

  // 5. Penalidade por Alertas Não Resolvidos da Turma
  const unresolvedAlerts = alertas.filter(a => a.linkedComissaoId === comissao.id && !a.resolved);
  if (unresolvedAlerts.length > 0) {
    score -= Math.min(20, unresolvedAlerts.length * 5);
    reasons.push(`${unresolvedAlerts.length} alerta(s) pendente(s) no sistema`);
  }

  // Bônus por Alta Adesão ou Arrecadação Atingida
  const adesao = comissao.currentMembershipPercent || 0;
  if (adesao >= (comissao.membershipGoal || 70)) {
    score = Math.min(100, score + 10);
  }

  // Normalização entre 0 e 100
  score = Math.max(0, Math.min(100, Math.round(score)));

  let level: HealthStatusLevel = 'otimo';
  let label = 'Excelente';
  let badgeColor = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';

  if (score >= 85) {
    level = 'otimo';
    label = 'Saúde Excelente';
    badgeColor = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
  } else if (score >= 70) {
    level = 'bom';
    label = 'Saúde Boa';
    badgeColor = 'bg-blue-500/10 text-blue-400 border-blue-500/30';
  } else if (score >= 50) {
    level = 'atencao';
    label = 'Requer Atenção';
    badgeColor = 'bg-amber-500/10 text-amber-400 border-amber-500/30';
  } else {
    level = 'critico';
    label = 'Risco Crítico';
    badgeColor = 'bg-rose-500/10 text-rose-400 border-rose-500/30';
  }

  if (reasons.length === 0) {
    reasons.push('Turma com fluxo operacional e comercial perfeitamente em dia');
  }

  return {
    score,
    level,
    label,
    badgeColor,
    reasons
  };
}
