import React, { useState } from 'react';
import { Calendar, TrendingUp, TrendingDown, Wallet, Building2, Compass, Scale } from 'lucide-react';
import { RelatorioFinanceiroAgregado } from '../types';
import {
  formatCurrency,
  formatKm,
  formatDisplayDate
} from '../utils/financialFormatters';

interface MonthlyEvolutionChartProps {
  relatorio: RelatorioFinanceiroAgregado;
}

export const MonthlyEvolutionChart: React.FC<MonthlyEvolutionChartProps> = ({ relatorio }) => {
  const { porMes } = relatorio;

  // Formata o ID YYYY-MM para Nome do Mês/Ano amigável
  const formatMesAnoLabel = (mesAnoStr: string) => {
    if (!mesAnoStr || mesAnoStr === 'Sem Data') return 'Sem Data';
    const parts = mesAnoStr.split('-');
    if (parts.length === 2) {
      const year = parts[0];
      const monthIndex = parseInt(parts[1], 10) - 1;
      const months = [
        'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
        'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
      ];
      if (monthIndex >= 0 && monthIndex < 12) {
        return `${months[monthIndex]}/${year}`;
      }
    }
    return mesAnoStr;
  };

  // Ordenar as chaves de meses em ordem cronológica
  const mesKeys = Object.keys(porMes).sort();

  const [selectedMes, setSelectedMes] = useState<string | null>(
    mesKeys.length > 0 ? mesKeys[mesKeys.length - 1] : null
  );

  if (mesKeys.length === 0) {
    return (
      <div className="bg-[#121212] border border-[#222222] rounded-xl p-6 text-center text-[#A0A0A0] text-xs">
        Nenhum dado mensal disponível no período selecionado.
      </div>
    );
  }

  // Descobrir maior valor de gasto/reembolso para escala dos gráficos de barra
  let maxVal = 1;
  mesKeys.forEach((m) => {
    const item = porMes[m];
    if (item.totalGasto > maxVal) maxVal = item.totalGasto;
    if (item.totalReembolsado > maxVal) maxVal = item.totalReembolsado;
  });

  const activeMesKey = selectedMes && porMes[selectedMes] ? selectedMes : mesKeys[mesKeys.length - 1];
  const activeData = porMes[activeMesKey];

  return (
    <div className="bg-[#121212] border border-[#222222] rounded-xl p-5 shadow-lg space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#222222] pb-3 gap-2">
        <div className="flex items-center space-x-2">
          <div className="p-2 rounded-lg bg-sky-500/10 border border-sky-500/20 text-sky-400">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Evolução Mensal de Deslocamentos</h3>
            <p className="text-[11px] text-[#A0A0A0]">
              Comparativo de Gasto Real, Valor Reembolsado, Saldo e KM por mês
            </p>
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center space-x-4 text-[11px]">
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-3 rounded-sm bg-rose-500 inline-block"></span>
            <span className="text-[#A0A0A0]">Gasto Real</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-3 rounded-sm bg-sky-400 inline-block"></span>
            <span className="text-[#A0A0A0]">Reembolsado</span>
          </div>
        </div>
      </div>

      {/* Visual Bars Chart Area */}
      <div className="space-y-3">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 lg:grid-cols-12 gap-2 pt-4 pb-2 items-end min-h-[180px] bg-[#181818] p-3 rounded-xl border border-[#222222]">
          {mesKeys.map((key) => {
            const item = porMes[key];
            const heightGastoPercent = Math.max(8, Math.min(100, (item.totalGasto / maxVal) * 100));
            const heightReembolsadoPercent = Math.max(8, Math.min(100, (item.totalReembolsado / maxVal) * 100));
            const isSelected = key === activeMesKey;
            const isLucro = item.saldo >= 0;

            return (
              <button
                key={key}
                onClick={() => setSelectedMes(key)}
                className={`flex flex-col items-center justify-end h-full p-2 rounded-lg transition group cursor-pointer ${
                  isSelected
                    ? 'bg-[#222222] border border-[#C9A227]/50 shadow-md'
                    : 'hover:bg-[#202020] border border-transparent'
                }`}
              >
                {/* Saldo Pill */}
                <span
                  className={`text-[9px] font-mono font-bold mb-2 px-1.5 py-0.5 rounded ${
                    isLucro
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                  }`}
                >
                  {isLucro ? '+' : ''}{Math.round(item.saldo)}
                </span>

                {/* Bars side by side */}
                <div className="flex items-end justify-center space-x-1.5 w-full h-[100px] border-b border-[#333333] pb-1">
                  {/* Gasto Bar */}
                  <div
                    style={{ height: `${heightGastoPercent}%` }}
                    className="w-2.5 bg-rose-500 rounded-t-sm transition-all group-hover:bg-rose-400"
                    title={`Gasto Real: ${formatCurrency(item.totalGasto)}`}
                  />
                  {/* Reembolso Bar */}
                  <div
                    style={{ height: `${heightReembolsadoPercent}%` }}
                    className="w-2.5 bg-sky-400 rounded-t-sm transition-all group-hover:bg-sky-300"
                    title={`Reembolsado: ${formatCurrency(item.totalReembolsado)}`}
                  />
                </div>

                {/* Month label */}
                <span className="text-[10px] font-mono mt-2 text-white font-semibold group-hover:text-[#C9A227]">
                  {formatMesAnoLabel(key)}
                </span>
                <span className="text-[9px] font-mono text-[#888888]">
                  {Math.round(item.totalKm)} km
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Month Detail Card */}
      {activeData && (
        <div className="bg-[#181818] border border-[#2A2A2A] rounded-xl p-4 animate-in fade-in duration-200">
          <div className="flex items-center justify-between border-b border-[#2A2A2A] pb-2 mb-3">
            <span className="text-xs font-bold text-[#C9A227] uppercase tracking-wider font-mono">
              Detalhamento de {formatMesAnoLabel(activeMesKey)}
            </span>
            <span className="text-[10px] text-[#A0A0A0] font-mono">
              {formatKm(activeData.totalKm)} percorridos
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            {/* Gasto */}
            <div className="bg-[#121212] p-2.5 rounded-lg border border-[#222]">
              <span className="text-[10px] text-[#A0A0A0] block">Gasto Real do Bolso</span>
              <span className="font-bold font-mono text-rose-400 text-sm block">
                {formatCurrency(activeData.totalGasto)}
              </span>
            </div>

            {/* Reembolsado */}
            <div className="bg-[#121212] p-2.5 rounded-lg border border-[#222]">
              <span className="text-[10px] text-[#A0A0A0] block">Reembolso Empresa</span>
              <span className="font-bold font-mono text-sky-400 text-sm block">
                {formatCurrency(activeData.totalReembolsado)}
              </span>
            </div>

            {/* Saldo */}
            <div className="bg-[#121212] p-2.5 rounded-lg border border-[#222]">
              <span className="text-[10px] text-[#A0A0A0] block">Saldo do Mês</span>
              <span
                className={`font-bold font-mono text-sm block ${
                  activeData.saldo >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {activeData.saldo > 0 ? `+${formatCurrency(activeData.saldo)}` : formatCurrency(activeData.saldo)}
              </span>
            </div>

            {/* Quilometragem */}
            <div className="bg-[#121212] p-2.5 rounded-lg border border-[#222]">
              <span className="text-[10px] text-[#A0A0A0] block">KM Rodados no Mês</span>
              <span className="font-bold font-mono text-white text-sm block">
                {formatKm(activeData.totalKm)}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
