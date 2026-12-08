import { ViagemDeslocamento, VeiculoInfo, ReembolsoPolitica } from '../../types';

export interface DespesaExtra {
  id: string;
  categoria: string; // 'estacionamento' | 'lavagem' | 'Uber' | 'taxa' | 'manutencao_emergencial' | 'alimentacao_extra' | string
  valorGasto: number;
  valorEmpresa?: number;
  descricao?: string;
}

export interface CustoRealAlimentacao {
  cafe: number;
  almoco: number;
  jantar: number;
  total: number;
}

export interface CustoRealViagem {
  distanciaKmTotal: number;
  consumoKmL: number;
  precoCombustivelLitro: number;
  litrosGastos: number;
  custoCombustivelReal: number;
  custoPedagioReal: number;
  custoHotelReal: number;
  custoAlimentacaoReal: CustoRealAlimentacao;
  custoDespesasExtrasReal: number;
  custoTotalReal: number;
}

export interface ReembolsoEmpresaAlimentacao {
  cafe: number;
  almoco: number;
  jantar: number;
  total: number;
}

export interface ReembolsoEmpresaViagem {
  reembolsoKm: number;
  reembolsoPedagio: number;
  reembolsoHotel: number;
  reembolsoAlimentacao: ReembolsoEmpresaAlimentacao;
  reembolsoDespesasExtras: number;
  reembolsoTotal: number;
}

export type ResultadoFinanceiro = 'lucro' | 'prejuizo' | 'empate';

export interface AnaliseFinanceiraDeslocamento {
  viagemId: string;
  data: string;
  cidade: string;
  instituicao?: string;
  comissaoId?: string;
  custoReal: CustoRealViagem;
  reembolsoEmpresa: ReembolsoEmpresaViagem;
  saldoFinanceiro: number; // reembolsoTotal - custoTotalReal
  resultado: ResultadoFinanceiro;
  percentualResultado: number; // % sobre o custo real
  valorKmEmpresaEfetivo: number; // reembolsoKm / distanciaKmTotal
  custoRealPorKm: number; // custoTotalReal / distanciaKmTotal
  valorIdealKmReembolso: number; // R$/km necessário para cobrir o custo total sem prejuízo
  diferencaKm: number; // valorIdealKmReembolso - valorKmEmpresaEfetivo
}

export interface MetricaAgregadaGrupo {
  totalGasto: number;
  totalReembolsado: number;
  saldo: number;
  totalViagens: number;
  totalKm: number;
}

export interface ArgumentacaoGerencial {
  periodoMeses: number;
  totalRecebido: number;
  totalGasto: number;
  diferenca: number;
  custoMedioKm: number;
  reembolsoMedioKm: number;
  valorIdealKm: number;
  defasagemKmPercentual: number;
  resumoTexto: string;
}

export interface RelatorioFinanceiroAgregado {
  totalViagens: number;
  totalKmRodados: number;
  totalCustoReal: number;
  totalReembolsado: number;
  saldoAcumulado: number;
  saidaDoBolso: number; // Valor positivo representando prejuízo assumido pelo colaborador
  resultadoGeral: ResultadoFinanceiro;
  percentualResultadoGeral: number;
  custoMedioPorKm: number;
  reembolsoMedioPorKm: number;
  valorIdealKmMedio: number;
  cidadeMaisCara: { cidade: string; custoTotal: number; saldo: number } | null;
  cidadeMaisBarata: { cidade: string; custoTotal: number; saldo: number } | null;
  maiorLucroViagem: AnaliseFinanceiraDeslocamento | null;
  maiorPrejuizoViagem: AnaliseFinanceiraDeslocamento | null;
  medias: {
    alimentacaoPorViagem: number;
    hotelPorViagem: number;
    combustivelPorViagem: number;
  };
  porCidade: Record<string, MetricaAgregadaGrupo>;
  porInstituicao: Record<string, MetricaAgregadaGrupo>;
  porComissao: Record<string, MetricaAgregadaGrupo>;
  porMes: Record<string, { mesAno: string; totalGasto: number; totalReembolsado: number; saldo: number; totalKm: number }>;
  argumentacaoGerencial: ArgumentacaoGerencial;
}

export interface AnaliseFinanceiraOptions {
  veiculo?: VeiculoInfo;
  politica?: ReembolsoPolitica;
  periodoMeses?: number;
}
