import React from 'react';
import { Utensils, Coffee, Sun, Moon, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { AnaliseFinanceiraDeslocamento } from '../types';
import { formatCurrency } from '../utils/financialFormatters';

interface MealsSectionProps {
  analise: AnaliseFinanceiraDeslocamento;
}

export const MealsSection: React.FC<MealsSectionProps> = ({ analise }) => {
  const { custoReal, reembolsoEmpresa } = analise;

  const cafeGasto = custoReal.custoAlimentacaoReal.cafe;
  const cafeReembolso = reembolsoEmpresa.reembolsoAlimentacao.cafe;
  const cafeSaldo = cafeReembolso - cafeGasto;

  const almocoGasto = custoReal.custoAlimentacaoReal.almoco;
  const almocoReembolso = reembolsoEmpresa.reembolsoAlimentacao.almoco;
  const almocoSaldo = almocoReembolso - almocoGasto;

  const jantarGasto = custoReal.custoAlimentacaoReal.jantar;
  const jantarReembolso = reembolsoEmpresa.reembolsoAlimentacao.jantar;
  const jantarSaldo = jantarReembolso - jantarGasto;

  const totalGasto = custoReal.custoAlimentacaoReal.total;
  const totalReembolso = reembolsoEmpresa.reembolsoAlimentacao.total;
  const totalSaldo = totalReembolso - totalGasto;

  const renderBadge = (saldo: number) => {
    if (saldo > 0.01) {
      return (
        <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30 flex items-center gap-1">
          <TrendingUp className="w-3 h-3" /> +{formatCurrency(saldo)}
        </span>
      );
    }
    if (saldo < -0.01) {
      return (
        <span className="text-[10px] font-mono text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/30 flex items-center gap-1">
          <TrendingDown className="w-3 h-3" /> {formatCurrency(saldo)}
        </span>
      );
    }
    return (
      <span className="text-[10px] font-mono text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/30 flex items-center gap-1">
        <Minus className="w-3 h-3" /> Empate
      </span>
    );
  };

  const refeicoes = [
    {
      label: 'Café da Manhã',
      icon: Coffee,
      gasto: cafeGasto,
      reembolso: cafeReembolso,
      saldo: cafeSaldo
    },
    {
      label: 'Almoço',
      icon: Sun,
      gasto: almocoGasto,
      reembolso: almocoReembolso,
      saldo: almocoSaldo
    },
    {
      label: 'Jantar',
      icon: Moon,
      gasto: jantarGasto,
      reembolso: jantarReembolso,
      saldo: jantarSaldo
    }
  ];

  return (
    <div className="bg-[#121212] border border-[#2A2A2A] rounded-xl p-5 shadow-lg space-y-4">
      <div className="flex items-center justify-between border-b border-[#222222] pb-3">
        <div className="flex items-center space-x-2">
          <Utensils className="w-5 h-5 text-orange-400" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
            Análise de Alimentação e Refeições
          </h3>
        </div>
        <div className="text-right">
          <span className="text-xs font-mono text-[#A0A0A0]">Total Refeições: </span>
          <span className="text-xs font-mono font-bold text-white">{formatCurrency(totalGasto)}</span>
          <span className="text-xs font-mono text-[#A0A0A0]"> | Reembolso: </span>
          <span className="text-xs font-mono font-bold text-sky-400">{formatCurrency(totalReembolso)}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {refeicoes.map((r, idx) => {
          const IconComponent = r.icon;
          return (
            <div
              key={idx}
              className="bg-[#181818] border border-[#222222] rounded-lg p-4 space-y-3"
            >
              <div className="flex items-center justify-between border-b border-[#222222] pb-2">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <IconComponent className="w-4 h-4 text-orange-400" />
                  <span>{r.label}</span>
                </span>
                {renderBadge(r.saldo)}
              </div>

              <div className="space-y-1.5 text-xs font-mono">
                <div className="flex justify-between text-[#A0A0A0]">
                  <span>Valor Gasto:</span>
                  <span className="text-white font-bold">{formatCurrency(r.gasto)}</span>
                </div>
                <div className="flex justify-between text-[#A0A0A0]">
                  <span>Reembolsado:</span>
                  <span className="text-sky-400 font-bold">{formatCurrency(r.reembolso)}</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-[#2A2A2A] text-xs font-bold">
                  <span className="text-white">Diferença:</span>
                  <span className={r.saldo >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                    {r.saldo > 0 ? `+${formatCurrency(r.saldo)}` : formatCurrency(r.saldo)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
