import React, { useState, useMemo } from 'react';
import { 
  Navigation, Car, DollarSign, MapPin, Calendar, Building2, TrendingUp, Plus, 
  Search, FileText, Settings, ShieldCheck, Clock, Fuel, Wrench, ChevronRight, 
  X, Filter, Download, Check, AlertCircle, ArrowRight, Eye, Edit3, Trash2, 
  Calculator, Award, ArrowUpRight, BarChart3, PieChart, Sparkles, RefreshCw, Layers, LayoutDashboard, FileCheck,
  UtensilsCrossed, Receipt, Wallet, CreditCard, Tag, HelpCircle, CheckSquare, Coins, UserCheck, Briefcase
} from 'lucide-react';

import { 
  GestaoDeslocamentosProps, MotivoViagem, ViagemDeslocamento, VeiculoInfo, 
  ReembolsoPolitica, ManutencaoVeiculo, DespesaAvulsa, CategoriaDespesaAvulsa,
  FormaPagamentoDespesa, PagoPorDespesa, StatusReembolsoDespesa
} from './types';
import { useDeslocamentos } from './hooks/useDeslocamentos';
import { TripFinancialView } from './AnaliseFinanceira/components/TripFinancialView';
import { FinancialDashboard } from './AnaliseFinanceira/components/FinancialDashboard';
import { ExecutiveReport } from './AnaliseFinanceira/components/ExecutiveReport';
import { FormularioDespesaAvulsa } from './DespesasAvulsas/FormularioDespesaAvulsa';
import { ModalDetalhesDespesaAvulsa } from './DespesasAvulsas/ModalDetalhesDespesaAvulsa';
import { CardDespesasAvulsasVisaoGeral } from './DespesasAvulsas/CardDespesasAvulsasVisaoGeral';
import { TabelaHistoricoRegistros } from './DespesasAvulsas/TabelaHistoricoRegistros';
import { ModalRegistrarRecebimento } from './DespesasAvulsas/ModalRegistrarRecebimento';

export default function GestaoDeslocamentos(props: GestaoDeslocamentosProps) {
  // Consome o hook modularizado
  const {
    viagens,
    despesasAvulsas,
    veiculo: rawVeiculo,
    politica: rawPolitica,
    rotas,
    viagensFiltradas,
    despesasAvulsasFiltradas,
    consolidadoGeral,
    metricasDespesasAvulsas,
    searchTerm,
    setSearchTerm,
    filterTipoRegistro,
    setFilterTipoRegistro,
    filterCidade,
    setFilterCidade,
    filterMotivo,
    setFilterMotivo,
    filterCategoriaDespesa,
    setFilterCategoriaDespesa,
    filterStatusReembolso,
    setFilterStatusReembolso,
    filterMes,
    setFilterMes,
    addViagem: onAddViagem,
    updateViagem: onUpdateViagem,
    deleteViagem: onDeleteViagem,
    addDespesaAvulsa: onAddDespesaAvulsa,
    updateDespesaAvulsa: onUpdateDespesaAvulsa,
    deleteDespesaAvulsa: onDeleteDespesaAvulsa,
    updateVeiculo: onUpdateVeiculo,
    addManutencao: onAddManutencao,
    deleteManutencao: onDeleteManutencao,
    updatePolitica: onUpdatePolitica,
    addRota: onAddRota
  } = useDeslocamentos({
    initialViagens: props.viagens,
    initialDespesasAvulsas: props.despesasAvulsas,
    initialVeiculo: props.veiculo,
    initialPolitica: props.politica,
    initialRotas: props.rotas,
    onAddViagemProp: props.onAddViagem,
    onUpdateViagemProp: props.onUpdateViagem,
    onDeleteViagemProp: props.onDeleteViagem,
    onAddDespesaAvulsaProp: props.onAddDespesaAvulsa,
    onUpdateDespesaAvulsaProp: props.onUpdateDespesaAvulsa,
    onDeleteDespesaAvulsaProp: props.onDeleteDespesaAvulsa,
    onUpdateVeiculoProp: props.onUpdateVeiculo,
    onAddManutencaoProp: props.onAddManutencao,
    onDeleteManutencaoProp: props.onDeleteManutencao,
    onUpdatePoliticaProp: props.onUpdatePolitica,
    onAddRotaProp: props.onAddRota
  });

  // Normalização de campos legados com fallbacks retrocompatíveis
  const veiculo = useMemo(() => {
    return {
      ...rawVeiculo,
      consumoMedioKmL: (rawVeiculo as any).consumoMedioKmL || rawVeiculo.consumoKmL || 10.0,
      precoCombustivel: (rawVeiculo as any).precoCombustivel || rawVeiculo.precoCombustivelLitro || 5.80,
      custoOperacionalPorKm: (rawVeiculo as any).custoOperacionalPorKm || 1.45,
      kmAtual: (rawVeiculo as any).kmAtual || 0
    };
  }, [rawVeiculo]);

  const politica = useMemo(() => {
    return {
      ...rawPolitica,
      valorKm: (rawPolitica as any).valorKm || rawPolitica.valorKmRodadoEmpresa || 1.30,
      reembolsaPedagioIntegral: (rawPolitica as any).reembolsaPedagioIntegral ?? true
    };
  }, [rawPolitica]);

  const { comissoes, faculdades, onNavigateToTab } = props;

  // Navigation inside Deslocamentos module
  const [activeSubTab, setActiveSubTab] = useState<
    'visao_geral' | 'dashboard_financeiro' | 'relatorio_executivo' | 'analise_financeira' | 'nova_viagem' | 'historico' | 'relatorios' | 'veiculo' | 'politica' | 'indicadores'
  >('visao_geral');

  // Tipo de Novo Registro selecionado na aba "Lançar Viagem / Despesa"
  const [tipoNovoRegistro, setTipoNovoRegistro] = useState<'deslocamento' | 'despesa_avulsa'>('deslocamento');

  // Selected Despesa Avulsa Modal state
  const [selectedDespesaAvulsa, setSelectedDespesaAvulsa] = useState<DespesaAvulsa | null>(null);
  const [selectedDespesaRecebimento, setSelectedDespesaRecebimento] = useState<DespesaAvulsa | null>(null);

  // Selected Trip Modal / View & Edit state
  const [selectedViagem, setSelectedViagem] = useState<ViagemDeslocamento | null>(null);
  const [modalTab, setModalTab] = useState<'analise_financeira' | 'detalhes'>('analise_financeira');
  const [selectedTripToAnalyzeId, setSelectedTripToAnalyzeId] = useState<string>('');
  const [isEditingSelectedViagem, setIsEditingSelectedViagem] = useState(false);
  const [editTripForm, setEditTripForm] = useState<{
    data: string;
    cidade: string;
    instituicao: string;
    motivo: MotivoViagem;
    comissaoId: string;
    distanciaKmIda: number;
    eIdaEVolta: boolean;
    roteiroAtendimentos: Array<{
      id: string;
      instituicaoOuLocal: string;
      kmDeslocamentoInterno: number;
      observacoes?: string;
    }>;
    pedagio: number;
    pedagioRef: number;
    hotel: number;
    hotelRef: number;
    cafe: number;
    cafeRef: number;
    almoco: number;
    almocoRef: number;
    jantar: number;
    jantarRef: number;
    despesasExtras: Array<{
      id: string;
      categoria: string;
      valorEmpresa: number;
      valorGasto: number;
      descricao?: string;
    }>;
    outrasDespesas: number;
    outrasDespesasDescricao: string;
    observacoes: string;
    responsavel: string;
  }>({
    data: new Date().toISOString().split('T')[0],
    cidade: '',
    instituicao: '',
    motivo: 'reuniao',
    comissaoId: '',
    distanciaKmIda: 0,
    eIdaEVolta: true,
    roteiroAtendimentos: [],
    pedagio: 0,
    pedagioRef: 0,
    hotel: 0,
    hotelRef: 0,
    cafe: 0,
    cafeRef: 0,
    almoco: 0,
    almocoRef: 0,
    jantar: 0,
    jantarRef: 0,
    despesasExtras: [],
    outrasDespesas: 0,
    outrasDespesasDescricao: '',
    observacoes: '',
    responsavel: ''
  });

  const handleOpenTripDetail = (v: ViagemDeslocamento) => {
    setSelectedViagem(v);
    setModalTab('analise_financeira');
    setIsEditingSelectedViagem(false);
    setEditTripForm({
      data: v.data || new Date().toISOString().split('T')[0],
      cidade: v.cidade || '',
      instituicao: v.instituicao || '',
      motivo: v.motivo || 'reuniao',
      comissaoId: v.comissaoId || '',
      distanciaKmIda: v.distanciaKmIda || 0,
      eIdaEVolta: v.eIdaEVolta ?? true,
      roteiroAtendimentos: (v.roteiroAtendimentos || []).map((a, i) => ({
        id: a.id || `at_${i}_${Date.now()}`,
        instituicaoOuLocal: a.instituicaoOuLocal || '',
        kmDeslocamentoInterno: a.kmDeslocamentoInterno || 0,
        observacoes: a.observacoes || ''
      })),
      pedagio: v.pedagio || 0,
      pedagioRef: v.pedagioRef ?? 0,
      hotel: v.hotel || 0,
      hotelRef: v.hotelRef ?? politica.limiteHospedagem,
      cafe: v.cafe || 0,
      cafeRef: v.cafeRef ?? politica.limiteCafe,
      almoco: v.almoco || 0,
      almocoRef: v.almocoRef ?? politica.limiteAlmoco,
      jantar: v.jantar || 0,
      jantarRef: v.jantarRef ?? politica.limiteJantar,
      despesasExtras: (v.despesasExtras || []).map((e, i) => ({
        id: e.id || `ex_${i}_${Date.now()}`,
        categoria: e.categoria || 'Estacionamento',
        valorEmpresa: e.valorEmpresa || 0,
        valorGasto: e.valorGasto || 0,
        descricao: e.descricao || ''
      })),
      outrasDespesas: v.outrasDespesas || 0,
      outrasDespesasDescricao: v.outrasDespesasDescricao || '',
      observacoes: v.observacoes || '',
      responsavel: v.responsavel || ''
    });
  };

  const handleAddEditAtendimento = () => {
    setEditTripForm(prev => ({
      ...prev,
      roteiroAtendimentos: [
        ...prev.roteiroAtendimentos,
        { id: Date.now().toString(), instituicaoOuLocal: '', kmDeslocamentoInterno: 0 }
      ]
    }));
  };

  const handleUpdateEditAtendimento = (id: string, field: string, value: any) => {
    setEditTripForm(prev => ({
      ...prev,
      roteiroAtendimentos: prev.roteiroAtendimentos.map(item =>
        item.id === id ? { ...item, [field]: value } : item
      )
    }));
  };

  const handleRemoveEditAtendimento = (id: string) => {
    setEditTripForm(prev => ({
      ...prev,
      roteiroAtendimentos: prev.roteiroAtendimentos.filter(item => item.id !== id)
    }));
  };

  const handleAddEditDespesaExtra = () => {
    setEditTripForm(prev => ({
      ...prev,
      despesasExtras: [
        ...prev.despesasExtras,
        {
          id: Date.now().toString(),
          categoria: 'Estacionamento',
          valorEmpresa: 0,
          valorGasto: 0,
          descricao: ''
        }
      ]
    }));
  };

  const handleUpdateEditDespesaExtra = (id: string, field: string, value: any) => {
    setEditTripForm(prev => ({
      ...prev,
      despesasExtras: prev.despesasExtras.map(item =>
        item.id === id ? { ...item, [field]: value } : item
      )
    }));
  };

  const handleRemoveEditDespesaExtra = (id: string) => {
    setEditTripForm(prev => ({
      ...prev,
      despesasExtras: prev.despesasExtras.filter(item => item.id !== id)
    }));
  };

  const editMetrics = useMemo(() => {
    if (!selectedViagem || !editTripForm) return null;
    const dist = Number(editTripForm.distanciaKmIda) || 0;
    const kmBase = editTripForm.eIdaEVolta ? dist * 2 : dist;
    const kmInterno = (editTripForm.roteiroAtendimentos || []).reduce(
      (acc, curr) => acc + (Number(curr.kmDeslocamentoInterno) || 0),
      0
    );
    const kmTotalCalculado = kmBase + kmInterno;

    const consumo = veiculo.consumoMedioKmL > 0 ? veiculo.consumoMedioKmL : 10;
    const estimativaCombustivelLitros = Number((kmTotalCalculado / consumo).toFixed(1));
    const estimativaCombustivelCusto = Number((estimativaCombustivelLitros * veiculo.precoCombustivel).toFixed(2));

    const p = Number(editTripForm.pedagio) || 0;
    const h = Number(editTripForm.hotel) || 0;
    const c = Number(editTripForm.cafe) || 0;
    const a = Number(editTripForm.almoco) || 0;
    const j = Number(editTripForm.jantar) || 0;
    const o = Number(editTripForm.outrasDespesas) || 0;
    const despesasExtrasGasto = (editTripForm.despesasExtras || []).reduce(
      (acc, item) => acc + (Number(item.valorGasto) || 0),
      0
    );

    const custoRealTotal = Number((estimativaCombustivelCusto + p + h + c + a + j + o + despesasExtrasGasto).toFixed(2));

    const kmReembolso = kmTotalCalculado * politica.valorKm;
    const hotelReembolso = Math.min(h, Number(editTripForm.hotelRef) || politica.limiteHospedagem);
    const cafeReembolso = Math.min(c, Number(editTripForm.cafeRef) || politica.limiteCafe);
    const almocoReembolso = Math.min(a, Number(editTripForm.almocoRef) || politica.limiteAlmoco);
    const jantarReembolso = Math.min(j, Number(editTripForm.jantarRef) || politica.limiteJantar);

    const pedagioReembolso = politica.reembolsaPedagioIntegral
      ? p
      : Math.min(p, Number(editTripForm.pedagioRef) || 0);

    const extrasReembolso = (editTripForm.despesasExtras || []).reduce((acc, item) => {
      const gasto = Number(item.valorGasto) || 0;
      const empresa = Number(item.valorEmpresa) || 0;
      return acc + (politica.reembolsaOutrasDespesas ? gasto : Math.min(gasto, empresa));
    }, 0);

    const outrasReembolso = politica.reembolsaOutrasDespesas ? o : 0;

    const reembolsoEmpresa = Number((kmReembolso + hotelReembolso + cafeReembolso + almocoReembolso + jantarReembolso + pedagioReembolso + extrasReembolso + outrasReembolso).toFixed(2));
    const diferencaEmpresaVsReal = Number((reembolsoEmpresa - custoRealTotal).toFixed(2));

    return {
      kmBase,
      kmInterno,
      kmTotalCalculado,
      estimativaCombustivelLitros,
      estimativaCombustivelCusto,
      custoRealTotal,
      reembolsoEmpresa,
      diferencaEmpresaVsReal
    };
  }, [selectedViagem, editTripForm, veiculo, politica]);

  const handleSaveTripEdits = () => {
    if (!selectedViagem || !editMetrics) return;

    const instituicoesConcatenadas = editTripForm.roteiroAtendimentos
      .map(a => a.instituicaoOuLocal.trim())
      .filter(Boolean)
      .join(' → ') || editTripForm.instituicao || editTripForm.cidade || 'Atendimento Geral';

    const updatedViagem: ViagemDeslocamento = {
      ...selectedViagem,
      data: editTripForm.data,
      cidade: editTripForm.cidade,
      instituicao: instituicoesConcatenadas,
      motivo: editTripForm.motivo,
      comissaoId: editTripForm.comissaoId || undefined,
      distanciaKmIda: Number(editTripForm.distanciaKmIda) || 0,
      eIdaEVolta: editTripForm.eIdaEVolta,
      roteiroAtendimentos: editTripForm.roteiroAtendimentos,
      pedagio: Number(editTripForm.pedagio) || 0,
      pedagioRef: Number(editTripForm.pedagioRef) || 0,
      hotel: Number(editTripForm.hotel) || 0,
      hotelRef: Number(editTripForm.hotelRef) || politica.limiteHospedagem,
      cafe: Number(editTripForm.cafe) || 0,
      cafeRef: Number(editTripForm.cafeRef) || politica.limiteCafe,
      almoco: Number(editTripForm.almoco) || 0,
      almocoRef: Number(editTripForm.almocoRef) || politica.limiteAlmoco,
      jantar: Number(editTripForm.jantar) || 0,
      jantarRef: Number(editTripForm.jantarRef) || politica.limiteJantar,
      despesasExtras: editTripForm.despesasExtras,
      outrasDespesas: Number(editTripForm.outrasDespesas) || 0,
      outrasDespesasDescricao: editTripForm.outrasDespesasDescricao,
      observacoes: editTripForm.observacoes,
      responsavel: editTripForm.responsavel
    };

    onUpdateViagem(updatedViagem);
    setSelectedViagem(updatedViagem);
    setIsEditingSelectedViagem(false);
  };

  const handleCancelEditTrip = () => {
    if (selectedViagem) {
      handleOpenTripDetail(selectedViagem);
    } else {
      setIsEditingSelectedViagem(false);
    }
  };

  // New Trip Form state
  const [formViagem, setFormViagem] = useState<{
    data: string;
    cidade: string;
    instituicao: string;
    roteiroAtendimentos: Array<{
      id: string;
      instituicaoOuLocal: string;
      kmDeslocamentoInterno: number;
      observacoes?: string;
    }>;
    motivo: MotivoViagem;
    comissaoId: string;
    rotaId: string;
    distanciaKmIda: number;
    eIdaEVolta: boolean;
    pedagio: number;
    pedagioRef: number;
    hotel: number;
    hotelRef: number;
    cafe: number;
    cafeRef: number;
    almoco: number;
    almocoRef: number;
    jantar: number;
    jantarRef: number;
    despesasExtras: Array<{
      id: string;
      categoria: string;
      valorEmpresa: number;
      valorGasto: number;
      descricao?: string;
    }>;
    outrasDespesas: number;
    outrasDespesasDescricao: string;
    observacoes: string;
    responsavel: string;
  }>({
    data: new Date().toISOString().split('T')[0],
    cidade: '',
    instituicao: '',
    roteiroAtendimentos: [
      { id: '1', instituicaoOuLocal: '', kmDeslocamentoInterno: 0 }
    ],
    motivo: 'reuniao',
    comissaoId: '',
    rotaId: '',
    distanciaKmIda: 0,
    eIdaEVolta: true,
    pedagio: 0,
    pedagioRef: 0,
    hotel: 0,
    hotelRef: politica.limiteHospedagem || 250,
    cafe: 0,
    cafeRef: politica.limiteCafe || 25,
    almoco: 0,
    almocoRef: politica.limiteAlmoco || 45,
    jantar: 0,
    jantarRef: politica.limiteJantar || 55,
    despesasExtras: [],
    outrasDespesas: 0,
    outrasDespesasDescricao: '',
    observacoes: '',
    responsavel: ''
  });

  // Keep expense policy reference values up to date
  React.useEffect(() => {
    setFormViagem(prev => ({
      ...prev,
      hotelRef: prev.hotelRef || politica.limiteHospedagem,
      cafeRef: prev.cafeRef || politica.limiteCafe,
      almocoRef: prev.almocoRef || politica.limiteAlmoco,
      jantarRef: prev.jantarRef || politica.limiteJantar,
    }));
  }, [politica]);

  // Roteiro Atendimentos Handlers
  const handleAddAtendimento = () => {
    setFormViagem(prev => ({
      ...prev,
      roteiroAtendimentos: [
        ...prev.roteiroAtendimentos,
        { id: Date.now().toString(), instituicaoOuLocal: '', kmDeslocamentoInterno: 0 }
      ]
    }));
  };

  const handleUpdateAtendimento = (id: string, field: 'instituicaoOuLocal' | 'kmDeslocamentoInterno' | 'observacoes', value: any) => {
    setFormViagem(prev => ({
      ...prev,
      roteiroAtendimentos: prev.roteiroAtendimentos.map(item => 
        item.id === id ? { ...item, [field]: value } : item
      )
    }));
  };

  const handleRemoveAtendimento = (id: string) => {
    if (formViagem.roteiroAtendimentos.length <= 1) return;
    setFormViagem(prev => ({
      ...prev,
      roteiroAtendimentos: prev.roteiroAtendimentos.filter(item => item.id !== id)
    }));
  };

  // Despesas Extras Handlers
  const handleAddDespesaExtra = () => {
    setFormViagem(prev => ({
      ...prev,
      despesasExtras: [
        ...prev.despesasExtras,
        {
          id: Date.now().toString(),
          categoria: 'Estacionamento',
          valorEmpresa: 0,
          valorGasto: 0,
          descricao: ''
        }
      ]
    }));
  };

  const handleUpdateDespesaExtra = (id: string, field: string, value: any) => {
    setFormViagem(prev => ({
      ...prev,
      despesasExtras: prev.despesasExtras.map(item =>
        item.id === id ? { ...item, [field]: value } : item
      )
    }));
  };

  const handleRemoveDespesaExtra = (id: string) => {
    setFormViagem(prev => ({
      ...prev,
      despesasExtras: prev.despesasExtras.filter(item => item.id !== id)
    }));
  };

  // Vehicle edit state
  const [formVeiculo, setFormVeiculo] = useState<VeiculoInfo>(veiculo as any);
  const [showAddManutencaoModal, setShowAddManutencaoModal] = useState(false);
  const [newManutencao, setNewManutencao] = useState<Omit<ManutencaoVeiculo, 'id'>>({
    data: new Date().toISOString().split('T')[0],
    tipo: 'oleo',
    descricao: '',
    valor: 0
  });

  // Policy edit state
  const [formPolitica, setFormPolitica] = useState<ReembolsoPolitica>(politica as any);
  const [politicaSavedFeedback, setPoliticaSavedFeedback] = useState(false);

  React.useEffect(() => {
    setFormVeiculo(veiculo as any);
  }, [veiculo]);

  React.useEffect(() => {
    setFormPolitica(politica as any);
  }, [politica]);

  // Format currency helper
  const formatMoney = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0);
  };

  const formatDisplayDate = (dateStr?: string) => {
    if (!dateStr) return '-';
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    return dateStr;
  };

  const getMotivoLabel = (motivo: MotivoViagem) => {
    switch (motivo) {
      case 'reuniao': return 'Reunião Operacional';
      case 'visita': return 'Visita Técnica';
      case 'evento': return 'Pré-Evento / Festa';
      case 'alinhamento': return 'Alinhamento Comissão';
      case 'prospeccao': return 'Prospecção Inicial';
      default: return 'Outros Deslocamentos';
    }
  };

  // Automated Calculations for New Trip Form in Real-Time
  const calculatedKmInternoTotal = useMemo(() => {
    return formViagem.roteiroAtendimentos.reduce((acc, curr) => acc + (Number(curr.kmDeslocamentoInterno) || 0), 0);
  }, [formViagem.roteiroAtendimentos]);

  const calculatedKmTotal = useMemo(() => {
    const dist = Number(formViagem.distanciaKmIda) || 0;
    const baseKm = formViagem.eIdaEVolta ? dist * 2 : dist;
    return baseKm + calculatedKmInternoTotal;
  }, [formViagem.distanciaKmIda, formViagem.eIdaEVolta, calculatedKmInternoTotal]);

  const calculatedLitros = useMemo(() => {
    const consumo = veiculo.consumoMedioKmL > 0 ? veiculo.consumoMedioKmL : 10;
    return Number((calculatedKmTotal / consumo).toFixed(2));
  }, [calculatedKmTotal, veiculo.consumoMedioKmL]);

  const calculatedCustoCombustivel = useMemo(() => {
    return Number((calculatedLitros * veiculo.precoCombustivel).toFixed(2));
  }, [calculatedLitros, veiculo.precoCombustivel]);

  const calculatedDespesasExtrasGasto = useMemo(() => {
    return formViagem.despesasExtras.reduce((acc, item) => acc + (Number(item.valorGasto) || 0), 0);
  }, [formViagem.despesasExtras]);

  const calculatedDespesasExtrasEmpresa = useMemo(() => {
    return formViagem.despesasExtras.reduce((acc, item) => acc + (Number(item.valorEmpresa) || 0), 0);
  }, [formViagem.despesasExtras]);

  const calculatedCustoReal = useMemo(() => {
    const p = Number(formViagem.pedagio) || 0;
    const h = Number(formViagem.hotel) || 0;
    const c = Number(formViagem.cafe) || 0;
    const a = Number(formViagem.almoco) || 0;
    const j = Number(formViagem.jantar) || 0;
    const o = Number(formViagem.outrasDespesas) || 0;
    return Number((calculatedCustoCombustivel + p + h + c + a + j + o + calculatedDespesasExtrasGasto).toFixed(2));
  }, [calculatedCustoCombustivel, formViagem.pedagio, formViagem.hotel, formViagem.cafe, formViagem.almoco, formViagem.jantar, formViagem.outrasDespesas, calculatedDespesasExtrasGasto]);

  const calculatedReembolso = useMemo(() => {
    const kmReembolso = calculatedKmTotal * politica.valorKm;
    const hotelReembolso = Math.min(Number(formViagem.hotel) || 0, Number(formViagem.hotelRef) || politica.limiteHospedagem);
    const cafeReembolso = Math.min(Number(formViagem.cafe) || 0, Number(formViagem.cafeRef) || politica.limiteCafe);
    const almocoReembolso = Math.min(Number(formViagem.almoco) || 0, Number(formViagem.almocoRef) || politica.limiteAlmoco);
    const jantarReembolso = Math.min(Number(formViagem.jantar) || 0, Number(formViagem.jantarRef) || politica.limiteJantar);
    
    const pedagioReembolso = politica.reembolsaPedagioIntegral 
      ? (Number(formViagem.pedagio) || 0) 
      : Math.min(Number(formViagem.pedagio) || 0, Number(formViagem.pedagioRef) || 0);

    const extrasReembolso = formViagem.despesasExtras.reduce((acc, item) => {
      const gasto = Number(item.valorGasto) || 0;
      const empresa = Number(item.valorEmpresa) || 0;
      return acc + (politica.reembolsaOutrasDespesas ? gasto : Math.min(gasto, empresa));
    }, 0);

    const outrasReembolso = politica.reembolsaOutrasDespesas ? (Number(formViagem.outrasDespesas) || 0) : 0;

    return Number((kmReembolso + hotelReembolso + cafeReembolso + almocoReembolso + jantarReembolso + pedagioReembolso + extrasReembolso + outrasReembolso).toFixed(2));
  }, [calculatedKmTotal, formViagem.hotel, formViagem.hotelRef, formViagem.cafe, formViagem.cafeRef, formViagem.almoco, formViagem.almocoRef, formViagem.jantar, formViagem.jantarRef, formViagem.pedagio, formViagem.pedagioRef, formViagem.despesasExtras, formViagem.outrasDespesas, politica]);

  const calculatedDiferenca = useMemo(() => {
    return Number((calculatedReembolso - calculatedCustoReal).toFixed(2));
  }, [calculatedReembolso, calculatedCustoReal]);

  // Handle Rota Selection
  const handleSelectRota = (rotaId: string) => {
    if (!rotaId) return;
    const found = rotas.find(r => r.id === rotaId);
    if (found) {
      setFormViagem(prev => ({
        ...prev,
        rotaId,
        cidade: found.destino,
        distanciaKmIda: found.distanciaKmIda,
        pedagio: found.pedagioEstimadoIda,
        pedagioRef: found.pedagioEstimadoIda
      }));
    }
  };

  // Submit New Trip Form
  const handleSubmitViagem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formViagem.cidade.trim()) {
      alert('Por favor, informe a cidade de destino.');
      return;
    }

    const instituicoesConcatenadas = formViagem.roteiroAtendimentos
      .map(a => a.instituicaoOuLocal.trim())
      .filter(Boolean)
      .join(' → ') || formViagem.instituicao || formViagem.cidade;

    const novaViagem: Omit<ViagemDeslocamento, 'id'> = {
      data: formViagem.data,
      cidade: formViagem.cidade,
      instituicao: instituicoesConcatenadas,
      motivo: formViagem.motivo,
      comissaoId: formViagem.comissaoId || undefined,
      distanciaKmIda: Number(formViagem.distanciaKmIda) || 0,
      eIdaEVolta: formViagem.eIdaEVolta,
      roteiroAtendimentos: formViagem.roteiroAtendimentos,
      pedagio: Number(formViagem.pedagio) || 0,
      pedagioRef: Number(formViagem.pedagioRef) || 0,
      hotel: Number(formViagem.hotel) || 0,
      hotelRef: Number(formViagem.hotelRef) || politica.limiteHospedagem,
      cafe: Number(formViagem.cafe) || 0,
      cafeRef: Number(formViagem.cafeRef) || politica.limiteCafe,
      almoco: Number(formViagem.almoco) || 0,
      almocoRef: Number(formViagem.almocoRef) || politica.limiteAlmoco,
      jantar: Number(formViagem.jantar) || 0,
      jantarRef: Number(formViagem.jantarRef) || politica.limiteJantar,
      despesasExtras: formViagem.despesasExtras,
      outrasDespesas: Number(formViagem.outrasDespesas) || 0,
      outrasDespesasDescricao: formViagem.outrasDespesasDescricao,
      observacoes: formViagem.observacoes,
      responsavel: formViagem.responsavel
    };

    onAddViagem(novaViagem);

    // Save as Rota if new
    if (formViagem.cidade && formViagem.distanciaKmIda > 0) {
      const rotaExists = rotas.some(r => r.destino.toLowerCase() === formViagem.cidade.toLowerCase());
      if (!rotaExists) {
        onAddRota({
          origem: 'Sede/Maríngá',
          destino: formViagem.cidade,
          distanciaKmIda: Number(formViagem.distanciaKmIda),
          pedagioEstimadoIda: Number(formViagem.pedagio) || 0
        });
      }
    }

    // Reset Form
    setFormViagem({
      data: new Date().toISOString().split('T')[0],
      cidade: '',
      instituicao: '',
      roteiroAtendimentos: [
        { id: Date.now().toString(), instituicaoOuLocal: '', kmDeslocamentoInterno: 0 }
      ],
      motivo: 'reuniao',
      comissaoId: '',
      rotaId: '',
      distanciaKmIda: 0,
      eIdaEVolta: true,
      pedagio: 0,
      pedagioRef: 0,
      hotel: 0,
      hotelRef: politica.limiteHospedagem || 280,
      cafe: 0,
      cafeRef: politica.limiteCafe || 30,
      almoco: 0,
      almocoRef: politica.limiteAlmoco || 50,
      jantar: 0,
      jantarRef: politica.limiteJantar || 65,
      despesasExtras: [],
      outrasDespesas: 0,
      outrasDespesasDescricao: '',
      observacoes: '',
      responsavel: ''
    });

    setActiveSubTab('historico');
  };

  // Submit Vehicle Details Update
  const handleSaveVeiculo = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateVeiculo({
      ...formVeiculo,
      consumoKmL: Number(formVeiculo.consumoKmL || formVeiculo.consumoMedioKmL) || 10,
      precoCombustivelLitro: Number(formVeiculo.precoCombustivelLitro || formVeiculo.precoCombustivel) || 5.80,
      custoOperacionalPorKm: Number(formVeiculo.custoOperacionalPorKm) || 1.45
    });
    alert('Informações do veículo e parâmetros de custo operacional atualizados com sucesso!');
  };

  // Submit Maintenance Record
  const handleSaveManutencao = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newManutencao.descricao.trim() || newManutencao.valor <= 0) {
      alert('Preencha a descrição e o valor da manutenção.');
      return;
    }

    onAddManutencao(newManutencao);

    setNewManutencao({
      data: new Date().toISOString().split('T')[0],
      tipo: 'oleo',
      descricao: '',
      valor: 0
    });

    setShowAddManutencaoModal(false);
  };

  // Submit Policy Update
  const handleSavePolitica = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdatePolitica({
      ...formPolitica,
      valorKmRodadoEmpresa: Number(formPolitica.valorKmRodadoEmpresa || formPolitica.valorKm) || 1.30,
      limiteAlmoco: Number(formPolitica.limiteAlmoco) || 50,
      limiteJantar: Number(formPolitica.limiteJantar) || 65,
      limiteCafe: Number(formPolitica.limiteCafe) || 30,
      limiteHospedagem: Number(formPolitica.limiteHospedagem) || 280
    });
    setPoliticaSavedFeedback(true);
    setTimeout(() => setPoliticaSavedFeedback(false), 3000);
  };

  // Calculations for Indicators and Reports
  const cidadesDisponiveis = useMemo(() => {
    const list = Array.from(new Set([
      ...viagens.map(v => v.cidade).filter(Boolean),
      ...despesasAvulsas.map(d => d.cidade).filter(Boolean)
    ]));
    return list.sort();
  }, [viagens, despesasAvulsas]);

  const mesesDisponiveis = useMemo(() => {
    const list = Array.from(new Set([
      ...viagens.map(v => (v.data || '').substring(0, 7)).filter(Boolean),
      ...despesasAvulsas.map(d => (d.data || '').substring(0, 7)).filter(Boolean)
    ]));
    return list.sort().reverse();
  }, [viagens, despesasAvulsas]);

  const rankingCidades = useMemo(() => {
    const map: { [cidade: string]: { count: number; kmTotal: number; custoTotal: number } } = {};
    viagens.forEach(v => {
      const c = v.cidade || 'Não Informada';
      if (!map[c]) map[c] = { count: 0, kmTotal: 0, custoTotal: 0 };
      map[c].count += 1;
      const baseKm = (v.distanciaKmIda || 0) * (v.eIdaEVolta ? 2 : 1);
      const internKm = (v.roteiroAtendimentos || []).reduce((acc, at) => acc + (at.kmDeslocamentoInterno || 0), 0);
      map[c].kmTotal += baseKm + internKm;

      const totalPedagio = v.pedagio || 0;
      const totalHotel = v.hotel || 0;
      const totalAlim = (v.cafe || 0) + (v.almoco || 0) + (v.jantar || 0);
      const extras = (v.despesasExtras || []).reduce((acc, ex) => acc + (ex.valorGasto || 0), 0) + (v.outrasDespesas || 0);
      const consumo = veiculo.consumoMedioKmL > 0 ? veiculo.consumoMedioKmL : 10;
      const combustivelCusto = ((baseKm + internKm) / consumo) * veiculo.precoCombustivel;

      map[c].custoTotal += combustivelCusto + totalPedagio + totalHotel + totalAlim + extras;
    });

    return Object.keys(map)
      .map(c => ({ cidade: c, ...map[c] }))
      .sort((a, b) => b.custoTotal - a.custoTotal);
  }, [viagens, veiculo]);

  const cidadeMaiorInvestimento = useMemo(() => {
    if (rankingCidades.length === 0) return null;
    return rankingCidades[0];
  }, [rankingCidades]);

  const tempoEstimadoEstradaHoras = useMemo(() => {
    return Math.round((consolidadoGeral.totalKmRodado / 80) * 10) / 10;
  }, [consolidadoGeral.totalKmRodado]);

  return (
    <div className="space-y-6">
      
      {/* Module Header */}
      <div className="bg-[#121212] border border-[#222222] rounded-xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#C9A227]/5 rounded-full blur-3xl -z-0 pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#C9A227]/20 to-[#9A7B1C]/10 border border-[#C9A227]/30 flex items-center justify-center text-[#C9A227] shadow-inner">
              <Navigation className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-2xl font-bold text-white tracking-tight">Gestão de Deslocamentos</h1>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#C9A227]/10 text-[#C9A227] border border-[#C9A227]/20">
                  NEXUS v1.2
                </span>
              </div>
              <p className="text-xs text-[#A0A0A0] mt-0.5">
                Controle integral de frota, inteligência de rotas, política de reembolso e custos operacionais
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setActiveSubTab('nova_viagem')}
              className="flex items-center space-x-2 bg-gradient-to-r from-[#C9A227] to-[#9A7B1C] text-black font-semibold text-xs px-4 py-2.5 rounded-lg hover:brightness-110 transition-all shadow-md cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Lançar Nova Viagem</span>
            </button>
          </div>
        </div>

        {/* Sub-Tabs Bar */}
        <div className="flex items-center space-x-1 mt-6 border-t border-[#222222] pt-4 overflow-x-auto nexus-scrollbar-x pb-2">
          {[
            { id: 'visao_geral', label: 'Visão Geral', icon: TrendingUp },
            { id: 'dashboard_financeiro', label: 'Dashboard Financeiro', icon: LayoutDashboard },
            { id: 'relatorio_executivo', label: 'Relatório Executivo', icon: FileCheck },
            { id: 'analise_financeira', label: 'Análise Financeira', icon: DollarSign },
            { id: 'nova_viagem', label: 'Lançar Viagem', icon: Plus },
            { id: 'historico', label: 'Histórico & Filtros', icon: Clock },
            { id: 'relatorios', label: 'Relatórios & DRE', icon: BarChart3 },
            { id: 'veiculo', label: 'Veículo & Frota', icon: Car },
            { id: 'politica', label: 'Política de Reembolso', icon: ShieldCheck },
            { id: 'indicadores', label: 'Indicadores por Cidade', icon: PieChart }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveSubTab(tab.id as any)}
                className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                  isActive 
                    ? 'bg-[#C9A227]/15 text-[#C9A227] border border-[#C9A227]/30 shadow-sm' 
                    : 'text-[#A0A0A0] hover:text-white hover:bg-[#1A1A1A]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#C9A227]' : 'text-[#777]'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* SUB-TAB 1: VISÃO GERAL */}
      {activeSubTab === 'visao_geral' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          
          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* KPI 1: Quilometragem Acumulada */}
            <div className="bg-[#121212] border border-[#222222] rounded-xl p-5 shadow-lg relative overflow-hidden group">
              <div className="flex items-center justify-between text-[#A0A0A0] mb-2">
                <span className="text-[10px] font-mono uppercase tracking-wider">Km Total Rodado</span>
                <Navigation className="w-4 h-4 text-[#C9A227]" />
              </div>
              <div className="text-2xl font-bold font-mono text-white">
                {consolidadoGeral.totalKmRodado.toLocaleString('pt-BR')} <span className="text-xs font-normal text-[#A0A0A0]">km</span>
              </div>
              <p className="text-[11px] text-[#888] mt-2 flex items-center gap-1">
                <Clock className="w-3 h-3 text-[#C9A227]" />
                <span>~{tempoEstimadoEstradaHoras} horas de viagem acumuladas</span>
              </p>
            </div>

            {/* KPI 2: Custo Real Efetivo */}
            <div className="bg-[#121212] border border-[#222222] rounded-xl p-5 shadow-lg relative overflow-hidden">
              <div className="flex items-center justify-between text-[#A0A0A0] mb-2">
                <span className="text-[10px] font-mono uppercase tracking-wider">Custo Real de Viagem</span>
                <DollarSign className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-2xl font-bold font-mono text-emerald-400">
                {formatMoney(consolidadoGeral.totalCustoEfetivo)}
              </div>
              <p className="text-[11px] text-[#888] mt-2 flex items-center justify-between">
                <span>Combustível + Pedágios + Despesas</span>
              </p>
            </div>

            {/* KPI 3: Reembolso Aprovado */}
            <div className="bg-[#121212] border border-[#222222] rounded-xl p-5 shadow-lg relative overflow-hidden">
              <div className="flex items-center justify-between text-[#A0A0A0] mb-2">
                <span className="text-[10px] font-mono uppercase tracking-wider">Reembolso Política</span>
                <ShieldCheck className="w-4 h-4 text-[#60A5FA]" />
              </div>
              <div className="text-2xl font-bold font-mono text-[#60A5FA]">
                {formatMoney(consolidadoGeral.totalReembolsoAprovado)}
              </div>
              <p className="text-[11px] text-[#888] mt-2">
                Calculado com taxa R$ {politica.valorKm.toFixed(2)}/km
              </p>
            </div>

            {/* KPI 4: Diferença Reembolso vs Custo */}
            <div className="bg-[#121212] border border-[#222222] rounded-xl p-5 shadow-lg relative overflow-hidden">
              <div className="flex items-center justify-between text-[#A0A0A0] mb-2">
                <span className="text-[10px] font-mono uppercase tracking-wider">Saldo Reembolso / Custo</span>
                <Calculator className="w-4 h-4 text-[#C9A227]" />
              </div>
              <div className={`text-2xl font-bold font-mono ${consolidadoGeral.diferencaTotal >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {consolidadoGeral.diferencaTotal >= 0 ? '+' : ''}{formatMoney(consolidadoGeral.diferencaTotal)}
              </div>
              <p className="text-[11px] text-[#888] mt-2">
                {consolidadoGeral.diferencaTotal >= 0 ? 'Política cobre custos reais' : 'Custos superam valor da política'}
              </p>
            </div>

          </div>

          {/* Quick Actions & Recent Trips Table */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Recent Trips Table (2 cols) */}
            <div className="lg:col-span-2 bg-[#121212] border border-[#222222] rounded-xl p-5 shadow-lg space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-[#C9A227]" />
                  <h3 className="text-sm font-bold text-white">Últimos Deslocamentos Registrados</h3>
                </div>
                <button
                  onClick={() => setActiveSubTab('historico')}
                  className="text-xs text-[#C9A227] hover:underline flex items-center gap-1 font-medium cursor-pointer"
                >
                  <span>Ver todos ({viagens.length})</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {viagens.length === 0 ? (
                <div className="text-center py-10 border border-dashed border-[#222222] rounded-lg">
                  <Car className="w-8 h-8 text-[#555] mx-auto mb-2" />
                  <p className="text-xs text-[#A0A0A0]">Nenhum deslocamento cadastrado até o momento.</p>
                  <button
                    onClick={() => setActiveSubTab('nova_viagem')}
                    className="mt-3 text-xs bg-[#C9A227] text-black font-semibold px-3 py-1.5 rounded hover:brightness-110 transition cursor-pointer"
                  >
                    Cadastrar Primeiro Deslocamento
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-[#222222]">
                  {viagens.slice(0, 5).map(v => {
                    const totalKm = (v.distanciaKmIda || 0) * (v.eIdaEVolta ? 2 : 1) + 
                      (v.roteiroAtendimentos || []).reduce((acc, at) => acc + (at.kmDeslocamentoInterno || 0), 0);
                    const custoCombustivel = ((totalKm / (veiculo.consumoMedioKmL || 10)) * (veiculo.precoCombustivel || 5.80));
                    const custoPedagio = v.pedagio || 0;
                    const custoTotal = custoCombustivel + custoPedagio + (v.hotel || 0) + (v.cafe || 0) + (v.almoco || 0) + (v.jantar || 0) + (v.outrasDespesas || 0);

                    return (
                      <div key={v.id} className="py-3 flex items-center justify-between hover:bg-[#1A1A1A]/50 px-2 rounded-lg transition-colors">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 rounded-lg bg-[#C9A227]/10 border border-[#C9A227]/20 flex items-center justify-center text-[#C9A227]">
                            <MapPin className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="flex items-center space-x-2">
                              <span className="font-bold text-xs text-white">{v.cidade}</span>
                              <span className="text-[10px] text-[#A0A0A0] bg-[#1F1F1F] px-1.5 py-0.5 rounded border border-[#333]">
                                {getMotivoLabel(v.motivo)}
                              </span>
                            </div>
                            <p className="text-[11px] text-[#888] line-clamp-1 mt-0.5">
                              {v.instituicao || 'Atendimento Geral'}
                            </p>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="font-mono font-bold text-xs text-emerald-400 block">
                            {formatMoney(custoTotal)}
                          </span>
                          <span className="text-[10px] text-[#A0A0A0] font-mono">
                            {formatDisplayDate(v.data)} • {totalKm} km
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Fleet & Vehicle Info Card (1 col) */}
            <div className="bg-[#121212] border border-[#222222] rounded-xl p-5 shadow-lg space-y-4">
              <div className="flex items-center justify-between border-b border-[#222222] pb-3">
                <div className="flex items-center space-x-2">
                  <Car className="w-4 h-4 text-[#C9A227]" />
                  <h3 className="text-sm font-bold text-white">Veículo Comercial</h3>
                </div>
                <button
                  onClick={() => setActiveSubTab('veiculo')}
                  className="text-[11px] text-[#C9A227] hover:underline cursor-pointer"
                >
                  Editar Dados
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between items-center py-1.5 border-b border-[#1A1A1A]">
                  <span className="text-[#A0A0A0]">Modelo:</span>
                  <span className="font-semibold text-white">{veiculo.modelo || 'Não informado'}</span>
                </div>
                <div className="flex justify-between items-center py-1.5 border-b border-[#1A1A1A]">
                  <span className="text-[#A0A0A0]">Placa:</span>
                  <span className="font-mono text-[#C9A227] bg-[#C9A227]/10 px-2 py-0.5 rounded border border-[#C9A227]/20">
                    {veiculo.placa || 'Sem placa'}
                  </span>
                </div>
                <div className="flex justify-between items-center py-1.5 border-b border-[#1A1A1A]">
                  <span className="text-[#A0A0A0]">Consumo Média:</span>
                  <span className="font-mono font-bold text-white">{veiculo.consumoMedioKmL} km/l</span>
                </div>
                <div className="flex justify-between items-center py-1.5 border-b border-[#1A1A1A]">
                  <span className="text-[#A0A0A0]">Preço Combustível:</span>
                  <span className="font-mono text-emerald-400 font-bold">{formatMoney(veiculo.precoCombustivel)} / L</span>
                </div>
                <div className="flex justify-between items-center py-1.5 border-b border-[#1A1A1A]">
                  <span className="text-[#A0A0A0]">Hodômetro Atual:</span>
                  <span className="font-mono text-white">{veiculo.kmAtual?.toLocaleString('pt-BR')} km</span>
                </div>
              </div>

              <div className="pt-2">
                <div className="bg-[#181818] border border-[#222222] rounded-lg p-3 space-y-1.5">
                  <span className="text-[10px] font-mono text-[#A0A0A0] uppercase block">Resumo da Política</span>
                  <div className="flex justify-between text-xs">
                    <span className="text-[#A0A0A0]">Valor Reembolso/Km:</span>
                    <span className="font-mono font-bold text-[#C9A227]">{formatMoney(politica.valorKm)}/km</span>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Seção Exclusiva: Despesas Profissionais Avulsas (Sem KM) */}
          <CardDespesasAvulsasVisaoGeral
            despesasAvulsas={despesasAvulsas}
            metricas={metricasDespesasAvulsas}
            onNovaDespesa={() => {
              setTipoNovoRegistro('despesa_avulsa');
              setActiveSubTab('nova_viagem');
            }}
            onVerHistorico={() => {
              setFilterTipoRegistro('despesas_avulsas');
              setActiveSubTab('historico');
            }}
            onOpenDetalhes={(d) => setSelectedDespesaAvulsa(d)}
            onRegistrarRecebimento={(d) => setSelectedDespesaRecebimento(d)}
          />

        </div>
      )}

      {/* SUB-TAB: DASHBOARD FINANCEIRO */}
      {activeSubTab === 'dashboard_financeiro' && (
        <FinancialDashboard
          viagens={viagens}
          veiculo={veiculo}
          politica={politica}
          comissoes={comissoes}
          faculdades={faculdades}
        />
      )}

      {/* SUB-TAB: RELATÓRIO EXECUÇÃO E DOSSIÊ */}
      {activeSubTab === 'relatorio_executivo' && (
        <ExecutiveReport
          viagens={viagens}
          veiculo={veiculo}
          politica={politica}
          comissoes={comissoes}
          faculdades={faculdades}
        />
      )}

      {/* SUB-TAB: ANÁLISE FINANCEIRA */}
      {activeSubTab === 'analise_financeira' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-[#121212] border border-[#222222] rounded-xl p-5 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-[#C9A227]" />
                <span>Análise Financeira de Deslocamentos</span>
              </h2>
              <p className="text-xs text-[#A0A0A0] mt-0.5">
                Auditoria e comparativo real entre custos de viagem e reembolsos da empresa
              </p>
            </div>

            {viagens.length > 0 && (
              <div className="flex items-center space-x-3">
                <span className="text-xs font-semibold text-[#A0A0A0]">Selecione a Viagem:</span>
                <select
                  value={selectedTripToAnalyzeId || (viagens[0]?.id || '')}
                  onChange={(e) => setSelectedTripToAnalyzeId(e.target.value)}
                  className="bg-[#181818] border border-[#2A2A2A] text-xs text-white rounded-lg px-3 py-2 focus:border-[#C9A227] outline-none font-mono cursor-pointer"
                >
                  {viagens.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.cidade} ({formatDisplayDate(v.data)}) - {v.distanciaKmIda * (v.eIdaEVolta ? 2 : 1)} km
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {viagens.length === 0 ? (
            <div className="text-center py-12 text-[#A0A0A0] text-xs bg-[#121212] border border-[#222222] rounded-xl">
              Nenhuma viagem cadastrada para realizar a análise financeira.
            </div>
          ) : (
            (() => {
              const tripToAnalyze =
                viagens.find((v) => v.id === selectedTripToAnalyzeId) || viagens[0];
              return (
                <TripFinancialView
                  viagem={tripToAnalyze}
                  veiculo={veiculo}
                  politica={politica}
                  onUpdateViagem={(updated) => onUpdateViagem(updated)}
                />
              );
            })()
          )}
        </div>
      )}

      {/* SUB-TAB 2: LANÇAR NOVA VIAGEM / DESPESA AVULSA */}
      {activeSubTab === 'nova_viagem' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          
          {/* Seletor de Tipo de Registro */}
          <div className="bg-[#121212] border border-[#222222] rounded-xl p-4 shadow-lg">
            <div className="text-xs font-mono uppercase text-[#A0A0A0] mb-3 tracking-wider flex items-center justify-between">
              <span>Tipo de Registro Operacional</span>
              <span className="text-[11px] text-[#777] hidden sm:inline">Escolha o tipo correto para manter a precisão dos cálculos da frota</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setTipoNovoRegistro('deslocamento')}
                className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex items-start space-x-3.5 ${
                  tipoNovoRegistro === 'deslocamento'
                    ? 'bg-[#C9A227]/15 border-[#C9A227] text-white shadow-lg shadow-[#C9A227]/5'
                    : 'bg-[#181818] border-[#2A2A2A] text-[#A0A0A0] hover:border-[#444] hover:text-white'
                }`}
              >
                <div className={`p-2.5 rounded-lg ${tipoNovoRegistro === 'deslocamento' ? 'bg-[#C9A227] text-black' : 'bg-[#222] text-[#888]'}`}>
                  <Car className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-sm text-white flex items-center gap-2">
                    <span>Deslocamento</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">Com KM</span>
                  </div>
                  <p className="text-xs text-[#888] mt-1 leading-relaxed">
                    Viagem a trabalho com cálculo de quilometragem, combustível, pedágios, alimentação em viagem e conferência com política de reembolso.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setTipoNovoRegistro('despesa_avulsa')}
                className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex items-start space-x-3.5 ${
                  tipoNovoRegistro === 'despesa_avulsa'
                    ? 'bg-purple-500/15 border-purple-500 text-white shadow-lg shadow-purple-500/5'
                    : 'bg-[#181818] border-[#2A2A2A] text-[#A0A0A0] hover:border-[#444] hover:text-white'
                }`}
              >
                <div className={`p-2.5 rounded-lg ${tipoNovoRegistro === 'despesa_avulsa' ? 'bg-purple-500 text-white' : 'bg-[#222] text-[#888]'}`}>
                  <UtensilsCrossed className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-sm text-white flex items-center gap-2">
                    <span>Despesa Avulsa</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">Sem KM</span>
                  </div>
                  <p className="text-xs text-[#888] mt-1 leading-relaxed">
                    Gastos profissionais como almoço com cliente, refeição em reunião comercial, estacionamento pontual ou compras operacionais sem rota.
                  </p>
                </div>
              </button>
            </div>
          </div>

          {/* Renderiza Formulário de Deslocamento (com KM) */}
          {tipoNovoRegistro === 'deslocamento' && (
            <form onSubmit={handleSubmitViagem} className="space-y-6">
              
              <div className="bg-[#121212] border border-[#222222] rounded-xl p-6 shadow-xl space-y-6">
                <div className="flex items-center justify-between border-b border-[#222222] pb-4">
                  <div>
                    <h2 className="text-base font-bold text-white flex items-center gap-2">
                      <Plus className="w-5 h-5 text-[#C9A227]" />
                      <span>Formulário de Lançamento de Viagem / Atendimento</span>
                    </h2>
                    <p className="text-xs text-[#A0A0A0] mt-0.5">
                      Cadastre deslocamentos com cálculo automático de combustível e conferência da política de reembolso
                    </p>
                  </div>

                  {rotas.length > 0 && (
                    <div className="flex items-center space-x-2">
                      <span className="text-xs text-[#A0A0A0]">Carregar Rota Salva:</span>
                      <select
                        value={formViagem.rotaId}
                        onChange={(e) => handleSelectRota(e.target.value)}
                        className="bg-[#1A1A1A] border border-[#333] text-xs text-white rounded-lg px-2.5 py-1.5 focus:border-[#C9A227] outline-none"
                      >
                        <option value="">Selecione uma rota pré-definida...</option>
                        {rotas.map(r => (
                          <option key={r.id} value={r.id}>
                            {r.origem} → {r.destino} ({r.distanciaKmIda} km)
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

            {/* Basic Information Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              
              <div>
                <label className="block text-xs font-semibold text-[#A0A0A0] mb-1">
                  Data da Viagem *
                </label>
                <input
                  type="date"
                  required
                  value={formViagem.data}
                  onChange={(e) => setFormViagem({ ...formViagem, data: e.target.value })}
                  className="w-full bg-[#181818] border border-[#2A2A2A] rounded-lg px-3 py-2 text-xs text-white focus:border-[#C9A227] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#A0A0A0] mb-1">
                  Cidade de Destino *
                </label>
                <input
                  type="text"
                  required
                  placeholder="ex: Londrina, Cascavel, Toledo..."
                  value={formViagem.cidade}
                  onChange={(e) => setFormViagem({ ...formViagem, cidade: e.target.value })}
                  className="w-full bg-[#181818] border border-[#2A2A2A] rounded-lg px-3 py-2 text-xs text-white focus:border-[#C9A227] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#A0A0A0] mb-1">
                  Motivo Operacional
                </label>
                <select
                  value={formViagem.motivo}
                  onChange={(e) => setFormViagem({ ...formViagem, motivo: e.target.value as MotivoViagem })}
                  className="w-full bg-[#181818] border border-[#2A2A2A] rounded-lg px-3 py-2 text-xs text-white focus:border-[#C9A227] outline-none"
                >
                  <option value="reuniao">Reunião Operacional</option>
                  <option value="visita">Visita Técnica</option>
                  <option value="evento">Pré-Evento / Festa</option>
                  <option value="alinhamento">Alinhamento Comissão</option>
                  <option value="prospeccao">Prospecção Inicial</option>
                  <option value="outros">Outros Deslocamentos</option>
                </select>
              </div>

            </div>

            {/* Commission Binding & Responsible User */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#A0A0A0] mb-1">
                  Turma / Comissão Vinculada (Opcional)
                </label>
                <select
                  value={formViagem.comissaoId}
                  onChange={(e) => setFormViagem({ ...formViagem, comissaoId: e.target.value })}
                  className="w-full bg-[#181818] border border-[#2A2A2A] rounded-lg px-3 py-2 text-xs text-white focus:border-[#C9A227] outline-none"
                >
                  <option value="">Nenhuma comissão vinculada (Visita Geral/Prospecção)</option>
                  {comissoes.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name} - {c.university}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#A0A0A0] mb-1">
                  Responsável / Consultor
                </label>
                <input
                  type="text"
                  placeholder="Nome do consultor ou responsável"
                  value={formViagem.responsavel}
                  onChange={(e) => setFormViagem({ ...formViagem, responsavel: e.target.value })}
                  className="w-full bg-[#181818] border border-[#2A2A2A] rounded-lg px-3 py-2 text-xs text-white focus:border-[#C9A227] outline-none"
                />
              </div>
            </div>

            {/* Roteiro de Atendimentos na Cidade */}
            <div className="border border-[#222222] bg-[#181818]/60 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold text-white flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-[#C9A227]" />
                    <span>Roteiro de Locais / Instituições Visitadas na Cidade</span>
                  </h3>
                  <p className="text-[11px] text-[#888]">
                    Adicione os locais atendidos e a estimativa de km em deslocamentos internos na cidade
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddAtendimento}
                  className="text-xs bg-[#222] hover:bg-[#333] text-[#C9A227] border border-[#C9A227]/30 px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Adicionar Local</span>
                </button>
              </div>

              <div className="space-y-2">
                {formViagem.roteiroAtendimentos.map((atend, idx) => (
                  <div key={atend.id} className="flex flex-col sm:flex-row items-center gap-2 bg-[#121212] p-2.5 rounded-lg border border-[#2A2A2A]">
                    <span className="text-[10px] font-mono text-[#C9A227] font-bold w-6 text-center">
                      #{idx + 1}
                    </span>
                    <input
                      type="text"
                      placeholder="Nome do local / faculdade / atlética"
                      value={atend.instituicaoOuLocal}
                      onChange={(e) => handleUpdateAtendimento(atend.id, 'instituicaoOuLocal', e.target.value)}
                      className="flex-1 bg-[#1A1A1A] border border-[#333] rounded px-2.5 py-1.5 text-xs text-white focus:border-[#C9A227] outline-none w-full"
                    />
                    <div className="flex items-center space-x-1 w-full sm:w-36">
                      <input
                        type="number"
                        min="0"
                        step="0.5"
                        placeholder="Km interno"
                        value={atend.kmDeslocamentoInterno || ''}
                        onChange={(e) => handleUpdateAtendimento(atend.id, 'kmDeslocamentoInterno', parseFloat(e.target.value) || 0)}
                        className="w-full bg-[#1A1A1A] border border-[#333] rounded px-2 py-1.5 text-xs text-white font-mono text-right focus:border-[#C9A227] outline-none"
                      />
                      <span className="text-[10px] text-[#A0A0A0] font-mono">km</span>
                    </div>

                    {formViagem.roteiroAtendimentos.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveAtendimento(atend.id)}
                        className="text-rose-400 hover:text-rose-300 p-1.5 rounded hover:bg-rose-500/10 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Distance & Travel Options */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-[#181818]/60 border border-[#222222] rounded-xl p-4">
              
              <div>
                <label className="block text-xs font-semibold text-[#A0A0A0] mb-1">
                  Distância de Ida (km) *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  step="0.1"
                  value={formViagem.distanciaKmIda || ''}
                  onChange={(e) => setFormViagem({ ...formViagem, distanciaKmIda: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-[#121212] border border-[#2A2A2A] rounded-lg px-3 py-2 text-xs text-white font-mono focus:border-[#C9A227] outline-none"
                />
              </div>

              <div className="flex items-center pt-5">
                <label className="flex items-center space-x-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formViagem.eIdaEVolta}
                    onChange={(e) => setFormViagem({ ...formViagem, eIdaEVolta: e.target.checked })}
                    className="w-4 h-4 rounded border-[#333] text-[#C9A227] focus:ring-[#C9A227] bg-[#121212]"
                  />
                  <span className="text-xs text-white font-medium">Viagem Ida e Volta (Dobra km de estrada)</span>
                </label>
              </div>

              <div className="bg-[#121212] border border-[#2A2A2A] rounded-lg p-3 text-right">
                <span className="text-[10px] font-mono text-[#A0A0A0] uppercase block">Distância Total Calculada</span>
                <span className="text-lg font-bold font-mono text-[#C9A227]">{calculatedKmTotal} km</span>
              </div>

            </div>

            {/* Expense Inputs (Tolls, Hotel, Meals) */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-white flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-emerald-400" />
                <span>Despesas Efetivas de Viagem (Alimentação, Hospedagem e Pedágios)</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
                
                <div className="bg-[#181818] border border-[#222222] p-3 rounded-lg space-y-1">
                  <label className="block text-[11px] font-semibold text-[#A0A0A0]">Pedágio (R$)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={formViagem.pedagio || ''}
                    onChange={(e) => setFormViagem({ ...formViagem, pedagio: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-[#121212] border border-[#2A2A2A] rounded px-2.5 py-1.5 text-xs text-white font-mono focus:border-[#C9A227] outline-none"
                  />
                </div>

                <div className="bg-[#181818] border border-[#222222] p-3 rounded-lg space-y-1">
                  <label className="block text-[11px] font-semibold text-[#A0A0A0]">Hotel / Hospedagem</label>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={formViagem.hotel || ''}
                    onChange={(e) => setFormViagem({ ...formViagem, hotel: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-[#121212] border border-[#2A2A2A] rounded px-2.5 py-1.5 text-xs text-white font-mono focus:border-[#C9A227] outline-none"
                  />
                  <span className="text-[9px] text-[#A0A0A0]">Teto Política: {formatMoney(politica.limiteHospedagem)}</span>
                </div>

                <div className="bg-[#181818] border border-[#222222] p-3 rounded-lg space-y-1">
                  <label className="block text-[11px] font-semibold text-[#A0A0A0]">Café da Manhã</label>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={formViagem.cafe || ''}
                    onChange={(e) => setFormViagem({ ...formViagem, cafe: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-[#121212] border border-[#2A2A2A] rounded px-2.5 py-1.5 text-xs text-white font-mono focus:border-[#C9A227] outline-none"
                  />
                  <span className="text-[9px] text-[#A0A0A0]">Teto: {formatMoney(politica.limiteCafe)}</span>
                </div>

                <div className="bg-[#181818] border border-[#222222] p-3 rounded-lg space-y-1">
                  <label className="block text-[11px] font-semibold text-[#A0A0A0]">Almoço</label>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={formViagem.almoco || ''}
                    onChange={(e) => setFormViagem({ ...formViagem, almoco: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-[#121212] border border-[#2A2A2A] rounded px-2.5 py-1.5 text-xs text-white font-mono focus:border-[#C9A227] outline-none"
                  />
                  <span className="text-[9px] text-[#A0A0A0]">Teto: {formatMoney(politica.limiteAlmoco)}</span>
                </div>

                <div className="bg-[#181818] border border-[#222222] p-3 rounded-lg space-y-1">
                  <label className="block text-[11px] font-semibold text-[#A0A0A0]">Jantar</label>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={formViagem.jantar || ''}
                    onChange={(e) => setFormViagem({ ...formViagem, jantar: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-[#121212] border border-[#2A2A2A] rounded px-2.5 py-1.5 text-xs text-white font-mono focus:border-[#C9A227] outline-none"
                  />
                  <span className="text-[9px] text-[#A0A0A0]">Teto: {formatMoney(politica.limiteJantar)}</span>
                </div>

              </div>
            </div>

            {/* Real-time Calculation Box */}
            <div className="bg-gradient-to-r from-[#181818] to-[#121212] border border-[#C9A227]/30 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-[#2A2A2A] pb-3">
                <span className="text-xs font-bold text-white flex items-center gap-2">
                  <Calculator className="w-4 h-4 text-[#C9A227]" />
                  <span>Resumo Financeiro da Viagem (Simulação em Tempo Real)</span>
                </span>
                <span className="text-[10px] font-mono text-[#C9A227]">NEXUS Engine</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4 text-xs font-mono">
                <div>
                  <span className="text-[#A0A0A0] block text-[10px] uppercase">Combustível</span>
                  <span className="text-amber-400 font-bold text-base">{formatMoney(calculatedCustoCombustivel)}</span>
                  <span className="text-[10px] text-[#A0A0A0] block">{calculatedLitros} L • {veiculo.consumoMedioKmL} km/l</span>
                </div>

                <div>
                  <span className="text-[#A0A0A0] block text-[10px] uppercase">Custo Direto / KM</span>
                  <span className="text-emerald-400 font-bold text-base">
                    {formatMoney(calculatedKmTotal > 0 ? calculatedCustoReal / calculatedKmTotal : 0)}/km
                  </span>
                  <span className="text-[10px] text-[#A0A0A0] block">Total: {formatMoney(calculatedCustoReal)}</span>
                </div>

                <div className="bg-amber-500/10 p-2 rounded border border-amber-500/20">
                  <span className="text-amber-400 block text-[10px] uppercase font-bold">Custo Operacional Total</span>
                  <span className="text-amber-300 font-bold text-base">
                    {formatMoney(veiculo.custoOperacionalPorKm || 1.45)}/km
                  </span>
                  <span className="text-[9px] text-zinc-400 block">Veículo + desgaste</span>
                </div>

                <div>
                  <span className="text-[#A0A0A0] block text-[10px] uppercase">Reembolso Empresa</span>
                  <span className="text-[#60A5FA] font-bold text-base">{formatMoney(calculatedReembolso)}</span>
                  <span className="text-[10px] text-[#A0A0A0] block">{formatMoney(politica.valorKm)} / km</span>
                </div>

                <div>
                  <span className="text-[#A0A0A0] block text-[10px] uppercase">Resultado Operacional</span>
                  {(() => {
                    const custoOpTotal = (calculatedKmTotal * (veiculo.custoOperacionalPorKm || 1.45)) + (Number(formViagem.pedagio) || 0) + (Number(formViagem.hotel) || 0) + (Number(formViagem.cafe) || 0) + (Number(formViagem.almoco) || 0) + (Number(formViagem.jantar) || 0) + (Number(formViagem.outrasDespesas) || 0) + calculatedDespesasExtrasGasto;
                    const resReal = calculatedReembolso - custoOpTotal;
                    return (
                      <>
                        <span className={`font-bold text-base ${resReal >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {resReal >= 0 ? '+' : ''}{formatMoney(resReal)}
                        </span>
                        <span className="text-[10px] text-[#A0A0A0] block">Reembolso vs Custo Real</span>
                      </>
                    );
                  })()}
                </div>
              </div>
            </div>

            {/* Observations & Form Actions */}
            <div>
              <label className="block text-xs font-semibold text-[#A0A0A0] mb-1">
                Observações Operacionais / Relatório da Viagem
              </label>
              <textarea
                rows={3}
                placeholder="Detalhes das reuniões realizadas, contatos com comissão ou observações adicionais..."
                value={formViagem.observacoes}
                onChange={(e) => setFormViagem({ ...formViagem, observacoes: e.target.value })}
                className="w-full bg-[#181818] border border-[#2A2A2A] rounded-lg px-3 py-2 text-xs text-white focus:border-[#C9A227] outline-none"
              />
            </div>

            <div className="flex items-center justify-end space-x-3 border-t border-[#222222] pt-4">
              <button
                type="button"
                onClick={() => setActiveSubTab('visao_geral')}
                className="px-4 py-2 bg-[#222] text-[#A0A0A0] hover:text-white text-xs rounded-lg transition cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-gradient-to-r from-[#C9A227] to-[#9A7B1C] text-black font-semibold text-xs rounded-lg hover:brightness-110 transition shadow-md cursor-pointer flex items-center space-x-2"
              >
                <Check className="w-4 h-4" />
                <span>Salvar e Lançar Deslocamento</span>
              </button>
            </div>

          </div>

        </form>
      )}

      {/* Renderiza Formulário de Despesa Avulsa (sem KM) */}
      {tipoNovoRegistro === 'despesa_avulsa' && (
        <FormularioDespesaAvulsa
          comissoes={comissoes}
          onSubmit={(nova) => {
            onAddDespesaAvulsa(nova);
            setFilterTipoRegistro('despesas_avulsas');
            setActiveSubTab('historico');
          }}
          onCancel={() => setActiveSubTab('historico')}
        />
      )}

        </div>
      )}

      {/* SUB-TAB 3: HISTÓRICO & FILTROS UNIFICADOS */}
      {activeSubTab === 'historico' && (
        <TabelaHistoricoRegistros
          viagens={viagensFiltradas}
          despesasAvulsas={despesasAvulsasFiltradas}
          viagensFiltradas={viagensFiltradas}
          despesasAvulsasFiltradas={despesasAvulsasFiltradas}
          tipoRegistro={filterTipoRegistro}
          setTipoRegistro={setFilterTipoRegistro}
          filterTipoRegistro={filterTipoRegistro}
          setFilterTipoRegistro={setFilterTipoRegistro}
          filterCidade={filterCidade}
          setFilterCidade={setFilterCidade}
          filterMotivo={filterMotivo}
          setFilterMotivo={setFilterMotivo}
          filterCategoriaDespesa={filterCategoriaDespesa}
          setFilterCategoriaDespesa={setFilterCategoriaDespesa}
          filterStatusReembolso={filterStatusReembolso}
          setFilterStatusReembolso={setFilterStatusReembolso}
          filterMes={filterMes}
          setFilterMes={setFilterMes}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          cidadesDisponiveis={cidadesDisponiveis}
          mesesDisponiveis={mesesDisponiveis}
          veiculo={veiculo}
          politica={politica}
          onOpenTripDetail={handleOpenTripDetail}
          onOpenViagemDetail={handleOpenTripDetail}
          onDeleteTrip={onDeleteViagem}
          onDeleteViagem={onDeleteViagem}
          onOpenDespesaDetail={(d) => setSelectedDespesaAvulsa(d)}
          onDeleteDespesa={onDeleteDespesaAvulsa}
          onUpdateDespesa={onUpdateDespesaAvulsa}
          onNovoRegistro={() => {
            setActiveSubTab('nova_viagem');
          }}
          onNovaViagem={() => {
            setTipoNovoRegistro('deslocamento');
            setActiveSubTab('nova_viagem');
          }}
          onNovaDespesa={() => {
            setTipoNovoRegistro('despesa_avulsa');
            setActiveSubTab('nova_viagem');
          }}
        />
      )}

      {/* SUB-TAB 4: RELATÓRIOS & DRE */}
      {activeSubTab === 'relatorios' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          
          <div className="bg-[#121212] border border-[#222222] rounded-xl p-6 shadow-xl space-y-6">
            <div className="flex items-center justify-between border-b border-[#222222] pb-4">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-[#C9A227]" />
                  <span>DRE & Consolidação Operacional da Frota</span>
                </h2>
                <p className="text-xs text-[#A0A0A0] mt-0.5">
                  Balanço financeiro detalhado de despesas de deslocamento e manutenção
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Resumo de Despesas Efetivas */}
              <div className="bg-[#181818] border border-[#222222] rounded-xl p-5 space-y-3">
                <h3 className="text-xs font-bold text-white uppercase font-mono tracking-wider text-[#C9A227]">
                  Discriminação das Despesas Efetivas
                </h3>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between py-1.5 border-b border-[#222]">
                    <span className="text-[#A0A0A0]">Combustível Estimado:</span>
                    <span className="font-mono text-white font-bold">{formatMoney(consolidadoGeral.totalCustoCombustivel)}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-[#222]">
                    <span className="text-[#A0A0A0]">Pedágios:</span>
                    <span className="font-mono text-white">{formatMoney(consolidadoGeral.totalPedagios)}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-[#222]">
                    <span className="text-[#A0A0A0]">Hospedagem / Hotéis:</span>
                    <span className="font-mono text-white">{formatMoney(consolidadoGeral.totalHospedagem)}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-[#222]">
                    <span className="text-[#A0A0A0]">Alimentação (Refeições):</span>
                    <span className="font-mono text-white">{formatMoney(consolidadoGeral.totalAlimentacao)}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-[#222]">
                    <span className="text-[#A0A0A0]">Manutenção do Veículo:</span>
                    <span className="font-mono text-rose-400">{formatMoney(consolidadoGeral.totalManutencoes)}</span>
                  </div>
                  <div className="flex justify-between pt-2 text-sm font-bold border-t border-[#333]">
                    <span className="text-white">Custo Total Geral:</span>
                    <span className="font-mono text-emerald-400">{formatMoney(consolidadoGeral.custoGeralComManutencao)}</span>
                  </div>
                </div>
              </div>

              {/* Indicadores de Eficiência */}
              <div className="bg-[#181818] border border-[#222222] rounded-xl p-5 space-y-3">
                <h3 className="text-xs font-bold text-white uppercase font-mono tracking-wider text-[#60A5FA]">
                  Métricas de Eficiência por Quilômetro
                </h3>

                <div className="space-y-3 text-xs">
                  <div className="bg-[#121212] p-3 rounded-lg border border-[#222]">
                    <span className="text-[10px] text-[#A0A0A0] uppercase block">Custo Médio por Km Rodado</span>
                    <span className="text-lg font-bold font-mono text-[#C9A227]">{formatMoney(consolidadoGeral.custoMedioPorKm)} / km</span>
                    <p className="text-[10px] text-[#A0A0A0] mt-1">Inclui combustível, pedágios, despesas e manutenções acumuladas</p>
                  </div>

                  <div className="bg-[#121212] p-3 rounded-lg border border-[#222]">
                    <span className="text-[10px] text-[#A0A0A0] uppercase block">Total de Viagens Realizadas</span>
                    <span className="text-lg font-bold font-mono text-white">{consolidadoGeral.totalViagens} deslocamentos</span>
                  </div>
                </div>
              </div>

            </div>
          </div>

        </div>
      )}

      {/* SUB-TAB 5: VEÍCULO & FROTA */}
      {activeSubTab === 'veiculo' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          
          <form onSubmit={handleSaveVeiculo} className="bg-[#121212] border border-[#222222] rounded-xl p-6 shadow-xl space-y-6">
            <div className="flex items-center justify-between border-b border-[#222222] pb-4">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Car className="w-5 h-5 text-[#C9A227]" />
                  <span>Configuração do Veículo Comercial & Consumo</span>
                </h2>
                <p className="text-xs text-[#A0A0A0] mt-0.5">
                  Atualize os dados técnicos da frota para cálculos de consumo de combustível
                </p>
              </div>

              <button
                type="submit"
                className="bg-[#C9A227] text-black font-semibold text-xs px-4 py-2 rounded-lg hover:brightness-110 transition cursor-pointer"
              >
                Salvar Alterações do Veículo
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#A0A0A0] mb-1">Modelo do Veículo</label>
                <input
                  type="text"
                  value={formVeiculo.modelo || ''}
                  onChange={(e) => setFormVeiculo({ ...formVeiculo, modelo: e.target.value })}
                  placeholder="ex: Honda Civic 2.0"
                  className="w-full bg-[#181818] border border-[#2A2A2A] rounded-lg px-3 py-2 text-xs text-white focus:border-[#C9A227] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#A0A0A0] mb-1">Placa</label>
                <input
                  type="text"
                  value={formVeiculo.placa || ''}
                  onChange={(e) => setFormVeiculo({ ...formVeiculo, placa: e.target.value })}
                  placeholder="ex: ABC-1234"
                  className="w-full bg-[#181818] border border-[#2A2A2A] rounded-lg px-3 py-2 text-xs text-white focus:border-[#C9A227] outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#A0A0A0] mb-1">Consumo Médio (km/l)</label>
                <input
                  type="number"
                  step="0.1"
                  value={formVeiculo.consumoMedioKmL || formVeiculo.consumoKmL || ''}
                  onChange={(e) => setFormVeiculo({ ...formVeiculo, consumoMedioKmL: parseFloat(e.target.value) || 10 })}
                  className="w-full bg-[#181818] border border-[#2A2A2A] rounded-lg px-3 py-2 text-xs text-white focus:border-[#C9A227] outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#A0A0A0] mb-1">Preço do Combustível (R$/L)</label>
                <input
                  type="number"
                  step="0.01"
                  value={formVeiculo.precoCombustivel || formVeiculo.precoCombustivelLitro || ''}
                  onChange={(e) => setFormVeiculo({ ...formVeiculo, precoCombustivel: parseFloat(e.target.value) || 5.80 })}
                  className="w-full bg-[#181818] border border-[#2A2A2A] rounded-lg px-3 py-2 text-xs text-white focus:border-[#C9A227] outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#A0A0A0] mb-1">Hodômetro Atual (km)</label>
                <input
                  type="number"
                  value={formVeiculo.kmAtual || ''}
                  onChange={(e) => setFormVeiculo({ ...formVeiculo, kmAtual: parseInt(e.target.value) || 0 })}
                  className="w-full bg-[#181818] border border-[#2A2A2A] rounded-lg px-3 py-2 text-xs text-white focus:border-[#C9A227] outline-none font-mono"
                />
              </div>

              <div className="bg-amber-500/5 border border-amber-500/30 rounded-lg p-3">
                <label className="block text-xs font-bold text-amber-400 mb-1 flex items-center justify-between">
                  <span>Custo Operacional do Veículo (R$/km)</span>
                  <span className="text-[10px] font-normal text-zinc-400">Total real</span>
                </label>
                <input
                  type="number"
                  step="0.05"
                  min="0.10"
                  value={formVeiculo.custoOperacionalPorKm || 1.45}
                  onChange={(e) => setFormVeiculo({ ...formVeiculo, custoOperacionalPorKm: parseFloat(e.target.value) || 1.45 })}
                  className="w-full bg-[#121212] border border-amber-500/40 rounded px-3 py-1.5 text-xs text-amber-300 font-mono font-bold focus:border-[#C9A227] outline-none"
                />
                <span className="text-[10px] text-zinc-400 block mt-1">
                  Inclui combustível + depreciação, seguro, IPVA, pneus e manutenções (padrão: R$ 1,20 ~ R$ 1,80/km).
                </span>
              </div>
            </div>

            {/* Explicação dos 3 Conceitos Financeiros */}
            <div className="bg-[#181818] border border-[#2A2A2A] rounded-xl p-4 space-y-2 text-xs">
              <span className="font-bold text-white flex items-center gap-2 text-xs">
                <ShieldCheck className="w-4 h-4 text-[#C9A227]" />
                <span>Entenda a Separação das 3 Métricas de KM no NEXUS</span>
              </span>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-[11px] pt-1">
                <div className="bg-[#121212] p-2.5 rounded border border-[#222]">
                  <span className="text-[#A0A0A0] font-bold block mb-0.5">1. Custo Direto da Viagem / KM</span>
                  <span className="text-zinc-300 block">Total gasto lançado na viagem (combustível + pedágio + despesas) ÷ KM rodados.</span>
                </div>
                <div className="bg-[#121212] p-2.5 rounded border border-amber-500/30">
                  <span className="text-amber-400 font-bold block mb-0.5">2. Custo Operacional do Veículo / KM</span>
                  <span className="text-zinc-300 block">Custo real total por KM para rodar o carro (combustível, seguro, pneus, revisões, IPVA e depreciação).</span>
                </div>
                <div className="bg-[#121212] p-2.5 rounded border border-[#60A5FA]/30">
                  <span className="text-[#60A5FA] font-bold block mb-0.5">3. Valor Pago pela Empresa / KM</span>
                  <span className="text-zinc-300 block">Taxa acordada na política de reembolso para ressarcir o uso do veículo por quilômetro rodado.</span>
                </div>
              </div>
            </div>
          </form>

          {/* Manutenções do Veículo */}
          <div className="bg-[#121212] border border-[#222222] rounded-xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#222222] pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Wrench className="w-4 h-4 text-[#C9A227]" />
                <span>Histórico de Manutenções da Frota</span>
              </h3>
              <button
                onClick={() => setShowAddManutencaoModal(true)}
                className="bg-[#222] text-[#C9A227] border border-[#C9A227]/30 text-xs px-3 py-1.5 rounded-lg hover:bg-[#333] transition cursor-pointer flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Registrar Manutenção</span>
              </button>
            </div>

            {(veiculo.manutencoes || []).length === 0 ? (
              <p className="text-xs text-[#A0A0A0] text-center py-6">Nenhuma manutenção registrada para o veículo.</p>
            ) : (
              <div className="divide-y divide-[#222222]">
                {(veiculo.manutencoes || []).map(m => (
                  <div key={m.id} className="py-2.5 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-white block">{m.descricao}</span>
                      <span className="text-[10px] text-[#A0A0A0]">{formatDisplayDate(m.data)} • Tipo: {m.tipo}</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className="font-mono font-bold text-rose-400">{formatMoney(m.valor)}</span>
                      <button
                        onClick={() => onDeleteManutencao(m.id)}
                        className="text-rose-400 hover:text-rose-300 p-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Modal de Nova Manutenção */}
          {showAddManutencaoModal && (
            <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <form onSubmit={handleSaveManutencao} className="bg-[#121212] border border-[#333] rounded-xl p-6 max-w-md w-full space-y-4">
                <div className="flex justify-between items-center border-b border-[#222] pb-3">
                  <h3 className="text-sm font-bold text-white">Nova Manutenção de Veículo</h3>
                  <button
                    type="button"
                    onClick={() => setShowAddManutencaoModal(false)}
                    className="text-[#A0A0A0] hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs text-[#A0A0A0] mb-1">Data</label>
                    <input
                      type="date"
                      required
                      value={newManutencao.data}
                      onChange={(e) => setNewManutencao({ ...newManutencao, data: e.target.value })}
                      className="w-full bg-[#181818] border border-[#2A2A2A] rounded px-3 py-1.5 text-xs text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[#A0A0A0] mb-1">Descrição</label>
                    <input
                      type="text"
                      required
                      placeholder="ex: Troca de Óleo e Filtro"
                      value={newManutencao.descricao}
                      onChange={(e) => setNewManutencao({ ...newManutencao, descricao: e.target.value })}
                      className="w-full bg-[#181818] border border-[#2A2A2A] rounded px-3 py-1.5 text-xs text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[#A0A0A0] mb-1">Valor (R$)</label>
                    <input
                      type="number"
                      required
                      step="0.01"
                      min="0.01"
                      value={newManutencao.valor || ''}
                      onChange={(e) => setNewManutencao({ ...newManutencao, valor: parseFloat(e.target.value) || 0 })}
                      className="w-full bg-[#181818] border border-[#2A2A2A] rounded px-3 py-1.5 text-xs text-white font-mono"
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddManutencaoModal(false)}
                    className="px-3 py-1.5 bg-[#222] text-[#A0A0A0] text-xs rounded hover:text-white"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-[#C9A227] text-black font-semibold text-xs rounded hover:brightness-110"
                  >
                    Salvar Registro
                  </button>
                </div>
              </form>
            </div>
          )}

        </div>
      )}

      {/* SUB-TAB 6: POLÍTICA DE REEMBOLSO */}
      {activeSubTab === 'politica' && (
        <form onSubmit={handleSavePolitica} className="bg-[#121212] border border-[#222222] rounded-xl p-6 shadow-xl space-y-6 animate-in fade-in duration-200">
          <div className="flex items-center justify-between border-b border-[#222222] pb-4">
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#C9A227]" />
                <span>Parâmetros da Política de Reembolso NEXUS</span>
              </h2>
              <p className="text-xs text-[#A0A0A0] mt-0.5">
                Defina os limites corporativos de ressarcimento por km e diárias de refeição/hospedagem
              </p>
            </div>

            <div className="flex items-center space-x-3">
              {politicaSavedFeedback && (
                <span className="text-xs text-emerald-400 flex items-center gap-1 font-semibold">
                  <Check className="w-4 h-4" /> Salvo!
                </span>
              )}
              <button
                type="submit"
                className="bg-[#C9A227] text-black font-semibold text-xs px-4 py-2 rounded-lg hover:brightness-110 transition cursor-pointer"
              >
                Salvar Política
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-[#181818] border border-[#2A2A2A] rounded-lg p-3">
              <label className="block text-xs font-bold text-[#60A5FA] mb-1">
                Valor Pago pela Empresa por KM (Reembolso)
              </label>
              <input
                type="number"
                step="0.05"
                value={formPolitica.valorKmRodadoEmpresa || formPolitica.valorKm || ''}
                onChange={(e) => setFormPolitica({ ...formPolitica, valorKmRodadoEmpresa: parseFloat(e.target.value) || 1.30 })}
                className="w-full bg-[#121212] border border-[#60A5FA]/40 rounded px-3 py-1.5 text-xs text-[#60A5FA] font-mono font-bold focus:border-[#C9A227] outline-none"
              />
              <span className="text-[10px] text-[#A0A0A0] block mt-1">
                Taxa de ressarcimento corporativo paga por KM rodado (ex: R$ 1,30/km).
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#A0A0A0] mb-1">
                Limite Hospedagem (R$/noite)
              </label>
              <input
                type="number"
                step="5"
                value={formPolitica.limiteHospedagem || ''}
                onChange={(e) => setFormPolitica({ ...formPolitica, limiteHospedagem: parseFloat(e.target.value) || 280 })}
                className="w-full bg-[#181818] border border-[#2A2A2A] rounded-lg px-3 py-2 text-xs text-white font-mono focus:border-[#C9A227] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#A0A0A0] mb-1">
                Limite Café da Manhã (R$)
              </label>
              <input
                type="number"
                step="5"
                value={formPolitica.limiteCafe || ''}
                onChange={(e) => setFormPolitica({ ...formPolitica, limiteCafe: parseFloat(e.target.value) || 30 })}
                className="w-full bg-[#181818] border border-[#2A2A2A] rounded-lg px-3 py-2 text-xs text-white font-mono focus:border-[#C9A227] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#A0A0A0] mb-1">
                Limite Almoço (R$)
              </label>
              <input
                type="number"
                step="5"
                value={formPolitica.limiteAlmoco || ''}
                onChange={(e) => setFormPolitica({ ...formPolitica, limiteAlmoco: parseFloat(e.target.value) || 50 })}
                className="w-full bg-[#181818] border border-[#2A2A2A] rounded-lg px-3 py-2 text-xs text-white font-mono focus:border-[#C9A227] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#A0A0A0] mb-1">
                Limite Jantar (R$)
              </label>
              <input
                type="number"
                step="5"
                value={formPolitica.limiteJantar || ''}
                onChange={(e) => setFormPolitica({ ...formPolitica, limiteJantar: parseFloat(e.target.value) || 65 })}
                className="w-full bg-[#181818] border border-[#2A2A2A] rounded-lg px-3 py-2 text-xs text-white font-mono focus:border-[#C9A227] outline-none"
              />
            </div>
          </div>
        </form>
      )}

      {/* SUB-TAB 7: INDICADORES POR CIDADE */}
      {activeSubTab === 'indicadores' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* KPI 1: Cidade Mais Visitada */}
            <div className="bg-[#121212] border border-[#222222] rounded-xl p-5 shadow-lg space-y-2">
              <span className="text-[10px] font-mono text-[#A0A0A0] uppercase font-bold tracking-wider block">
                CIDADE MAIS FREQUENTADA
              </span>
              <div className="flex items-baseline justify-between">
                <h3 className="text-xl font-bold text-white">
                  {rankingCidades[0]?.cidade || 'Nenhuma'}
                </h3>
                <span className="text-xs font-mono font-bold text-[#C9A227] bg-[#C9A227]/10 px-2 py-0.5 rounded border border-[#C9A227]/20">
                  {rankingCidades[0]?.count || 0} viagens
                </span>
              </div>
              <p className="text-xs text-[#A0A0A0]">
                Destino comercial de maior recorrência na operação.
              </p>
            </div>

            {/* KPI 2: Maior Investimento em Viagens */}
            <div className="bg-[#121212] border border-[#222222] rounded-xl p-5 shadow-lg space-y-2">
              <span className="text-[10px] font-mono text-[#A0A0A0] uppercase font-bold tracking-wider block">
                MAIOR INVESTIMENTO POR CIDADE
              </span>
              <div className="flex items-baseline justify-between">
                <h3 className="text-xl font-bold text-white">
                  {cidadeMaiorInvestimento?.cidade || 'Nenhuma'}
                </h3>
                <span className="text-xs font-mono font-bold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">
                  {formatMoney(cidadeMaiorInvestimento?.custoTotal || 0)}
                </span>
              </div>
              <p className="text-xs text-[#A0A0A0]">
                Cidade com maior acúmulo de custos operacionais.
              </p>
            </div>

            {/* KPI 3: Tempo Estimado em Deslocamentos */}
            <div className="bg-[#121212] border border-[#222222] rounded-xl p-5 shadow-lg space-y-2">
              <span className="text-[10px] font-mono text-[#A0A0A0] uppercase font-bold tracking-wider block">
                TEMPO ESTIMADO EM ESTRADA
              </span>
              <div className="flex items-baseline justify-between">
                <h3 className="text-xl font-mono font-bold text-[#60A5FA]">
                  ~{tempoEstimadoEstradaHoras} horas
                </h3>
                <span className="text-xs font-mono text-[#60A5FA] bg-[#0F4C81]/20 px-2 py-0.5 rounded border border-[#0F4C81]/40">
                  Média 80 km/h
                </span>
              </div>
              <p className="text-xs text-[#A0A0A0]">
                Tempo de rodagem comercial estimado na frota.
              </p>
            </div>

          </div>

          {/* Ranking Completo por Cidade */}
          <div className="bg-[#121212] border border-[#222222] rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Award className="w-4 h-4 text-[#C9A227]" />
              <span>Ranking de Cidades por Frequência e Investimento</span>
            </h3>

            <div className="divide-y divide-[#222222]">
              {rankingCidades.map((rc, idx) => (
                <div key={rc.cidade} className="py-3 flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-3">
                    <span className="font-mono text-xs font-bold text-[#C9A227] bg-[#0B0B0B] w-6 h-6 rounded-full flex items-center justify-center border border-[#222222]">
                      #{idx + 1}
                    </span>
                    <div>
                      <span className="font-bold text-white text-sm">{rc.cidade}</span>
                      <p className="text-[10px] text-[#A0A0A0] font-mono">
                        {rc.count} deslocamentos • {rc.kmTotal} km acumulados
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="font-mono font-bold text-white block">{formatMoney(rc.custoTotal)}</span>
                    <span className="text-[10px] text-[#A0A0A0] font-mono block">Investimento Real</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* MODAL DETALHES / ANÁLISE FINANCEIRA DE VIAGEM */}
      {selectedViagem && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#121212] border border-[#333] rounded-xl p-6 max-w-5xl w-full max-h-[92vh] overflow-y-auto space-y-4">
            <div className="flex justify-between items-center border-b border-[#222] pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#C9A227]" />
                <span>Deslocamento em {selectedViagem.cidade}</span>
              </h3>
              <button
                onClick={() => setSelectedViagem(null)}
                className="text-[#A0A0A0] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Sub-Tabs */}
            <div className="flex items-center space-x-2 border-b border-[#222] pb-3">
              <button
                onClick={() => setModalTab('analise_financeira')}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  modalTab === 'analise_financeira'
                    ? 'bg-[#C9A227]/20 text-[#C9A227] border border-[#C9A227]/30'
                    : 'text-[#A0A0A0] hover:text-white hover:bg-[#181818]'
                }`}
              >
                <DollarSign className="w-3.5 h-3.5" />
                <span>Análise Financeira</span>
              </button>

              <button
                onClick={() => setModalTab('detalhes')}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  modalTab === 'detalhes'
                    ? 'bg-[#C9A227]/20 text-[#C9A227] border border-[#C9A227]/30'
                    : 'text-[#A0A0A0] hover:text-white hover:bg-[#181818]'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Detalhes Operacionais</span>
              </button>
            </div>

            {/* Tab Content 1: Análise Financeira */}
            {modalTab === 'analise_financeira' && (
              <TripFinancialView
                viagem={selectedViagem}
                veiculo={veiculo}
                politica={politica}
                onUpdateViagem={(updated) => {
                  setSelectedViagem(updated);
                  onUpdateViagem(updated);
                }}
              />
            )}

            {/* Tab Content 2: Detalhes Operacionais */}
            {modalTab === 'detalhes' && (
              <div className="space-y-3 text-xs animate-in fade-in duration-200">
                <div className="grid grid-cols-2 gap-4 bg-[#181818] p-4 rounded-lg border border-[#222]">
                  <div>
                    <span className="text-[#A0A0A0] block text-[10px]">Data:</span>
                    <span className="font-mono text-white font-bold">{formatDisplayDate(selectedViagem.data)}</span>
                  </div>
                  <div>
                    <span className="text-[#A0A0A0] block text-[10px]">Motivo:</span>
                    <span className="text-white font-bold">{getMotivoLabel(selectedViagem.motivo)}</span>
                  </div>
                  <div>
                    <span className="text-[#A0A0A0] block text-[10px]">Locais / Atendimentos:</span>
                    <span className="text-white">{selectedViagem.instituicao || selectedViagem.cidade}</span>
                  </div>
                  <div>
                    <span className="text-[#A0A0A0] block text-[10px]">Distância Ida / Trajeto:</span>
                    <span className="font-mono text-white">
                      {selectedViagem.distanciaKmIda} km ({selectedViagem.eIdaEVolta ? 'Ida e Volta' : 'Somente Ida'})
                    </span>
                  </div>
                </div>

                {selectedViagem.observacoes && (
                  <div className="bg-[#181818] p-4 rounded-lg border border-[#222]">
                    <span className="text-[#A0A0A0] block text-[10px] mb-1">Observações Operacionais:</span>
                    <p className="text-white whitespace-pre-wrap">{selectedViagem.observacoes}</p>
                  </div>
                )}
              </div>
            )}

            <div className="flex justify-end pt-2 border-t border-[#222]">
              <button
                onClick={() => setSelectedViagem(null)}
                className="px-4 py-1.5 bg-[#222] text-[#A0A0A0] text-xs rounded-lg hover:text-white cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Detalhes / Edição / Exclusão de Despesa Avulsa */}
      {selectedDespesaAvulsa && (
        <ModalDetalhesDespesaAvulsa
          despesa={selectedDespesaAvulsa}
          comissoes={comissoes}
          onClose={() => setSelectedDespesaAvulsa(null)}
          onUpdate={(updated) => {
            onUpdateDespesaAvulsa(updated);
            setSelectedDespesaAvulsa(updated);
          }}
          onDelete={(id) => {
            onDeleteDespesaAvulsa(id);
            setSelectedDespesaAvulsa(null);
          }}
          onOpenRecebimento={(d) => setSelectedDespesaRecebimento(d)}
        />
      )}

      {/* Modal Rápido de Registrar Recebimento */}
      {selectedDespesaRecebimento && (
        <ModalRegistrarRecebimento
          despesa={selectedDespesaRecebimento}
          onClose={() => setSelectedDespesaRecebimento(null)}
          onConfirm={(updated) => {
            onUpdateDespesaAvulsa(updated);
            if (selectedDespesaAvulsa && selectedDespesaAvulsa.id === updated.id) {
              setSelectedDespesaAvulsa(updated);
            }
            setSelectedDespesaRecebimento(null);
          }}
        />
      )}

    </div>
  );
}
