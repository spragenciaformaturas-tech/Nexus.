import React from 'react';
import { Fuel, Gauge, Calculator, AlertCircle, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { AnaliseFinanceiraDeslocamento } from '../types';
import {
  formatCurrency,
  formatKm,
  formatKmRate,
  formatPercent,
  calcDefasagemPercentual
} from '../utils/financialFormatters';

interface FuelCalculatorCardProps {
  analise: AnaliseFinanceiraDeslocamento;
}

export const FuelCalculatorCard: React.FC<FuelCalculatorCardProps> = ({ analise }) => {
  const { custoReal, valorKmEmpresaEfetivo, custoRealPorKm, valorIdealKmReembolso, diferencaKm } = analise;

  const defasagemPercent = calcDefasagemPercentual(valorKmEmpresaEfetivo, valorIdealKmReembolso);
  const temDefasagem = diferencaKm > 0.01;

  return (
    <div className="bg-[#121212] border border-[#2A2A2A] rounded-xl p-5 shadow-lg space-y-4">
      <div className="flex items-center justify-between border-b border-[#222222] pb-3">
        <div className="flex items-center space-x-2">
          <Fuel className="w-5 h-5 text-amber-400" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
            Calculadora e Análise Efetiva de Quilometragem e Combustível
          </h3>
        </div>
        <span className="text-[10px] font-mono text-[#A0A0A0] bg-[#181818] px-2 py-0.5 rounded border border-[#333]">
          Análise por KM
        </span>
      </div>

      {/* Grid de Dados Operacionais do Veículo */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
        <div className="bg-[#181818] p-3 rounded-lg border border-[#222222]">
          <span className="text-[10px] font-mono text-[#A0A0A0] uppercase block">KM Rodados</span>
          <span className="text-sm font-bold font-mono text-white block mt-0.5">
            {formatKm(custoReal.distanciaKmTotal)}
          </span>
          <span className="text-[9px] text-[#A0A0A0]">Base + Roteiro</span>
        </div>

        <div className="bg-[#181818] p-3 rounded-lg border border-[#222222]">
          <span className="text-[10px] font-mono text-[#A0A0A0] uppercase block">Consumo Médio</span>
          <span className="text-sm font-bold font-mono text-white block mt-0.5">
            {custoReal.consumoKmL.toFixed(1)} km/L
          </span>
          <span className="text-[9px] text-[#A0A0A0]">Desempenho Veículo</span>
        </div>

        <div className="bg-[#181818] p-3 rounded-lg border border-[#222222]">
          <span className="text-[10px] font-mono text-[#A0A0A0] uppercase block">Preço Combustível</span>
          <span className="text-sm font-bold font-mono text-white block mt-0.5">
            {formatCurrency(custoReal.precoCombustivelLitro)}/L
          </span>
          <span className="text-[9px] text-[#A0A0A0]">Valor de bomba</span>
        </div>

        <div className="bg-[#181818] p-3 rounded-lg border border-[#222222]">
          <span className="text-[10px] font-mono text-[#A0A0A0] uppercase block">Litros Consumidos</span>
          <span className="text-sm font-bold font-mono text-amber-400 block mt-0.5">
            {custoReal.litrosGastos.toFixed(1)} L
          </span>
          <span className="text-[9px] text-[#A0A0A0]">Consumo estimado</span>
        </div>

        <div className="bg-[#181818] p-3 rounded-lg border border-[#222222]">
          <span className="text-[10px] font-mono text-[#A0A0A0] uppercase block">Custo Real Combustível</span>
          <span className="text-sm font-bold font-mono text-amber-400 block mt-0.5">
            {formatCurrency(custoReal.custoCombustivelReal)}
          </span>
          <span className="text-[9px] text-[#A0A0A0]">Gasto em bomba</span>
        </div>
      </div>

      {/* Painel Comparativo de Taxa por KM */}
      <div className="bg-gradient-to-r from-[#181818] to-[#141414] border border-[#C9A227]/30 rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between border-b border-[#222222] pb-2">
          <span className="text-xs font-bold text-white flex items-center gap-1.5">
            <Calculator className="w-4 h-4 text-[#C9A227]" />
            <span>Comparativo de Taxa de Reembolso x Custo Real por KM</span>
          </span>
          <span className="text-[10px] font-mono text-[#C9A227]">NEXUS Rate Engine</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          <div className="bg-[#121212] p-3 rounded-lg border border-[#2A2A2A]">
            <span className="text-[#A0A0A0] block text-[10px] font-mono uppercase">
              Pago pela Empresa por KM
            </span>
            <span className="text-base font-bold font-mono text-sky-400">
              {formatKmRate(valorKmEmpresaEfetivo)}
            </span>
            <span className="text-[9px] text-[#A0A0A0] block">Taxa oficial ressarcida</span>
          </div>

          <div className="bg-[#121212] p-3 rounded-lg border border-[#2A2A2A]">
            <span className="text-[#A0A0A0] block text-[10px] font-mono uppercase">
              Custo Real por KM (Total)
            </span>
            <span className="text-base font-bold font-mono text-amber-400">
              {formatKmRate(custoRealPorKm)}
            </span>
            <span className="text-[9px] text-[#A0A0A0] block">Custo total / KM rodado</span>
          </div>

          <div className="bg-[#121212] p-3 rounded-lg border border-[#C9A227]/40">
            <span className="text-[#C9A227] block text-[10px] font-mono uppercase font-bold">
              Valor Ideal de Reembolso
            </span>
            <span className="text-base font-bold font-mono text-[#C9A227]">
              {formatKmRate(valorIdealKmReembolso)}
            </span>
            <span className="text-[9px] text-[#A0A0A0] block">Valor/KM para empatar</span>
          </div>

          <div className={`p-3 rounded-lg border ${temDefasagem ? 'bg-rose-950/20 border-rose-500/30' : 'bg-emerald-950/20 border-emerald-500/30'}`}>
            <span className="text-[#A0A0A0] block text-[10px] font-mono uppercase">
              {temDefasagem ? 'Defasagem por KM' : 'Superávit por KM'}
            </span>
            <span className={`text-base font-bold font-mono ${temDefasagem ? 'text-rose-400' : 'text-emerald-400'}`}>
              {temDefasagem ? `-${formatKmRate(diferencaKm)}` : `+${formatKmRate(Math.abs(diferencaKm))}`}
            </span>
            <span className="text-[9px] text-[#A0A0A0] block">
              {temDefasagem ? `Defasagem de ${formatPercent(defasagemPercent, false)}` : 'Taxa adequada'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
