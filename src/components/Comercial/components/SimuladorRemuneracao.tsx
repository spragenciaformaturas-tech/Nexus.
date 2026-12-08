import React from 'react';
import { Zap, X } from 'lucide-react';
import { CommissionCalculationResult } from '../../../utils/commissionCalcs';

interface SimuladorRemuneracaoProps {
  showSimulator: boolean;
  setShowSimulator: (val: boolean) => void;
  simProjectValue: number;
  setSimProjectValue: (val: number) => void;
  simRate: number;
  setSimRate: (val: number) => void;
  simAdesao: number;
  setSimAdesao: (val: number) => void;
  simulatorOutput: {
    calculatedSimCommissionPercent: number;
    simCalc: CommissionCalculationResult;
  };
  renderMoney: (val: number, decimals?: number) => string;
}

export const SimuladorRemuneracao: React.FC<SimuladorRemuneracaoProps> = ({
  showSimulator,
  setShowSimulator,
  simProjectValue,
  setSimProjectValue,
  simRate,
  setSimRate,
  simAdesao,
  setSimAdesao,
  simulatorOutput,
  renderMoney,
}) => {
  if (!showSimulator) return null;

  const { calculatedSimCommissionPercent, simCalc } = simulatorOutput;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-[#171717] border border-[#C9A227]/40 rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-5 relative max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center pb-3 border-b border-[#2A2A2A]">
          <div className="flex items-center space-x-2">
            <Zap className="w-5 h-5 text-[#C9A227]" />
            <h3 className="text-sm font-bold text-white uppercase font-sans">Simulador Interativo de Remuneração</h3>
          </div>
          <button onClick={() => setShowSimulator(false)} className="text-[#7A7A7A] hover:text-white transition-colors cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Controls */}
          <div className="space-y-4 bg-[#0B0B0B] p-4.5 rounded-xl border border-[#2A2A2A]">
            <span className="text-[10px] text-[#7A7A7A] font-mono uppercase font-bold block border-b border-[#2A2A2A] pb-1.5">Variáveis do Cenário</span>
            
            <div>
              <label className="block text-[10px] font-mono text-[#7A7A7A] uppercase font-bold mb-1">
                Valor do Projeto: <strong className="text-white">{renderMoney(simProjectValue)}</strong>
              </label>
              <input
                type="range"
                min="200000"
                max="5000000"
                step="50000"
                value={simProjectValue}
                onChange={(e) => setSimProjectValue(Number(e.target.value))}
                className="w-full accent-[#C9A227] cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono text-[#7A7A7A] uppercase font-bold mb-1">
                Taxa do Projeto: <strong className="text-white">{simRate}%</strong>
              </label>
              <input
                type="range"
                min="5"
                max="30"
                step="0.5"
                value={simRate}
                onChange={(e) => setSimRate(Number(e.target.value))}
                className="w-full accent-[#C9A227] cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono text-[#7A7A7A] uppercase font-bold mb-1">
                Adesão dos Formandos: <strong className="text-white">{simAdesao}%</strong>
              </label>
              <input
                type="range"
                min="0"
                max="100"
                step="1"
                value={simAdesao}
                onChange={(e) => setSimAdesao(Number(e.target.value))}
                className="w-full accent-[#C9A227] cursor-pointer"
              />
            </div>
          </div>

          {/* Calculated Output */}
          <div className="bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-4.5 flex flex-col justify-between space-y-4">
            <div>
              <span className="text-[10px] text-[#7A7A7A] font-mono uppercase font-bold block border-b border-[#2A2A2A] pb-1.5">Remuneração Projetada</span>
              
              <div className="space-y-2 mt-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#7A7A7A] font-mono">Comissão Base ({calculatedSimCommissionPercent.toFixed(2)}%):</span>
                  <span className="font-bold font-mono text-white">{renderMoney(simCalc.baseCommission, 2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#C9A227] font-mono">Bônus de Adesão (+{simCalc.bonusPercent}%):</span>
                  <span className="font-bold font-mono text-[#C9A227]">{renderMoney(simCalc.bonusValue, 2)}</span>
                </div>
              </div>

              <div className="mt-4 p-3 bg-[#171717] border border-[#2A2A2A] rounded-lg">
                <span className="text-[10px] text-[#7A7A7A] font-mono uppercase block">Total Projetado</span>
                <span className="text-2xl font-black text-white block mt-0.5">
                  {renderMoney(simCalc.totalCommission, 2)}
                </span>
              </div>
            </div>

            {simCalc.nextBonusRule ? (
              <p className="text-[10px] text-[#7A7A7A] italic font-medium leading-relaxed bg-[#171717]/50 p-2 rounded">
                💡 Elevando a adesão em <strong className="text-white">{(simCalc.nextBonusRule.membershipPercent - simAdesao).toFixed(0)}%</strong> para atingir {simCalc.nextBonusRule.membershipPercent}%, você ganhará +<strong className="text-[#C9A227]">{simCalc.nextBonusRule.bonusPercent}%</strong> de bônus!
              </p>
            ) : (
              <p className="text-[10px] text-emerald-400 italic font-medium bg-emerald-500/10 p-2 rounded">
                🎉 Parabéns! O cenário atingiu a faixa máxima de bônus ({simCalc.bonusPercent}%).
              </p>
            )}
          </div>
        </div>

        <div className="flex justify-end pt-2 border-t border-[#2A2A2A]">
          <button
            onClick={() => setShowSimulator(false)}
            className="px-4 py-2 bg-[#C9A227] hover:bg-[#B8860B] text-black font-bold text-xs font-mono rounded-xl uppercase transition-all shadow-md cursor-pointer"
          >
            Concluir Simulação
          </button>
        </div>
      </div>
    </div>
  );
};
