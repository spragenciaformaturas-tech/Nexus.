import React from 'react';
import { Utensils, Coffee, Sun, Moon, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { RelatorioFinanceiroAgregado, AnaliseFinanceiraDeslocamento } from '../types';
import { formatCurrency, formatPercent } from '../utils/financialFormatters';

interface MealsAnalysisProps {
  relatorio: RelatorioFinanceiroAgregado;
  analises: AnaliseFinanceiraDeslocamento[];
}

export const MealsAnalysis: React.FC<MealsAnalysisProps> = ({ relatorio, analises }) => {
  const totalViagens = analises.length || 1;

  // Totais por categoria de refeição
  let totalCafeGasto = 0;
  let totalCafeReembolsado = 0;

  let totalAlmocoGasto = 0;
  let totalAlmocoReembolsado = 0;

  let totalJantarGasto = 0;
  let totalJantarReembolsado = 0;

  analises.forEach((a) => {
    totalCafeGasto += a.custoReal.custoAlimentacaoReal.cafe || 0;
    totalCafeReembolsado += a.reembolsoEmpresa.reembolsoAlimentacao.cafe || 0;

    totalAlmocoGasto += a.custoReal.custoAlimentacaoReal.almoco || 0;
    totalAlmocoReembolsado += a.reembolsoEmpresa.reembolsoAlimentacao.almoco || 0;

    totalJantarGasto += a.custoReal.custoAlimentacaoReal.jantar || 0;
    totalJantarReembolsado += a.reembolsoEmpresa.reembolsoAlimentacao.jantar || 0;
  });

  const totalAlimentacaoGasto = totalCafeGasto + totalAlmocoGasto + totalJantarGasto;
  const totalAlimentacaoReembolsado = totalCafeReembolsado + totalAlmocoReembolsado + totalJantarReembolsado;
  const saldoAlimentacao = totalAlimentacaoReembolsado - totalAlimentacaoGasto;

  const mealtypes = [
    {
      id: 'cafe',
      label: 'Café da Manhã',
      icon: Coffee,
      color: 'text-amber-400',
      bgColor: 'bg-amber-500/10',
      borderColor: 'border-amber-500/20',
      gasto: totalCafeGasto,
      reembolsado: totalCafeReembolsado,
      saldo: totalCafeReembolsado - totalCafeGasto
    },
    {
      id: 'almoco',
      label: 'Almoço',
      icon: Sun,
      color: 'text-orange-400',
      bgColor: 'bg-orange-500/10',
      borderColor: 'border-orange-500/20',
      gasto: totalAlmocoGasto,
      reembolsado: totalAlmocoReembolsado,
      saldo: totalAlmocoReembolsado - totalAlmocoGasto
    },
    {
      id: 'jantar',
      label: 'Jantar',
      icon: Moon,
      color: 'text-indigo-400',
      bgColor: 'bg-indigo-500/10',
      borderColor: 'border-indigo-500/20',
      gasto: totalJantarGasto,
      reembolsado: totalJantarReembolsado,
      saldo: totalJantarReembolsado - totalJantarGasto
    }
  ];

  return (
    <div className="bg-[#121212] border border-[#222222] rounded-xl p-5 shadow-lg space-y-4">
      <div className="flex items-center justify-between border-b border-[#222222] pb-3">
        <div className="flex items-center space-x-2">
          <div className="p-2 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400">
            <Utensils className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Análise Discriminada de Alimentação
            </h3>
            <p className="text-[11px] text-[#A0A0A0]">
              Detalhamento por Café da Manhã, Almoço e Jantar com médias e defasagem
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 font-mono text-xs">
          <span className="text-[#A0A0A0]">Gasto Total Alimentação:</span>
          <span className="font-bold text-rose-400">{formatCurrency(totalAlimentacaoGasto)}</span>
          <span className="text-[#888888]">|</span>
          <span className="text-[#A0A0A0]">Reembolsado:</span>
          <span className="font-bold text-sky-400">{formatCurrency(totalAlimentacaoReembolsado)}</span>
          <span className="text-[#888888]">|</span>
          <span
            className={`font-bold px-2 py-0.5 rounded text-[11px] ${
              saldoAlimentacao < 0
                ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
            }`}
          >
            Saldo: {saldoAlimentacao > 0 ? `+${formatCurrency(saldoAlimentacao)}` : formatCurrency(saldoAlimentacao)}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {mealtypes.map((meal) => {
          const Icon = meal.icon;
          const mediaGasta = meal.gasto / totalViagens;
          const mediaRecebida = meal.reembolsado / totalViagens;
          const defasagemItem = meal.gasto > 0 ? ((meal.gasto - meal.reembolsado) / meal.gasto) * 100 : 0;
          const temDefasagem = meal.saldo < -0.01;

          return (
            <div
              key={meal.id}
              className="bg-[#181818] border border-[#2A2A2A] rounded-xl p-4 space-y-3 hover:border-[#333333] transition"
            >
              <div className="flex items-center justify-between border-b border-[#222222] pb-2">
                <div className="flex items-center space-x-2">
                  <div className={`p-1.5 rounded-lg ${meal.bgColor} ${meal.borderColor} ${meal.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-bold text-white">{meal.label}</span>
                </div>
                {temDefasagem ? (
                  <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20">
                    Defasagem {formatPercent(defasagemItem, false)}
                  </span>
                ) : (
                  <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    100% Coberto
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="bg-[#121212] p-2 rounded-lg border border-[#222]">
                  <span className="text-[10px] text-[#A0A0A0] block">Média Gasta / Viagem</span>
                  <span className="font-bold text-amber-400 block">{formatCurrency(mediaGasta)}</span>
                </div>
                <div className="bg-[#121212] p-2 rounded-lg border border-[#222]">
                  <span className="text-[10px] text-[#A0A0A0] block">Média Reembolsada</span>
                  <span className="font-bold text-sky-400 block">{formatCurrency(mediaRecebida)}</span>
                </div>
              </div>

              <div className="pt-1 flex items-center justify-between text-xs font-mono border-t border-[#222222]">
                <span className="text-[11px] text-[#A0A0A0]">Acumulado no Período:</span>
                <span
                  className={`font-bold ${
                    meal.saldo < 0 ? 'text-rose-400' : 'text-emerald-400'
                  }`}
                >
                  {meal.saldo > 0 ? `+${formatCurrency(meal.saldo)}` : formatCurrency(meal.saldo)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
