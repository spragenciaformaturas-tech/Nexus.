import React from 'react';
import { Gauge, AlertTriangle, CheckCircle2, TrendingDown, ArrowRight } from 'lucide-react';
import { RelatorioFinanceiroAgregado } from '../types';
import {
  formatCurrency,
  formatKmRate,
  formatPercent,
  calcDefasagemPercentual
} from '../utils/financialFormatters';

interface KmAnalysisPanelProps {
  relatorio: RelatorioFinanceiroAgregado;
}

export const KmAnalysisPanel: React.FC<KmAnalysisPanelProps> = ({ relatorio }) => {
  const {
    custoMedioPorKm,
    reembolsoMedioPorKm,
    valorIdealKmMedio,
    argumentacaoGerencial
  } = relatorio;

  const diferencaKm = valorIdealKmMedio - reembolsoMedioPorKm;
  const defasagemPercentual = argumentacaoGerencial.defasagemKmPercentual;
  const temDefasagem = diferencaKm > 0.001;

  return (
    <div className="bg-[#121212] border border-[#222222] rounded-xl p-5 shadow-lg space-y-4">
      <div className="flex items-center justify-between border-b border-[#222222] pb-3">
        <div className="flex items-center space-x-2">
          <div className="p-2 rounded-lg bg-[#C9A227]/10 border border-[#C9A227]/20 text-[#C9A227]">
            <Gauge className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Análise do Custo por Quilômetro (KM)</h3>
            <p className="text-[11px] text-[#A0A0A0]">
              Comparativo entre a taxa repassada pela empresa e o custo real de rodagem
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {temDefasagem ? (
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-500/10 text-rose-400 border border-rose-500/30">
              <AlertTriangle className="w-3 h-3 mr-1" /> Defasagem de {formatPercent(defasagemPercentual, false)}
            </span>
          ) : (
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              <CheckCircle2 className="w-3 h-3 mr-1" /> Taxa Adequada
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* 1. Valor Pago por KM */}
        <div className="bg-[#181818] border border-[#2A2A2A] rounded-lg p-3.5 space-y-1">
          <span className="text-[10px] text-[#A0A0A0] uppercase tracking-wider font-mono block">
            Valor Pago p/ KM
          </span>
          <span className="text-lg font-bold font-mono text-sky-400 block">
            {formatKmRate(reembolsoMedioPorKm)}
          </span>
          <span className="text-[10px] text-[#A0A0A0] block">
            Empresa / Política
          </span>
        </div>

        {/* 2. Custo Real Médio por KM */}
        <div className="bg-[#181818] border border-[#2A2A2A] rounded-lg p-3.5 space-y-1">
          <span className="text-[10px] text-[#A0A0A0] uppercase tracking-wider font-mono block">
            Custo Real Médio / KM
          </span>
          <span className="text-lg font-bold font-mono text-amber-400 block">
            {formatKmRate(custoMedioPorKm)}
          </span>
          <span className="text-[10px] text-[#A0A0A0] block">
            Gasto efetivo total / KM
          </span>
        </div>

        {/* 3. Valor Ideal p/ KM */}
        <div className="bg-[#181818] border border-[#C9A227]/30 rounded-lg p-3.5 space-y-1">
          <span className="text-[10px] text-[#C9A227] uppercase tracking-wider font-mono font-bold block">
            Valor Ideal p/ KM
          </span>
          <span className="text-lg font-bold font-mono text-[#C9A227] block">
            {formatKmRate(valorIdealKmMedio)}
          </span>
          <span className="text-[10px] text-[#A0A0A0] block">
            Necessário p/ empate (0x0)
          </span>
        </div>

        {/* 4. Diferença / Defasagem */}
        <div
          className={`border rounded-lg p-3.5 space-y-1 ${
            temDefasagem
              ? 'bg-rose-950/20 border-rose-500/30'
              : 'bg-emerald-950/20 border-emerald-500/30'
          }`}
        >
          <span className="text-[10px] text-[#A0A0A0] uppercase tracking-wider font-mono block">
            Diferença p/ KM
          </span>
          <span
            className={`text-lg font-bold font-mono block ${
              temDefasagem ? 'text-rose-400' : 'text-emerald-400'
            }`}
          >
            {temDefasagem ? `-${formatKmRate(diferencaKm)}` : `+${formatKmRate(Math.abs(diferencaKm))}`}
          </span>
          <span className="text-[10px] text-[#A0A0A0] block">
            {temDefasagem ? 'Defasagem no ressarcimento' : 'Margem positiva p/ KM'}
          </span>
        </div>
      </div>

      {/* Resumo Automático */}
      <div className="bg-[#181818] border border-[#2A2A2A] rounded-lg p-4 flex items-start space-x-3">
        <ArrowRight className="w-5 h-5 text-[#C9A227] shrink-0 mt-0.5" />
        <div className="text-xs text-white leading-relaxed">
          <span className="font-semibold text-[#C9A227] block mb-1 uppercase tracking-wider text-[10px]">
            Resumo do Diagnosticador de KM
          </span>
          Hoje a empresa paga <strong className="text-sky-400 font-mono">{formatKmRate(reembolsoMedioPorKm)}</strong>.
          Seu custo médio real é <strong className="text-amber-400 font-mono">{formatKmRate(custoMedioPorKm)}</strong>.
          {temDefasagem ? (
            <>
              {' '}Existe uma defasagem de{' '}
              <strong className="text-rose-400 font-mono">{formatPercent(defasagemPercentual, false)}</strong>{' '}
              entre o reembolso pago e o custo ideal de <strong className="text-[#C9A227] font-mono">{formatKmRate(valorIdealKmMedio)}</strong> por quilômetro rodado.
            </>
          ) : (
            <>
              {' '}A taxa atual atende satisfatoriamente o custo médio real por quilômetro percorrido, cobrindo as despesas sem defasagem.
            </>
          )}
        </div>
      </div>
    </div>
  );
};
