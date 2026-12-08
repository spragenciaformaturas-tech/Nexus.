import React from 'react';
import { Award, MapPin, GraduationCap, Building2 } from 'lucide-react';
import { RankingTab, RankingItem } from '../types/types';

interface RankingsComerciaisProps {
  rankingTab: RankingTab;
  setRankingTab: (tab: RankingTab) => void;
  rankings: {
    byCity: RankingItem[];
    byCourse: RankingItem[];
    byUni: RankingItem[];
  };
  renderMoney: (val: number, decimals?: number) => string;
}

export const RankingsComerciais: React.FC<RankingsComerciaisProps> = ({
  rankingTab,
  setRankingTab,
  rankings,
  renderMoney,
}) => {
  const list = rankingTab === 'cidade' 
    ? rankings.byCity 
    : rankingTab === 'curso' 
    ? rankings.byCourse 
    : rankings.byUni;

  const topValue = list[0]?.totalValue || 1;

  return (
    <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl p-6 shadow-xl space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-[#2A2A2A]">
        <div>
          <h3 className="text-sm font-bold text-white uppercase font-sans tracking-wide flex items-center">
            <Award className="w-4 h-4 mr-2 text-[#C9A227]" /> Rankings de Desempenho Comercial
          </h3>
          <p className="text-xs text-[#7A7A7A] mt-0.5">Mapeamento de liquidez e volume financeiro por praça, curso e instituição ensino.</p>
        </div>

        {/* TAB SELECTOR */}
        <div className="flex bg-[#0B0B0B] p-1 rounded-xl border border-[#2A2A2A]">
          <button
            onClick={() => setRankingTab('cidade')}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer flex items-center ${
              rankingTab === 'cidade' 
                ? 'bg-[#C9A227] text-black shadow-md' 
                : 'text-[#7A7A7A] hover:text-white'
            }`}
          >
            <MapPin className="w-3.5 h-3.5 mr-1" /> Por Cidade
          </button>
          <button
            onClick={() => setRankingTab('curso')}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer flex items-center ${
              rankingTab === 'curso' 
                ? 'bg-[#C9A227] text-black shadow-md' 
                : 'text-[#7A7A7A] hover:text-white'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5 mr-1" /> Por Curso
          </button>
          <button
            onClick={() => setRankingTab('faculdade')}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer flex items-center ${
              rankingTab === 'faculdade' 
                ? 'bg-[#C9A227] text-black shadow-md' 
                : 'text-[#7A7A7A] hover:text-white'
            }`}
          >
            <Building2 className="w-3.5 h-3.5 mr-1" /> Por Universidade
          </button>
        </div>
      </div>

      {/* RANKING ITEMS LIST */}
      {list.length === 0 ? (
        <div className="py-8 text-center text-[#7A7A7A] text-xs font-mono italic bg-[#0B0B0B] rounded-xl border border-[#2A2A2A]">
          Nenhum dado cadastrado para este ranking no momento.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {list.map((item, idx) => {
            const percentOfTop = Math.round((item.totalValue / topValue) * 100);
            const isFirst = idx === 0;
            const isSecond = idx === 1;
            const isThird = idx === 2;

            return (
              <div 
                key={item.name} 
                className={`p-4 rounded-xl border transition-all duration-200 flex flex-col justify-between ${
                  isFirst 
                    ? 'bg-[#0B0B0B] border-[#C9A227]/40 shadow-lg' 
                    : 'bg-[#0B0B0B] border-[#2A2A2A] hover:border-[#2A2A2A]/80'
                }`}
              >
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center space-x-2 min-w-0">
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center font-mono font-bold text-xs shrink-0 ${
                        isFirst 
                          ? 'bg-[#C9A227] text-black' 
                          : isSecond 
                          ? 'bg-[#2A2A2A] text-white border border-stone-500' 
                          : isThird 
                          ? 'bg-amber-800/60 text-amber-200' 
                          : 'bg-[#171717] text-[#7A7A7A]'
                      }`}>
                        #{idx + 1}
                      </span>
                      <h4 className="text-xs font-bold text-white font-sans truncate" title={item.name}>{item.name}</h4>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-[#7A7A7A] bg-[#171717] px-2 py-0.5 rounded shrink-0">
                      {item.turmasCount} turmas
                    </span>
                  </div>

                  <div className="space-y-1.5 mt-3">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-[#7A7A7A] font-mono text-[10px]">Volume Total:</span>
                      <span className="font-bold font-mono text-white">{renderMoney(item.totalValue)}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-[#7A7A7A] font-mono text-[10px]">Já Fechado:</span>
                      <span className="font-bold font-mono text-emerald-400">{renderMoney(item.closedValue)}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-2.5 border-t border-[#2A2A2A]">
                  <div className="w-full bg-[#171717] h-1.5 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        isFirst ? 'bg-[#C9A227]' : 'bg-stone-500'
                      }`}
                      style={{ width: `${Math.max(5, percentOfTop)}%` }} 
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
