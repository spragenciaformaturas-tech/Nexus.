import React from 'react';
import { FileText, CheckCircle, AlertCircle, Sparkles, Scale, TrendingUp } from 'lucide-react';
import { RelatorioFinanceiroAgregado } from '../types';
import {
  formatCurrency,
  formatKm,
  formatKmRate,
  formatPercent
} from '../utils/financialFormatters';

interface ManagementRecommendationProps {
  relatorio: RelatorioFinanceiroAgregado;
  usuarioNome?: string;
}

export const ManagementRecommendation: React.FC<ManagementRecommendationProps> = ({
  relatorio,
  usuarioNome = 'Colaborador / Consultor'
}) => {
  const {
    totalKmRodados,
    totalCustoReal,
    totalReembolsado,
    saldoAcumulado,
    saidaDoBolso,
    custoMedioPorKm,
    reembolsoMedioPorKm,
    valorIdealKmMedio,
    resultadoGeral,
    argumentacaoGerencial
  } = relatorio;

  const defasagemPercentual = argumentacaoGerencial.defasagemKmPercentual;
  const isPrejuizo = resultadoGeral === 'prejuizo';
  const isLucro = resultadoGeral === 'lucro';

  // Texto determinístico de parecer técnico (v2.2.4)
  const parecerTecnicoAutomated = isPrejuizo
    ? `Durante o período analisado foram percorridos ${formatKm(totalKmRodados)}. O custo operacional médio real encontrado foi de ${formatKmRate(custoMedioPorKm)}. A política atual da empresa remunera efetivamente ${formatKmRate(reembolsoMedioPorKm)}. Foi identificado um prejuízo acumulado de ${formatCurrency(saidaDoBolso)} despendido diretamente pelo colaborador. Para o alcance do equilíbrio financeiro (ponto 0x0), recomenda-se o reajuste do valor de reembolso por quilômetro para aproximadamente ${formatKmRate(valorIdealKmMedio)} (defasagem atual de ${formatPercent(defasagemPercentual, false)}).`
    : isLucro
    ? `Durante o período analisado foram percorridos ${formatKm(totalKmRodados)}. O custo operacional médio real encontrado foi de ${formatKmRate(custoMedioPorKm)}, enquanto o ressarcimento da empresa totalizou ${formatKmRate(reembolsoMedioPorKm)}. O plano de viagens apresentou um superávit operacional acumulado de ${formatCurrency(saldoAcumulado)}, cobrindo integralmente os custos de estrada sem a necessidade de reajustes imediatos.`
    : `Durante o período analisado foram percorridos ${formatKm(totalKmRodados)}. O custo operacional total de ${formatCurrency(totalCustoReal)} foi integralmente coberto pelos reembolsos corporativos de ${formatCurrency(totalReembolsado)}, mantendo o equilíbrio financeiro no ponto neutro.`;

  return (
    <div className="bg-[#121212] border border-[#222222] rounded-xl p-6 shadow-lg space-y-5">
      <div className="flex items-center justify-between border-b border-[#222222] pb-3">
        <div className="flex items-center space-x-2">
          <div className="p-2 rounded-lg bg-[#C9A227]/10 border border-[#C9A227]/20 text-[#C9A227]">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Parecer Técnico & Recomendações Gerenciais
            </h3>
            <p className="text-[11px] text-[#A0A0A0]">
              Laudo determinístico baseado na auditoria de despesas e quilometragem
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 text-[10px] font-mono text-[#A0A0A0] bg-[#181818] px-3 py-1.5 rounded-lg border border-[#222222]">
          <Sparkles className="w-3.5 h-3.5 text-[#C9A227]" />
          <span>SÍNTESE EXECUTIVA AUTOMÁTICA</span>
        </div>
      </div>

      {/* Caixa Principal do Parecer */}
      <div className="bg-[#181818] border border-[#2A2A2A] rounded-xl p-5 space-y-4">
        <div className="text-xs text-[#E0E0E0] leading-relaxed font-sans space-y-3">
          <p className="font-semibold text-white text-sm">
            1. Diagnóstico do Período
          </p>
          <p className="bg-[#121212] p-4 rounded-lg border border-[#222222] text-[#CCCCCC] font-mono text-xs leading-relaxed">
            "{parecerTecnicoAutomated}"
          </p>

          <p className="font-semibold text-white text-sm pt-2">
            2. Recomendações Táticas para a Gestão
          </p>

          <ul className="space-y-2 text-xs text-[#B0B0B0]">
            <li className="flex items-start space-x-2">
              <span className="text-[#C9A227] font-bold">•</span>
              <span>
                <strong className="text-white">Adequação da Taxa de KM:</strong> Atualizar a tabela corporativa de ressarcimento de <strong className="text-sky-400 font-mono">{formatKmRate(reembolsoMedioPorKm)}</strong> para o teto mínimo de <strong className="text-[#C9A227] font-mono">{formatKmRate(valorIdealKmMedio)}</strong>.
              </span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="text-[#C9A227] font-bold">•</span>
              <span>
                <strong className="text-white">Revisão de Diárias de Alimentação:</strong> Reajustar os limites fixos de almoço/jantar para cobrir as variações regionais observadas nas cidades polo.
              </span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="text-[#C9A227] font-bold">•</span>
              <span>
                <strong className="text-white">Ressarcimento de Despesas Emergenciais:</strong> Garantir a inclusão de pedágios não etiquetados e estacionamentos de faculdades mediante comprovante anexado.
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
