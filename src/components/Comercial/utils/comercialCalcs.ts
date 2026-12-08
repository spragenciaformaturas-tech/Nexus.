import { 
  Comissao, 
  FunnelStage, 
  RankingItem, 
  CommissionProjectionSummary, 
  TurmaCommissionBreakdown, 
  CommercialAlerts,
  TopKPIs 
} from '../types/types';
import { calculateCommission, DEFAULT_BONUS_RULES } from '../../../utils/commissionCalcs';
import { daysBetween } from '../../../utils/dateUtils';

/**
 * 1. CÁLCULO DOS INDICADORES GERAIS (TOP KPIs)
 */
export function calculateTopKPIs(
  comissoes: Comissao[], 
  todayStr: string,
  annualGoal: number,
  monthlyGoal: number
): TopKPIs {
  const totalTurmas = comissoes.length;

  // Closed Contracts (Ativos formalizados)
  const closedContractsList = comissoes.filter(
    c => c.phase === 'contrato' || c.phase === 'arrecadacao' || c.phase === 'pre_evento' || c.phase === 'concluido'
  );
  const totalClosedValue = closedContractsList.reduce((sum, c) => sum + (c.projectValue || 0), 0);
  const closedCount = closedContractsList.length;

  // Cancelled Contracts
  const cancelledContractsList = comissoes.filter(c => c.phase === 'cancelado');
  const totalCanceladoValor = cancelledContractsList.reduce(
    (sum, c) => sum + (c.cancelamentoInfo?.valorContratoCancelado ?? c.projectValue ?? 0), 
    0
  );
  const totalTurmasCanceladas = cancelledContractsList.length;

  // Fechado Histórico (Originalmente Fechado: Ativos Fechados + Cancelados)
  const totalFechadoHistorico = totalClosedValue + totalCanceladoValor;
  const totalTurmasFechadasHistorico = closedCount + totalTurmasCanceladas;

  // Fechado Líquido (Fórmula: Fechado Líquido = Fechado - Cancelado)
  const fechadoLiquidoValor = totalFechadoHistorico - totalCanceladoValor;
  const turmasAtivasValidas = totalTurmasFechadasHistorico - totalTurmasCanceladas;

  // Active Negotiations
  const negotiatingList = comissoes.filter(
    c => c.phase === 'negociacao' || c.phase === 'prospeccao' || c.phase === 'confirmado'
  );
  const totalNegotiatingValue = negotiatingList.reduce((sum, c) => sum + (c.projectValue || 0), 0);
  const openNegotiationsCount = negotiatingList.length;

  // Lost Contracts
  const lostList = comissoes.filter(c => c.phase === 'perdido');
  const lostCount = lostList.length;

  // Conversion Rate (%)
  const totalProcessed = totalTurmasFechadasHistorico + lostCount + openNegotiationsCount;
  const conversionRate = totalProcessed > 0 
    ? Math.round((totalTurmasFechadasHistorico / totalProcessed) * 100) 
    : 0;

  // Average Ticket (R$)
  const averageTicket = turmasAtivasValidas > 0 
    ? fechadoLiquidoValor / turmasAtivasValidas 
    : (totalClosedValue + totalNegotiatingValue) / (totalTurmas || 1);

  // Monthly Goal calculation (Contracts signed in current month)
  const currentMonthPrefix = todayStr.substring(0, 7); // e.g. "2026-07"
  const currentMonthClosed = closedContractsList
    .filter(c => c.signatureDate && c.signatureDate.startsWith(currentMonthPrefix))
    .reduce((sum, c) => sum + (c.projectValue || 0), 0);

  const annualGoalPercent = annualGoal > 0 ? Math.round((fechadoLiquidoValor / annualGoal) * 100) : 0;
  const monthlyGoalPercent = monthlyGoal > 0 ? Math.round((currentMonthClosed / monthlyGoal) * 100) : 0;

  return {
    totalTurmas,
    closedCount,
    totalClosedValue,
    openNegotiationsCount,
    totalNegotiatingValue,
    lostCount,
    conversionRate,
    averageTicket,
    currentMonthClosed,
    annualGoalPercent,
    monthlyGoalPercent,
    totalFechadoHistorico,
    totalTurmasFechadasHistorico,
    totalCanceladoValor,
    totalTurmasCanceladas,
    fechadoLiquidoValor,
    turmasAtivasValidas
  };
}

/**
 * 2. CÁLCULO DAS ETAPAS DO FUNIL COMERCIAL
 */
export function calculateFunnelData(comissoes: Comissao[]): { stages: FunnelStage[]; totalPipelineValue: number } {
  const prospeccao = comissoes.filter(c => c.phase === 'prospeccao');
  const contato = comissoes.filter(c => c.phase === 'confirmado');
  const negociacao = comissoes.filter(c => c.phase === 'negociacao');
  const fechado = comissoes.filter(c => c.phase === 'contrato' || c.phase === 'arrecadacao' || c.phase === 'pre_evento' || c.phase === 'concluido');
  const cancelado = comissoes.filter(c => c.phase === 'cancelado');
  const perdido = comissoes.filter(c => c.phase === 'perdido');

  const totalPipelineValue = comissoes.reduce((sum, c) => sum + (c.projectValue || 0), 0);

  const stages: FunnelStage[] = [
    {
      id: 'prospeccao',
      title: '1. Prospecção',
      subtitle: 'Mapeamento & Identificação',
      list: prospeccao,
      count: prospeccao.length,
      value: prospeccao.reduce((sum, c) => sum + (c.projectValue || 0), 0),
      color: 'from-[#C9A227]/40 to-[#C9A227]/20',
      borderColor: 'border-[#C9A227]/40',
      textColor: 'text-[#C9A227]',
      conversionFromPrev: 100
    },
    {
      id: 'confirmado',
      title: '2. Contato & Reunião',
      subtitle: 'Primeiras Apresentações',
      list: contato,
      count: contato.length,
      value: contato.reduce((sum, c) => sum + (c.projectValue || 0), 0),
      color: 'from-amber-500/40 to-amber-500/20',
      borderColor: 'border-amber-500/40',
      textColor: 'text-amber-400',
      conversionFromPrev: prospeccao.length > 0 ? Math.round((contato.length / prospeccao.length) * 100) : 100
    },
    {
      id: 'negociacao',
      title: '3. Negociação & Proposta',
      subtitle: 'Propostas & Minutas em Análise',
      list: negociacao,
      count: negociacao.length,
      value: negociacao.reduce((sum, c) => sum + (c.projectValue || 0), 0),
      color: 'from-blue-500/40 to-blue-500/20',
      borderColor: 'border-blue-500/40',
      textColor: 'text-blue-400',
      conversionFromPrev: contato.length > 0 ? Math.round((negociacao.length / contato.length) * 100) : 100
    },
    {
      id: 'fechado',
      title: '4. Contrato Fechado',
      subtitle: 'Assinados & Formalizados',
      list: fechado,
      count: fechado.length,
      value: fechado.reduce((sum, c) => sum + (c.projectValue || 0), 0),
      color: 'from-emerald-500/40 to-emerald-500/20',
      borderColor: 'border-emerald-500/40',
      textColor: 'text-emerald-400',
      conversionFromPrev: negociacao.length > 0 ? Math.round((fechado.length / negociacao.length) * 100) : 100
    },
    {
      id: 'cancelado',
      title: '5. Cancelados',
      subtitle: 'Contratos Cancelados',
      list: cancelado,
      count: cancelado.length,
      value: cancelado.reduce((sum, c) => sum + (c.cancelamentoInfo?.valorContratoCancelado ?? c.projectValue ?? 0), 0),
      color: 'from-rose-600/40 to-rose-600/20',
      borderColor: 'border-rose-500/40',
      textColor: 'text-rose-400',
      conversionFromPrev: 0
    },
    {
      id: 'perdido',
      title: '6. Descartados / Perdidos',
      subtitle: 'Negociações Encerradas',
      list: perdido,
      count: perdido.length,
      value: perdido.reduce((sum, c) => sum + (c.projectValue || 0), 0),
      color: 'from-zinc-500/30 to-zinc-500/10',
      borderColor: 'border-zinc-500/30',
      textColor: 'text-zinc-400',
      conversionFromPrev: 0
    }
  ];

  return { stages, totalPipelineValue };
}

/**
 * 3. RANKINGS DE DESEMPENHO (Cidade, Curso, Universidade)
 */
export function calculateRankings(comissoes: Comissao[]): {
  byCity: RankingItem[];
  byCourse: RankingItem[];
  byUni: RankingItem[];
} {
  // 3.1 Ranking por Cidade
  const cityMap: Record<string, RankingItem> = {};
  comissoes.forEach(c => {
    const city = (c.cidade || c.university.split(' - ')[1] || 'Não Informada').trim();
    if (!cityMap[city]) {
      cityMap[city] = { name: city, turmasCount: 0, closedValue: 0, totalValue: 0 };
    }
    cityMap[city].turmasCount += 1;
    const val = c.projectValue || 0;
    cityMap[city].totalValue += val;
    if (c.phase === 'contrato' || c.phase === 'arrecadacao' || c.phase === 'pre_evento') {
      cityMap[city].closedValue += val;
    }
  });
  const byCity = Object.values(cityMap).sort((a, b) => b.totalValue - a.totalValue);

  // 3.2 Ranking por Curso
  const courseMap: Record<string, RankingItem> = {};
  comissoes.forEach(c => {
    const course = (c.course || 'Curso Indefinido').trim();
    if (!courseMap[course]) {
      courseMap[course] = { name: course, turmasCount: 0, closedValue: 0, totalValue: 0 };
    }
    courseMap[course].turmasCount += 1;
    const val = c.projectValue || 0;
    courseMap[course].totalValue += val;
    if (c.phase === 'contrato' || c.phase === 'arrecadacao' || c.phase === 'pre_evento') {
      courseMap[course].closedValue += val;
    }
  });
  const byCourse = Object.values(courseMap).sort((a, b) => b.totalValue - a.totalValue);

  // 3.3 Ranking por Universidade
  const uniMap: Record<string, RankingItem> = {};
  comissoes.forEach(c => {
    const uni = (c.university || 'Universidade Indefinida').trim();
    if (!uniMap[uni]) {
      uniMap[uni] = { name: uni, turmasCount: 0, closedValue: 0, totalValue: 0 };
    }
    uniMap[uni].turmasCount += 1;
    const val = c.projectValue || 0;
    uniMap[uni].totalValue += val;
    if (c.phase === 'contrato' || c.phase === 'arrecadacao' || c.phase === 'pre_evento') {
      uniMap[uni].closedValue += val;
    }
  });
  const byUni = Object.values(uniMap).sort((a, b) => b.totalValue - a.totalValue);

  return { byCity, byCourse, byUni };
}

/**
 * 4. PROJEÇÃO DE COMISSÃO E DETALHES FINANCEIROS
 */
export function calculateCommissionProjection(
  comissoes: Comissao[], 
  todayStr: string
): CommissionProjectionSummary {
  let confirmadosValue = 0;
  let potenciaisValue = 0;
  let emRiscoValue = 0;
  let bonusConquistadoTotal = 0;
  let bonusPotencialTotal = 0;

  const turmaBreakdown: TurmaCommissionBreakdown[] = [];

  comissoes.forEach(c => {
    const calc = calculateCommission(
      c.projectValue || 0,
      c.commissionPercent || 0,
      c.currentMembershipPercent || 0,
      c.bonusRules || DEFAULT_BONUS_RULES
    );

    bonusConquistadoTotal += calc.bonusValue;

    // Calculate days inactive
    const lastContact = c.lastContactDate || c.andamentoLastUpdate || c.negotiationStartDate || todayStr;
    const daysInactive = daysBetween(lastContact, todayStr);

    let riskStatus: 'ok' | 'warning' | 'critical' = 'ok';
    if (daysInactive > 25) {
      riskStatus = 'critical';
    } else if (daysInactive >= 15) {
      riskStatus = 'warning';
    }

    let category: 'confirmado' | 'potencial' | 'risco' = 'potencial';

    const isClosed = c.phase === 'contrato' || c.phase === 'arrecadacao' || c.phase === 'pre_evento';
    const isNegotiating = c.phase === 'negociacao' || c.phase === 'prospeccao' || c.phase === 'confirmado';

    if (isClosed) {
      category = 'confirmado';
      confirmadosValue += calc.totalCommission;
    } else if (isNegotiating) {
      if (riskStatus === 'critical' || riskStatus === 'warning') {
        category = 'risco';
        emRiscoValue += calc.totalCommission;
      } else {
        category = 'potencial';
        potenciaisValue += calc.totalCommission;
      }
    }

    // Max possible bonus calculation
    const maxRule = (c.bonusRules || DEFAULT_BONUS_RULES).reduce(
      (max, r) => r.bonusPercent > max.bonusPercent ? r : max,
      { id: '', membershipPercent: 0, bonusPercent: 0 }
    );
    const maxPossibleBonus = (c.projectValue || 0) * ((c.commissionPercent || 0) / 100) * (maxRule.bonusPercent / 100);
    bonusPotencialTotal += Math.max(0, maxPossibleBonus - calc.bonusValue);

    turmaBreakdown.push({
      comissao: c,
      baseCommission: calc.baseCommission,
      bonusValue: calc.bonusValue,
      totalCommission: calc.totalCommission,
      riskStatus,
      daysInactive,
      category
    });
  });

  return {
    confirmadosValue,
    potenciaisValue,
    emRiscoValue,
    bonusConquistadoTotal,
    bonusPotencialTotal,
    turmaBreakdown
  };
}

/**
 * 5. ALERTAS DE INTELIGÊNCIA COMERCIAL
 */
export function calculateCommercialAlerts(
  comissoes: Comissao[], 
  todayStr: string
): CommercialAlerts {
  // 5.1 Turmas sem Movimentação (>15 dias sem contato)
  const semMovimentacao = comissoes.filter(c => {
    if (c.phase === 'perdido' || c.phase === 'contrato' || c.phase === 'arrecadacao' || c.phase === 'pre_evento') return false;
    const last = c.lastContactDate || c.andamentoLastUpdate || c.negotiationStartDate || todayStr;
    return daysBetween(last, todayStr) >= 15;
  }).sort((a, b) => {
    const lastA = a.lastContactDate || a.andamentoLastUpdate || a.negotiationStartDate || todayStr;
    const lastB = b.lastContactDate || b.andamentoLastUpdate || b.negotiationStartDate || todayStr;
    return daysBetween(lastB, todayStr) - daysBetween(lastA, todayStr);
  });

  // 5.2 Oportunidades Quentes (Em negociação com ticket > R$ 500k ou adesão > 50%)
  const oportunidadesQuentes = comissoes.filter(c => {
    if (c.phase !== 'negociacao' && c.phase !== 'confirmado') return false;
    const projectVal = c.projectValue || 0;
    const membership = c.currentMembershipPercent || 0;
    return projectVal >= 500000 || membership >= 50;
  }).sort((a, b) => (b.projectValue || 0) - (a.projectValue || 0));

  return { semMovimentacao, oportunidadesQuentes };
}

/**
 * 6. SIMULATOR CALCULATIONS
 */
export function calculateSimulatorOutput(
  simProjectValue: number, 
  simRate: number, 
  simAdesao: number
) {
  const calculatedSimCommissionPercent = simRate * 0.1;
  const simCalc = calculateCommission(
    simProjectValue, 
    calculatedSimCommissionPercent, 
    simAdesao, 
    DEFAULT_BONUS_RULES
  );
  return { calculatedSimCommissionPercent, simCalc };
}

// ==========================================
// 7. FUTURAS EXPANSÕES DE INTELIGÊNCIA COMERCIAL
// ==========================================

export function calculateCityReport(comissoes: Comissao[]) {
  const { byCity } = calculateRankings(comissoes);
  return byCity.map(c => ({
    city: c.name,
    totalTurmas: c.turmasCount,
    closedValue: c.closedValue,
    pipelineValue: c.totalValue,
    conversionRate: c.totalValue > 0 ? Math.round((c.closedValue / c.totalValue) * 100) : 0
  }));
}

export function calculateCourseReport(comissoes: Comissao[]) {
  const { byCourse } = calculateRankings(comissoes);
  return byCourse.map(c => ({
    course: c.name,
    totalTurmas: c.turmasCount,
    closedValue: c.closedValue,
    pipelineValue: c.totalValue,
    conversionRate: c.totalValue > 0 ? Math.round((c.closedValue / c.totalValue) * 100) : 0
  }));
}

export function calculateAverageTicket(comissoes: Comissao[]) {
  const closedList = comissoes.filter(c => c.phase === 'contrato' || c.phase === 'arrecadacao' || c.phase === 'pre_evento');
  const totalValue = closedList.reduce((sum, c) => sum + (c.projectValue || 0), 0);
  return {
    closedAverageTicket: closedList.length > 0 ? totalValue / closedList.length : 0,
    overallAverageTicket: comissoes.length > 0 ? comissoes.reduce((sum, c) => sum + (c.projectValue || 0), 0) / comissoes.length : 0
  };
}

export function calculateConversionByPeriod(comissoes: Comissao[], periodPrefix?: string) {
  const filtered = periodPrefix 
    ? comissoes.filter(c => c.createdAt && c.createdAt.startsWith(periodPrefix)) 
    : comissoes;
  const closed = filtered.filter(c => c.phase === 'contrato' || c.phase === 'arrecadacao' || c.phase === 'pre_evento').length;
  const total = filtered.length;
  return {
    total,
    closed,
    rate: total > 0 ? Math.round((closed / total) * 100) : 0
  };
}

export function calculateCommercialPerformance(comissoes: Comissao[]) {
  const respMap: Record<string, { total: number; closed: number; closedValue: number }> = {};
  comissoes.forEach(c => {
    const resp = c.responsavel || c.andamentoResponsible || c.createdBy || 'Não Atribuído';
    if (!respMap[resp]) {
      respMap[resp] = { total: 0, closed: 0, closedValue: 0 };
    }
    respMap[resp].total += 1;
    if (c.phase === 'contrato' || c.phase === 'arrecadacao' || c.phase === 'pre_evento') {
      respMap[resp].closed += 1;
      respMap[resp].closedValue += (c.projectValue || 0);
    }
  });
  return Object.entries(respMap).map(([responsavel, stats]) => ({
    responsavel,
    totalTurmas: stats.total,
    closedTurmas: stats.closed,
    closedValue: stats.closedValue,
    conversionRate: stats.total > 0 ? Math.round((stats.closed / stats.total) * 100) : 0
  }));
}

export function calculateRevenueForecast(comissoes: Comissao[]) {
  const probabilities: Record<string, number> = {
    prospeccao: 0.10,
    confirmado: 0.30,
    negociacao: 0.60,
    contrato: 1.00,
    arrecadacao: 1.00,
    pre_evento: 1.00,
    perdido: 0.00
  };

  return comissoes.reduce((weightedTotal, c) => {
    const prob = probabilities[c.phase] || 0;
    return weightedTotal + ((c.projectValue || 0) * prob);
  }, 0);
}

export function calculatePortfolioAnalysis(comissoes: Comissao[]) {
  const totalValue = comissoes.reduce((sum, c) => sum + (c.projectValue || 0), 0);
  const byPhase = comissoes.reduce((acc, c) => {
    acc[c.phase] = (acc[c.phase] || 0) + (c.projectValue || 0);
    return acc;
  }, {} as Record<string, number>);

  return {
    totalValue,
    byPhase,
    avgProjectValue: comissoes.length > 0 ? totalValue / comissoes.length : 0
  };
}

export function calculateWonLostComparison(comissoes: Comissao[]) {
  const won = comissoes.filter(c => c.phase === 'contrato' || c.phase === 'arrecadacao' || c.phase === 'pre_evento');
  const lost = comissoes.filter(c => c.phase === 'perdido');

  const wonTotal = won.reduce((sum, c) => sum + (c.projectValue || 0), 0);
  const lostTotal = lost.reduce((sum, c) => sum + (c.projectValue || 0), 0);

  return {
    wonCount: won.length,
    wonTotalValue: wonTotal,
    wonAvgTicket: won.length > 0 ? wonTotal / won.length : 0,
    lostCount: lost.length,
    lostTotalValue: lostTotal,
    lostAvgTicket: lost.length > 0 ? lostTotal / lost.length : 0
  };
}
