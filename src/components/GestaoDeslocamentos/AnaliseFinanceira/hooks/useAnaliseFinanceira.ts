import { useMemo, useState, useCallback } from 'react';
import { ViagemDeslocamento, VeiculoInfo, ReembolsoPolitica } from '../../types';
import {
  AnaliseFinanceiraDeslocamento,
  RelatorioFinanceiroAgregado,
  AnaliseFinanceiraOptions
} from '../types';
import {
  calcularAnaliseViagem,
  gerarRelatorioAgregado
} from '../services/financialAnalyticsService';

export interface UseAnaliseFinanceiraReturn {
  analises: AnaliseFinanceiraDeslocamento[];
  relatorio: RelatorioFinanceiroAgregado;
  calcularViagemUnica: (viagem: ViagemDeslocamento) => AnaliseFinanceiraDeslocamento;
  filtrarPorPeriodo: (meses: number) => RelatorioFinanceiroAgregado;
  loading: boolean;
}

export function useAnaliseFinanceira(
  viagens: ViagemDeslocamento[] = [],
  options: AnaliseFinanceiraOptions = {}
): UseAnaliseFinanceiraReturn {
  const { veiculo, politica, periodoMeses = 12 } = options;
  const [loading, setLoading] = useState<boolean>(false);

  // Análise individual de cada viagem memoizada
  const analises = useMemo(() => {
    return viagens.map((v) => calcularAnaliseViagem(v, veiculo, politica));
  }, [viagens, veiculo, politica]);

  // Relatório consolidado memoizado
  const relatorio = useMemo(() => {
    return gerarRelatorioAgregado(analises, periodoMeses);
  }, [analises, periodoMeses]);

  // Função utilitária para calcular uma viagem pontual em tempo real
  const calcularViagemUnica = useCallback(
    (viagem: ViagemDeslocamento): AnaliseFinanceiraDeslocamento => {
      return calcularAnaliseViagem(viagem, veiculo, politica);
    },
    [veiculo, politica]
  );

  // Função utilitária para gerar relatório com recorte temporal alternativo
  const filtrarPorPeriodo = useCallback(
    (meses: number): RelatorioFinanceiroAgregado => {
      return gerarRelatorioAgregado(analises, meses);
    },
    [analises]
  );

  return {
    analises,
    relatorio,
    calcularViagemUnica,
    filtrarPorPeriodo,
    loading
  };
}
