import React from 'react';
import { ShieldAlert, TrendingDown, DollarSign, Calculator, AlertOctagon } from 'lucide-react';
import { RelatorioFinanceiroAgregado, AnaliseFinanceiraDeslocamento } from '../types';
import { formatCurrency, formatPercent, formatKmRate } from '../utils/financialFormatters';

interface NegotiationMetricsProps {
  relatorio: RelatorioFinanceiroAgregado;
  analises: AnaliseFinanceiraDeslocamento[];
}

export const NegotiationMetrics: React.FC<NegotiationMetricsProps> = ({ relatorio, analises }) => {
  const {
    saldoAcumulado,
    saidaDoBolso,
    custoMedioPorKm,
    reembolsoMedioPorKm,
    valorIdealKmMedio,
    argumentacaoGerencial
  } = relatorio;

  // 1. Defasagem Alimentação
  let gastoAlim = 0;
  let recAlim = 0;
  // 2. Defasagem Hotel
  let gastoHotel = 0;
  let recHotel = 0;
  // 3. Defasagem Pedágio
  let gastoPedagio = 0;
  let recPedagio = 0;

  analises.forEach((a) => {
    gastoAlim += a.custoReal.custoAlimentacaoReal.total;
    recAlim += a.reembolsoEmpresa.reembolsoAlimentacao.total;

    gastoHotel += a.custoReal.custoHotelReal;
    recHotel += a.reembolsoEmpresa.reembolsoHotel;

    gastoPedagio += a.custoReal.custoPedagioReal;
    recPedagio += a.reembolsoEmpresa.reembolsoPedagio;
  });

  const defasagemAlimentacao = gastoAlim - recAlim;
  const defasagemHotel = gastoHotel - recHotel;
  const defasagemPedagio = gastoPedagio - recPedagio;

  const periodoMeses = Math.max(1, argumentacaoGerencial.periodoMeses || 12);
  const prejuizoMensalMedio = saldoAcumulado < 0 ? saidaDoBolso / periodoMeses : 0;
  const prejuizoAnualProjetado = prejuizoMensalMedio * 12;

  const defasagemKmPercentual = argumentacaoGerencial.defasagemKmPercentual;

  return (
    <div className="bg-[#121212] border border-[#C9A227]/30 rounded-xl p-5 shadow-lg space-y-4">
      <div className="flex items-center justify-between border-b border-[#222222] pb-3">
        <div className="flex items-center space-x-2">
          <div className="p-2 rounded-lg bg-[#C9A227]/10 border border-[#C9A227]/30 text-[#C9A227]">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Painel de Indicadores de Negociação
            </h3>
            <p className="text-[11px] text-[#A0A0A0]">
              Compilação de defasagens e projeções para embasamento de reajuste de reembolso
            </p>
          </div>
        </div>

        <span className="text-[10px] font-mono px-2.5 py-1 rounded bg-rose-500/10 border border-rose-500/30 text-rose-400 font-bold">
          Dossiê de Reivindicação
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        {/* 1. Defasagem KM */}
        <div className="bg-[#181818] border border-[#2A2A2A] rounded-lg p-3 space-y-1">
          <span className="text-[10px] text-[#A0A0A0] uppercase tracking-wider font-mono block">
            Defasagem no KM
          </span>
          <span className="text-base font-extrabold font-mono text-rose-400 block">
            {formatPercent(defasagemKmPercentual, false)}
          </span>
          <span className="text-[10px] text-[#888888] block">
            Ideal: {formatKmRate(valorIdealKmMedio)}
          </span>
        </div>

        {/* 2. Defasagem Alimentação */}
        <div className="bg-[#181818] border border-[#2A2A2A] rounded-lg p-3 space-y-1">
          <span className="text-[10px] text-[#A0A0A0] uppercase tracking-wider font-mono block">
            Defasagem Alimentação
          </span>
          <span className="text-base font-extrabold font-mono text-amber-400 block">
            {defasagemAlimentacao > 0 ? `-${formatCurrency(defasagemAlimentacao)}` : formatCurrency(defasagemAlimentacao)}
          </span>
          <span className="text-[10px] text-[#888888] block">
            Excesso despendido
          </span>
        </div>

        {/* 3. Defasagem Hospedagem */}
        <div className="bg-[#181818] border border-[#2A2A2A] rounded-lg p-3 space-y-1">
          <span className="text-[10px] text-[#A0A0A0] uppercase tracking-wider font-mono block">
            Defasagem Hospedagem
          </span>
          <span className="text-base font-extrabold font-mono text-indigo-400 block">
            {defasagemHotel > 0 ? `-${formatCurrency(defasagemHotel)}` : formatCurrency(defasagemHotel)}
          </span>
          <span className="text-[10px] text-[#888888] block">
            Acima do teto corporativo
          </span>
        </div>

        {/* 4. Defasagem Pedágio */}
        <div className="bg-[#181818] border border-[#2A2A2A] rounded-lg p-3 space-y-1">
          <span className="text-[10px] text-[#A0A0A0] uppercase tracking-wider font-mono block">
            Defasagem Pedágio
          </span>
          <span className="text-base font-extrabold font-mono text-sky-400 block">
            {defasagemPedagio > 0 ? `-${formatCurrency(defasagemPedagio)}` : formatCurrency(defasagemPedagio)}
          </span>
          <span className="text-[10px] text-[#888888] block">
            Praças não ressarcidas
          </span>
        </div>

        {/* 5. Prejuízo Mensal Médio */}
        <div className="bg-[#181818] border border-rose-500/30 rounded-lg p-3 space-y-1">
          <span className="text-[10px] text-rose-400 uppercase tracking-wider font-mono font-bold block">
            Prejuízo Mensal Médio
          </span>
          <span className="text-base font-extrabold font-mono text-rose-400 block">
            -{formatCurrency(prejuizoMensalMedio)}
          </span>
          <span className="text-[10px] text-[#888888] block">
            Custo médio mensal do bolso
          </span>
        </div>

        {/* 6. Prejuízo Anual Projetado */}
        <div className="bg-rose-950/20 border border-rose-500/50 rounded-lg p-3 space-y-1">
          <span className="text-[10px] text-rose-300 uppercase tracking-wider font-mono font-bold block">
            Prejuízo Anual Projetado
          </span>
          <span className="text-base font-extrabold font-mono text-rose-400 block">
            -{formatCurrency(prejuizoAnualProjetado)}
          </span>
          <span className="text-[10px] text-rose-300/80 block">
            Projeção em 12 meses
          </span>
        </div>
      </div>
    </div>
  );
};
