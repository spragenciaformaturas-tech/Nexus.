import React from 'react';
import { DollarSign, TrendingUp, TrendingDown, Minus, ShieldCheck, AlertTriangle } from 'lucide-react';
import { AnaliseFinanceiraDeslocamento } from '../types';
import { formatCurrency, formatPercent } from '../utils/financialFormatters';

interface FinancialSummaryCardProps {
  analise: AnaliseFinanceiraDeslocamento;
}

export const FinancialSummaryCard: React.FC<FinancialSummaryCardProps> = ({ analise }) => {
  const {
    custoReal,
    reembolsoEmpresa,
    saldoFinanceiro,
    resultado,
    percentualResultado
  } = analise;

  const isLucro = resultado === 'lucro';
  const isPrejuizo = resultado === 'prejuizo';

  return (
    <div className="bg-[#121212] border border-[#2A2A2A] rounded-xl p-5 shadow-lg space-y-4">
      <div className="flex items-center justify-between border-b border-[#222222] pb-3">
        <div className="flex items-center space-x-2">
          <DollarSign className="w-5 h-5 text-[#C9A227]" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
            Resumo do Saldo da Viagem
          </h3>
        </div>

        {/* Status Badge */}
        <div
          className={`px-3 py-1 rounded-full text-xs font-bold font-mono flex items-center space-x-1.5 border ${
            isLucro
              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
              : isPrejuizo
              ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
              : 'bg-blue-500/10 text-blue-400 border-blue-500/30'
          }`}
        >
          {isLucro && <TrendingUp className="w-3.5 h-3.5" />}
          {isPrejuizo && <TrendingDown className="w-3.5 h-3.5" />}
          {!isLucro && !isPrejuizo && <Minus className="w-3.5 h-3.5" />}
          <span>
            {isLucro
              ? 'Lucro Operacional'
              : isPrejuizo
              ? 'Prejuízo (Do Bolso)'
              : 'Ponto de Equilíbrio'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        {/* Total Gasto */}
        <div className="bg-[#181818] p-3.5 rounded-lg border border-[#222222] space-y-1">
          <span className="text-[10px] font-mono text-[#A0A0A0] uppercase block">
            Total Gasto Real
          </span>
          <span className="text-base font-bold font-mono text-white">
            {formatCurrency(custoReal.custoTotalReal)}
          </span>
          <span className="text-[10px] text-[#A0A0A0] block">
            Custo efetivo de estrada
          </span>
        </div>

        {/* Total Reembolsado */}
        <div className="bg-[#181818] p-3.5 rounded-lg border border-[#222222] space-y-1">
          <span className="text-[10px] font-mono text-[#A0A0A0] uppercase block">
            Total Reembolsado Empresa
          </span>
          <span className="text-base font-bold font-mono text-sky-400">
            {formatCurrency(reembolsoEmpresa.reembolsoTotal)}
          </span>
          <span className="text-[10px] text-[#A0A0A0] block">
            Conforme política vigente
          </span>
        </div>

        {/* Saldo Final */}
        <div
          className={`p-3.5 rounded-lg border space-y-1 ${
            isLucro
              ? 'bg-emerald-950/20 border-emerald-500/30'
              : isPrejuizo
              ? 'bg-rose-950/20 border-rose-500/30'
              : 'bg-[#181818] border-[#222222]'
          }`}
        >
          <span className="text-[10px] font-mono text-[#A0A0A0] uppercase block">
            Saldo Financeiro Final
          </span>
          <span
            className={`text-lg font-bold font-mono ${
              isLucro
                ? 'text-emerald-400'
                : isPrejuizo
                ? 'text-rose-400'
                : 'text-blue-400'
            }`}
          >
            {saldoFinanceiro > 0 ? `+${formatCurrency(saldoFinanceiro)}` : formatCurrency(saldoFinanceiro)}
          </span>
          <span className="text-[10px] text-[#A0A0A0] block">
            {isPrejuizo ? 'Valor que saiu do seu bolso' : 'Sobra operacional no seu bolso'}
          </span>
        </div>

        {/* Percentual do Resultado */}
        <div className="bg-[#181818] p-3.5 rounded-lg border border-[#222222] space-y-1">
          <span className="text-[10px] font-mono text-[#A0A0A0] uppercase block">
            Margem % do Resultado
          </span>
          <span
            className={`text-base font-bold font-mono ${
              isLucro
                ? 'text-emerald-400'
                : isPrejuizo
                ? 'text-rose-400'
                : 'text-blue-400'
            }`}
          >
            {formatPercent(percentualResultado)}
          </span>
          <span className="text-[10px] text-[#A0A0A0] block">
            Relação Saldo / Custo Real
          </span>
        </div>
      </div>

      {/* Alerta explicativo de prejuízo */}
      {isPrejuizo && (
        <div className="bg-rose-500/10 border border-rose-500/30 rounded-lg p-3 text-xs text-rose-300 flex items-start space-x-2">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <p>
            <strong>Atenção:</strong> Esta viagem resultou em um prejuízo acumulado de{' '}
            <strong className="text-rose-200 font-mono">{formatCurrency(Math.abs(saldoFinanceiro))}</strong> que saiu diretamente do seu bolso. Verifique a defasagem no reembolso de quilometragem e diárias.
          </p>
        </div>
      )}
    </div>
  );
};
