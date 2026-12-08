import { ViagemDeslocamento, VeiculoInfo, ReembolsoPolitica } from '../types';

export interface CustoViagemCalculado {
  kmBaseIdaVolta: number;
  kmInterno: number;
  kmTotal: number;
  litrosCombustivel: number;
  custoCombustivel: number;
  custoPedagio: number;
  custoHospedagem: number;
  custoAlimentacao: number;
  custoExtras: number;
  custoTotalEfetivo: number;
  reembolsoKm: number;
  reembolsoPedagio: number;
  reembolsoHospedagem: number;
  reembolsoAlimentacao: number;
  reembolsoExtras: number;
  reembolsoTotalAprovado: number;
  diferencaEmpresa: number; // Positivo = Reembolso maior que custo combustível; Negativo = Custo real superou reembolso
}

/**
 * Calcula a distância total percorrida em uma viagem em KM (incluindo deslocamentos internos e ida/volta).
 */
export function calculateTotalKmViagem(viagem: Partial<ViagemDeslocamento>): {
  kmBaseIdaVolta: number;
  kmInterno: number;
  kmTotal: number;
} {
  const ida = viagem.distanciaKmIda || 0;
  const eIdaEVolta = viagem.eIdaEVolta ?? true;
  const kmBaseIdaVolta = ida * (eIdaEVolta ? 2 : 1);

  const kmInterno = (viagem.roteiroAtendimentos || []).reduce((acc, at) => {
    return acc + (at.kmDeslocamentoInterno || 0);
  }, 0);

  return {
    kmBaseIdaVolta,
    kmInterno,
    kmTotal: kmBaseIdaVolta + kmInterno
  };
}

/**
 * Realiza a discriminação completa de custos e reembolsos para uma determinada viagem.
 */
export function calculateCustosViagem(
  viagem: Partial<ViagemDeslocamento>,
  veiculo: VeiculoInfo,
  politica: ReembolsoPolitica
): CustoViagemCalculado {
  const { kmBaseIdaVolta, kmInterno, kmTotal } = calculateTotalKmViagem(viagem);

  const consumoKmL = veiculo.consumoKmL && veiculo.consumoKmL > 0 ? veiculo.consumoKmL : 10.0;
  const precoLitro = veiculo.precoCombustivelLitro && veiculo.precoCombustivelLitro > 0 ? veiculo.precoCombustivelLitro : 5.80;

  const litrosCombustivel = kmTotal / consumoKmL;
  const custoCombustivel = litrosCombustivel * precoLitro;

  const custoPedagio = viagem.pedagio || 0;
  const custoHospedagem = viagem.hotel || 0;

  const custoCafe = viagem.cafe || 0;
  const custoAlmoco = viagem.almoco || 0;
  const custoJantar = viagem.jantar || 0;
  const custoAlimentacao = custoCafe + custoAlmoco + custoJantar;

  const extrasSum = (viagem.despesasExtras || []).reduce((acc, e) => acc + (e.valorGasto || 0), 0);
  const outrasDespesasGasto = viagem.outrasDespesas || 0;
  const custoExtras = extrasSum + outrasDespesasGasto;

  const custoTotalEfetivo = custoCombustivel + custoPedagio + custoHospedagem + custoAlimentacao + custoExtras;

  // Cálculo de Reembolso Aprovado conforme Regras da Política
  const valorKmEmpresa = politica.valorKmRodadoEmpresa || 1.30;
  const reembolsoKm = kmTotal * valorKmEmpresa;
  const reembolsoPedagio = custoPedagio;

  const limHotel = viagem.hotelRef ?? politica.limiteHospedagem ?? 280.0;
  const limCafe = viagem.cafeRef ?? politica.limiteCafe ?? 30.0;
  const limAlmoco = viagem.almocoRef ?? politica.limiteAlmoco ?? 50.0;
  const limJantar = viagem.jantarRef ?? politica.limiteJantar ?? 65.0;

  const reembolsoHospedagem = Math.min(custoHospedagem, limHotel);
  const reembolsoAlimentacao = Math.min(custoCafe, limCafe) + Math.min(custoAlmoco, limAlmoco) + Math.min(custoJantar, limJantar);

  const extrasEmpresaSum = (viagem.despesasExtras || []).reduce((acc, e) => acc + (e.valorEmpresa ?? e.valorGasto ?? 0), 0);
  const reembolsoOutras = politica.reembolsaOutrasDespesas ? outrasDespesasGasto : 0;
  const reembolsoExtras = extrasEmpresaSum + reembolsoOutras;

  const reembolsoTotalAprovado = reembolsoKm + reembolsoPedagio + reembolsoHospedagem + reembolsoAlimentacao + reembolsoExtras;

  const diferencaEmpresa = reembolsoTotalAprovado - custoTotalEfetivo;

  return {
    kmBaseIdaVolta,
    kmInterno,
    kmTotal,
    litrosCombustivel,
    custoCombustivel,
    custoPedagio,
    custoHospedagem,
    custoAlimentacao,
    custoExtras,
    custoTotalEfetivo,
    reembolsoKm,
    reembolsoPedagio,
    reembolsoHospedagem,
    reembolsoAlimentacao,
    reembolsoExtras,
    reembolsoTotalAprovado,
    diferencaEmpresa
  };
}

/**
 * Consolidação geral de indicadores acumulados.
 */
export function calculateConsolidadoGeral(
  viagens: ViagemDeslocamento[],
  veiculo: VeiculoInfo,
  politica: ReembolsoPolitica
) {
  let totalKmRodado = 0;
  let totalCustoCombustivel = 0;
  let totalCustoEfetivo = 0;
  let totalReembolsoAprovado = 0;
  let totalPedagios = 0;
  let totalHospedagem = 0;
  let totalAlimentacao = 0;
  let totalExtras = 0;

  viagens.forEach(v => {
    const calc = calculateCustosViagem(v, veiculo, politica);
    totalKmRodado += calc.kmTotal;
    totalCustoCombustivel += calc.custoCombustivel;
    totalCustoEfetivo += calc.custoTotalEfetivo;
    totalReembolsoAprovado += calc.reembolsoTotalAprovado;
    totalPedagios += calc.custoPedagio;
    totalHospedagem += calc.custoHospedagem;
    totalAlimentacao += calc.custoAlimentacao;
    totalExtras += calc.custoExtras;
  });

  const totalManutencoes = (veiculo.manutencoes || []).reduce((acc, m) => acc + (m.valor || 0), 0);
  const custoGeralComManutencao = totalCustoEfetivo + totalManutencoes;
  const diferencaTotal = totalReembolsoAprovado - totalCustoEfetivo;

  return {
    totalViagens: viagens.length,
    totalKmRodado,
    totalCustoCombustivel,
    totalCustoEfetivo,
    totalReembolsoAprovado,
    totalPedagios,
    totalHospedagem,
    totalAlimentacao,
    totalExtras,
    totalManutencoes,
    custoGeralComManutencao,
    diferencaTotal,
    custoMedioPorKm: totalKmRodado > 0 ? (custoGeralComManutencao / totalKmRodado) : 0
  };
}
