import React, { useState } from 'react';
import { 
  Clock, Search, Eye, Trash2, Car, Receipt, Filter, Calendar, MapPin, 
  Tag, UserCheck, ShieldCheck, CheckCircle2, AlertCircle, ChevronDown, Plus, DollarSign, Sparkles 
} from 'lucide-react';
import { 
  ViagemDeslocamento, DespesaAvulsa, MotivoViagem, VeiculoInfo, 
  ReembolsoPolitica, CategoriaDespesaAvulsa, StatusReembolsoDespesa 
} from '../types';
import { 
  CATEGORIAS_DESPESA_AVULSA, getCategoriaDespesaInfo, 
  getStatusReembolsoBadge, calcularValoresDespesa 
} from './despesaAvulsaUtils';
import { ModalRegistrarRecebimento } from './ModalRegistrarRecebimento';

interface TabelaHistoricoRegistrosProps {
  viagens?: ViagemDeslocamento[];
  despesasAvulsas?: DespesaAvulsa[];
  veiculo?: VeiculoInfo;
  politica?: ReembolsoPolitica;
  tipoRegistro?: 'todos' | 'deslocamentos' | 'despesas_avulsas';
  setTipoRegistro?: (t: 'todos' | 'deslocamentos' | 'despesas_avulsas') => void;
  searchTerm?: string;
  setSearchTerm?: (s: string) => void;
  filterCidade?: string;
  setFilterCidade?: (c: string) => void;
  filterMotivo?: string;
  setFilterMotivo?: (m: string) => void;
  filterCategoriaDespesa?: string;
  setFilterCategoriaDespesa?: (c: string) => void;
  filterStatusReembolso?: string;
  setFilterStatusReembolso?: (s: string) => void;
  filterMes?: string;
  setFilterMes?: (m: string) => void;
  cidadesDisponiveis?: string[];
  mesesDisponiveis?: string[];
  onOpenTripDetail?: (v: ViagemDeslocamento) => void;
  onDeleteTrip?: (id: string) => void;
  onOpenDespesaDetail?: (d: DespesaAvulsa) => void;
  onDeleteDespesa?: (id: string) => void;
  onUpdateDespesa?: (d: DespesaAvulsa) => void;
  onNovoRegistro?: () => void;
  // Aliases retrocompatíveis
  viagensFiltradas?: ViagemDeslocamento[];
  despesasAvulsasFiltradas?: DespesaAvulsa[];
  filterTipoRegistro?: 'todos' | 'deslocamentos' | 'despesas_avulsas';
  setFilterTipoRegistro?: (t: 'todos' | 'deslocamentos' | 'despesas_avulsas') => void;
  onOpenViagemDetail?: (v: ViagemDeslocamento) => void;
  onDeleteViagem?: (id: string) => void;
  onNovaViagem?: () => void;
  onNovaDespesa?: () => void;
}

export const TabelaHistoricoRegistros: React.FC<TabelaHistoricoRegistrosProps> = (props) => {
  const viagens = props.viagens || props.viagensFiltradas || [];
  const despesasAvulsas = props.despesasAvulsas || props.despesasAvulsasFiltradas || [];
  const veiculo = props.veiculo || {
    modelo: '',
    placa: '',
    consumoMedioKmL: 10,
    precoCombustivel: 5.80,
    custoOperacionalPorKm: 1.45,
    kmAtual: 0,
    manutencoes: []
  };
  const politica = props.politica || {
    valorKm: 1.30,
    reembolsaPedagioIntegral: true,
    limiteAlmoco: 50,
    limiteJantar: 65,
    limiteCafe: 30,
    limiteHospedagem: 280
  };
  const tipoRegistro = props.tipoRegistro || props.filterTipoRegistro || 'todos';
  const setTipoRegistro = props.setTipoRegistro || props.setFilterTipoRegistro || (() => {});
  const searchTerm = props.searchTerm || '';
  const setSearchTerm = props.setSearchTerm || (() => {});
  const filterCidade = props.filterCidade || 'all';
  const setFilterCidade = props.setFilterCidade || (() => {});
  const filterMotivo = props.filterMotivo || 'all';
  const setFilterMotivo = props.setFilterMotivo || (() => {});
  const filterCategoriaDespesa = props.filterCategoriaDespesa || 'all';
  const setFilterCategoriaDespesa = props.setFilterCategoriaDespesa || (() => {});
  const filterStatusReembolso = props.filterStatusReembolso || 'all';
  const setFilterStatusReembolso = props.setFilterStatusReembolso || (() => {});
  const filterMes = props.filterMes || 'all';
  const setFilterMes = props.setFilterMes || (() => {});
  const cidadesDisponiveis = props.cidadesDisponiveis || [];
  const mesesDisponiveis = props.mesesDisponiveis || [];
  const onOpenTripDetail = props.onOpenTripDetail || props.onOpenViagemDetail || (() => {});
  const onDeleteTrip = props.onDeleteTrip || props.onDeleteViagem || (() => {});
  const onOpenDespesaDetail = props.onOpenDespesaDetail || (() => {});
  const onDeleteDespesa = props.onDeleteDespesa || (() => {});
  const onUpdateDespesa = props.onUpdateDespesa || (() => {});
  const onNovoRegistro = props.onNovoRegistro || props.onNovaViagem || props.onNovaDespesa || (() => {});

  // Estado para Modal de Recebimento rápido
  const [despesaRecebimentoAlvo, setDespesaRecebimentoAlvo] = useState<DespesaAvulsa | null>(null);

  const formatMoney = (val: number) => `R$ ${val.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  
  const formatDisplayDate = (d?: string) => {
    if (!d) return '--/--/----';
    const parts = d.split('-');
    if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
    return d;
  };

  const getMotivoLabel = (motivo?: MotivoViagem) => {
    switch (motivo) {
      case 'reuniao': return 'Reunião Operacional';
      case 'visita': return 'Visita Técnica';
      case 'evento': return 'Pré-Evento / Festa';
      case 'alinhamento': return 'Alinhamento Comissão';
      case 'prospeccao': return 'Prospecção';
      default: return 'Outros';
    }
  };

  // Construir lista unificada para visualização ordenada por data desc
  type ItemHistorico = 
    | { tipo: 'deslocamento'; data: string; item: ViagemDeslocamento }
    | { tipo: 'despesa_avulsa'; data: string; item: DespesaAvulsa };

  const itensHistorico: ItemHistorico[] = [];

  if (tipoRegistro === 'todos' || tipoRegistro === 'deslocamentos') {
    viagens.forEach(v => {
      itensHistorico.push({
        tipo: 'deslocamento',
        data: v.data || '',
        item: v
      });
    });
  }

  if (tipoRegistro === 'todos' || tipoRegistro === 'despesas_avulsas') {
    despesasAvulsas.forEach(d => {
      itensHistorico.push({
        tipo: 'despesa_avulsa',
        data: d.data || '',
        item: d
      });
    });
  }

  // Ordenar por data decrescente
  itensHistorico.sort((a, b) => (b.data || '').localeCompare(a.data || ''));

  // Métricas rápidas das despesas avulsas para o topo da listagem
  const resumoDespesasAvulsas = (() => {
    let totalCadastrado = 0;
    let pagoUsuario = 0;
    let recebido = 0;
    let pendente = 0;

    despesasAvulsas.forEach(d => {
      const calc = calcularValoresDespesa(d);
      totalCadastrado += calc.valorTotal;
      if (calc.pagoPor === 'usuario') {
        pagoUsuario += calc.valorTotal;
      }
      recebido += calc.valorRecebido;
      pendente += calc.valorPendente;
    });

    return { totalCadastrado, pagoUsuario, recebido, pendente };
  })();

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      
      {/* Selector de Tipo de Registro (Todos / Deslocamentos / Despesas Avulsas) */}
      <div className="bg-[#121212] border border-[#222222] rounded-xl p-3 shadow-md flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center space-x-1.5 p-1 bg-[#181818] border border-[#2A2A2A] rounded-xl w-full sm:w-auto">
          
          <button
            type="button"
            onClick={() => setTipoRegistro('todos')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 flex-1 sm:flex-none justify-center ${
              tipoRegistro === 'todos'
                ? 'bg-[#C9A227] text-black shadow-md'
                : 'text-[#A0A0A0] hover:text-white'
            }`}
          >
            <span>Todos os Lançamentos</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold ${
              tipoRegistro === 'todos' ? 'bg-black/20 text-black' : 'bg-[#222] text-[#888]'
            }`}>
              {viagens.length + despesasAvulsas.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setTipoRegistro('deslocamentos')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 flex-1 sm:flex-none justify-center ${
              tipoRegistro === 'deslocamentos'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-[#A0A0A0] hover:text-white'
            }`}
          >
            <Car className="w-3.5 h-3.5" />
            <span>Deslocamentos</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold ${
              tipoRegistro === 'deslocamentos' ? 'bg-white/20 text-white' : 'bg-[#222] text-[#888]'
            }`}>
              {viagens.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setTipoRegistro('despesas_avulsas')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 flex-1 sm:flex-none justify-center ${
              tipoRegistro === 'despesas_avulsas'
                ? 'bg-amber-500 text-black shadow-md'
                : 'text-[#A0A0A0] hover:text-white'
            }`}
          >
            <Receipt className="w-3.5 h-3.5" />
            <span>Despesas Avulsas</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold ${
              tipoRegistro === 'despesas_avulsas' ? 'bg-black/20 text-black' : 'bg-[#222] text-[#888]'
            }`}>
              {despesasAvulsas.length}
            </span>
          </button>

        </div>

        <button
          onClick={onNovoRegistro}
          className="w-full sm:w-auto px-4 py-2 bg-gradient-to-r from-[#C9A227] to-[#DFB738] text-black font-bold text-xs rounded-lg hover:brightness-110 transition shadow flex items-center justify-center space-x-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Novo Lançamento</span>
        </button>
      </div>

      {/* 1. RESUMO DAS DESPESAS AVULSAS (Quando no filtro de Despesas Avulsas ou Todos) */}
      {(tipoRegistro === 'despesas_avulsas' || tipoRegistro === 'todos') && despesasAvulsas.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 bg-[#121212] border border-amber-500/20 rounded-xl p-3 shadow-md">
          
          <div className="bg-[#181818] p-2.5 rounded-lg border border-[#262626]">
            <span className="text-[9px] font-mono uppercase text-[#888] block">Total Cadastrado</span>
            <span className="text-sm font-bold font-mono text-white block mt-0.5">
              {formatMoney(resumoDespesasAvulsas.totalCadastrado)}
            </span>
            <span className="text-[9px] text-[#666]">Despesas avulsas</span>
          </div>

          <div className="bg-[#181818] p-2.5 rounded-lg border border-[#262626]">
            <span className="text-[9px] font-mono uppercase text-[#888] block">Pago pelo Usuário</span>
            <span className="text-sm font-bold font-mono text-amber-300 block mt-0.5">
              {formatMoney(resumoDespesasAvulsas.pagoUsuario)}
            </span>
            <span className="text-[9px] text-[#666]">Desembolso próprio</span>
          </div>

          <div className="bg-[#181818] p-2.5 rounded-lg border border-emerald-500/20 bg-emerald-950/10">
            <span className="text-[9px] font-mono uppercase text-emerald-400 block">Total Recebido</span>
            <span className="text-sm font-bold font-mono text-emerald-400 block mt-0.5">
              {formatMoney(resumoDespesasAvulsas.recebido)}
            </span>
            <span className="text-[9px] text-emerald-500/80">Reembolsado</span>
          </div>

          <div className="bg-[#181818] p-2.5 rounded-lg border border-orange-500/20 bg-orange-950/10">
            <span className="text-[9px] font-mono uppercase text-orange-400 block">A Receber (Pendente)</span>
            <span className="text-sm font-bold font-mono text-orange-400 block mt-0.5">
              {formatMoney(resumoDespesasAvulsas.pendente)}
            </span>
            <span className="text-[9px] text-orange-500/80">Aguardando</span>
          </div>

        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="bg-[#121212] border border-[#222222] rounded-xl p-4 flex flex-col md:flex-row items-center justify-between gap-3 shadow-md">
        
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#A0A0A0] absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Buscar por descrição, cidade, local ou obs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#181818] border border-[#2A2A2A] rounded-lg pl-9 pr-3 py-2 text-xs text-white focus:border-[#C9A227] outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          
          {/* Filtro Cidade */}
          <select
            value={filterCidade}
            onChange={(e) => setFilterCidade(e.target.value)}
            className="bg-[#181818] border border-[#2A2A2A] text-xs text-white rounded-lg px-3 py-2 focus:border-[#C9A227] outline-none cursor-pointer"
          >
            <option value="all">Todas as Cidades</option>
            {cidadesDisponiveis.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          {/* Filtro Motivo (para Viagens) */}
          {(tipoRegistro === 'todos' || tipoRegistro === 'deslocamentos') && (
            <select
              value={filterMotivo}
              onChange={(e) => setFilterMotivo(e.target.value)}
              className="bg-[#181818] border border-[#2A2A2A] text-xs text-white rounded-lg px-3 py-2 focus:border-[#C9A227] outline-none cursor-pointer"
            >
              <option value="all">Todos os Motivos (Viagens)</option>
              <option value="reuniao">Reunião Operacional</option>
              <option value="visita">Visita Técnica</option>
              <option value="evento">Pré-Evento / Festa</option>
              <option value="alinhamento">Alinhamento Comissão</option>
              <option value="prospeccao">Prospecção Inicial</option>
              <option value="outros">Outros</option>
            </select>
          )}

          {/* Filtro Categoria (para Despesas Avulsas) */}
          {(tipoRegistro === 'todos' || tipoRegistro === 'despesas_avulsas') && (
            <select
              value={filterCategoriaDespesa}
              onChange={(e) => setFilterCategoriaDespesa(e.target.value)}
              className="bg-[#181818] border border-[#2A2A2A] text-xs text-white rounded-lg px-3 py-2 focus:border-amber-400 outline-none cursor-pointer"
            >
              <option value="all">Todas as Categorias (Avulsas)</option>
              {CATEGORIAS_DESPESA_AVULSA.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.label}</option>
              ))}
            </select>
          )}

          {/* Filtro Status Reembolso (8. FILTROS SOLICITADOS) */}
          <select
            value={filterStatusReembolso}
            onChange={(e) => setFilterStatusReembolso(e.target.value)}
            className="bg-[#181818] border border-[#2A2A2A] text-xs text-white rounded-lg px-3 py-2 focus:border-[#C9A227] outline-none cursor-pointer"
          >
            <option value="all">Todos os Status</option>
            <option value="pendente">🟠 Pendentes</option>
            <option value="parcial">🟡 Parcialmente Recebidas</option>
            <option value="recebido">🟢 Recebidas</option>
            <option value="nao_reembolsavel">⚪ Não Reembolsáveis / Empresa</option>
          </select>

          {/* Filtro Mês */}
          <select
            value={filterMes}
            onChange={(e) => setFilterMes(e.target.value)}
            className="bg-[#181818] border border-[#2A2A2A] text-xs text-white rounded-lg px-3 py-2 focus:border-[#C9A227] outline-none cursor-pointer"
          >
            <option value="all">Todos os Meses</option>
            {mesesDisponiveis.map(m => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>

        </div>

      </div>

      {/* History List Table */}
      <div className="bg-[#121212] border border-[#222222] rounded-xl overflow-hidden shadow-xl">
        <div className="p-4 border-b border-[#222222] flex justify-between items-center bg-[#151515]">
          <span className="text-xs font-bold text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#C9A227]" />
            <span>
              Registros Encontrados ({itensHistorico.length})
            </span>
          </span>

          <div className="flex items-center space-x-3 text-[11px] font-mono text-[#888]">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-blue-500" /> Deslocamentos: {viagens.length}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-500" /> Despesas Avulsas: {despesasAvulsas.length}
            </span>
          </div>
        </div>

        {itensHistorico.length === 0 ? (
          <div className="text-center py-12 text-[#A0A0A0] text-xs space-y-2">
            <p>Nenhum registro encontrado para os filtros selecionados.</p>
            <button
              onClick={onNovoRegistro}
              className="text-xs text-[#C9A227] hover:underline font-semibold cursor-pointer"
            >
              + Criar novo lançamento
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto overflow-y-auto max-h-[560px] nexus-scrollbar">
            <table className="w-full min-w-[920px] text-left text-xs">
              <thead className="bg-[#181818] text-[#A0A0A0] uppercase text-[10px] font-mono border-b border-[#222222]">
                <tr>
                  <th className="py-3 px-4">Tipo & Data</th>
                  <th className="py-3 px-4">Descrição / Destino</th>
                  <th className="py-3 px-4">Categoria / Motivo</th>
                  <th className="py-3 px-4 text-right">KM Rodado</th>
                  <th className="py-3 px-4 text-right">Valor Gasto</th>
                  <th className="py-3 px-4 text-right">Recebido / Reembolso</th>
                  <th className="py-3 px-4 text-right">A Receber (Pendente)</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-center">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1F1F1F]">
                {itensHistorico.map(({ tipo, item }) => {
                  if (tipo === 'deslocamento') {
                    const v = item as ViagemDeslocamento;
                    const totalKm = (v.distanciaKmIda || 0) * (v.eIdaEVolta ? 2 : 1) + 
                      (v.roteiroAtendimentos || []).reduce((acc, at) => acc + (at.kmDeslocamentoInterno || 0), 0);
                    const consumo = veiculo.consumoMedioKmL > 0 ? veiculo.consumoMedioKmL : 10;
                    const custoCombustivel = (totalKm / consumo) * veiculo.precoCombustivel;
                    const custoTotal = custoCombustivel + (v.pedagio || 0) + (v.hotel || 0) + (v.cafe || 0) + (v.almoco || 0) + (v.jantar || 0) + (v.outrasDespesas || 0);
                    const reembolso = totalKm * politica.valorKm + (v.pedagio || 0) + Math.min(v.hotel || 0, politica.limiteHospedagem);

                    return (
                      <tr key={`v_${v.id}`} className="hover:bg-[#181818]/60 transition-colors">
                        <td className="py-3 px-4">
                          <div className="flex items-center space-x-2">
                            <span className="p-1 bg-blue-500/10 text-blue-400 border border-blue-500/30 rounded text-[10px] font-bold">
                              🚗 Viagem
                            </span>
                            <span className="font-mono text-[#A0A0A0] text-xs">
                              {formatDisplayDate(v.data)}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-bold text-white block">{v.cidade}</span>
                          <span className="text-[11px] text-[#A0A0A0] line-clamp-1">{v.instituicao || 'Atendimento Geral'}</span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="bg-[#1F1F1F] text-[#A0A0A0] px-2 py-0.5 rounded text-[10px] border border-[#333]">
                            {getMotivoLabel(v.motivo)}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-white font-bold">
                          {totalKm} km
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-emerald-400 font-bold">
                          {formatMoney(custoTotal)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-[#60A5FA]">
                          {formatMoney(reembolso)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-[#888]">
                          -
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className="text-[10px] bg-blue-500/10 text-blue-400 border border-blue-500/30 px-2 py-0.5 rounded-full font-medium">
                            🚗 Política KM
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <div className="flex items-center justify-center space-x-2">
                            <button
                              onClick={() => onOpenTripDetail(v)}
                              className="text-[#C9A227] hover:text-white p-1 rounded hover:bg-[#222] cursor-pointer"
                              title="Ver Detalhes do Deslocamento"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => onDeleteTrip(v.id)}
                              className="text-rose-400 hover:text-rose-300 p-1 rounded hover:bg-rose-500/10 cursor-pointer"
                              title="Excluir Deslocamento"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  } else {
                    const d = item as DespesaAvulsa;
                    const catInfo = getCategoriaDespesaInfo(d.categoria);
                    const calc = calcularValoresDespesa(d);
                    const statusBadge = getStatusReembolsoBadge(
                      calc.statusCalculado, 
                      calc.reembolsavel, 
                      calc.pagoPor, 
                      calc.valorRecebido, 
                      calc.valorTotal
                    );

                    return (
                      <tr key={`d_${d.id}`} className="hover:bg-amber-950/10 transition-colors">
                        <td className="py-3 px-4">
                          <div className="flex items-center space-x-2">
                            <span className="p-1 bg-amber-500/15 text-amber-300 border border-amber-500/30 rounded text-[10px] font-bold">
                              🍽️ Avulsa
                            </span>
                            <span className="font-mono text-[#A0A0A0] text-xs">
                              {formatDisplayDate(d.data)}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-bold text-white block">{d.descricao}</span>
                          <div className="flex items-center gap-1.5 text-[11px] text-[#A0A0A0] mt-0.5">
                            <span>{d.cidade || 'Local não especificado'}</span>
                            <span>•</span>
                            <span className="text-zinc-400">
                              {d.pagoPor === 'usuario' ? '👤 Meu Bolso' : '🏢 Empresa'}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-0.5 rounded border text-[10px] font-semibold ${catInfo.bgBadge} ${catInfo.borderBadge}`}>
                            {catInfo.label}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <span className="text-[10px] bg-zinc-800/80 text-zinc-400 border border-zinc-700 px-2 py-0.5 rounded font-mono">
                            Sem KM
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-white font-bold">
                          {formatMoney(calc.valorTotal)}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <span className="font-mono text-emerald-400 font-bold block">
                            {formatMoney(calc.valorRecebido)}
                          </span>
                          {d.dataRecebimento && (
                            <span className="text-[9px] font-mono text-[#777] block">
                              Em {formatDisplayDate(d.dataRecebimento)}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <span className={`font-mono font-bold ${calc.valorPendente > 0 ? 'text-orange-400' : 'text-zinc-500'}`}>
                            {formatMoney(calc.valorPendente)}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-medium inline-flex items-center gap-1 ${statusBadge.bgClass}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${statusBadge.dotClass}`} />
                            {statusBadge.label}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <div className="flex items-center justify-center space-x-1.5">
                            
                            {/* Botão Rápido de Recebimento */}
                            {calc.reembolsavel && calc.pagoPor === 'usuario' && (
                              <button
                                onClick={() => setDespesaRecebimentoAlvo(d)}
                                className="text-emerald-400 hover:text-white p-1 rounded hover:bg-emerald-500/20 cursor-pointer"
                                title={calc.statusCalculado === 'recebido' ? 'Editar Recebimento' : 'Registrar Recebimento'}
                              >
                                <DollarSign className="w-4 h-4" />
                              </button>
                            )}

                            <button
                              onClick={() => onOpenDespesaDetail(d)}
                              className="text-amber-400 hover:text-white p-1 rounded hover:bg-[#222] cursor-pointer"
                              title="Ver Detalhes da Despesa Avulsa"
                            >
                              <Eye className="w-4 h-4" />
                            </button>

                            <button
                              onClick={() => onDeleteDespesa(d.id)}
                              className="text-rose-400 hover:text-rose-300 p-1 rounded hover:bg-rose-500/10 cursor-pointer"
                              title="Excluir Despesa Avulsa"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  }
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Rápido de Registrar Recebimento */}
      {despesaRecebimentoAlvo && (
        <ModalRegistrarRecebimento
          despesa={despesaRecebimentoAlvo}
          onClose={() => setDespesaRecebimentoAlvo(null)}
          onConfirm={(updated) => {
            onUpdateDespesa(updated);
            setDespesaRecebimentoAlvo(null);
          }}
        />
      )}

    </div>
  );
};
