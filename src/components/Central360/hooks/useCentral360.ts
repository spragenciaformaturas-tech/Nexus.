import { useState, useEffect, useCallback, useMemo } from 'react';
import { Comissao, Tarefa, Reuniao, Alerta } from '../../../types';
import { ViagemDeslocamento } from '../../GestaoDeslocamentos/types';
import { Central360Data } from '../types/central360Types';
import { Central360AggregatorService } from '../services/central360Aggregator';
import { eventBus } from '../../../core/events/EventBus';

interface UseCentral360Options {
  initialComissaoId?: string;
  comissoesProp?: Comissao[];
  tarefasProp?: Tarefa[];
  reunioesProp?: Reuniao[];
  deslocamentosProp?: ViagemDeslocamento[];
  alertasProp?: Alerta[];
}

export function useCentral360(options: UseCentral360Options = {}) {
  const comissoes = useMemo(() => {
    return options.comissoesProp || Central360AggregatorService.getAllComissoes();
  }, [options.comissoesProp]);

  const [selectedComissaoId, setSelectedComissaoId] = useState<string>(() => {
    if (options.initialComissaoId && comissoes.some(c => c.id === options.initialComissaoId)) {
      return options.initialComissaoId;
    }
    return comissoes[0]?.id || '';
  });

  const [refreshKey, setRefreshKey] = useState<number>(0);

  const refreshData = useCallback(() => {
    setRefreshKey(prev => prev + 1);
  }, []);

  // Listen to EventBus for domain events across the system
  useEffect(() => {
    const unsubscribe = eventBus.subscribe('*', () => {
      refreshData();
    });

    const handleStorageChange = () => {
      refreshData();
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      unsubscribe();
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [refreshData]);

  // Make sure selectedComissaoId is valid if comissoes list changes
  useEffect(() => {
    if (comissoes.length > 0 && !comissoes.some(c => c.id === selectedComissaoId)) {
      setSelectedComissaoId(comissoes[0].id);
    }
  }, [comissoes, selectedComissaoId]);

  const data360: Central360Data | null = useMemo(() => {
    if (!selectedComissaoId) return null;
    return Central360AggregatorService.get360DataForComissao(
      selectedComissaoId,
      options.tarefasProp,
      options.reunioesProp,
      options.alertasProp,
      options.deslocamentosProp
    );
  }, [selectedComissaoId, refreshKey, options.tarefasProp, options.reunioesProp, options.alertasProp, options.deslocamentosProp]);

  return {
    comissoes,
    selectedComissaoId,
    setSelectedComissaoId,
    data360,
    refreshData
  };
}
