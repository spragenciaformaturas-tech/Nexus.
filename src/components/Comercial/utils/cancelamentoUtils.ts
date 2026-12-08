import { Comissao, CancelamentoInfo, Phase, CommissionHistoryEntry, AndamentoHistoryEntry } from '../types/types';
import { generateUUID } from '../../../utils/entityUtils';

/**
 * Verifica se uma turma é elegível para cancelamento.
 * Regra do negócio: O botão de cancelamento deve estar disponível apenas para turmas que 
 * já avançaram para uma etapa em que exista efetivamente um contrato/fechamento registrado
 * (Contrato/Assinado, Arrecadação, Pré-Evento, Concluído ou com assinatura registrada).
 * Não permitir em Prospecção ou Negociação sem contrato/fechamento.
 */
export function podeRegistrarCancelamento(turma: Comissao | null | undefined): boolean {
  if (!turma) return false;

  // Se já está cancelada, não precisa registrar novo cancelamento
  if (turma.phase === 'cancelado' || turma.andamentoStatus === 'cancelado') {
    return false;
  }

  // Etapas posteriores à negociação com contrato/fechamento
  const etapasComContrato: Phase[] = ['contrato', 'arrecadacao', 'pre_evento', 'concluido'];
  if (etapasComContrato.includes(turma.phase)) {
    return true;
  }

  // Ou se tiver data de assinatura / OK formalizado
  if (turma.signatureDate && (turma.projectValue || 0) > 0) {
    return true;
  }

  return false;
}

/**
 * Aplica o registro de cancelamento a uma comissão sem apagar dados históricos.
 */
export function aplicarCancelamentoComissao(
  turma: Comissao, 
  cancelamentoInfo: CancelamentoInfo,
  usuarioResponsavel: string = 'Operador Comercial'
): Comissao {
  const dataHoje = cancelamentoInfo.dataCancelamento;
  const motivoTexto = cancelamentoInfo.motivoCancelamento;

  // Cria entrada no histórico de comissão
  const novaEntradaComissao: CommissionHistoryEntry = {
    id: generateUUID(),
    date: dataHoje,
    description: `🔴 CANCELAMENTO FORMALIZADO: Motivo: "${motivoTexto}". Valor Contrato: R$ ${cancelamentoInfo.valorContratoCancelado.toLocaleString('pt-BR')}. Adesão: ${cancelamentoInfo.percentualAdesaoCancelamento ?? 0}%. Resp: ${cancelamentoInfo.responsavelCancelamento}.${cancelamentoInfo.observacoes ? ` Obs: ${cancelamentoInfo.observacoes}` : ''}`
  };

  // Cria entrada no histórico de andamento
  const novaEntradaAndamento: AndamentoHistoryEntry = {
    id: generateUUID(),
    status: 'cancelado',
    date: dataHoje,
    responsible: cancelamentoInfo.responsavelCancelamento || usuarioResponsavel,
    motivoPerda: `Cancelamento: ${motivoTexto}`
  };

  const updated: Comissao = {
    ...turma,
    phase: 'cancelado',
    andamentoStatus: 'cancelado',
    cancelamentoInfo: {
      ...cancelamentoInfo,
      etapaAnterior: cancelamentoInfo.etapaAnterior || turma.phase
    },
    commissionHistory: [novaEntradaComissao, ...(turma.commissionHistory || [])],
    andamentoHistory: [novaEntradaAndamento, ...(turma.andamentoHistory || [])]
  };

  return updated;
}
