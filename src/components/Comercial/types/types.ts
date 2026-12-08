import { 
  Comissao, 
  Phase, 
  BonusRule, 
  Faculdade, 
  BaseEntity,
  CancelamentoInfo,
  MotivoCancelamento,
  MOTIVOS_CANCELAMENTO_PADRAO,
  CommissionHistoryEntry,
  AndamentoHistoryEntry
} from '../../../types';

export type { 
  Comissao, 
  Phase, 
  BonusRule, 
  Faculdade, 
  BaseEntity,
  CancelamentoInfo,
  MotivoCancelamento,
  CommissionHistoryEntry,
  AndamentoHistoryEntry
};
export { MOTIVOS_CANCELAMENTO_PADRAO };

export type RankingTab = 'cidade' | 'curso' | 'faculdade';

export interface RankingItem {
  name: string;
  turmasCount: number;
  closedValue: number;
  totalValue: number;
}

export interface FunnelStage {
  id: string;
  title: string;
  subtitle: string;
  list: Comissao[];
  count: number;
  value: number;
  color: string;
  borderColor: string;
  textColor: string;
  conversionFromPrev: number;
}

export interface TurmaCommissionBreakdown {
  comissao: Comissao;
  baseCommission: number;
  bonusValue: number;
  totalCommission: number;
  riskStatus: 'ok' | 'warning' | 'critical';
  daysInactive: number;
  category: 'confirmado' | 'potencial' | 'risco';
}

export interface CommissionProjectionSummary {
  confirmadosValue: number;
  potenciaisValue: number;
  emRiscoValue: number;
  bonusConquistadoTotal: number;
  bonusPotencialTotal: number;
  turmaBreakdown: TurmaCommissionBreakdown[];
}

export interface CommercialAlerts {
  semMovimentacao: Comissao[];
  oportunidadesQuentes: Comissao[];
}

export interface TopKPIs {
  totalTurmas: number;
  closedCount: number;
  totalClosedValue: number;
  openNegotiationsCount: number;
  totalNegotiatingValue: number;
  lostCount: number;
  conversionRate: number;
  averageTicket: number;
  currentMonthClosed: number;
  annualGoalPercent: number;
  monthlyGoalPercent: number;

  // Novos Indicadores Comerciais (Cancelamento & Fechado Líquido)
  totalFechadoHistorico: number;       // Valor total originalmente fechado
  totalTurmasFechadasHistorico: number;// Quantidade de turmas fechadas no histórico
  totalCanceladoValor: number;         // Soma dos valores dos contratos cancelados
  totalTurmasCanceladas: number;       // Quantidade de turmas canceladas
  fechadoLiquidoValor: number;         // Fechado Líquido = Fechado - Cancelado
  turmasAtivasValidas: number;         // Turmas ativas = Fechadas - Canceladas
}

export interface CommercialFilterOptions {
  cidade?: string;
  course?: string;
  phase?: Phase | 'all';
  responsavel?: string;
  minDaysInactive?: number;
  search?: string;
}

export interface RelatorioComercialItem {
  id: string;
  turmaName: string;
  instituicao: string;
  cidade: string;
  curso: string;
  anoFormatura: number;
  dataCadastro: string | null;              // YYYY-MM-DD (Data de cadastro do projeto) ou null
  dataInicioNegociacao: string | null;      // YYYY-MM-DD ou null
  valorInicial: number | null;              // R$ ou null
  valorFinal: number | null;                // R$ ou null
  dataFechamentoComercial: string | null;   // YYYY-MM-DD ou null
  dataAssinaturaContrato: string | null;    // YYYY-MM-DD ou null
  status: Phase;
  statusLabel: string;
  isFechada: boolean;
  isAberta: boolean;
  isPerdidaOuCancelada: boolean;
  motivoPerda: string | null;               // Motivo perda / cancelamento
  responsavelComercial: string | null;      // Responsável comercial
  diasNegociacao: number | null;            // Tempo entre início e fechamento em dias (se ambas datas existirem)
  diasCadastroAoFechamento: number | null;  // Tempo entre cadastro e fechamento em dias (se ambas datas existirem)
  originalComissao: Comissao;
}

export interface RelatorioComercialFiltros {
  dataCadastroDe: string;
  dataCadastroAte: string;
  dataInicioDe: string;
  dataInicioAte: string;
  dataFechamentoDe: string;
  dataFechamentoAte: string;
  cidade: string;
  instituicao: string;
  curso: string;
  anoFormatura: string;
  status: string;
  responsavelComercial: string;
  buscaTexto: string;
  ordenarPor: 'dataInicio' | 'dataFechamento' | 'dataCadastro' | 'valorFinal' | 'valorInicial' | 'nome';
  ordem: 'asc' | 'desc';
}

export interface RelatorioComercialIndicadores {
  totalNegociacoes: number;           // Quantidade total de negociações no filtro
  turmasFechadas: number;              // Quantidade de turmas fechadas
  negociacoesAbertas: number;          // Quantidade de negociações ainda abertas
  negociacoesPerdidas: number;         // Quantidade de negociações perdidas / canceladas
  somaValoresFechados: number;         // Soma dos valores finais das negociações fechadas (apenas fechadas!)
  somaValoresEmAndamento: number;      // Soma dos valores das negociações em andamento (apenas abertas!)
  tempoMedioDias: number | null;       // Tempo médio entre início da negociação e fechamento (em dias)
  tempoMedioMeses: number | null;      // Tempo médio em meses
  quantidadeComTempoValido: number;    // Quantidade de registros com início e fechamento válidos
  tempoMedioCadastroFechamentoDias: number | null;  // Tempo médio entre cadastro do projeto e fechamento (em dias)
  tempoMedioCadastroFechamentoMeses: number | null; // Tempo médio em meses
  quantidadeComTempoCadastroValido: number;         // Quantidade de registros com cadastro e fechamento válidos
}

