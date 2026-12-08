import React from 'react';
import { ViagemDeslocamento, VeiculoInfo, ReembolsoPolitica } from '../types';
import { useAnaliseFinanceira } from './hooks/useAnaliseFinanceira';

export * from './types';
export * from './services/financialAnalyticsService';
export * from './utils/financialFormatters';
export * from './hooks/useAnaliseFinanceira';

export interface AnaliseFinanceiraModuleProps {
  viagens?: ViagemDeslocamento[];
  veiculo?: VeiculoInfo;
  politica?: ReembolsoPolitica;
  periodoMeses?: number;
}

/**
 * Componente contêiner headless / infraestrutura do módulo AnaliseFinanceira.
 * Fornece a infraestrutura de cálculos puros e relatórios financeiros
 * pronta para consumo visual e integração no NEXUS v2.2.
 */
export const AnaliseFinanceiraModule: React.FC<AnaliseFinanceiraModuleProps> = ({
  viagens = [],
  veiculo,
  politica,
  periodoMeses = 12
}) => {
  const { relatorio } = useAnaliseFinanceira(viagens, { veiculo, politica, periodoMeses });

  return (
    <div className="p-4 bg-slate-900 text-slate-100 rounded-lg border border-slate-800 shadow-sm hidden">
      <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
        Analise Financeira de Deslocamentos — Infraestrutura Ativa
      </h3>
      <p className="text-xs text-slate-400 mt-1">
        Total Viagens: {relatorio.totalViagens} | Saldo Acumulado: {relatorio.saldoAcumulado}
      </p>
    </div>
  );
};

export default AnaliseFinanceiraModule;
