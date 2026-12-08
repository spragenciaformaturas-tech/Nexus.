import React from 'react';
import { DollarSign, Award, Users, Calendar, Clock } from 'lucide-react';
import { Central360Data } from '../types/central360Types';
import { useFinancialPrivacy } from '../../../core/privacy/useFinancialPrivacy';

interface Central360SummaryCardsProps {
  data: Central360Data;
}

export const Central360SummaryCards: React.FC<Central360SummaryCardsProps> = ({ data }) => {
  const { hideFinancialValues, formatValue } = useFinancialPrivacy();

  const formatCurrency = (val: number) => {
    if (hideFinancialValues) return 'R$ ••••••';
    return val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
      
      {/* 1. Valor do Projeto */}
      <div className="bg-[#171717] border border-[#222222] p-4 rounded-xl shadow-lg flex flex-col justify-between relative overflow-hidden group hover:border-[#C9A227]/30 transition-all">
        <div className="flex justify-between items-start mb-2">
          <span className="text-[10px] font-mono font-bold text-[#A0A0A0] uppercase tracking-wider">Valor do Projeto</span>
          <div className="p-1.5 rounded-lg bg-[#0B0B0B] text-emerald-400 border border-[#222222]">
            <DollarSign className="w-4 h-4" />
          </div>
        </div>
        <div>
          <span className="text-lg md:text-xl font-mono font-black text-white tracking-tight">
            {formatCurrency(data.projectValue)}
          </span>
          <span className="block text-[10px] text-[#A0A0A0] mt-1">
            Meta Arrecadação: {formatCurrency(data.metaArrecadacao)}
          </span>
        </div>
      </div>

      {/* 2. Comissão Prevista */}
      <div className="bg-[#171717] border border-[#222222] p-4 rounded-xl shadow-lg flex flex-col justify-between relative overflow-hidden group hover:border-[#C9A227]/30 transition-all">
        <div className="flex justify-between items-start mb-2">
          <span className="text-[10px] font-mono font-bold text-[#A0A0A0] uppercase tracking-wider">Comissão Prevista</span>
          <div className="p-1.5 rounded-lg bg-[#0B0B0B] text-[#C9A227] border border-[#222222]">
            <Award className="w-4 h-4" />
          </div>
        </div>
        <div>
          <span className="text-lg md:text-xl font-mono font-black text-[#C9A227] tracking-tight">
            {formatCurrency(data.expectedCommission)}
          </span>
          <span className="block text-[10px] text-[#A0A0A0] mt-1">
            Taxa: <strong className="text-white">{data.comissao.commissionPercent || 10}%</strong> ({data.comissao.commissionStatus || 'prevista'})
          </span>
        </div>
      </div>

      {/* 3. Adesão */}
      <div className="bg-[#171717] border border-[#222222] p-4 rounded-xl shadow-lg flex flex-col justify-between relative overflow-hidden group hover:border-[#C9A227]/30 transition-all">
        <div className="flex justify-between items-start mb-2">
          <span className="text-[10px] font-mono font-bold text-[#A0A0A0] uppercase tracking-wider">Adesão Atual</span>
          <div className="p-1.5 rounded-lg bg-[#0B0B0B] text-sky-400 border border-[#222222]">
            <Users className="w-4 h-4" />
          </div>
        </div>
        <div>
          <div className="flex items-baseline space-x-1.5">
            <span className="text-lg md:text-xl font-mono font-black text-white tracking-tight">
              {data.adesaoPercent}%
            </span>
            <span className="text-xs text-[#A0A0A0] font-sans">
              ({data.comissao.studentCount || 0} / {data.comissao.totalStudentsExpected || 0})
            </span>
          </div>
          <div className="w-full bg-[#0B0B0B] h-1.5 rounded-full mt-2 overflow-hidden border border-[#222222]">
            <div 
              className="bg-sky-400 h-full rounded-full transition-all duration-500" 
              style={{ width: `${Math.min(100, data.adesaoPercent)}%` }} 
            />
          </div>
        </div>
      </div>

      {/* 4. Próxima Ação */}
      <div className="bg-[#171717] border border-[#222222] p-4 rounded-xl shadow-lg flex flex-col justify-between relative overflow-hidden group hover:border-[#C9A227]/30 transition-all">
        <div className="flex justify-between items-start mb-2">
          <span className="text-[10px] font-mono font-bold text-[#A0A0A0] uppercase tracking-wider">Próxima Ação</span>
          <div className="p-1.5 rounded-lg bg-[#0B0B0B] text-amber-400 border border-[#222222]">
            <Calendar className="w-4 h-4" />
          </div>
        </div>
        <div>
          <span className="text-xs font-semibold text-white line-clamp-2 leading-tight">
            {data.proximaAcao}
          </span>
          <span className="block text-[10px] text-[#A0A0A0] mt-1 font-mono">
            Meta Freq: {data.comissao.contactFrequencyDays || 7} dias
          </span>
        </div>
      </div>

      {/* 5. Último Contato */}
      <div className="bg-[#171717] border border-[#222222] p-4 rounded-xl shadow-lg flex flex-col justify-between relative overflow-hidden group hover:border-[#C9A227]/30 transition-all">
        <div className="flex justify-between items-start mb-2">
          <span className="text-[10px] font-mono font-bold text-[#A0A0A0] uppercase tracking-wider">Último Contato</span>
          <div className="p-1.5 rounded-lg bg-[#0B0B0B] text-purple-400 border border-[#222222]">
            <Clock className="w-4 h-4" />
          </div>
        </div>
        <div>
          <span className="text-sm font-bold text-white block">
            {data.ultimoContato}
          </span>
          <span className={`block text-[10px] font-mono mt-1 ${data.diasSemContato > (data.comissao.contactFrequencyDays || 7) ? 'text-amber-400' : 'text-emerald-400'}`}>
            {data.diasSemContato > (data.comissao.contactFrequencyDays || 7) ? 'Acompanhamento pendente' : 'Dentro do prazo'}
          </span>
        </div>
      </div>

    </div>
  );
};
