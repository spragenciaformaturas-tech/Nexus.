import { Comissao, RelatorioComercialItem, RelatorioComercialFiltros, RelatorioComercialIndicadores, Phase } from '../types/types';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// Labels amigáveis para as fases comerciais
export const PHASE_LABELS: Record<Phase, string> = {
  prospeccao: 'Prospecção',
  negociacao: 'Negociação',
  confirmado: 'Confirmado',
  contrato: 'Contrato Assinado',
  arrecadacao: 'Arrecadação',
  pre_evento: 'Pré-Evento',
  concluido: 'Concluído',
  cancelado: 'Cancelado',
  perdido: 'Perdido'
};

/**
 * Formata data no padrão brasileiro (DD/MM/AAAA)
 * Se não informada ou inválida, retorna 'Não informado'
 */
export function formatBRDate(dateStr?: string | null): string {
  if (!dateStr || dateStr.trim() === '' || dateStr.toLowerCase() === 'não informado') {
    return 'Não informado';
  }
  // Se já estiver no formato DD/MM/AAAA
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateStr)) {
    return dateStr;
  }
  // Formato YYYY-MM-DD
  const parts = dateStr.split('T')[0].split('-');
  if (parts.length === 3 && parts[0].length === 4) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return dateStr;
}

/**
 * Formata valores monetários em R$ com suporte ao modo de privacidade financeira
 */
export function formatMoneyBR(val?: number | null, hideFinancialValues: boolean = false): string {
  if (hideFinancialValues) return '••••••';
  if (val === null || val === undefined || isNaN(val)) {
    return 'Não informado';
  }
  return `R$ ${val.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/**
 * Normaliza uma Comissao para item do relatório comercial
 * Sem inventar dados e sem preencher retroativamente com datas fictícias
 */
export function normalizeRelatorioItem(c: Comissao): RelatorioComercialItem {
  // 0. Data de Cadastro do Projeto (proveniente de createdAt imutável, sem inventar datas)
  let dataCadastro: string | null = null;
  if (c.createdAt && typeof c.createdAt === 'string' && c.createdAt.trim() !== '') {
    dataCadastro = c.createdAt.split('T')[0];
  }

  // 1. Data de Início Efetiva da Negociação Comercial
  let dataInicio: string | null = null;
  if (c.dataInicioNegociacao && c.dataInicioNegociacao.trim() !== '') {
    dataInicio = c.dataInicioNegociacao.split('T')[0];
  } else if (c.negotiationStartDate && c.negotiationStartDate.trim() !== '') {
    dataInicio = c.negotiationStartDate.split('T')[0];
  }

  // 2. Data de Fechamento Efetivo Comercial
  let dataFechamento: string | null = null;
  if (c.dataFechamentoComercial && c.dataFechamentoComercial.trim() !== '') {
    dataFechamento = c.dataFechamentoComercial.split('T')[0];
  } else if (c.negotiationEndDate && c.negotiationEndDate.trim() !== '') {
    dataFechamento = c.negotiationEndDate.split('T')[0];
  } else if (
    ['confirmado', 'contrato', 'arrecadacao', 'pre_evento', 'concluido'].includes(c.phase) &&
    c.signatureDate &&
    c.signatureDate.trim() !== ''
  ) {
    dataFechamento = c.signatureDate.split('T')[0];
  }

  // 3. Data de Assinatura do Contrato
  let dataAssinatura: string | null = null;
  if (c.signatureDate && c.signatureDate.trim() !== '') {
    dataAssinatura = c.signatureDate.split('T')[0];
  }

  // 4. Valores
  const valorInicial: number | null = typeof c.valorInicial === 'number' && !isNaN(c.valorInicial) ? c.valorInicial : null;
  let valorFinal: number | null = null;
  if (typeof c.projectValue === 'number' && !isNaN(c.projectValue) && c.projectValue > 0) {
    valorFinal = c.projectValue;
  } else if (typeof c.fundraisingGoal === 'number' && !isNaN(c.fundraisingGoal) && c.fundraisingGoal > 0) {
    valorFinal = c.fundraisingGoal;
  }

  // 5. Categorização de status
  const isFechada = ['confirmado', 'contrato', 'arrecadacao', 'pre_evento', 'concluido'].includes(c.phase);
  const isAberta = ['prospeccao', 'negociacao'].includes(c.phase);
  const isPerdidaOuCancelada = ['perdido', 'cancelado'].includes(c.phase);

  // 6. Motivo da perda / cancelamento
  let motivoPerda: string | null = null;
  if (c.phase === 'perdido') {
    motivoPerda = c.andamentoPerdaMotivo || c.observacaoPerdido || 'Não informado';
  } else if (c.phase === 'cancelado') {
    motivoPerda = c.cancelamentoInfo?.motivoCancelamento || c.andamentoPerdaMotivo || 'Cancelamento registrado';
  }

  // 7. Responsável Comercial
  const responsavelComercial: string | null = 
    c.responsavelComercial || c.andamentoResponsible || c.responsavel || null;

  // 8. Tempo de negociação em dias (início -> fechamento, se ambas as datas válidas existirem e forem coerentes)
  let diasNegociacao: number | null = null;
  if (dataInicio && dataFechamento) {
    const tInicio = new Date(dataInicio).getTime();
    const tFim = new Date(dataFechamento).getTime();
    if (!isNaN(tInicio) && !isNaN(tFim) && tFim >= tInicio) {
      diasNegociacao = Math.round((tFim - tInicio) / (1000 * 60 * 60 * 24));
    }
  }

  // 9. Tempo entre cadastro do projeto e fechamento (se ambas as datas válidas existirem e forem coerentes)
  let diasCadastroAoFechamento: number | null = null;
  if (dataCadastro && dataFechamento) {
    const tCad = new Date(dataCadastro).getTime();
    const tFim = new Date(dataFechamento).getTime();
    if (!isNaN(tCad) && !isNaN(tFim) && tFim >= tCad) {
      diasCadastroAoFechamento = Math.round((tFim - tCad) / (1000 * 60 * 60 * 24));
    }
  }

  return {
    id: c.id,
    turmaName: c.name || 'Sem Nome',
    instituicao: c.university || 'Não informada',
    cidade: c.cidade || 'Não informada',
    curso: c.course || 'Não informado',
    anoFormatura: c.graduationYear || new Date().getFullYear(),
    dataCadastro,
    dataInicioNegociacao: dataInicio,
    valorInicial,
    valorFinal,
    dataFechamentoComercial: dataFechamento,
    dataAssinaturaContrato: dataAssinatura,
    status: c.phase,
    statusLabel: PHASE_LABELS[c.phase] || c.phase,
    isFechada,
    isAberta,
    isPerdidaOuCancelada,
    motivoPerda,
    responsavelComercial,
    diasNegociacao,
    diasCadastroAoFechamento,
    originalComissao: c
  };
}

/**
 * Filtra e ordena os registros conforme os filtros selecionados
 */
export function filterRelatorioItems(
  items: RelatorioComercialItem[],
  filtros: RelatorioComercialFiltros
): RelatorioComercialItem[] {
  return items.filter(item => {
    // 1. Busca textual por nome da turma, curso, instituição ou cidade
    if (filtros.buscaTexto && filtros.buscaTexto.trim() !== '') {
      const q = filtros.buscaTexto.toLowerCase().trim();
      const match = 
        item.turmaName.toLowerCase().includes(q) ||
        item.curso.toLowerCase().includes(q) ||
        item.instituicao.toLowerCase().includes(q) ||
        item.cidade.toLowerCase().includes(q);
      if (!match) return false;
    }

    // 2. Filtro Período de Cadastro do Projeto (dataCadastroDe / dataCadastroAte)
    if (filtros.dataCadastroDe) {
      if (!item.dataCadastro || item.dataCadastro < filtros.dataCadastroDe) {
        return false;
      }
    }
    if (filtros.dataCadastroAte) {
      if (!item.dataCadastro || item.dataCadastro > filtros.dataCadastroAte) {
        return false;
      }
    }

    // 3. Filtro Período de Início da Negociação (dataInicioDe / dataInicioAte)
    if (filtros.dataInicioDe) {
      if (!item.dataInicioNegociacao || item.dataInicioNegociacao < filtros.dataInicioDe) {
        return false;
      }
    }
    if (filtros.dataInicioAte) {
      if (!item.dataInicioNegociacao || item.dataInicioNegociacao > filtros.dataInicioAte) {
        return false;
      }
    }

    // 4. Filtro Período de Fechamento (dataFechamentoDe / dataFechamentoAte)
    if (filtros.dataFechamentoDe) {
      if (!item.dataFechamentoComercial || item.dataFechamentoComercial < filtros.dataFechamentoDe) {
        return false;
      }
    }
    if (filtros.dataFechamentoAte) {
      if (!item.dataFechamentoComercial || item.dataFechamentoComercial > filtros.dataFechamentoAte) {
        return false;
      }
    }

    // 5. Cidade
    if (filtros.cidade && filtros.cidade !== 'all') {
      if (item.cidade.toLowerCase() !== filtros.cidade.toLowerCase()) return false;
    }

    // 6. Instituição
    if (filtros.instituicao && filtros.instituicao !== 'all') {
      if (item.instituicao.toLowerCase() !== filtros.instituicao.toLowerCase()) return false;
    }

    // 7. Curso
    if (filtros.curso && filtros.curso !== 'all') {
      if (item.curso.toLowerCase() !== filtros.curso.toLowerCase()) return false;
    }

    // 8. Ano da Formatura
    if (filtros.anoFormatura && filtros.anoFormatura !== 'all') {
      if (item.anoFormatura.toString() !== filtros.anoFormatura.toString()) return false;
    }

    // 9. Status da Negociação
    if (filtros.status && filtros.status !== 'all') {
      if (filtros.status === 'fechadas') {
        if (!item.isFechada) return false;
      } else if (filtros.status === 'abertas') {
        if (!item.isAberta) return false;
      } else if (filtros.status === 'perdidas') {
        if (!item.isPerdidaOuCancelada) return false;
      } else {
        if (item.status !== filtros.status) return false;
      }
    }

    // 10. Responsável Comercial
    if (filtros.responsavelComercial && filtros.responsavelComercial !== 'all') {
      if (!item.responsavelComercial || item.responsavelComercial.toLowerCase() !== filtros.responsavelComercial.toLowerCase()) {
        return false;
      }
    }

    return true;
  }).sort((a, b) => {
    // Ordenação
    const factor = filtros.ordem === 'asc' ? 1 : -1;

    if (filtros.ordenarPor === 'dataCadastro') {
      const dateA = a.dataCadastro || '';
      const dateB = b.dataCadastro || '';
      if (!dateA && !dateB) return 0;
      if (!dateA) return 1;
      if (!dateB) return -1;
      return dateA.localeCompare(dateB) * factor;
    }

    if (filtros.ordenarPor === 'dataInicio') {
      const dateA = a.dataInicioNegociacao || '';
      const dateB = b.dataInicioNegociacao || '';
      if (!dateA && !dateB) return 0;
      if (!dateA) return 1;
      if (!dateB) return -1;
      return dateA.localeCompare(dateB) * factor;
    }

    if (filtros.ordenarPor === 'dataFechamento') {
      const dateA = a.dataFechamentoComercial || '';
      const dateB = b.dataFechamentoComercial || '';
      if (!dateA && !dateB) return 0;
      if (!dateA) return 1;
      if (!dateB) return -1;
      return dateA.localeCompare(dateB) * factor;
    }

    if (filtros.ordenarPor === 'valorFinal') {
      const vA = a.valorFinal || 0;
      const vB = b.valorFinal || 0;
      return (vA - vB) * factor;
    }

    if (filtros.ordenarPor === 'valorInicial') {
      const vA = a.valorInicial || 0;
      const vB = b.valorInicial || 0;
      return (vA - vB) * factor;
    }

    // Padrão: por nome da turma
    return a.turmaName.localeCompare(b.turmaName) * factor;
  });
}

/**
 * Calcula indicadores consolidados estritamente a partir dos itens filtrados
 * Regra: Não somar negociações abertas ou perdidas ao total de valores fechados.
 * Não contabilizar uma mesma turma mais de uma vez.
 */
export function calculateRelatorioIndicadores(items: RelatorioComercialItem[]): RelatorioComercialIndicadores {
  const totalNegociacoes = items.length;
  let turmasFechadas = 0;
  let negociacoesAbertas = 0;
  let negociacoesPerdidas = 0;
  let somaValoresFechados = 0;
  let somaValoresEmAndamento = 0;

  let totalDiasTempoMedio = 0;
  let quantidadeComTempoValido = 0;

  let totalDiasCadastroFechamento = 0;
  let quantidadeComTempoCadastroValido = 0;

  for (const item of items) {
    if (item.isFechada) {
      turmasFechadas++;
      if (item.valorFinal && item.valorFinal > 0) {
        somaValoresFechados += item.valorFinal;
      }
      // Tempo médio somente entre início e fechamento de registros que tenham as duas datas válidas e cronologicamente coerentes
      if (item.diasNegociacao !== null && item.diasNegociacao >= 0) {
        totalDiasTempoMedio += item.diasNegociacao;
        quantidadeComTempoValido++;
      }
      // Tempo médio entre cadastro do projeto e fechamento (somente registros válidos e cronologicamente coerentes)
      if (item.diasCadastroAoFechamento !== null && item.diasCadastroAoFechamento >= 0) {
        totalDiasCadastroFechamento += item.diasCadastroAoFechamento;
        quantidadeComTempoCadastroValido++;
      }
    } else if (item.isAberta) {
      negociacoesAbertas++;
      const val = item.valorFinal ?? item.valorInicial ?? 0;
      if (val > 0) {
        somaValoresEmAndamento += val;
      }
    } else if (item.isPerdidaOuCancelada) {
      negociacoesPerdidas++;
    }
  }

  const tempoMedioDias = quantidadeComTempoValido > 0 
    ? Math.round(totalDiasTempoMedio / quantidadeComTempoValido) 
    : null;

  const tempoMedioMeses = tempoMedioDias !== null 
    ? Number((tempoMedioDias / 30.417).toFixed(1)) 
    : null;

  const tempoMedioCadastroFechamentoDias = quantidadeComTempoCadastroValido > 0 
    ? Math.round(totalDiasCadastroFechamento / quantidadeComTempoCadastroValido) 
    : null;

  const tempoMedioCadastroFechamentoMeses = tempoMedioCadastroFechamentoDias !== null 
    ? Number((tempoMedioCadastroFechamentoDias / 30.417).toFixed(1)) 
    : null;

  return {
    totalNegociacoes,
    turmasFechadas,
    negociacoesAbertas,
    negociacoesPerdidas,
    somaValoresFechados,
    somaValoresEmAndamento,
    tempoMedioDias,
    tempoMedioMeses,
    quantidadeComTempoValido,
    tempoMedioCadastroFechamentoDias,
    tempoMedioCadastroFechamentoMeses,
    quantidadeComTempoCadastroValido
  };
}

/**
 * Exportação para CSV (RFC-4180 compatível com Excel, codificação UTF-8 com BOM)
 */
export function exportRelatorioToCSV(
  items: RelatorioComercialItem[],
  filtros: RelatorioComercialFiltros,
  hideFinancialValues: boolean
) {
  const headers = [
    'Turma',
    'Instituição',
    'Cidade',
    'Curso',
    'Ano Formatura',
    'Data Cadastro Projeto',
    'Início Negociação',
    'Valor Inicial',
    'Valor Final Negociado',
    'Data Fechamento Comercial',
    'Data Assinatura Contrato',
    'Status Negociação',
    'Motivo da Perda / Cancelamento',
    'Responsável Comercial',
    'Tempo Início ao Fechamento (Dias)',
    'Tempo Cadastro ao Fechamento (Dias)'
  ];

  const escapeCSV = (field: any) => {
    if (field === null || field === undefined) return '""';
    const str = String(field).replace(/"/g, '""');
    return `"${str}"`;
  };

  const rows = items.map(item => [
    escapeCSV(item.turmaName),
    escapeCSV(item.instituicao),
    escapeCSV(item.cidade),
    escapeCSV(item.curso),
    escapeCSV(item.anoFormatura),
    escapeCSV(formatBRDate(item.dataCadastro)),
    escapeCSV(formatBRDate(item.dataInicioNegociacao)),
    escapeCSV(formatMoneyBR(item.valorInicial, hideFinancialValues)),
    escapeCSV(formatMoneyBR(item.valorFinal, hideFinancialValues)),
    escapeCSV(formatBRDate(item.dataFechamentoComercial)),
    escapeCSV(formatBRDate(item.dataAssinaturaContrato)),
    escapeCSV(item.statusLabel),
    escapeCSV(item.motivoPerda || 'N/A'),
    escapeCSV(item.responsavelComercial || 'Não informado'),
    escapeCSV(item.diasNegociacao !== null ? `${item.diasNegociacao} dias` : 'N/A'),
    escapeCSV(item.diasCadastroAoFechamento !== null ? `${item.diasCadastroAoFechamento} dias` : 'N/A')
  ]);

  const csvContent = '\uFEFF' + [
    headers.map(escapeCSV).join(';'),
    ...rows.map(r => r.join(';'))
  ].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const nowStr = new Date().toISOString().split('T')[0];
  link.setAttribute('href', url);
  link.setAttribute('download', `relatorio_comercial_negociacoes_${nowStr}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Exportação para Excel (.xlsx) com múltiplas colunas formatadas
 */
export function exportRelatorioToExcel(
  items: RelatorioComercialItem[],
  filtros: RelatorioComercialFiltros,
  indicadores: RelatorioComercialIndicadores,
  hideFinancialValues: boolean
) {
  const data = items.map(item => ({
    'Nome da Turma': item.turmaName,
    'Instituição': item.instituicao,
    'Cidade': item.cidade,
    'Curso': item.curso,
    'Ano Formatura': item.anoFormatura,
    'Data de Cadastro do Projeto': formatBRDate(item.dataCadastro),
    'Início Negociação': formatBRDate(item.dataInicioNegociacao),
    'Valor Inicial (R$)': hideFinancialValues 
      ? '••••••' 
      : (item.valorInicial !== null ? item.valorInicial : 'Não informado'),
    'Valor Final Negociado (R$)': hideFinancialValues 
      ? '••••••' 
      : (item.valorFinal !== null ? item.valorFinal : 'Não informado'),
    'Data Fechamento Comercial': formatBRDate(item.dataFechamentoComercial),
    'Data Assinatura Contrato': formatBRDate(item.dataAssinaturaContrato),
    'Status Atual': item.statusLabel,
    'Motivo da Perda / Cancelamento': item.motivoPerda || 'N/A',
    'Responsável Comercial': item.responsavelComercial || 'Não informado',
    'Tempo Início ao Fechamento (Dias)': item.diasNegociacao !== null ? item.diasNegociacao : 'N/A',
    'Tempo Cadastro ao Fechamento (Dias)': item.diasCadastroAoFechamento !== null ? item.diasCadastroAoFechamento : 'N/A'
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);

  // Auto-ajuste aproximado de largura das colunas
  const colWidths = [
    { wch: 28 }, // Turma
    { wch: 22 }, // Instituição
    { wch: 18 }, // Cidade
    { wch: 20 }, // Curso
    { wch: 14 }, // Ano
    { wch: 20 }, // Data Cadastro
    { wch: 18 }, // Início
    { wch: 20 }, // Valor Inicial
    { wch: 24 }, // Valor Final
    { wch: 24 }, // Fechamento
    { wch: 22 }, // Assinatura
    { wch: 18 }, // Status
    { wch: 28 }, // Motivo Perda
    { wch: 22 }, // Responsável
    { wch: 24 }, // Tempo Início Dias
    { wch: 26 }  // Tempo Cadastro Dias
  ];
  worksheet['!cols'] = colWidths;

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Relatório Comercial');

  // Adicionar aba de Resumo e Indicadores
  const resumoData = [
    { Indicador: 'Total de Negociações', Valor: indicadores.totalNegociacoes },
    { Indicador: 'Turmas Fechadas', Valor: indicadores.turmasFechadas },
    { Indicador: 'Negociações em Aberto', Valor: indicadores.negociacoesAbertas },
    { Indicador: 'Negociações Perdidas / Canceladas', Valor: indicadores.negociacoesPerdidas },
    { Indicador: 'Soma dos Valores Fechados (R$)', Valor: hideFinancialValues ? '••••••' : indicadores.somaValoresFechados },
    { Indicador: 'Soma dos Valores em Aberto (R$)', Valor: hideFinancialValues ? '••••••' : indicadores.somaValoresEmAndamento },
    { Indicador: 'Tempo Médio (Início ao Fechamento - Dias)', Valor: indicadores.tempoMedioDias !== null ? `${indicadores.tempoMedioDias} dias` : 'Não calculável' },
    { Indicador: 'Tempo Médio (Início ao Fechamento - Meses)', Valor: indicadores.tempoMedioMeses !== null ? `${indicadores.tempoMedioMeses} meses` : 'Não calculável' },
    { Indicador: 'Tempo Médio (Cadastro ao Fechamento - Dias)', Valor: indicadores.tempoMedioCadastroFechamentoDias !== null ? `${indicadores.tempoMedioCadastroFechamentoDias} dias` : 'Não calculável' },
    { Indicador: 'Tempo Médio (Cadastro ao Fechamento - Meses)', Valor: indicadores.tempoMedioCadastroFechamentoMeses !== null ? `${indicadores.tempoMedioCadastroFechamentoMeses} meses` : 'Não calculável' },
    { Indicador: 'Data de Geração do Relatório', Valor: new Date().toLocaleString('pt-BR') }
  ];
  const resumoSheet = XLSX.utils.json_to_sheet(resumoData);
  resumoSheet['!cols'] = [{ wch: 38 }, { wch: 25 }];
  XLSX.utils.book_append_sheet(workbook, resumoSheet, 'Indicadores Consolidados');

  const nowStr = new Date().toISOString().split('T')[0];
  XLSX.writeFile(workbook, `relatorio_comercial_negociacoes_${nowStr}.xlsx`);
}

/**
 * Exportação profissional para PDF (A4 Paisagem, sem cortes, repetindo cabeçalhos, numeração de páginas)
 */
export function exportRelatorioToPDF(
  items: RelatorioComercialItem[],
  filtros: RelatorioComercialFiltros,
  indicadores: RelatorioComercialIndicadores,
  hideFinancialValues: boolean
) {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4'
  });

  const now = new Date();
  const dataGeracaoStr = now.toLocaleDateString('pt-BR') + ' às ' + now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  // 1. Cabeçalho do Relatório
  doc.setFillColor(23, 23, 23); // #171717
  doc.rect(0, 0, 297, 24, 'F');

  // Linha dourada Nexus
  doc.setFillColor(201, 162, 39); // #C9A227
  doc.rect(0, 23.5, 297, 1, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('NEXUS — RELATÓRIO COMERCIAL DE NEGOCIAÇÕES', 14, 11);

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(184, 184, 184);
  doc.text('Inteligência Comercial, Histórico de Vendas e Acompanhamento de Resultados', 14, 17);

  doc.text(`Gerado em: ${dataGeracaoStr}`, 283, 11, { align: 'right' });
  doc.text('Nexus Graduation Suite', 283, 17, { align: 'right' });

  // 2. Bloco de Filtros Aplicados
  let posY = 29;
  doc.setTextColor(60, 60, 60);
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'bold');
  doc.text('FILTROS APLICADOS:', 14, posY);

  doc.setFont('helvetica', 'normal');
  const filtrosTextoParts: string[] = [];
  if (filtros.buscaTexto) filtrosTextoParts.push(`Busca: "${filtros.buscaTexto}"`);
  if (filtros.dataCadastroDe || filtros.dataCadastroAte) {
    filtrosTextoParts.push(`Cadastro: ${formatBRDate(filtros.dataCadastroDe) || 'Início'} até ${formatBRDate(filtros.dataCadastroAte) || 'Hoje'}`);
  }
  if (filtros.dataInicioDe || filtros.dataInicioAte) {
    filtrosTextoParts.push(`Início Negoc.: ${formatBRDate(filtros.dataInicioDe) || 'Início'} até ${formatBRDate(filtros.dataInicioAte) || 'Hoje'}`);
  }
  if (filtros.dataFechamentoDe || filtros.dataFechamentoAte) {
    filtrosTextoParts.push(`Fechamento: ${formatBRDate(filtros.dataFechamentoDe) || 'Início'} até ${formatBRDate(filtros.dataFechamentoAte) || 'Hoje'}`);
  }
  if (filtros.cidade && filtros.cidade !== 'all') filtrosTextoParts.push(`Cidade: ${filtros.cidade}`);
  if (filtros.instituicao && filtros.instituicao !== 'all') filtrosTextoParts.push(`Instituição: ${filtros.instituicao}`);
  if (filtros.curso && filtros.curso !== 'all') filtrosTextoParts.push(`Curso: ${filtros.curso}`);
  if (filtros.anoFormatura && filtros.anoFormatura !== 'all') filtrosTextoParts.push(`Ano: ${filtros.anoFormatura}`);
  if (filtros.status && filtros.status !== 'all') filtrosTextoParts.push(`Status: ${filtros.status}`);
  if (filtros.responsavelComercial && filtros.responsavelComercial !== 'all') filtrosTextoParts.push(`Resp: ${filtros.responsavelComercial}`);

  const filtrosTexto = filtrosTextoParts.length > 0 ? filtrosTextoParts.join(' | ') : 'Nenhum filtro restritivo (exibindo base completa filtrada)';
  doc.text(filtrosTexto, 45, posY);

  // 3. Bloco de Indicadores Comerciais Consolidados (Caixas com estilo executivo)
  posY = 34;
  const kpiBoxWidth = 37;
  const kpiBoxHeight = 16;
  const startX = 14;

  const kpis = [
    { label: 'Total Negociações', val: `${indicadores.totalNegociacoes}` },
    { label: 'Turmas Fechadas', val: `${indicadores.turmasFechadas}` },
    { label: 'Em Negociação', val: `${indicadores.negociacoesAbertas}` },
    { label: 'Perdidas / Cancel.', val: `${indicadores.negociacoesPerdidas}` },
    { label: 'Total Fechado', val: formatMoneyBR(indicadores.somaValoresFechados, hideFinancialValues) },
    { 
      label: 'Méd. Início-Fech.', 
      val: indicadores.tempoMedioDias !== null 
        ? `${indicadores.tempoMedioDias} d (~${indicadores.tempoMedioMeses}m)` 
        : 'Não informado' 
    },
    { 
      label: 'Méd. Cad.-Fech.', 
      val: indicadores.tempoMedioCadastroFechamentoDias !== null 
        ? `${indicadores.tempoMedioCadastroFechamentoDias} d (~${indicadores.tempoMedioCadastroFechamentoMeses}m)` 
        : 'Não informado' 
    }
  ];

  kpis.forEach((kpi, idx) => {
    const x = startX + idx * (kpiBoxWidth + 1.8);
    // Background
    doc.setFillColor(248, 248, 248);
    doc.setDrawColor(215, 215, 215);
    doc.roundedRect(x, posY, kpiBoxWidth, kpiBoxHeight, 1.5, 1.5, 'FD');

    // Label
    doc.setFontSize(6.2);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(110, 110, 110);
    doc.text(kpi.label.toUpperCase(), x + 2.5, posY + 5);

    // Value
    doc.setFontSize(8.2);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(idx === 4 ? 180 : idx === 1 ? 34 : 20, idx === 4 ? 130 : idx === 1 ? 139 : 20, idx === 4 ? 20 : idx === 1 ? 34 : 20);
    doc.text(kpi.val, x + 2.5, posY + 12);
  });

  // 4. Tabela de Negociações Detalhada
  const tableStartY = posY + kpiBoxHeight + 5;

  const tableHead = [[
    'Turma',
    'Instituição / Cidade',
    'Curso / Ano',
    'Dt. Cadastro',
    'Início Negoc.',
    'Vl. Inicial',
    'Vl. Final Negociado',
    'Fechamento',
    'Assinatura',
    'Status',
    'Motivo Perda / Canc.',
    'Resp. Comercial'
  ]];

  const tableBody = items.map(item => [
    item.turmaName,
    `${item.instituicao}\n${item.cidade}`,
    `${item.curso}\nAno ${item.anoFormatura}`,
    formatBRDate(item.dataCadastro),
    formatBRDate(item.dataInicioNegociacao),
    formatMoneyBR(item.valorInicial, hideFinancialValues),
    formatMoneyBR(item.valorFinal, hideFinancialValues),
    formatBRDate(item.dataFechamentoComercial),
    formatBRDate(item.dataAssinaturaContrato),
    item.statusLabel,
    item.motivoPerda || '—',
    item.responsavelComercial || 'Não informado'
  ]);

  autoTable(doc, {
    startY: tableStartY,
    head: tableHead,
    body: tableBody,
    theme: 'grid',
    styles: {
      fontSize: 6.8,
      cellPadding: 1.8,
      textColor: [30, 30, 30],
      lineColor: [225, 225, 225],
      lineWidth: 0.1,
      overflow: 'linebreak'
    },
    headStyles: {
      fillColor: [23, 23, 23],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 7.0,
      halign: 'left'
    },
    alternateRowStyles: {
      fillColor: [250, 250, 250]
    },
    columnStyles: {
      0: { cellWidth: 36, fontStyle: 'bold' }, // Turma
      1: { cellWidth: 32 },                    // Inst / Cid
      2: { cellWidth: 26 },                    // Curso / Ano
      3: { cellWidth: 17, halign: 'center' },   // Dt Cadastro
      4: { cellWidth: 17, halign: 'center' },   // Início
      5: { cellWidth: 19, halign: 'right' },    // Vl Inicial
      6: { cellWidth: 21, halign: 'right', fontStyle: 'bold' }, // Vl Final
      7: { cellWidth: 17, halign: 'center' },   // Fechamento
      8: { cellWidth: 17, halign: 'center' },   // Assinatura
      9: { cellWidth: 21, halign: 'center' },   // Status
      10: { cellWidth: 24 },                   // Motivo Perda
      11: { cellWidth: 22 }                    // Responsável
    },
    margin: { top: 26, right: 14, bottom: 15, left: 14 },
    showHead: 'everyPage',
    didDrawPage: (data) => {
      // Rodapé com numeração de página
      const pageCount = (doc as any).internal.getNumberOfPages();
      const currentPage = data.pageNumber;

      doc.setFontSize(7);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(140, 140, 140);
      doc.text(
        `NEXUS Gestão de Formaturas • Relatório Confidencial • Página ${currentPage} de ${pageCount}`,
        14,
        202
      );

      doc.text(
        `Registros listados nesta página: ${data.table.body.length}`,
        283,
        202,
        { align: 'right' }
      );
    }
  });

  const nowStr = new Date().toISOString().split('T')[0];
  doc.save(`relatorio_comercial_negociacoes_${nowStr}.pdf`);
}
