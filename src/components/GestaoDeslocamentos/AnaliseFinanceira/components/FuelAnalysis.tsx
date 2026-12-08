import React from 'react';
import { Fuel, Gauge, Calculator, AlertTriangle, ArrowRight, Compass } from 'lucide-react';
import { RelatorioFinanceiroAgregado, AnaliseFinanceiraDeslocamento } from '../types';
import {
  formatCurrency,
  formatKm,
  formatKmRate,
  formatPercent
} from '../utils/financialFormatters';

interface FuelAnalysisProps {
  relatorio: RelatorioFinanceiroAgregado;
  analises: AnaliseFinanceiraDeslocamento[];
}

export const FuelAnalysis: React.FC<FuelAnalysisProps> = ({ relatorio, analises }) => {
  const {
    totalKmRodados,
    custoMedioPorKm,
    reembolsoMedioPorKm,
    valorIdealKmMedio,
    argumentacaoGerencial
  } = relatorio;

  // Consumo médio ponderado e litros totais consumidos
  let totalLitrosConsumidos = 0;
  let totalCombustivelGasto = 0;
  let somaConsumo = 0;

  analises.forEach((a) => {
    totalLitrosConsumidos += a.custoReal.litrosGastos || 0;
    totalCombustivelGasto += a.custoReal.custoCombustivelReal || 0;
    somaConsumo += a.custoReal.consumoKmL || 0;
  });

  const consumoMedioKmL = analises.length > 0 ? somaConsumo / analises.length : 10;
  const diferencaKm = valorIdealKmMedio - reembolsoMedioPorKm;
  const defasagemKmPercentual = argumentacaoGerencial.defasagemKmPercentual;
  const diferencaAcumuladaCombustivel = relatorio.totalReembolsado - totalCombustivelGasto;

  return (
    <div className="bg-[#121212] border border-[#222222] rounded-xl p-5 shadow-lg space-y-4">
      <div className="flex items-center justify-between border-b border-[#222222] pb-3">
        <div className="flex items-center space-x-2">
          <div className="p-2 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
            <Fuel className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Análise de Quilometragem e Combustível
            </h3>
            <p className="text-[11px] text-[#A0A0A0]">
              Consumo térmico, eficiência do veículo, litros gastos e auditoria do valor p/ KM
            </p>
          </div>
        </div>

        <span className="text-[10px] font-mono px-2.5 py-1 rounded bg-[#181818] border border-[#222222] text-indigo-300 font-bold">
          {formatKm(totalKmRodados)} percorrido
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        {/* 1. Consumo Médio */}
        <div className="bg-[#181818] border border-[#2A2A2A] rounded-lg p-3 space-y-1">
          <span className="text-[10px] text-[#A0A0A0] uppercase tracking-wider font-mono block">
            Consumo Médio Veículo
          </span>
          <span className="text-lg font-extrabold font-mono text-white block">
            {consumoMedioKmL.toFixed(1)} km/l
          </span>
          <span className="text-[10px] text-[#888888] block">Média de eficiência</span>
        </div>

        {/* 2. Litros Consumidos */}
        <div className="bg-[#181818] border border-[#2A2A2A] rounded-lg p-3 space-y-1">
          <span className="text-[10px] text-[#A0A0A0] uppercase tracking-wider font-mono block">
            Litros Consumidos
          </span>
          <span className="text-lg font-extrabold font-mono text-amber-400 block">
            {totalLitrosConsumidos.toFixed(1)} L
          </span>
          <span className="text-[10px] text-[#888888] block">Volume total queimado</span>
        </div>

        {/* 3. Valor Total Gasto Combustível */}
        <div className="bg-[#181818] border border-[#2A2A2A] rounded-lg p-3 space-y-1">
          <span className="text-[10px] text-[#A0A0A0] uppercase tracking-wider font-mono block">
            Custo Combustível
          </span>
          <span className="text-lg font-extrabold font-mono text-rose-400 block">
            {formatCurrency(totalCombustivelGasto)}
          </span>
          <span className="text-[10px] text-[#888888] block">Gasto direto na bomba</span>
        </div>

        {/* 4. Valor Recebido por KM */}
        <div className="bg-[#181818] border border-[#2A2A2A] rounded-lg p-3 space-y-1">
          <span className="text-[10px] text-[#A0A0A0] uppercase tracking-wider font-mono block">
            Recebido / KM
          </span>
          <span className="text-lg font-extrabold font-mono text-sky-400 block">
            {formatKmRate(reembolsoMedioPorKm)}
          </span>
          <span className="text-[10px] text-[#888888] block">Taxa ressarcida</span>
        </div>

        {/* 5. Valor Ideal por KM */}
        <div className="bg-[#181818] border border-[#C9A227]/40 rounded-lg p-3 space-y-1">
          <span className="text-[10px] text-[#C9A227] uppercase tracking-wider font-mono font-bold block">
            Valor Ideal / KM
          </span>
          <span className="text-lg font-extrabold font-mono text-[#C9A227] block">
            {formatKmRate(valorIdealKmMedio)}
          </span>
          <span className="text-[10px] text-[#888888] block">Necessário p/ 0x0</span>
        </div>

        {/* 6. Diferença Acumulada */}
        <div
          className={`border rounded-lg p-3 space-y-1 ${
            diferencaKm > 0.001
              ? 'bg-rose-950/20 border-rose-500/30'
              : 'bg-emerald-950/20 border-emerald-500/30'
          }`}
        >
          <span className="text-[10px] text-[#A0A0A0] uppercase tracking-wider font-mono block">
            Diferença p/ KM
          </span>
          <span
            className={`text-lg font-extrabold font-mono block ${
              diferencaKm > 0.001 ? 'text-rose-400' : 'text-emerald-400'
            }`}
          >
            {diferencaKm > 0.001 ? `-${formatKmRate(diferencaKm)}` : `+${formatKmRate(Math.abs(diferencaKm))}`}
          </span>
          <span className="text-[10px] text-[#888888] block">
            Defasagem: {formatPercent(defasagemKmPercentual, false)}
          </span>
        </div>
      </div>
    </div>
  );
};
