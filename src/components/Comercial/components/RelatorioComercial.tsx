import React, { useState, useMemo } from 'react';
import { Comissao, RelatorioComercialFiltros } from '../types/types';
import { 
  normalizeRelatorioItem, 
  filterRelatorioItems, 
  calculateRelatorioIndicadores,
  exportRelatorioToCSV,
  exportRelatorioToExcel,
  exportRelatorioToPDF,
  formatBRDate,
  formatMoneyBR,
  PHASE_LABELS
} from '../utils/relatorioComercialUtils';
import { ModalEditarDadosComerciais } from './ModalEditarDadosComerciais';
import { RelatorioComercialPrintModal } from './RelatorioComercialPrintModal';
import { 
  FileText, 
  Download, 
  Printer, 
  Search, 
  Filter, 
  RotateCcw, 
  ArrowUpDown, 
  Calendar, 
  DollarSign, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  Building2, 
  MapPin, 
  GraduationCap, 
  User, 
  Edit,
  ExternalLink,
  ChevronDown,
  Info
} from 'lucide-react';

interface RelatorioComercialProps {
  comissoes: Comissao[];
  onUpdateComissao: (updated: Comissao) => void;
  hideFinancialValues: boolean;
  onNavigateToTurma?: (turmaId: string) => void;
}

export const RelatorioComercial: React.FC<RelatorioComercialProps> = ({
  comissoes,
  onUpdateComissao,
  hideFinancialValues,
  onNavigateToTurma
}) => {
  // Estado dos filtros
  const [filtros, setFiltros] = useState<RelatorioComercialFiltros>({
    dataCadastroDe: '',
    dataCadastroAte: '',
    dataInicioDe: '',
    dataInicioAte: '',
    dataFechamentoDe: '',
    dataFechamentoAte: '',
    cidade: 'all',
    instituicao: 'all',
    curso: 'all',
    anoFormatura: 'all',
    status: 'all',
    responsavelComercial: 'all',
    buscaTexto: '',
    ordenarPor: 'nome',
    ordem: 'asc'
  });

  // Modal de edição rápida de dados comerciais
  const [editingComissao, setEditingComissao] = useState<Comissao | null>(null);

  // Modal de visualização para impressão
  const [showPrintModal, setShowPrintModal] = useState<boolean>(false);

  // Painel de filtros expansível em telas menores
  const [showFiltersPanel, setShowFiltersPanel] = useState<boolean>(true);

  // 1. Normalização dos itens a partir da lista original de comissões
  const allItems = useMemo(() => {
    return comissoes.map(normalizeRelatorioItem);
  }, [comissoes]);

  // 2. Extração dinâmica de opções únicas para os selects dos filtros
  const filterOptions = useMemo(() => {
    const cidades = Array.from(new Set(allItems.map(i => i.cidade).filter(Boolean))).sort();
    const instituicoes = Array.from(new Set(allItems.map(i => i.instituicao).filter(Boolean))).sort();
    const cursos = Array.from(new Set(allItems.map(i => i.curso).filter(Boolean))).sort();
    const anos = Array.from(new Set<number>(allItems.map(i => Number(i.anoFormatura)).filter((n): n is number => !isNaN(n) && n > 0))).sort((a: number, b: number) => a - b);
    const responsaveis = Array.from(
      new Set(allItems.map(i => i.responsavelComercial).filter((r): r is string => Boolean(r)))
    ).sort();

    return { cidades, instituicoes, cursos, anos, responsaveis };
  }, [allItems]);

  // 3. Filtragem e ordenação dos itens
  const filteredItems = useMemo(() => {
    return filterRelatorioItems(allItems, filtros);
  }, [allItems, filtros]);

  // 4. Cálculo estrito dos indicadores baseados nos registros filtrados
  const indicadores = useMemo(() => {
    return calculateRelatorioIndicadores(filteredItems);
  }, [filteredItems]);

  // Handlers para os filtros
  const handleFilterChange = (key: keyof RelatorioComercialFiltros, value: string) => {
    setFiltros(prev => ({ ...prev, [key]: value }));
  };

  const handleResetFilters = () => {
    setFiltros({
      dataCadastroDe: '',
      dataCadastroAte: '',
      dataInicioDe: '',
      dataInicioAte: '',
      dataFechamentoDe: '',
      dataFechamentoAte: '',
      cidade: 'all',
      instituicao: 'all',
      curso: 'all',
      anoFormatura: 'all',
      status: 'all',
      responsavelComercial: 'all',
      buscaTexto: '',
      ordenarPor: 'nome',
      ordem: 'asc'
    });
  };

  // Export Handlers
  const handleExportPDF = () => {
    exportRelatorioToPDF(filteredItems, filtros, indicadores, hideFinancialValues);
  };

  const handleExportExcel = () => {
    exportRelatorioToExcel(filteredItems, filtros, indicadores, hideFinancialValues);
  };

  const handleExportCSV = () => {
    exportRelatorioToCSV(filteredItems, filtros, hideFinancialValues);
  };

  const hasActiveFilters = Boolean(
    filtros.dataCadastroDe ||
    filtros.dataCadastroAte ||
    filtros.dataInicioDe ||
    filtros.dataInicioAte ||
    filtros.dataFechamentoDe ||
    filtros.dataFechamentoAte ||
    filtros.cidade !== 'all' ||
    filtros.instituicao !== 'all' ||
    filtros.curso !== 'all' ||
    filtros.anoFormatura !== 'all' ||
    filtros.status !== 'all' ||
    filtros.responsavelComercial !== 'all' ||
    filtros.buscaTexto.trim() !== ''
  );

  return (
    <div className="space-y-6" id="relatorio-comercial-section">
      
      {/* 1. CABEÇALHO DO RELATÓRIO COMERCIAL */}
      <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-[#C9A227]/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 relative z-10">
          <div>
            <div className="flex items-center space-x-2.5 mb-1">
              <div className="p-2 bg-[#C9A227]/10 text-[#C9A227] rounded-lg border border-[#C9A227]/20 flex items-center justify-center">
                <FileText className="w-5 h-5 text-[#C9A227]" />
              </div>
              <h2 className="text-xl font-black text-white font-sans tracking-tight">
                Relatório Comercial de Negociações
              </h2>
            </div>
            <p className="text-xs text-[#B8B8B8] max-w-3xl">
              Histórico detalhado e auditável de cada turma: quando as tratativas começaram, valores propostos vs. fechados, datas de fechamento e assinatura, prazos médios e motivos de perda.
            </p>
          </div>

          {/* Botões de Ação e Exportação */}
          <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
            {/* Exportar PDF */}
            <button
              onClick={handleExportPDF}
              className="px-3.5 py-2 bg-[#C9A227] hover:bg-[#B8860B] text-black rounded-xl text-xs font-mono font-bold flex items-center transition-all cursor-pointer shadow-md hover:scale-[1.02]"
              title="Baixar relatório formatado em PDF A4"
            >
              <Download className="w-3.5 h-3.5 mr-1.5" />
              Exportar PDF
            </button>

            {/* Imprimir Relatório */}
            <button
              onClick={() => setShowPrintModal(true)}
              className="px-3.5 py-2 bg-[#0B0B0B] hover:bg-[#2A2A2A] border border-[#2A2A2A] hover:border-[#C9A227]/50 text-white rounded-xl text-xs font-mono font-bold flex items-center transition-all cursor-pointer shadow-md"
              title="Abrir versão limpa para impressão ou salvar em PDF do navegador"
            >
              <Printer className="w-3.5 h-3.5 mr-1.5 text-[#C9A227]" />
              Imprimir relatório
            </button>

            {/* Exportar Excel */}
            <button
              onClick={handleExportExcel}
              className="px-3.5 py-2 bg-[#0B0B0B] hover:bg-[#2A2A2A] border border-[#2A2A2A] hover:border-emerald-500/50 text-[#B8B8B8] hover:text-white rounded-xl text-xs font-mono font-bold flex items-center transition-all cursor-pointer shadow-md"
              title="Exportar planilha .xlsx com dados e resumo"
            >
              <Download className="w-3.5 h-3.5 mr-1.5 text-emerald-400" />
              Excel (.xlsx)
            </button>

            {/* Exportar CSV */}
            <button
              onClick={handleExportCSV}
              className="px-3 py-2 bg-[#0B0B0B] hover:bg-[#2A2A2A] border border-[#2A2A2A] text-[#8A8A8A] hover:text-white rounded-xl text-xs font-mono font-bold flex items-center transition-all cursor-pointer shadow-md"
              title="Exportar arquivo CSV com cabeçalhos"
            >
              CSV
            </button>
          </div>
        </div>
      </div>

      {/* 2. INDICADORES COMERCIAIS CONSOLIDADOS (CALCULADOS DOS REGISTROS FILTRADOS) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
        {/* Total Negociações */}
        <div className="bg-[#171717] border border-[#2A2A2A] rounded-xl p-3 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-mono text-[#8A8A8A] uppercase font-bold">Negociações</span>
            <FileText className="w-3.5 h-3.5 text-[#C9A227]" />
          </div>
          <div className="mt-2">
            <span className="text-xl font-black text-white font-mono block">
              {indicadores.totalNegociacoes}
            </span>
            <span className="text-[9px] text-[#7A7A7A] block mt-0.5">turmas no filtro</span>
          </div>
        </div>

        {/* Turmas Fechadas */}
        <div className="bg-[#171717] border border-[#2A2A2A] rounded-xl p-3 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-mono text-emerald-400 uppercase font-bold">Fechadas</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="mt-2">
            <span className="text-xl font-black text-emerald-400 font-mono block">
              {indicadores.turmasFechadas}
            </span>
            <span className="text-[9px] text-[#7A7A7A] block mt-0.5">
              {indicadores.totalNegociacoes > 0 ? `${Math.round((indicadores.turmasFechadas / indicadores.totalNegociacoes) * 100)}% da base` : '0%'}
            </span>
          </div>
        </div>

        {/* Negociações em Aberto */}
        <div className="bg-[#171717] border border-[#2A2A2A] rounded-xl p-3 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-mono text-amber-400 uppercase font-bold">Em Aberto</span>
            <Clock className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="mt-2">
            <span className="text-xl font-black text-amber-400 font-mono block">
              {indicadores.negociacoesAbertas}
            </span>
            <span className="text-[9px] text-[#7A7A7A] block mt-0.5">em andamento</span>
          </div>
        </div>

        {/* Negociações Perdidas / Canceladas */}
        <div className="bg-[#171717] border border-[#2A2A2A] rounded-xl p-3 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-mono text-rose-400 uppercase font-bold">Perdidas</span>
            <XCircle className="w-3.5 h-3.5 text-rose-400" />
          </div>
          <div className="mt-2">
            <span className="text-xl font-black text-rose-400 font-mono block">
              {indicadores.negociacoesPerdidas}
            </span>
            <span className="text-[9px] text-[#7A7A7A] block mt-0.5">descontinuadas</span>
          </div>
        </div>

        {/* Soma Valores Fechados */}
        <div className="bg-[#171717] border border-[#2A2A2A] rounded-xl p-3 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-mono text-emerald-400 uppercase font-bold">Fechado</span>
            <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="mt-2">
            <span className="text-sm font-black text-white font-mono block truncate" title={formatMoneyBR(indicadores.somaValoresFechados, hideFinancialValues)}>
              {formatMoneyBR(indicadores.somaValoresFechados, hideFinancialValues)}
            </span>
            <span className="text-[9px] text-emerald-400/80 block mt-0.5">contratos fechados</span>
          </div>
        </div>

        {/* Soma Valores em Andamento */}
        <div className="bg-[#171717] border border-[#2A2A2A] rounded-xl p-3 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-mono text-amber-400 uppercase font-bold">Em Aberto</span>
            <DollarSign className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="mt-2">
            <span className="text-sm font-black text-white font-mono block truncate" title={formatMoneyBR(indicadores.somaValoresEmAndamento, hideFinancialValues)}>
              {formatMoneyBR(indicadores.somaValoresEmAndamento, hideFinancialValues)}
            </span>
            <span className="text-[9px] text-amber-400/80 block mt-0.5">pipeline ativo</span>
          </div>
        </div>

        {/* Tempo Médio: Início -> Fechamento */}
        <div className="bg-[#171717] border border-[#2A2A2A] rounded-xl p-3 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-mono text-[#C9A227] uppercase font-bold">Início ➔ Fech.</span>
            <Calendar className="w-3.5 h-3.5 text-[#C9A227]" />
          </div>
          <div className="mt-2">
            <span className="text-sm font-black text-[#C9A227] font-mono block truncate">
              {indicadores.tempoMedioDias !== null ? `${indicadores.tempoMedioDias} dias` : 'Não inf.'}
            </span>
            <span className="text-[9px] text-[#7A7A7A] block mt-0.5 truncate">
              {indicadores.tempoMedioMeses !== null ? `~${indicadores.tempoMedioMeses} m (${indicadores.quantidadeComTempoValido} t)` : 'Sem datas'}
            </span>
          </div>
        </div>

        {/* Tempo Médio: Cadastro -> Fechamento */}
        <div className="bg-[#171717] border border-[#2A2A2A] rounded-xl p-3 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-mono text-[#C9A227] uppercase font-bold">Cad. ➔ Fech.</span>
            <Clock className="w-3.5 h-3.5 text-[#C9A227]" />
          </div>
          <div className="mt-2">
            <span className="text-sm font-black text-[#C9A227] font-mono block truncate">
              {indicadores.tempoMedioCadastroFechamentoDias !== null ? `${indicadores.tempoMedioCadastroFechamentoDias} dias` : 'Não inf.'}
            </span>
            <span className="text-[9px] text-[#7A7A7A] block mt-0.5 truncate">
              {indicadores.tempoMedioCadastroFechamentoMeses !== null ? `~${indicadores.tempoMedioCadastroFechamentoMeses} m (${indicadores.quantidadeComTempoCadastroValido} t)` : 'Sem datas'}
            </span>
          </div>
        </div>
      </div>

      {/* 3. FILTROS E BUSCA */}
      <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-[#C9A227]" />
            <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wider">
              Filtros Avançados & Ordenação
            </h3>
            {hasActiveFilters && (
              <span className="px-2 py-0.5 bg-[#C9A227]/20 border border-[#C9A227]/40 text-[#C9A227] text-[10px] rounded-full font-mono font-bold">
                Filtros Ativos
              </span>
            )}
          </div>

          <div className="flex items-center space-x-2.5 w-full sm:w-auto">
            {hasActiveFilters && (
              <button
                onClick={handleResetFilters}
                className="px-3 py-1.5 bg-[#0B0B0B] hover:bg-[#2A2A2A] border border-[#2A2A2A] text-xs font-mono text-[#8A8A8A] hover:text-white rounded-xl flex items-center transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3 h-3 mr-1 text-[#C9A227]" /> Limpar Filtros
              </button>
            )}

            <button
              onClick={() => setShowFiltersPanel(!showFiltersPanel)}
              className="px-3 py-1.5 bg-[#0B0B0B] hover:bg-[#2A2A2A] border border-[#2A2A2A] text-xs font-mono text-[#B8B8B8] rounded-xl flex items-center transition-colors cursor-pointer ml-auto sm:ml-0"
            >
              <span>{showFiltersPanel ? 'Ocultar Filtros' : 'Mostrar Filtros'}</span>
              <ChevronDown className={`w-3.5 h-3.5 ml-1 transition-transform ${showFiltersPanel ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </div>

        {/* Barra de Busca rápida */}
        <div className="relative">
          <Search className="w-4 h-4 text-[#7A7A7A] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Pesquisar por nome da turma, curso, instituição ou cidade..."
            value={filtros.buscaTexto}
            onChange={(e) => handleFilterChange('buscaTexto', e.target.value)}
            className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-[#666] focus:outline-none focus:border-[#C9A227] transition-colors"
          />
        </div>

        {/* Painel Expansível de Filtros */}
        {showFiltersPanel && (
          <div className="pt-2 border-t border-[#2A2A2A] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            {/* Período de Cadastro: De / Até */}
            <div className="space-y-1">
              <label className="block text-[10px] font-mono text-[#7A7A7A] uppercase font-bold">
                Data Cadastro Projeto (De)
              </label>
              <input
                type="date"
                value={filtros.dataCadastroDe}
                onChange={(e) => handleFilterChange('dataCadastroDe', e.target.value)}
                className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C9A227]"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[10px] font-mono text-[#7A7A7A] uppercase font-bold">
                Data Cadastro Projeto (Até)
              </label>
              <input
                type="date"
                value={filtros.dataCadastroAte}
                onChange={(e) => handleFilterChange('dataCadastroAte', e.target.value)}
                className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C9A227]"
              />
            </div>

            {/* Período de Início: De / Até */}
            <div className="space-y-1">
              <label className="block text-[10px] font-mono text-[#7A7A7A] uppercase font-bold">
                Início Negociação (De)
              </label>
              <input
                type="date"
                value={filtros.dataInicioDe}
                onChange={(e) => handleFilterChange('dataInicioDe', e.target.value)}
                className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C9A227]"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[10px] font-mono text-[#7A7A7A] uppercase font-bold">
                Início Negociação (Até)
              </label>
              <input
                type="date"
                value={filtros.dataInicioAte}
                onChange={(e) => handleFilterChange('dataInicioAte', e.target.value)}
                className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C9A227]"
              />
            </div>

            {/* Período de Fechamento: De / Até */}
            <div className="space-y-1">
              <label className="block text-[10px] font-mono text-[#7A7A7A] uppercase font-bold">
                Fechamento Comercial (De)
              </label>
              <input
                type="date"
                value={filtros.dataFechamentoDe}
                onChange={(e) => handleFilterChange('dataFechamentoDe', e.target.value)}
                className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C9A227]"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[10px] font-mono text-[#7A7A7A] uppercase font-bold">
                Fechamento Comercial (Até)
              </label>
              <input
                type="date"
                value={filtros.dataFechamentoAte}
                onChange={(e) => handleFilterChange('dataFechamentoAte', e.target.value)}
                className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C9A227]"
              />
            </div>

            {/* Cidade */}
            <div className="space-y-1">
              <label className="block text-[10px] font-mono text-[#7A7A7A] uppercase font-bold flex items-center">
                <MapPin className="w-2.5 h-2.5 mr-1 text-[#C9A227]" /> Cidade
              </label>
              <select
                value={filtros.cidade}
                onChange={(e) => handleFilterChange('cidade', e.target.value)}
                className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C9A227]"
              >
                <option value="all">Todas as Cidades</option>
                {filterOptions.cidades.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* Instituição */}
            <div className="space-y-1">
              <label className="block text-[10px] font-mono text-[#7A7A7A] uppercase font-bold flex items-center">
                <Building2 className="w-2.5 h-2.5 mr-1 text-[#C9A227]" /> Instituição
              </label>
              <select
                value={filtros.instituicao}
                onChange={(e) => handleFilterChange('instituicao', e.target.value)}
                className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C9A227]"
              >
                <option value="all">Todas as Instituições</option>
                {filterOptions.instituicoes.map(inst => (
                  <option key={inst} value={inst}>{inst}</option>
                ))}
              </select>
            </div>

            {/* Curso */}
            <div className="space-y-1">
              <label className="block text-[10px] font-mono text-[#7A7A7A] uppercase font-bold flex items-center">
                <GraduationCap className="w-2.5 h-2.5 mr-1 text-[#C9A227]" /> Curso
              </label>
              <select
                value={filtros.curso}
                onChange={(e) => handleFilterChange('curso', e.target.value)}
                className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C9A227]"
              >
                <option value="all">Todos os Cursos</option>
                {filterOptions.cursos.map(cr => (
                  <option key={cr} value={cr}>{cr}</option>
                ))}
              </select>
            </div>

            {/* Ano Formatura */}
            <div className="space-y-1">
              <label className="block text-[10px] font-mono text-[#7A7A7A] uppercase font-bold">
                Ano de Formatura
              </label>
              <select
                value={filtros.anoFormatura}
                onChange={(e) => handleFilterChange('anoFormatura', e.target.value)}
                className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C9A227]"
              >
                <option value="all">Todos os Anos</option>
                {filterOptions.anos.map(ano => (
                  <option key={ano} value={ano.toString()}>{ano}</option>
                ))}
              </select>
            </div>

            {/* Status da Negociação */}
            <div className="space-y-1">
              <label className="block text-[10px] font-mono text-[#7A7A7A] uppercase font-bold">
                Status da Negociação
              </label>
              <select
                value={filtros.status}
                onChange={(e) => handleFilterChange('status', e.target.value)}
                className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C9A227]"
              >
                <option value="all">Todos os Status</option>
                <optgroup label="Agrupadores Comerciais">
                  <option value="fechadas">Somente Fechadas (Confirmadas / Assinadas)</option>
                  <option value="abertas">Somente Em Aberto (Prospecção / Negociação)</option>
                  <option value="perdidas">Somente Perdidas / Canceladas</option>
                </optgroup>
                <optgroup label="Fase Específica">
                  {Object.entries(PHASE_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>{label}</option>
                  ))}
                </optgroup>
              </select>
            </div>

            {/* Responsável Comercial */}
            <div className="space-y-1">
              <label className="block text-[10px] font-mono text-[#7A7A7A] uppercase font-bold flex items-center">
                <User className="w-2.5 h-2.5 mr-1 text-[#C9A227]" /> Responsável Comercial
              </label>
              <select
                value={filtros.responsavelComercial}
                onChange={(e) => handleFilterChange('responsavelComercial', e.target.value)}
                className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C9A227]"
              >
                <option value="all">Todos os Responsáveis</option>
                {filterOptions.responsaveis.map(resp => (
                  <option key={resp} value={resp}>{resp}</option>
                ))}
              </select>
            </div>

            {/* Ordenação: Campo */}
            <div className="space-y-1">
              <label className="block text-[10px] font-mono text-[#7A7A7A] uppercase font-bold flex items-center">
                <ArrowUpDown className="w-2.5 h-2.5 mr-1 text-[#C9A227]" /> Ordenar Por
              </label>
              <select
                value={filtros.ordenarPor}
                onChange={(e) => handleFilterChange('ordenarPor', e.target.value as any)}
                className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C9A227]"
              >
                <option value="nome">Nome da Turma</option>
                <option value="dataCadastro">Data de Cadastro do Projeto</option>
                <option value="dataInicio">Data de Início da Negociação</option>
                <option value="dataFechamento">Data de Fechamento Comercial</option>
                <option value="valorFinal">Valor Final Negociado</option>
                <option value="valorInicial">Valor Inicial</option>
              </select>
            </div>

            {/* Ordenação: Sentido */}
            <div className="space-y-1">
              <label className="block text-[10px] font-mono text-[#7A7A7A] uppercase font-bold">
                Sentido da Ordem
              </label>
              <select
                value={filtros.ordem}
                onChange={(e) => handleFilterChange('ordem', e.target.value as any)}
                className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C9A227]"
              >
                <option value="asc">Crescente (A-Z / Mais antigo / Menor valor)</option>
                <option value="desc">Decrescente (Z-A / Mais recente / Maior valor)</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* 4. TABELA DE NEGOCIAÇÕES */}
      <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl overflow-hidden shadow-xl">
        <div className="p-4 border-b border-[#2A2A2A] flex justify-between items-center bg-[#1A1A1A]">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">
              Histórico Completo de Negociações
            </span>
            <span className="px-2 py-0.5 bg-[#0B0B0B] border border-[#2A2A2A] rounded-full text-[10px] font-mono text-[#C9A227]">
              {filteredItems.length} {filteredItems.length === 1 ? 'turma encontrada' : 'turmas encontradas'}
            </span>
          </div>

          <span className="text-[11px] text-[#7A7A7A] hidden sm:inline">
            Clique em <strong>Editar</strong> para ajustar datas de início, fechamento e valores
          </span>
        </div>

        {filteredItems.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-[#0B0B0B] border border-[#2A2A2A] flex items-center justify-center mx-auto text-[#7A7A7A]">
              <Search className="w-5 h-5 text-[#C9A227]" />
            </div>
            <h4 className="text-sm font-bold text-white">Nenhuma negociação encontrada</h4>
            <p className="text-xs text-[#7A7A7A] max-w-md mx-auto">
              Nenhum registro corresponde aos filtros selecionados. Tente ajustar os parâmetros de busca ou limpar os filtros.
            </p>
            {hasActiveFilters && (
              <button
                onClick={handleResetFilters}
                className="mt-2 px-4 py-2 bg-[#C9A227]/10 hover:bg-[#C9A227]/20 border border-[#C9A227]/30 text-[#C9A227] rounded-xl text-xs font-mono font-bold cursor-pointer transition-colors"
              >
                Limpar Todos os Filtros
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto overflow-y-auto max-h-[580px] nexus-scrollbar">
            <table className="w-full min-w-[1050px] text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#2A2A2A] bg-[#0F0F0F] text-[#8A8A8A] font-mono uppercase text-[10px] tracking-wider">
                  <th className="py-3 px-4 font-bold">Turma</th>
                  <th className="py-3 px-3 font-bold">Instituição / Cidade</th>
                  <th className="py-3 px-3 font-bold">Curso / Ano</th>
                  <th className="py-3 px-3 font-bold text-center">Data Cadastro</th>
                  <th className="py-3 px-3 font-bold text-center">Início Negociação</th>
                  <th className="py-3 px-3 font-bold text-right">Valor Inicial</th>
                  <th className="py-3 px-3 font-bold text-right text-emerald-400">Valor Final Negociado</th>
                  <th className="py-3 px-3 font-bold text-center">Fechamento</th>
                  <th className="py-3 px-3 font-bold text-center">Assinatura</th>
                  <th className="py-3 px-3 font-bold text-center">Status</th>
                  <th className="py-3 px-3 font-bold">Motivo Perda / Canc.</th>
                  <th className="py-3 px-3 font-bold">Resp. Comercial</th>
                  <th className="py-3 px-4 font-bold text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2A2A2A]">
                {filteredItems.map(item => (
                  <tr 
                    key={item.id} 
                    className="hover:bg-[#1E1E1E] transition-colors group"
                  >
                    {/* Turma */}
                    <td className="py-3 px-4">
                      <div className="font-bold text-white group-hover:text-[#C9A227] transition-colors">
                        {item.turmaName}
                      </div>
                      {item.diasNegociacao !== null && (
                        <span className="text-[10px] font-mono text-[#8A8A8A]">
                          Negociada em {item.diasNegociacao} dias
                        </span>
                      )}
                    </td>

                    {/* Instituição / Cidade */}
                    <td className="py-3 px-3">
                      <div className="text-white">{item.instituicao}</div>
                      <div className="text-[10px] text-[#7A7A7A] flex items-center mt-0.5">
                        <MapPin className="w-2.5 h-2.5 mr-1 text-[#C9A227]" />
                        {item.cidade}
                      </div>
                    </td>

                    {/* Curso / Ano */}
                    <td className="py-3 px-3">
                      <div className="text-white">{item.curso}</div>
                      <div className="text-[10px] font-mono text-[#7A7A7A] mt-0.5">
                        Ano {item.anoFormatura}
                      </div>
                    </td>

                    {/* Data de Cadastro do Projeto */}
                    <td className="py-3 px-3 text-center font-mono">
                      {item.dataCadastro ? (
                        <div>
                          <span className="text-[#8A8A8A]">
                            {formatBRDate(item.dataCadastro)}
                          </span>
                          {item.diasCadastroAoFechamento !== null && (
                            <span className="text-[9px] text-[#666] block">
                              Fechou em {item.diasCadastroAoFechamento}d
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-[#666] italic">Não informado</span>
                      )}
                    </td>

                    {/* Data de Início da Negociação */}
                    <td className="py-3 px-3 text-center font-mono">
                      {item.dataInicioNegociacao ? (
                        <span className="text-white font-bold">
                          {formatBRDate(item.dataInicioNegociacao)}
                        </span>
                      ) : (
                        <span className="text-[#666] italic">Não informado</span>
                      )}
                    </td>

                    {/* Valor Inicial */}
                    <td className="py-3 px-3 text-right font-mono text-[#B8B8B8]">
                      {item.valorInicial !== null ? (
                        formatMoneyBR(item.valorInicial, hideFinancialValues)
                      ) : (
                        <span className="text-[#666] italic">Não informado</span>
                      )}
                    </td>

                    {/* Valor Final Negociado */}
                    <td className="py-3 px-3 text-right font-mono font-bold">
                      {item.valorFinal !== null ? (
                        <span className="text-emerald-400">
                          {formatMoneyBR(item.valorFinal, hideFinancialValues)}
                        </span>
                      ) : (
                        <span className="text-[#666] italic">Não informado</span>
                      )}
                    </td>

                    {/* Data Fechamento Comercial */}
                    <td className="py-3 px-3 text-center font-mono">
                      {item.dataFechamentoComercial ? (
                        <span className="text-[#C9A227] font-bold">
                          {formatBRDate(item.dataFechamentoComercial)}
                        </span>
                      ) : (
                        <span className="text-[#666] italic">Não informado</span>
                      )}
                    </td>

                    {/* Data Assinatura Contrato */}
                    <td className="py-3 px-3 text-center font-mono">
                      {item.dataAssinaturaContrato ? (
                        <span className="text-white">
                          {formatBRDate(item.dataAssinaturaContrato)}
                        </span>
                      ) : (
                        <span className="text-[#666] italic">Não informado</span>
                      )}
                    </td>

                    {/* Status Atual */}
                    <td className="py-3 px-3 text-center">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase font-mono ${
                        item.isFechada 
                          ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-400' 
                          : item.isAberta 
                          ? 'bg-amber-500/15 border border-amber-500/30 text-amber-400' 
                          : 'bg-rose-500/15 border border-rose-500/30 text-rose-400'
                      }`}>
                        {item.statusLabel}
                      </span>
                    </td>

                    {/* Motivo Perda / Cancelamento */}
                    <td className="py-3 px-3 max-w-[150px]">
                      {item.motivoPerda ? (
                        <span className="text-rose-400 text-[11px] truncate block" title={item.motivoPerda}>
                          {item.motivoPerda}
                        </span>
                      ) : (
                        <span className="text-[#555]">—</span>
                      )}
                    </td>

                    {/* Responsável Comercial */}
                    <td className="py-3 px-3">
                      {item.responsavelComercial ? (
                        <span className="text-white text-xs">{item.responsavelComercial}</span>
                      ) : (
                        <span className="text-[#666] italic text-[11px]">Não informado</span>
                      )}
                    </td>

                    {/* Ações */}
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end space-x-1.5">
                        <button
                          onClick={() => setEditingComissao(item.originalComissao)}
                          className="p-1.5 bg-[#0B0B0B] hover:bg-[#C9A227]/20 border border-[#2A2A2A] hover:border-[#C9A227]/40 text-[#B8B8B8] hover:text-[#C9A227] rounded-lg transition-colors cursor-pointer"
                          title="Editar datas e valores comerciais desta turma"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        {onNavigateToTurma && (
                          <button
                            onClick={() => onNavigateToTurma(item.id)}
                            className="p-1.5 bg-[#0B0B0B] hover:bg-[#2A2A2A] border border-[#2A2A2A] text-[#8A8A8A] hover:text-white rounded-lg transition-colors cursor-pointer"
                            title="Ver visão 360° no Workspace de Turmas"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 5. MODAL DE EDIÇÃO DE DADOS COMERCIAIS */}
      <ModalEditarDadosComerciais
        comissao={editingComissao}
        isOpen={Boolean(editingComissao)}
        onClose={() => setEditingComissao(null)}
        onSave={(updated) => {
          onUpdateComissao(updated);
          setEditingComissao(null);
        }}
      />

      {/* 6. MODAL ESPECÍFICO PARA IMPRESSÃO LIMPA EM A4 */}
      <RelatorioComercialPrintModal
        isOpen={showPrintModal}
        onClose={() => setShowPrintModal(false)}
        items={filteredItems}
        filtros={filtros}
        indicadores={indicadores}
        hideFinancialValues={hideFinancialValues}
      />

    </div>
  );
};
