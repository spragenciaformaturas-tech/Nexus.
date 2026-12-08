import { ViagemDeslocamento, VeiculoInfo, ReembolsoPolitica } from '../../types';
import {
  AnaliseFinanceiraDeslocamento,
  CustoRealViagem,
  ReembolsoEmpresaViagem,
  RelatorioFinanceiroAgregado,
  ResultadoFinanceiro,
  MetricaAgregadaGrupo,
  ArgumentacaoGerencial
} from '../types';
import {
  formatCurrency,
  formatKm,
  formatKmRate,
  formatPercent,
  calcValorIdealKm,
  calcDefasagemPercentual
} from '../utils/financialFormatters';

/**
 * Padrões de referência para cálculos na ausência de veículos ou políticas cadastradas.
 */
const DEFAULT_VEICULO = {
  consumoKmL: 10.0,
  precoCombustivelLitro: 5.89
};

const DEFAULT_POLITICA = {
  valorKmRodadoEmpresa: 0.80
};

/**
 * Calcula a análise financeira individual de uma viagem de deslocamento.
 */
export function calcularAnaliseViagem(
  viagem: ViagemDeslocamento,
  veiculo?: VeiculoInfo,
  politica?: ReembolsoPolitica
): AnaliseFinanceiraDeslocamento {
  // 1. Distância Total em KM (Base + Roteiro Interno)
  const baseKm = (viagem.distanciaKmIda || 0) * (viagem.eIdaEVolta ? 2 : 1);
  const roteiroKm = (viagem.roteiroAtendimentos || []).reduce(
    (acc, curr) => acc + (curr.kmDeslocamentoInterno || 0),
    0
  );
  const distanciaKmTotal = baseKm + roteiroKm;

  // 2. Parâmetros de Veículo
  const consumoKmL =
    veiculo?.consumoKmL && veiculo.consumoKmL > 0
      ? veiculo.consumoKmL
      : DEFAULT_VEICULO.consumoKmL;
  const precoCombustivelLitro =
    veiculo?.precoCombustivelLitro && veiculo.precoCombustivelLitro > 0
      ? veiculo.precoCombustivelLitro
      : DEFAULT_VEICULO.precoCombustivelLitro;

  // 3. Custos Reais
  const litrosGastos = distanciaKmTotal > 0 ? distanciaKmTotal / consumoKmL : 0;
  const custoCombustivelReal = litrosGastos * precoCombustivelLitro;
  const custoPedagioReal = viagem.pedagio || 0;
  const custoHotelReal = viagem.hotel || 0;

  const cafeGasto = viagem.cafe || 0;
  const almocoGasto = viagem.almoco || 0;
  const jantarGasto = viagem.jantar || 0;
  const totalAlimentacaoGasto = cafeGasto + almocoGasto + jantarGasto;

  const extrasGastos = (viagem.despesasExtras || []).reduce(
    (acc, curr) => acc + (curr.valorGasto || 0),
    0
  );
  const outrasDespesasGasto = viagem.outrasDespesas || 0;
  const custoDespesasExtrasReal = extrasGastos + outrasDespesasGasto;

  const custoTotalReal =
    custoCombustivelReal +
    custoPedagioReal +
    custoHotelReal +
    totalAlimentacaoGasto +
    custoDespesasExtrasReal;

  const custoReal: CustoRealViagem = {
    distanciaKmTotal,
    consumoKmL,
    precoCombustivelLitro,
    litrosGastos,
    custoCombustivelReal,
    custoPedagioReal,
    custoHotelReal,
    custoAlimentacaoReal: {
      cafe: cafeGasto,
      almoco: almocoGasto,
      jantar: jantarGasto,
      total: totalAlimentacaoGasto
    },
    custoDespesasExtrasReal,
    custoTotalReal
  };

  // 4. Reembolsos da Empresa
  const taxaKmEmpresa =
    politica?.valorKmRodadoEmpresa !== undefined
      ? politica.valorKmRodadoEmpresa
      : DEFAULT_POLITICA.valorKmRodadoEmpresa;
  const reembolsoKm = distanciaKmTotal * taxaKmEmpresa;

  const reembolsoPedagio = viagem.pedagioRef ?? viagem.pedagio ?? 0;

  const reembolsoHotel =
    politica?.limiteHospedagem && politica.limiteHospedagem > 0
      ? Math.min(viagem.hotel || 0, politica.limiteHospedagem)
      : viagem.hotelRef ?? viagem.hotel ?? 0;

  const reembolsoCafe =
    politica?.limiteCafe && politica.limiteCafe > 0
      ? Math.min(cafeGasto, politica.limiteCafe)
      : viagem.cafeRef ?? cafeGasto;

  const reembolsoAlmoco =
    politica?.limiteAlmoco && politica.limiteAlmoco > 0
      ? Math.min(almocoGasto, politica.limiteAlmoco)
      : viagem.almocoRef ?? almocoGasto;

  const reembolsoJantar =
    politica?.limiteJantar && politica.limiteJantar > 0
      ? Math.min(jantarGasto, politica.limiteJantar)
      : viagem.jantarRef ?? jantarGasto;

  const totalReembolsoAlimentacao =
    reembolsoCafe + reembolsoAlmoco + reembolsoJantar;

  const reembolsoExtras = (viagem.despesasExtras || []).reduce(
    (acc, curr) => acc + (curr.valorEmpresa || 0),
    0
  );

  const reembolsoTotal =
    reembolsoKm +
    reembolsoPedagio +
    reembolsoHotel +
    totalReembolsoAlimentacao +
    reembolsoExtras;

  const reembolsoEmpresa: ReembolsoEmpresaViagem = {
    reembolsoKm,
    reembolsoPedagio,
    reembolsoHotel,
    reembolsoAlimentacao: {
      cafe: reembolsoCafe,
      almoco: reembolsoAlmoco,
      jantar: reembolsoJantar,
      total: totalReembolsoAlimentacao
    },
    reembolsoDespesasExtras: reembolsoExtras,
    reembolsoTotal
  };

  // 5. Saldo e Resultados
  const saldoFinanceiro = reembolsoTotal - custoTotalReal;
  let resultado: ResultadoFinanceiro = 'empate';
  if (saldoFinanceiro > 0.01) resultado = 'lucro';
  else if (saldoFinanceiro < -0.01) resultado = 'prejuizo';

  const percentualResultado =
    custoTotalReal > 0 ? (saldoFinanceiro / custoTotalReal) * 100 : 0;

  const valorKmEmpresaEfetivo =
    distanciaKmTotal > 0 ? reembolsoKm / distanciaKmTotal : taxaKmEmpresa;
  const custoRealPorKm =
    distanciaKmTotal > 0 ? custoTotalReal / distanciaKmTotal : 0;

  const outrosReembolsos =
    reembolsoPedagio + reembolsoHotel + totalReembolsoAlimentacao + reembolsoExtras;

  const valorIdealKmReembolso = calcValorIdealKm(
    custoTotalReal,
    outrosReembolsos,
    distanciaKmTotal
  );

  const diferencaKm = valorIdealKmReembolso - valorKmEmpresaEfetivo;

  return {
    viagemId: viagem.id,
    data: viagem.data,
    cidade: viagem.cidade,
    instituicao: viagem.instituicao,
    comissaoId: viagem.comissaoId,
    custoReal,
    reembolsoEmpresa,
    saldoFinanceiro,
    resultado,
    percentualResultado,
    valorKmEmpresaEfetivo,
    custoRealPorKm,
    valorIdealKmReembolso,
    diferencaKm
  };
}

/**
 * Gera relatório financeiro agregado contendo totais, agrupamentos e dados para argumentação gerencial.
 */
export function gerarRelatorioAgregado(
  analises: AnaliseFinanceiraDeslocamento[],
  periodoMeses: number = 12
): RelatorioFinanceiroAgregado {
  // Filtragem por período em meses (se periodoMeses > 0)
  let analisesFiltradas = [...analises];
  if (periodoMeses > 0) {
    const dataCorte = new Date();
    dataCorte.setMonth(dataCorte.getMonth() - periodoMeses);
    analisesFiltradas = analises.filter((a) => {
      if (!a.data) return true;
      const d = new Date(a.data);
      return d >= dataCorte;
    });
  }

  const totalViagens = analisesFiltradas.length;
  let totalKmRodados = 0;
  let totalCustoReal = 0;
  let totalReembolsado = 0;

  let totalAlimentacaoReal = 0;
  let totalHotelReal = 0;
  let totalCombustivelReal = 0;
  let totalOutrosReembolsos = 0;

  let maiorLucroViagem: AnaliseFinanceiraDeslocamento | null = null;
  let maiorPrejuizoViagem: AnaliseFinanceiraDeslocamento | null = null;

  const porCidade: Record<string, MetricaAgregadaGrupo> = {};
  const porInstituicao: Record<string, MetricaAgregadaGrupo> = {};
  const porComissao: Record<string, MetricaAgregadaGrupo> = {};
  const porMes: Record<
    string,
    { mesAno: string; totalGasto: number; totalReembolsado: number; saldo: number; totalKm: number }
  > = {};

  const initGrupo = (): MetricaAgregadaGrupo => ({
    totalGasto: 0,
    totalReembolsado: 0,
    saldo: 0,
    totalViagens: 0,
    totalKm: 0
  });

  analisesFiltradas.forEach((a) => {
    const km = a.custoReal.distanciaKmTotal;
    const gasto = a.custoReal.custoTotalReal;
    const rec = a.reembolsoEmpresa.reembolsoTotal;
    const saldo = a.saldoFinanceiro;

    totalKmRodados += km;
    totalCustoReal += gasto;
    totalReembolsado += rec;

    totalAlimentacaoReal += a.custoReal.custoAlimentacaoReal.total;
    totalHotelReal += a.custoReal.custoHotelReal;
    totalCombustivelReal += a.custoReal.custoCombustivelReal;

    const outrosRec =
      a.reembolsoEmpresa.reembolsoPedagio +
      a.reembolsoEmpresa.reembolsoHotel +
      a.reembolsoEmpresa.reembolsoAlimentacao.total +
      a.reembolsoEmpresa.reembolsoDespesasExtras;
    totalOutrosReembolsos += outrosRec;

    // Maior Lucro / Prejuízo
    if (!maiorLucroViagem || a.saldoFinanceiro > maiorLucroViagem.saldoFinanceiro) {
      maiorLucroViagem = a;
    }
    if (!maiorPrejuizoViagem || a.saldoFinanceiro < maiorPrejuizoViagem.saldoFinanceiro) {
      maiorPrejuizoViagem = a;
    }

    // Agrupamento Cidade
    const cid = a.cidade || 'Não informada';
    if (!porCidade[cid]) porCidade[cid] = initGrupo();
    porCidade[cid].totalGasto += gasto;
    porCidade[cid].totalReembolsado += rec;
    porCidade[cid].saldo += saldo;
    porCidade[cid].totalViagens += 1;
    porCidade[cid].totalKm += km;

    // Agrupamento Instituição
    const inst = a.instituicao || 'Não informada';
    if (!porInstituicao[inst]) porInstituicao[inst] = initGrupo();
    porInstituicao[inst].totalGasto += gasto;
    porInstituicao[inst].totalReembolsado += rec;
    porInstituicao[inst].saldo += saldo;
    porInstituicao[inst].totalViagens += 1;
    porInstituicao[inst].totalKm += km;

    // Agrupamento Comissão
    const com = a.comissaoId || 'Geral';
    if (!porComissao[com]) porComissao[com] = initGrupo();
    porComissao[com].totalGasto += gasto;
    porComissao[com].totalReembolsado += rec;
    porComissao[com].saldo += saldo;
    porComissao[com].totalViagens += 1;
    porComissao[com].totalKm += km;

    // Agrupamento Mês (YYYY-MM)
    const mesAno = a.data ? a.data.substring(0, 7) : 'Sem Data';
    if (!porMes[mesAno]) {
      porMes[mesAno] = { mesAno, totalGasto: 0, totalReembolsado: 0, saldo: 0, totalKm: 0 };
    }
    porMes[mesAno].totalGasto += gasto;
    porMes[mesAno].totalReembolsado += rec;
    porMes[mesAno].saldo += saldo;
    porMes[mesAno].totalKm += km;
  });

  const saldoAcumulado = totalReembolsado - totalCustoReal;
  const saidaDoBolso = saldoAcumulado < 0 ? Math.abs(saldoAcumulado) : 0;

  let resultadoGeral: ResultadoFinanceiro = 'empate';
  if (saldoAcumulado > 0.01) resultadoGeral = 'lucro';
  else if (saldoAcumulado < -0.01) resultadoGeral = 'prejuizo';

  const percentualResultadoGeral =
    totalCustoReal > 0 ? (saldoAcumulado / totalCustoReal) * 100 : 0;

  const custoMedioPorKm = totalKmRodados > 0 ? totalCustoReal / totalKmRodados : 0;
  const reembolsoMedioPorKm = totalKmRodados > 0 ? (totalReembolsado - totalOutrosReembolsos) / totalKmRodados : 0;
  const valorIdealKmMedio = calcValorIdealKm(totalCustoReal, totalOutrosReembolsos, totalKmRodados);

  // Cidade mais cara / mais barata
  let cidadeMaisCara: { cidade: string; custoTotal: number; saldo: number } | null = null;
  let cidadeMaisBarata: { cidade: string; custoTotal: number; saldo: number } | null = null;

  Object.entries(porCidade).forEach(([cidade, stats]) => {
    if (!cidadeMaisCara || stats.totalGasto > cidadeMaisCara.custoTotal) {
      cidadeMaisCara = { cidade, custoTotal: stats.totalGasto, saldo: stats.saldo };
    }
    if (!cidadeMaisBarata || stats.totalGasto < cidadeMaisBarata.custoTotal) {
      cidadeMaisBarata = { cidade, custoTotal: stats.totalGasto, saldo: stats.saldo };
    }
  });

  // Argumentação Gerencial
  const defasagemKmPercentual = calcDefasagemPercentual(reembolsoMedioPorKm, valorIdealKmMedio);

  let resumoTexto = '';
  if (saldoAcumulado < 0) {
    resumoTexto = `Nos últimos ${periodoMeses} meses: Recebi ${formatCurrency(totalReembolsado)}, Gastei ${formatCurrency(totalCustoReal)}. Diferença: -${formatCurrency(saidaDoBolso)} (Saída direta do bolso). Meu custo médio real foi ${formatKmRate(custoMedioPorKm)} enquanto o reembolso médio efetivo por KM foi ${formatKmRate(reembolsoMedioPorKm)}. Para atingir o ponto de equilíbrio, a taxa de reembolso necessita ser reajustada para no mínimo ${formatKmRate(valorIdealKmMedio)} (defasagem de ${formatPercent(defasagemKmPercentual, false)}).`;
  } else if (saldoAcumulado > 0) {
    resumoTexto = `Nos últimos ${periodoMeses} meses: Recebi ${formatCurrency(totalReembolsado)}, Gastei ${formatCurrency(totalCustoReal)}. Saldo positivo acumulado: ${formatCurrency(saldoAcumulado)}. O valor reembolsado cobriu integralmente os custos de deslocamento, resultando em um superávit operacional de ${formatPercent(percentualResultadoGeral)}.`;
  } else {
    resumoTexto = `Nos últimos ${periodoMeses} meses: Recebi ${formatCurrency(totalReembolsado)}, Gastei ${formatCurrency(totalCustoReal)}. Ponto de equilíbrio financeiro atingido (saldo neutro).`;
  }

  const argumentacaoGerencial: ArgumentacaoGerencial = {
    periodoMeses,
    totalRecebido: totalReembolsado,
    totalGasto: totalCustoReal,
    diferenca: saldoAcumulado,
    custoMedioKm: custoMedioPorKm,
    reembolsoMedioKm: reembolsoMedioPorKm,
    valorIdealKm: valorIdealKmMedio,
    defasagemKmPercentual,
    resumoTexto
  };

  return {
    totalViagens,
    totalKmRodados,
    totalCustoReal,
    totalReembolsado,
    saldoAcumulado,
    saidaDoBolso,
    resultadoGeral,
    percentualResultadoGeral,
    custoMedioPorKm,
    reembolsoMedioPorKm,
    valorIdealKmMedio,
    cidadeMaisCara,
    cidadeMaisBarata,
    maiorLucroViagem,
    maiorPrejuizoViagem,
    medias: {
      alimentacaoPorViagem: totalViagens > 0 ? totalAlimentacaoReal / totalViagens : 0,
      hotelPorViagem: totalViagens > 0 ? totalHotelReal / totalViagens : 0,
      combustivelPorViagem: totalViagens > 0 ? totalCombustivelReal / totalViagens : 0
    },
    porCidade,
    porInstituicao,
    porComissao,
    porMes,
    argumentacaoGerencial
  };
}
