import React from 'react';
import { Layers, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { AnaliseFinanceiraDeslocamento } from '../types';
import { formatCurrency } from '../utils/financialFormatters';

interface PedagioSectionProps {
  analise: AnaliseFinanceiraDeslocamento;
}

export const PedagioSection: React.FC<PedagioSectionProps> = ({ analise }) => {
  const { custoReal, reembolsoEmpresa } = analise;

  const pedagioGasto = custoReal.custoPedagioReal;
  const pedagioReembolso = reembolsoEmpresa.reembolsoPedagio;
  const saldoPedagio = pedagioReembolso - pedagioGasto;

  return (
    <div className="bg-[#121212] border border-[#2A2A2A] rounded-xl p-5 shadow-lg space-y-4">
      <div className="flex items-center justify-between border-b border-[#222222] pb-3">
        <div className="flex items-center space-x-2">
          <Layers className="w-5 h-5 text-indigo-400" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
            Pedágios e Tarificações de Rodovia
          </h3>
        </div>

        {/* Badge status */}
        <div className="flex items-center space-x-2">
          {saldoPedagio > 0.01 && (
            <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/30 flex items-center gap-1 font-bold">
              <TrendingUp className="w-3.5 h-3.5" /> Sobra: +{formatCurrency(saldoPedagio)}
            </span>
          )}
          {saldoPedagio < -0.01 && (
            <span className="text-xs font-mono text-rose-400 bg-rose-500/10 px-2.5 py-1 rounded border border-rose-500/30 flex items-center gap-1 font-bold">
              <TrendingDown className="w-3.5 h-3.5" /> Não Ressarcido: {formatCurrency(saldoPedagio)}
            </span>
          )}
          {Math.abs(saldoPedagio) <= 0.01 && (
            <span className="text-xs font-mono text-blue-400 bg-blue-500/10 px-2.5 py-1 rounded border border-blue-500/30 flex items-center gap-1 font-bold">
              <Minus className="w-3.5 h-3.5" /> Reembolso Integral (100%)
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono text-xs">
        <div className="bg-[#181818] p-3.5 rounded-lg border border-[#222222] space-y-1">
          <span className="text-[10px] text-[#A0A0A0] uppercase block">Pedágio Pago na Praça</span>
          <span className="text-base font-bold text-white block">{formatCurrency(pedagioGasto)}</span>
          <span className="text-[9px] text-[#A0A0A0]">Tarifas e praças da rota</span>
        </div>

        <div className="bg-[#181818] p-3.5 rounded-lg border border-[#222222] space-y-1">
          <span className="text-[10px] text-[#A0A0A0] uppercase block">Reembolsado Empresa</span>
          <span className="text-base font-bold text-sky-400 block">{formatCurrency(pedagioReembolso)}</span>
          <span className="text-[9px] text-[#A0A0A0]">Conforme comprovantes</span>
        </div>

        <div className={`p-3.5 rounded-lg border space-y-1 ${saldoPedagio < 0 ? 'bg-rose-950/20 border-rose-500/30' : 'bg-[#181818] border-[#222222]'}`}>
          <span className="text-[10px] text-[#A0A0A0] uppercase block">Diferença / Saldo</span>
          <span className={`text-base font-bold block ${saldoPedagio >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {saldoPedagio > 0 ? `+${formatCurrency(saldoPedagio)}` : formatCurrency(saldoPedagio)}
          </span>
          <span className="text-[9px] text-[#A0A0A0]">
            {saldoPedagio < 0 ? 'Valor pendente de ressarcimento' : 'Tarifa totalmente coberta'}
          </span>
        </div>
      </div>
    </div>
  );
};
