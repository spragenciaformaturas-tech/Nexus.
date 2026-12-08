import { Comissao, Tarefa, Reuniao, Alerta, Documento } from '../../../types';
import { ViagemDeslocamento } from '../../GestaoDeslocamentos/types';
import { calculateHealthScore } from '../../Central360/utils/healthCalculator';
import { getTodayStrSaoPaulo } from '../../../utils/dateUtils';
import { 
  TodayPriorities, 
  CriticalClassItem, 
  CommercialSummary, 
  OperationalSummary, 
  ExecutiveKpis 
} from '../types/executiveDashboardTypes';

export function calculateTodayPriorities(
  tarefas: Tarefa[] = [],
  reunioes: Reuniao[] = [],
  deslocamentos: ViagemDeslocamento[] = [],
  comissoes: Comissao[] = [],
  todayStr: string = getTodayStrSaoPaulo()
): TodayPriorities {
  const TODAY = new Date(todayStr);

  // 1. Reuniões/Compromissos de hoje (matching todayStr)
  const reunioesHoje = reunioes.filter(r => {
    if (!r.dateTime) return false;
    const datePart = r.dateTime.split('T')[0];
    return datePart === todayStr && (r.status === 'scheduled' || r.status === 'completed');
  }).sort((a, b) => a.dateTime.localeCompare(b.dateTime));

  // 2. Próximos Compromissos (future scheduled appointments)
  const proximasReunioes = reunioes.filter(r => {
    if (!r.dateTime) return false;
    const datePart = r.dateTime.split('T')[0];
    return datePart > todayStr && r.status === 'scheduled';
  }).sort((a, b) => a.dateTime.localeCompare(b.dateTime));

  // 3. Visitas/Deslocamentos de hoje
  const visitasHoje = deslocamentos.filter(v => {
    return v.data === todayStr && (v.statusAprovacao === 'aprovado' || (v as any).statusAprovacao === 'pendente');
  });

  // 4. Tarefas de hoje ou atrasadas
  const tarefasHojeOuAtrasadas = tarefas.filter(t => {
    if (t.done) return false;
    const due = new Date(t.dueDate);
    return t.dueDate === todayStr || due < TODAY;
  }).sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

  // 5. Turmas sem contato
  const turmasSemContato: { comissao: Comissao; diasSemContato: number }[] = [];
  comissoes.forEach(c => {
    if (c.registroStatus === 'excluido' || c.phase === 'perdido') return;
    const lastContact = c.lastContactDate ? new Date(c.lastContactDate) : TODAY;
    const diffDays = Math.ceil(Math.abs(TODAY.getTime() - lastContact.getTime()) / (1000 * 60 * 60 * 24));
    const targetFreq = c.contactFrequencyDays || 7;
    if (diffDays > targetFreq) {
      turmasSemContato.push({ comissao: c, diasSemContato: diffDays });
    }
  });

  turmasSemContato.sort((a, b) => b.diasSemContato - a.diasSemContato);

  const totalPrioridadesCount = reunioesHoje.length + proximasReunioes.length + visitasHoje.length + tarefasHojeOuAtrasadas.length + turmasSemContato.length;

  return {
    reunioesHoje,
    proximasReunioes,
    visitasHoje,
    tarefasHojeOuAtrasadas,
    turmasSemContato,
    totalPrioridadesCount
  };
}

export function calculateCriticalClasses(
  comissoes: Comissao[] = [],
  tarefas: Tarefa[] = [],
  alertas: Alerta[] = [],
  todayStr: string = getTodayStrSaoPaulo()
): CriticalClassItem[] {
  const criticalItems: CriticalClassItem[] = [];
  const TODAY = new Date(todayStr);

  comissoes.forEach(c => {
    if (c.registroStatus === 'excluido' || c.phase === 'perdido') return;

    const cTarefas = tarefas.filter(t => t.linkedComissaoId === c.id);
    const cAlertas = alertas.filter(a => a.linkedComissaoId === c.id);
    const health = calculateHealthScore(c, cTarefas, cAlertas);

    const isAlertRedOrYellow = c.statusAlert === 'red' || c.statusAlert === 'yellow';
    const isHealthCriticalOrAtencao = health.level === 'critico' || health.level === 'atencao';

    if (isAlertRedOrYellow || isHealthCriticalOrAtencao) {
      const tarefasAtrasadasCount = cTarefas.filter(t => !t.done && new Date(t.dueDate) < TODAY).length;

      criticalItems.push({
        comissao: c,
        health,
        reasons: health.reasons,
        tarefasAtrasadasCount,
        alertReason: c.alertReason
      });
    }
  });

  // Sort by health score ascending (most critical first)
  criticalItems.sort((a, b) => a.health.score - b.health.score);

  return criticalItems;
}

export function calculateCommercialSummary(comissoes: Comissao[] = []): CommercialSummary {
  let receitaPrevistaTotal = 0;
  let receitaConfirmadaTotal = 0;
  let comissaoPrevistaTotal = 0;
  let comissaoConfirmadaTotal = 0;
  let comissaoEmRiscoTotal = 0;

  const turmasPorFase: Record<string, number> = {
    prospeccao: 0,
    negociacao: 0,
    confirmado: 0,
    contrato: 0,
    arrecadacao: 0,
    pre_evento: 0,
    perdido: 0
  };

  let totalEmNegociacao = 0;

  comissoes.forEach(c => {
    if (c.registroStatus === 'excluido') return;

    const phase = c.phase || 'prospeccao';
    turmasPorFase[phase] = (turmasPorFase[phase] || 0) + 1;

    const projVal = c.projectValue || 0;
    const commPercent = c.commissionPercent || 10;
    const commVal = (projVal * commPercent) / 100;

    receitaPrevistaTotal += projVal;
    comissaoPrevistaTotal += commVal;

    if (phase === 'contrato' || phase === 'arrecadacao' || phase === 'pre_evento' || phase === 'confirmado') {
      receitaConfirmadaTotal += projVal;
      comissaoConfirmadaTotal += commVal;
    }

    if (c.statusAlert === 'red' || c.statusAlert === 'yellow') {
      comissaoEmRiscoTotal += commVal;
    }

    if (phase === 'prospeccao' || phase === 'negociacao') {
      totalEmNegociacao++;
    }
  });

  const totalAtivas = comissoes.filter(c => c.registroStatus !== 'excluido' && c.phase !== 'perdido').length;
  const totalFechadas = (turmasPorFase.contrato || 0) + (turmasPorFase.arrecadacao || 0) + (turmasPorFase.pre_evento || 0);
  const taxaConversaoEstimada = totalAtivas > 0 ? Math.round((totalFechadas / totalAtivas) * 100) : 0;

  return {
    receitaPrevistaTotal,
    receitaConfirmadaTotal,
    comissaoPrevistaTotal,
    comissaoConfirmadaTotal,
    comissaoEmRiscoTotal,
    turmasPorFase,
    totalTurmasEmNegociacao: totalEmNegociacao,
    taxaConversaoEstimada
  };
}

export function calculateOperationalSummary(
  comissoes: Comissao[] = [],
  tarefas: Tarefa[] = [],
  todayStr: string = getTodayStrSaoPaulo()
): OperationalSummary {
  const TODAY = new Date(todayStr);

  const totalTarefas = tarefas.length;
  const tarefasConcluidas = tarefas.filter(t => t.done).length;
  const tarefasAtrasadas = tarefas.filter(t => !t.done && new Date(t.dueDate) < TODAY).length;

  let totalChecklistItems = 0;
  let completedChecklistItems = 0;
  let totalChecklistsCount = 0;

  const documentosPendentes: Documento[] = [];
  let documentosTotais = 0;
  let documentosAssinados = 0;

  const proximosPreEventos: Comissao[] = [];

  comissoes.forEach(c => {
    if (c.registroStatus === 'excluido') return;

    if (c.phase === 'pre_evento') {
      proximosPreEventos.push(c);
    }

    if (c.checklists) {
      c.checklists.forEach(chk => {
        totalChecklistsCount++;
        if (chk.items) {
          totalChecklistItems += chk.items.length;
          completedChecklistItems += chk.items.filter(i => i.done).length;
        }
      });
    }

    if (c.documents) {
      c.documents.forEach(doc => {
        documentosTotais++;
        if (doc.status === 'signed') {
          documentosAssinados++;
        } else {
          documentosPendentes.push(doc);
        }
      });
    }
  });

  const checklistsConcluidosPercent = totalChecklistItems > 0 
    ? Math.round((completedChecklistItems / totalChecklistItems) * 100) 
    : 0;

  return {
    totalTarefas,
    tarefasConcluidas,
    tarefasAtrasadas,
    totalChecklists: totalChecklistsCount,
    checklistsConcluidosPercent,
    documentosTotais,
    documentosAssinados,
    documentosPendentes,
    proximosPreEventos
  };
}

export function calculateUpcomingTrips(
  deslocamentos: ViagemDeslocamento[] = [],
  todayStr: string = getTodayStrSaoPaulo()
): ViagemDeslocamento[] {
  const TODAY = new Date(todayStr);

  return deslocamentos
    .filter(v => {
      const departure = new Date(v.data);
      return departure >= TODAY;
    })
    .sort((a, b) => new Date(a.data).getTime() - new Date(b.data).getTime());
}

export function calculateExecutiveKPIs(
  comissoes: Comissao[] = [],
  tarefas: Tarefa[] = [],
  reunioes: Reuniao[] = [],
  deslocamentos: ViagemDeslocamento[] = [],
  todayStr: string = getTodayStrSaoPaulo()
): ExecutiveKpis {
  const TODAY = new Date(todayStr);

  const ativas = comissoes.filter(c => c.registroStatus !== 'excluido' && c.phase !== 'perdido');
  const totalTurmasAtivas = ativas.length;

  let sumHealth = 0;
  let countHealth = 0;
  let turmasCriticasCount = 0;
  let receitaConfirmada = 0;
  let comissaoEstimada = 0;

  ativas.forEach(c => {
    const cTarefas = tarefas.filter(t => t.linkedComissaoId === c.id);
    const health = calculateHealthScore(c, cTarefas, []);
    sumHealth += health.score;
    countHealth++;

    if (health.level === 'critico' || c.statusAlert === 'red') {
      turmasCriticasCount++;
    }

    const projVal = c.projectValue || 0;
    const commPercent = c.commissionPercent || 10;
    const commVal = (projVal * commPercent) / 100;

    comissaoEstimada += commVal;

    if (c.phase === 'contrato' || c.phase === 'arrecadacao' || c.phase === 'pre_evento' || c.phase === 'confirmado') {
      receitaConfirmada += projVal;
    }
  });

  const healthScoreMedio = countHealth > 0 ? Math.round(sumHealth / countHealth) : 100;

  // Reuniões hoje
  const reunioesHojeCount = reunioes.filter(r => r.dateTime && r.dateTime.startsWith(todayStr) && r.status === 'scheduled').length;

  // Visitas semana
  const next7Days = new Date(TODAY);
  next7Days.setDate(next7Days.getDate() + 7);

  const visitasSemanaCount = deslocamentos.filter(v => {
    const d = new Date(v.data);
    return d >= TODAY && d <= next7Days;
  }).length;

  // Tarefas Atrasadas
  const tarefasAtrasadasCount = tarefas.filter(t => !t.done && new Date(t.dueDate) < TODAY).length;

  return {
    totalTurmasAtivas,
    healthScoreMedio,
    turmasCriticasCount,
    receitaConfirmada,
    comissaoEstimada,
    visitasSemanaCount,
    reunioesHojeCount,
    tarefasAtrasadasCount
  };
}
