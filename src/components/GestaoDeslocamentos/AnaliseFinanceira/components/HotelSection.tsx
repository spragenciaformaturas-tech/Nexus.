import React from 'react';
import { Building2, TrendingUp, TrendingDown, Minus, ShieldAlert } from 'lucide-react';
import { AnaliseFinanceiraDeslocamento } from '../types';
import { formatCurrency } from '../utils/financialFormatters';

interface HotelSectionProps {
  analise: AnaliseFinanceiraDeslocamento;
}

export const HotelSection: React.FC<HotelSectionProps> = ({ analise }) => {
  const { custoReal, reembolsoEmpresa } = analise;

  const hotelGasto = custoReal.custoHotelReal;
  const hotelReembolso = reembolsoEmpresa.reembolsoHotel;
  const saldoHotel = hotelReembolso - hotelGasto;

  return (
    <div className="bg-[#121212] border border-[#2A2A2A] rounded-xl p-5 shadow-lg space-y-4">
      <div className="flex items-center justify-between border-b border-[#222222] pb-3">
        <div className="flex items-center space-x-2">
          <Building2 className="w-5 h-5 text-purple-400" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
            Hospedagem e Hotéis
          </h3>
        </div>

        {/* Badge status */}
        <div className="flex items-center space-x-2">
          {saldoHotel > 0.01 && (
            <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/30 flex items-center gap-1 font-bold">
              <TrendingUp className="w-3.5 h-3.5" /> Sobra: +{formatCurrency(saldoHotel)}
            </span>
          )}
          {saldoHotel < -0.01 && (
            <span className="text-xs font-mono text-rose-400 bg-rose-500/10 px-2.5 py-1 rounded border border-rose-500/30 flex items-center gap-1 font-bold">
              <TrendingDown className="w-3.5 h-3.5" /> Excedente do Bolso: {formatCurrency(saldoHotel)}
            </span>
          )}
          {Math.abs(saldoHotel) <= 0.01 && (
            <span className="text-xs font-mono text-blue-400 bg-blue-500/10 px-2.5 py-1 rounded border border-blue-500/30 flex items-center gap-1 font-bold">
              <Minus className="w-3.5 h-3.5" /> Cobertura Integral (100%)
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono text-xs">
        <div className="bg-[#181818] p-3.5 rounded-lg border border-[#222222] space-y-1">
          <span className="text-[10px] text-[#A0A0A0] uppercase block">Valor Pago Hotel</span>
          <span className="text-base font-bold text-white block">{formatCurrency(hotelGasto)}</span>
          <span className="text-[9px] text-[#A0A0A0]">Comprovante fiscal</span>
        </div>

        <div className="bg-[#181818] p-3.5 rounded-lg border border-[#222222] space-y-1">
          <span className="text-[10px] text-[#A0A0A0] uppercase block">Reembolsado Empresa</span>
          <span className="text-base font-bold text-sky-400 block">{formatCurrency(hotelReembolso)}</span>
          <span className="text-[9px] text-[#A0A0A0]">Teto conforme política</span>
        </div>

        <div className={`p-3.5 rounded-lg border space-y-1 ${saldoHotel < 0 ? 'bg-rose-950/20 border-rose-500/30' : 'bg-[#181818] border-[#222222]'}`}>
          <span className="text-[10px] text-[#A0A0A0] uppercase block">Diferença / Saldo</span>
          <span className={`text-base font-bold block ${saldoHotel >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {saldoHotel > 0 ? `+${formatCurrency(saldoHotel)}` : formatCurrency(saldoHotel)}
          </span>
          <span className="text-[9px] text-[#A0A0A0]">
            {saldoHotel < 0 ? 'Gasto acima do teto permitido' : 'Dentro do limite corporativo'}
          </span>
        </div>
      </div>
    </div>
  );
};
