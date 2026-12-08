import React from 'react';
import {
  Briefcase,
  Compass,
  Wallet,
  Building2,
  Scale,
  Gauge,
  Calculator,
  AlertTriangle,
  TrendingDown,
  TrendingUp,
  Minus
} from 'lucide-react';
import { RelatorioFinanceiroAgregado } from '../types';
import {
  formatCurrency,
  formatKm,
  formatKmRate,
  formatPercent
} from '../utils/financialFormatters';

interface ExecutiveSummaryProps {
  relatorio: RelatorioFinanceiroAgregado;
}

export const ExecutiveSummary: React.FC<ExecutiveSummaryProps> = ({ relatorio }) => {
  const {
    totalViagens,
    totalKmRodados,
    totalCustoReal,
    totalReembolsado,
    saldoAcumulado,
    custoMedioPorKm,
    reembolsoMedioPorKm,
    valorIdealKmMedio,
    argumentacaoGerencial,
    resultadoGeral
  } = relatorio;

  const defasagemPercentual = argumentacaoGerencial.defasagemKmPercentual;
  const isLucro = resultadoGeral === 'lucro';
  const isPrejuizo = resultadoGeral === 'prejuizo';

  return (
    <div className="bg-[#121212] border border-[#222222] rounded-xl p-5 shadow-lg space-y-4">
      <div className="flex items-center justify-between border-b border-[#222222] pb-3">
        <div className="flex items-center space-x-2">
          <div className="p-2 rounded-lg bg-[#C9A227]/10 border border-[#C9A227]/20 text-[#C9A227]">
            <Briefcase className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Resumo Executivo Consolidado
            </h3>
            <p className="text-[11px] text-[#A0A0A0]">
              Métricas chave agregadas do período analisado
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold font-mono border ${
              isLucro
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                : isPrejuizo
                ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                : 'bg-blue-500/10 text-blue-400 border-blue-500/30'
            }`}
          >
            {isLucro ? 'SUPERÁVIT OPERACIONAL' : isPrejuizo ? 'DEFASAGEM / PREJUÍZO' : 'EQUILÍBRIO (0x0)'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-9 gap-3">
        {/* 1. Total Viagens */}
        <div className="bg-[#181818] border border-[#2A2A2A] rounded-lg p-3 space-y-1">
          <span className="text-[10px] text-[#A0A0A0] uppercase tracking-wider font-mono block">
            Viagens Analisadas
          </span>
          <span className="text-lg font-extrabold font-mono text-white block">
            {totalViagens}
          </span>
          <span className="text-[10px] text-[#888888] block">Total de deslocamentos</span>
        </div>

        {/* 2. Total KM */}
        <div className="bg-[#181818] border border-[#2A2A2A] rounded-lg p-3 space-y-1">
          <span className="text-[10px] text-[#A0A0A0] uppercase tracking-wider font-mono block">
            KM Rodados
          </span>
          <span className="text-lg font-extrabold font-mono text-indigo-400 block">
            {formatKm(totalKmRodados)}
          </span>
          <span className="text-[10px] text-[#888888] block">Distância percorrida</span>
        </div>

        {/* 3. Total Gasto */}
        <div className="bg-[#181818] border border-[#2A2A2A] rounded-lg p-3 space-y-1">
          <span className="text-[10px] text-[#A0A0A0] uppercase tracking-wider font-mono block">
            Total Gasto
          </span>
          <span className="text-lg font-extrabold font-mono text-rose-400 block">
            {formatCurrency(totalCustoReal)}
          </span>
          <span className="text-[10px] text-[#888888] block">Custo operacional real</span>
        </div>

        {/* 4. Total Recebido */}
        <div className="bg-[#181818] border border-[#2A2A2A] rounded-lg p-3 space-y-1">
          <span className="text-[10px] text-[#A0A0A0] uppercase tracking-wider font-mono block">
            Total Recebido
          </span>
          <span className="text-lg font-extrabold font-mono text-sky-400 block">
            {formatCurrency(totalReembolsado)}
          </span>
          <span className="text-[10px] text-[#888888] block">Reembolso empresa</span>
        </div>

        {/* 5. Saldo Acumulado */}
        <div
          className={`border rounded-lg p-3 space-y-1 ${
            isPrejuizo
              ? 'bg-rose-950/20 border-rose-500/30'
              : isLucro
              ? 'bg-emerald-950/20 border-emerald-500/30'
              : 'bg-[#181818] border-[#2A2A2A]'
          }`}
        >
          <span className="text-[10px] text-[#A0A0A0] uppercase tracking-wider font-mono block">
            Saldo Acumulado
          </span>
          <span
            className={`text-lg font-extrabold font-mono block ${
              isLucro ? 'text-emerald-400' : isPrejuizo ? 'text-rose-400' : 'text-blue-400'
            }`}
          >
            {saldoAcumulado > 0 ? `+${formatCurrency(saldoAcumulado)}` : formatCurrency(saldoAcumulado)}
          </span>
          <span className="text-[10px] text-[#888888] block">
            {isPrejuizo ? 'Prejuízo do bolso' : 'Resultado do período'}
          </span>
        </div>

        {/* 6. Custo Médio / KM */}
        <div className="bg-[#181818] border border-[#2A2A2A] rounded-lg p-3 space-y-1">
          <span className="text-[10px] text-[#A0A0A0] uppercase tracking-wider font-mono block">
            Custo Médio / KM
          </span>
          <span className="text-lg font-extrabold font-mono text-amber-400 block">
            {formatKmRate(custoMedioPorKm)}
          </span>
          <span className="text-[10px] text-[#888888] block">Custo real rodagem</span>
        </div>

        {/* 7. Valor Médio Recebido / KM */}
        <div className="bg-[#181818] border border-[#2A2A2A] rounded-lg p-3 space-y-1">
          <span className="text-[10px] text-[#A0A0A0] uppercase tracking-wider font-mono block">
            Recebido / KM
          </span>
          <span className="text-lg font-extrabold font-mono text-sky-400 block">
            {formatKmRate(reembolsoMedioPorKm)}
          </span>
          <span className="text-[10px] text-[#888888] block">Taxa efetiva recebida</span>
        </div>

        {/* 8. Valor Ideal / KM */}
        <div className="bg-[#181818] border border-[#C9A227]/40 rounded-lg p-3 space-y-1">
          <span className="text-[10px] text-[#C9A227] uppercase tracking-wider font-mono font-bold block">
            Valor Ideal / KM
          </span>
          <span className="text-lg font-extrabold font-mono text-[#C9A227] block">
            {formatKmRate(valorIdealKmMedio)}
          </span>
          <span className="text-[10px] text-[#888888] block">Necessário p/ 0x0</span>
        </div>

        {/* 9. Defasagem % */}
        <div className="bg-[#181818] border border-[#2A2A2A] rounded-lg p-3 space-y-1">
          <span className="text-[10px] text-[#A0A0A0] uppercase tracking-wider font-mono block">
            Defasagem %
          </span>
          <span
            className={`text-lg font-extrabold font-mono block ${
              defasagemPercentual > 0 ? 'text-rose-400' : 'text-emerald-400'
            }`}
          >
            {formatPercent(defasagemPercentual, false)}
          </span>
          <span className="text-[10px] text-[#888888] block">Taxa vs. Ideal</span>
        </div>
      </div>
    </div>
  );
};
