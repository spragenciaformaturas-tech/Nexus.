import { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  ExecutiveDashboardData, 
  UseExecutiveDashboardOptions 
} from '../types/executiveDashboardTypes';
import { ExecutiveDashboardAggregatorService } from '../services/ExecutiveDashboardAggregator';
import { eventBus } from '../../../core/events/EventBus';

export function useExecutiveDashboard(options: UseExecutiveDashboardOptions = {}) {
  const [refreshKey, setRefreshKey] = useState<number>(0);

  const refreshData = useCallback(() => {
    setRefreshKey(prev => prev + 1);
  }, []);

  // Escuta EventBus e storage para atualização reativa instantânea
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

  const dashboardData: ExecutiveDashboardData = useMemo(() => {
    return ExecutiveDashboardAggregatorService.getDashboardData(
      options.comissoesProp,
      options.tarefasProp,
      options.reunioesProp,
      options.deslocamentosProp,
      options.alertasProp
    );
  }, [
    refreshKey, 
    options.comissoesProp, 
    options.tarefasProp, 
    options.reunioesProp, 
    options.deslocamentosProp, 
    options.alertasProp
  ]);

  return {
    dashboardData,
    refreshData
  };
}
