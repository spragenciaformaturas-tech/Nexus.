import React from 'react';
import {
  Wallet,
  Building2,
  Scale,
  Gauge,
  TrendingUp,
  TrendingDown,
  Minus,
  Calculator,
  Compass,
  Percent
} from 'lucide-react';
import { RelatorioFinanceiroAgregado } from '../types';
import {
  formatCurrency,
  formatKm,
  formatKmRate,
  formatPercent
} from '../utils/financialFormatters';

interface FinancialKpiCardsProps {
  relatorio: RelatorioFinanceiroAgregado;
}

export const FinancialKpiCards: React.FC<FinancialKpiCardsProps> = ({ relatorio }) => {
  const {
    totalCustoReal,
    totalReembolsado,
    saldoAcumulado,
    totalKmRodados,
    custoMedioPorKm,
    reembolsoMedioPorKm,
    valorIdealKmMedio,
    percentualResultadoGeral,
    resultadoGeral
  } = relatorio;

  const isLucro = resultadoGeral === 'lucro';
  const isPrejuizo = resultadoGeral === 'prejuizo';

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 1. Total Gasto do Bolso */}
      <div className="bg-[#121212] border border-[#2A2A2A] rounded-xl p-4 shadow-lg space-y-2">
        <div className="flex items-center justify-between text-[#A0A0A0]">
          <span className="text-[10px] font-mono uppercase tracking-wider">
            Total Gasto do Bolso
          </span>
          <div className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20">
            <Wallet className="w-4 h-4" />
          </div>
        </div>
        <div>
          <span className="text-xl font-extrabold font-mono text-white block">
            {formatCurrency(totalCustoReal)}
          </span>
          <span className="text-[10px] text-[#A0A0A0] block">
            Custo real de operação (estrada)
          </span>
        </div>
      </div>

      {/* 2. Total Reembolsado */}
      <div className="bg-[#121212] border border-[#2A2A2A] rounded-xl p-4 shadow-lg space-y-2">
        <div className="flex items-center justify-between text-[#A0A0A0]">
          <span className="text-[10px] font-mono uppercase tracking-wider">
            Total Reembolsado
          </span>
          <div className="p-1.5 rounded-lg bg-sky-500/10 text-sky-400 border border-sky-500/20">
            <Building2 className="w-4 h-4" />
          </div>
        </div>
        <div>
          <span className="text-xl font-extrabold font-mono text-sky-400 block">
            {formatCurrency(totalReembolsado)}
          </span>
          <span className="text-[10px] text-[#A0A0A0] block">
            Ressarcimento total empresa
          </span>
        </div>
      </div>

      {/* 3. Saldo Consolidado */}
      <div
        className={`border rounded-xl p-4 shadow-lg space-y-2 ${
          isLucro
            ? 'bg-emerald-950/20 border-emerald-500/40'
            : isPrejuizo
            ? 'bg-rose-950/20 border-rose-500/40'
            : 'bg-[#121212] border-[#2A2A2A]'
        }`}
      >
        <div className="flex items-center justify-between text-[#A0A0A0]">
          <span className="text-[10px] font-mono uppercase tracking-wider">
            Saldo Consolidado
          </span>
          <div
            className={`p-1.5 rounded-lg border ${
              isLucro
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                : isPrejuizo
                ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                : 'bg-blue-500/10 text-blue-400 border-blue-500/20'
            }`}
          >
            <Scale className="w-4 h-4" />
          </div>
        </div>
        <div>
          <span
            className={`text-xl font-extrabold font-mono block ${
              isLucro
                ? 'text-emerald-400'
                : isPrejuizo
                ? 'text-rose-400'
                : 'text-blue-400'
            }`}
          >
            {saldoAcumulado > 0 ? `+${formatCurrency(saldoAcumulado)}` : formatCurrency(saldoAcumulado)}
          </span>
          <span className="text-[10px] text-[#A0A0A0] block">
            {isPrejuizo ? 'Prejuízo acumulado (saída de bolso)' : 'Superávit no período'}
          </span>
        </div>
      </div>

      {/* 4. Percentual Médio Lucro/Prejuízo */}
      <div className="bg-[#121212] border border-[#2A2A2A] rounded-xl p-4 shadow-lg space-y-2">
        <div className="flex items-center justify-between text-[#A0A0A0]">
          <span className="text-[10px] font-mono uppercase tracking-wider">
            Margem % Resultado
          </span>
          <div
            className={`p-1.5 rounded-lg border ${
              isLucro
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                : isPrejuizo
                ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                : 'bg-blue-500/10 text-blue-400 border-blue-500/20'
            }`}
          >
            {isLucro && <TrendingUp className="w-4 h-4" />}
            {isPrejuizo && <TrendingDown className="w-4 h-4" />}
            {!isLucro && !isPrejuizo && <Minus className="w-4 h-4" />}
          </div>
        </div>
        <div>
          <span
            className={`text-xl font-extrabold font-mono block ${
              isLucro
                ? 'text-emerald-400'
                : isPrejuizo
                ? 'text-rose-400'
                : 'text-blue-400'
            }`}
          >
            {formatPercent(percentualResultadoGeral)}
          </span>
          <span className="text-[10px] text-[#A0A0A0] block">
            Relação Saldo / Custo Real
          </span>
        </div>
      </div>

      {/* 5. KM Rodados */}
      <div className="bg-[#121212] border border-[#2A2A2A] rounded-xl p-4 shadow-lg space-y-2">
        <div className="flex items-center justify-between text-[#A0A0A0]">
          <span className="text-[10px] font-mono uppercase tracking-wider">
            KM Rodados
          </span>
          <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <Compass className="w-4 h-4" />
          </div>
        </div>
        <div>
          <span className="text-xl font-extrabold font-mono text-white block">
            {formatKm(totalKmRodados)}
          </span>
          <span className="text-[10px] text-[#A0A0A0] block">
            Distância total percorrida
          </span>
        </div>
      </div>

      {/* 6. Média de Custo por KM */}
      <div className="bg-[#121212] border border-[#2A2A2A] rounded-xl p-4 shadow-lg space-y-2">
        <div className="flex items-center justify-between text-[#A0A0A0]">
          <span className="text-[10px] font-mono uppercase tracking-wider">
            Custo Médio / KM
          </span>
          <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Gauge className="w-4 h-4" />
          </div>
        </div>
        <div>
          <span className="text-xl font-extrabold font-mono text-amber-400 block">
            {formatKmRate(custoMedioPorKm)}
          </span>
          <span className="text-[10px] text-[#A0A0A0] block">
            Custo total por KM percorrido
          </span>
        </div>
      </div>

      {/* 7. Média de Reembolso por KM */}
      <div className="bg-[#121212] border border-[#2A2A2A] rounded-xl p-4 shadow-lg space-y-2">
        <div className="flex items-center justify-between text-[#A0A0A0]">
          <span className="text-[10px] font-mono uppercase tracking-wider">
            Reembolso Médio / KM
          </span>
          <div className="p-1.5 rounded-lg bg-sky-500/10 text-sky-400 border border-sky-500/20">
            <Building2 className="w-4 h-4" />
          </div>
        </div>
        <div>
          <span className="text-xl font-extrabold font-mono text-sky-400 block">
            {formatKmRate(reembolsoMedioPorKm)}
          </span>
          <span className="text-[10px] text-[#A0A0A0] block">
            Taxa média recebida da empresa
          </span>
        </div>
      </div>

      {/* 8. Valor Ideal de Reembolso por KM */}
      <div className="bg-[#121212] border border-[#C9A227]/40 rounded-xl p-4 shadow-lg space-y-2">
        <div className="flex items-center justify-between text-[#A0A0A0]">
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#C9A227] font-bold">
            Valor Ideal / KM
          </span>
          <div className="p-1.5 rounded-lg bg-[#C9A227]/10 text-[#C9A227] border border-[#C9A227]/30">
            <Calculator className="w-4 h-4" />
          </div>
        </div>
        <div>
          <span className="text-xl font-extrabold font-mono text-[#C9A227] block">
            {formatKmRate(valorIdealKmMedio)}
          </span>
          <span className="text-[10px] text-[#A0A0A0] block">
            Taxa p/ equilíbrio financeiro
          </span>
        </div>
      </div>
    </div>
  );
};
