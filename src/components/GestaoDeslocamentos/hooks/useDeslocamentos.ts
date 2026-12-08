import { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  ViagemDeslocamento, VeiculoInfo, ReembolsoPolitica, RotaCadastrada, ManutencaoVeiculo, DespesaAvulsa 
} from '../types';
import { DeslocamentosService } from '../services/deslocamentosService';
import { calculateCustosViagem, calculateConsolidadoGeral, calculateTotalKmViagem } from '../utils/deslocamentosCalcs';
import { calcularValoresDespesa } from '../DespesasAvulsas/despesaAvulsaUtils';
import { eventBus } from '../../../core/events/EventBus';
import { DOMAIN_EVENT_TYPES } from '../../../core/events/EventTypes';
import { generateUUID } from '../../../utils/entityUtils';
import { CLOUD_HYDRATED_EVENT } from '../../../core/supabase/nexusCloudSync';

interface UseDeslocamentosOptions {
  initialViagens?: ViagemDeslocamento[];
  initialDespesasAvulsas?: DespesaAvulsa[];
  initialVeiculo?: VeiculoInfo;
  initialPolitica?: ReembolsoPolitica;
  initialRotas?: RotaCadastrada[];
  onAddViagemProp?: (v: Omit<ViagemDeslocamento, 'id'>) => void;
  onUpdateViagemProp?: (v: ViagemDeslocamento) => void;
  onDeleteViagemProp?: (id: string) => void;
  onAddDespesaAvulsaProp?: (d: Omit<DespesaAvulsa, 'id'>) => void;
  onUpdateDespesaAvulsaProp?: (d: DespesaAvulsa) => void;
  onDeleteDespesaAvulsaProp?: (id: string) => void;
  onUpdateVeiculoProp?: (v: VeiculoInfo) => void;
  onAddManutencaoProp?: (m: Omit<ManutencaoVeiculo, 'id'>) => void;
  onDeleteManutencaoProp?: (id: string) => void;
  onUpdatePoliticaProp?: (p: ReembolsoPolitica) => void;
  onAddRotaProp?: (r: Omit<RotaCadastrada, 'id'>) => void;
}

export type TipoRegistroFiltro = 'todos' | 'deslocamentos' | 'despesas_avulsas';

export function useDeslocamentos(options: UseDeslocamentosOptions = {}) {
  // Estado local sincronizado via DeslocamentosService
  const [viagens, setViagens] = useState<ViagemDeslocamento[]>(() => {
    return options.initialViagens || DeslocamentosService.getViagens();
  });

  const [despesasAvulsas, setDespesasAvulsas] = useState<DespesaAvulsa[]>(() => {
    return options.initialDespesasAvulsas || DeslocamentosService.getDespesasAvulsas();
  });

  const [veiculo, setVeiculo] = useState<VeiculoInfo>(() => {
    return options.initialVeiculo || DeslocamentosService.getVeiculo();
  });

  const [politica, setPolitica] = useState<ReembolsoPolitica>(() => {
    return options.initialPolitica || DeslocamentosService.getPolitica();
  });

  const [rotas, setRotas] = useState<RotaCadastrada[]>(() => {
    return options.initialRotas || DeslocamentosService.getRotas();
  });

  // Atualizações vindas de props do App.tsx se fornecidas
  useEffect(() => {
    if (options.initialViagens) setViagens(options.initialViagens);
  }, [options.initialViagens]);

  useEffect(() => {
    if (options.initialDespesasAvulsas) setDespesasAvulsas(options.initialDespesasAvulsas);
  }, [options.initialDespesasAvulsas]);

  useEffect(() => {
    if (options.initialVeiculo) setVeiculo(options.initialVeiculo);
  }, [options.initialVeiculo]);

  useEffect(() => {
    if (options.initialPolitica) setPolitica(options.initialPolitica);
  }, [options.initialPolitica]);

  useEffect(() => {
    if (options.initialRotas) setRotas(options.initialRotas);
  }, [options.initialRotas]);

  useEffect(() => {
    const handleHydrated = () => {
      if (!options.initialViagens) setViagens(DeslocamentosService.getViagens());
      if (!options.initialDespesasAvulsas) setDespesasAvulsas(DeslocamentosService.getDespesasAvulsas());
      if (!options.initialVeiculo) setVeiculo(DeslocamentosService.getVeiculo());
      if (!options.initialPolitica) setPolitica(DeslocamentosService.getPolitica());
      if (!options.initialRotas) setRotas(DeslocamentosService.getRotas());
    };
    window.addEventListener(CLOUD_HYDRATED_EVENT, handleHydrated);
    return () => window.removeEventListener(CLOUD_HYDRATED_EVENT, handleHydrated);
  }, [options.initialViagens, options.initialDespesasAvulsas, options.initialVeiculo, options.initialPolitica, options.initialRotas]);

  // Estados de busca e filtros para o Histórico / Relatórios
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTipoRegistro, setFilterTipoRegistro] = useState<TipoRegistroFiltro>('todos');
  const [filterCidade, setFilterCidade] = useState<string>('all');
  const [filterMotivo, setFilterMotivo] = useState<string>('all');
  const [filterCategoriaDespesa, setFilterCategoriaDespesa] = useState<string>('all');
  const [filterStatusReembolso, setFilterStatusReembolso] = useState<string>('all');
  const [filterMes, setFilterMes] = useState<string>('all');

  // --- MUTADORES COM PERSISTÊNCIA NA CAMADA DE SERVIÇO ---

  const handleAddViagem = useCallback((v: Omit<ViagemDeslocamento, 'id'>) => {
    const novaViagem = DeslocamentosService.createViagemRecord(v);

    eventBus.publish({
      id: generateUUID(),
      type: DOMAIN_EVENT_TYPES.DESLOCAMENTO_CREATED,
      timestamp: new Date().toISOString(),
      originModule: 'deslocamentos',
      payload: {
        comissaoId: (v as any).linkedComissaoId || novaViagem.id,
        title: 'Deslocamento Criado',
        description: `Viagem agendada para ${v.cidade} (${v.instituicao || v.motivo}).`,
        cidade: v.cidade,
        instituicao: v.instituicao
      }
    });

    if (options.onAddViagemProp) {
      options.onAddViagemProp(v);
    } else {
      setViagens(prev => {
        const next = [novaViagem, ...prev];
        DeslocamentosService.saveViagens(next);
        return next;
      });
    }
  }, [options.onAddViagemProp]);

  const handleUpdateViagem = useCallback((updated: ViagemDeslocamento) => {
    const statusVal = updated.statusAprovacao || (updated as any).status;
    const isCompleted = statusVal === 'aprovado' || statusVal === 'concluida' || statusVal === 'realizada';
    const eventType = isCompleted ? DOMAIN_EVENT_TYPES.VISITA_REALIZADA : DOMAIN_EVENT_TYPES.DESLOCAMENTO_UPDATED;

    eventBus.publish({
      id: generateUUID(),
      type: eventType,
      timestamp: new Date().toISOString(),
      originModule: 'deslocamentos',
      payload: {
        comissaoId: updated.comissaoId || (updated as any).linkedComissaoId || updated.id,
        title: isCompleted ? 'Visita Realizada' : 'Deslocamento Atualizado',
        description: isCompleted
          ? `Visita/Deslocamento para ${updated.cidade} foi concluída com sucesso.`
          : `Detalhes do deslocamento para ${updated.cidade} foram atualizados.`,
        cidade: updated.cidade,
        status: statusVal
      }
    });

    if (options.onUpdateViagemProp) {
      options.onUpdateViagemProp(updated);
    } else {
      setViagens(prev => {
        const next = prev.map(v => v.id === updated.id ? DeslocamentosService.updateViagemRecord(v, updated) : v);
        DeslocamentosService.saveViagens(next);
        return next;
      });
    }
  }, [options.onUpdateViagemProp]);

  const handleDeleteViagem = useCallback((id: string) => {
    if (options.onDeleteViagemProp) {
      options.onDeleteViagemProp(id);
    } else {
      setViagens(prev => {
        const next = prev.filter(v => v.id !== id);
        DeslocamentosService.saveViagens(next);
        return next;
      });
    }
  }, [options.onDeleteViagemProp]);

  // Mutadores de Despesas Avulsas (Gasto Profissional Avulso)
  const handleAddDespesaAvulsa = useCallback((d: Omit<DespesaAvulsa, 'id'>) => {
    const novaDespesa = DeslocamentosService.createDespesaAvulsaRecord(d);

    if (options.onAddDespesaAvulsaProp) {
      options.onAddDespesaAvulsaProp(d);
    } else {
      setDespesasAvulsas(prev => {
        const next = [novaDespesa, ...prev];
        DeslocamentosService.saveDespesasAvulsas(next);
        return next;
      });
    }
  }, [options.onAddDespesaAvulsaProp]);

  const handleUpdateDespesaAvulsa = useCallback((updated: DespesaAvulsa) => {
    if (options.onUpdateDespesaAvulsaProp) {
      options.onUpdateDespesaAvulsaProp(updated);
    } else {
      setDespesasAvulsas(prev => {
        const next = prev.map(d => d.id === updated.id ? DeslocamentosService.updateDespesaAvulsaRecord(d, updated) : d);
        DeslocamentosService.saveDespesasAvulsas(next);
        return next;
      });
    }
  }, [options.onUpdateDespesaAvulsaProp]);

  const handleDeleteDespesaAvulsa = useCallback((id: string) => {
    if (options.onDeleteDespesaAvulsaProp) {
      options.onDeleteDespesaAvulsaProp(id);
    } else {
      setDespesasAvulsas(prev => {
        const next = prev.filter(d => d.id !== id);
        DeslocamentosService.saveDespesasAvulsas(next);
        return next;
      });
    }
  }, [options.onDeleteDespesaAvulsaProp]);

  const handleUpdateVeiculo = useCallback((updatedVeiculo: VeiculoInfo) => {
    if (options.onUpdateVeiculoProp) {
      options.onUpdateVeiculoProp(updatedVeiculo);
    } else {
      setVeiculo(updatedVeiculo);
      DeslocamentosService.saveVeiculo(updatedVeiculo);
    }
  }, [options.onUpdateVeiculoProp]);

  const handleAddManutencao = useCallback((m: Omit<ManutencaoVeiculo, 'id'>) => {
    if (options.onAddManutencaoProp) {
      options.onAddManutencaoProp(m);
    } else {
      const novaManut = DeslocamentosService.createManutencaoRecord(m);
      setVeiculo(prev => {
        const next = {
          ...prev,
          manutencoes: [novaManut, ...prev.manutencoes]
        };
        DeslocamentosService.saveVeiculo(next);
        return next;
      });
    }
  }, [options.onAddManutencaoProp]);

  const handleDeleteManutencao = useCallback((id: string) => {
    if (options.onDeleteManutencaoProp) {
      options.onDeleteManutencaoProp(id);
    } else {
      setVeiculo(prev => {
        const next = {
          ...prev,
          manutencoes: prev.manutencoes.filter(m => m.id !== id)
        };
        DeslocamentosService.saveVeiculo(next);
        return next;
      });
    }
  }, [options.onDeleteManutencaoProp]);

  const handleUpdatePolitica = useCallback((updatedPolitica: ReembolsoPolitica) => {
    if (options.onUpdatePoliticaProp) {
      options.onUpdatePoliticaProp(updatedPolitica);
    } else {
      setPolitica(updatedPolitica);
      DeslocamentosService.savePolitica(updatedPolitica);
    }
  }, [options.onUpdatePoliticaProp]);

  const handleAddRota = useCallback((r: Omit<RotaCadastrada, 'id'>) => {
    if (options.onAddRotaProp) {
      options.onAddRotaProp(r);
    } else {
      const novaRota = DeslocamentosService.createRotaRecord(r);
      setRotas(prev => {
        const next = [novaRota, ...prev];
        DeslocamentosService.saveRotas(next);
        return next;
      });
    }
  }, [options.onAddRotaProp]);

  // --- FILTROS DE VIAGEM ---
  const viagensFiltradas = useMemo(() => {
    return viagens.filter(v => {
      // Busca geral por texto
      const textMatch = 
        !searchTerm ||
        (v.cidade || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (v.instituicao || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (v.observacoes || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (v.roteiroAtendimentos || []).some(at => 
          (at.instituicaoOuLocal || '').toLowerCase().includes(searchTerm.toLowerCase())
        );

      // Filtro Cidade
      const cidadeMatch = filterCidade === 'all' || v.cidade === filterCidade;

      // Filtro Motivo
      const motivoMatch = filterMotivo === 'all' || v.motivo === filterMotivo;

      // Filtro Mês (YYYY-MM)
      const mesMatch = filterMes === 'all' || (v.data || '').startsWith(filterMes);

      return textMatch && cidadeMatch && motivoMatch && mesMatch;
    });
  }, [viagens, searchTerm, filterCidade, filterMotivo, filterMes]);

  // --- FILTROS DE DESPESAS AVULSAS ---
  const despesasAvulsasFiltradas = useMemo(() => {
    return despesasAvulsas.filter(d => {
      const textMatch = 
        !searchTerm ||
        (d.descricao || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (d.cidade || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (d.categoria || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (d.observacoes || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (d.observacaoRecebimento || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (d.responsavel || '').toLowerCase().includes(searchTerm.toLowerCase());

      const calc = calcularValoresDespesa(d);

      const cidadeMatch = filterCidade === 'all' || d.cidade === filterCidade;
      const categoriaMatch = filterCategoriaDespesa === 'all' || d.categoria === filterCategoriaDespesa;
      
      let statusMatch = true;
      if (filterStatusReembolso !== 'all') {
        if (filterStatusReembolso === 'pendente' || filterStatusReembolso === 'pendentes') {
          statusMatch = calc.statusCalculado === 'pendente';
        } else if (filterStatusReembolso === 'parcial' || filterStatusReembolso === 'parciais') {
          statusMatch = calc.statusCalculado === 'parcial';
        } else if (filterStatusReembolso === 'recebido' || filterStatusReembolso === 'recebidos' || filterStatusReembolso === 'reembolsado') {
          statusMatch = calc.statusCalculado === 'recebido';
        } else if (filterStatusReembolso === 'nao_reembolsavel' || filterStatusReembolso === 'nao_aplicavel') {
          statusMatch = calc.statusCalculado === 'nao_reembolsavel';
        } else {
          statusMatch = d.statusReembolso === filterStatusReembolso;
        }
      }

      const mesMatch = filterMes === 'all' || (d.data || '').startsWith(filterMes);

      return textMatch && cidadeMatch && categoriaMatch && statusMatch && mesMatch;
    });
  }, [despesasAvulsas, searchTerm, filterCidade, filterCategoriaDespesa, filterStatusReembolso, filterMes]);

  // Indicadores consolidados de Deslocamentos (mantém estritamente a matemática de KM intacta)
  const consolidadoGeral = useMemo(() => {
    return calculateConsolidadoGeral(viagens, veiculo, politica);
  }, [viagens, veiculo, politica]);

  // Métricas específicas de Despesas Avulsas (sem KM, puramente financeiro/reembolso com precisão de recebimentos parciais e totais)
  const metricasDespesasAvulsas = useMemo(() => {
    let totalValor = 0;
    let totalPagoUsuario = 0;
    let totalPagoEmpresa = 0;
    let totalAReembolsar = 0;
    let totalReembolsado = 0;
    let totalPendentesCount = 0;
    let totalParciaisCount = 0;
    let totalRecebidasCount = 0;
    let totalNaoReembolsaveisCount = 0;
    const totalPorCategoria: Record<string, { total: number; count: number }> = {};

    despesasAvulsas.forEach(d => {
      const calc = calcularValoresDespesa(d);
      
      totalValor += calc.valorTotal;

      if (calc.pagoPor === 'empresa') {
        totalPagoEmpresa += calc.valorTotal;
      } else {
        totalPagoUsuario += calc.valorTotal;
      }

      totalReembolsado += calc.valorRecebido;
      totalAReembolsar += calc.valorPendente;

      if (calc.statusCalculado === 'pendente') totalPendentesCount++;
      else if (calc.statusCalculado === 'parcial') totalParciaisCount++;
      else if (calc.statusCalculado === 'recebido') totalRecebidasCount++;
      else totalNaoReembolsaveisCount++;

      const cat = d.categoria || 'outros';
      if (!totalPorCategoria[cat]) {
        totalPorCategoria[cat] = { total: 0, count: 0 };
      }
      totalPorCategoria[cat].total += calc.valorTotal;
      totalPorCategoria[cat].count += 1;
    });

    return {
      count: despesasAvulsas.length,
      totalValor,
      totalPagoUsuario,
      totalPagoEmpresa,
      totalRecebido: totalReembolsado,
      totalReembolsado,
      totalPendente: totalAReembolsar,
      totalAReembolsar,
      totalPendentesCount,
      totalParciaisCount,
      totalRecebidasCount,
      totalNaoReembolsaveisCount,
      totalPorCategoria
    };
  }, [despesasAvulsas]);

  return {
    // Dados de Estado
    viagens,
    despesasAvulsas,
    veiculo,
    politica,
    rotas,
    viagensFiltradas,
    despesasAvulsasFiltradas,
    consolidadoGeral,
    metricasDespesasAvulsas,

    // Filtros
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

    // Mutadores de negócio
    addViagem: handleAddViagem,
    updateViagem: handleUpdateViagem,
    deleteViagem: handleDeleteViagem,
    addDespesaAvulsa: handleAddDespesaAvulsa,
    updateDespesaAvulsa: handleUpdateDespesaAvulsa,
    deleteDespesaAvulsa: handleDeleteDespesaAvulsa,
    updateVeiculo: handleUpdateVeiculo,
    addManutencao: handleAddManutencao,
    deleteManutencao: handleDeleteManutencao,
    updatePolitica: handleUpdatePolitica,
    addRota: handleAddRota,

    // Cálculos utilitários
    calculateCustosViagem: (v: Partial<ViagemDeslocamento>) => calculateCustosViagem(v, veiculo, politica),
    calculateTotalKmViagem
  };
}
