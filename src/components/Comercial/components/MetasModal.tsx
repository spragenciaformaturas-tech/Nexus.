import React from 'react';
import { Target, X, Check } from 'lucide-react';

interface MetasModalProps {
  isEditingGoal: boolean;
  setIsEditingGoal: (val: boolean) => void;
  tempAnnual: string;
  setTempAnnual: (val: string) => void;
  tempMonthly: string;
  setTempMonthly: (val: string) => void;
  saveGoals: () => void;
}

export const MetasModal: React.FC<MetasModalProps> = ({
  isEditingGoal,
  setIsEditingGoal,
  tempAnnual,
  setTempAnnual,
  tempMonthly,
  setTempMonthly,
  saveGoals,
}) => {
  if (!isEditingGoal) return null;

  return (
    <div className="bg-[#171717] border border-[#C9A227]/40 rounded-2xl p-6 shadow-2xl animate-in fade-in duration-200">
      <div className="flex justify-between items-center mb-4 pb-3 border-b border-[#2A2A2A]">
        <h3 className="text-xs font-mono font-bold tracking-[0.2em] text-[#C9A227] uppercase flex items-center">
          <Target className="w-4 h-4 mr-2 text-[#C9A227]" /> Configuração de Metas Comerciais
        </h3>
        <button onClick={() => setIsEditingGoal(false)} className="text-[#7A7A7A] hover:text-white transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-[10px] font-mono text-[#7A7A7A] uppercase font-bold mb-2">Meta Anual de Vendas (R$)</label>
          <input
            type="number"
            value={tempAnnual}
            onChange={e => setTempAnnual(e.target.value)}
            className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#C9A227] font-mono"
          />
        </div>
        <div>
          <label className="block text-[10px] font-mono text-[#7A7A7A] uppercase font-bold mb-2">Meta Mensal de Vendas (R$)</label>
          <input
            type="number"
            value={tempMonthly}
            onChange={e => setTempMonthly(e.target.value)}
            className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#C9A227] font-mono"
          />
        </div>
      </div>
      <div className="flex justify-end space-x-2 mt-5 pt-3 border-t border-[#2A2A2A]">
        <button
          onClick={() => setIsEditingGoal(false)}
          className="px-4 py-2 bg-transparent text-[#7A7A7A] hover:text-white text-xs font-mono font-bold uppercase transition-all"
        >
          Cancelar
        </button>
        <button
          onClick={saveGoals}
          className="px-4 py-2 bg-[#C9A227] hover:bg-[#B8860B] text-black font-bold text-xs font-mono rounded-xl uppercase transition-all flex items-center shadow-lg"
        >
          <Check className="w-3.5 h-3.5 mr-1.5" /> Salvar Metas
        </button>
      </div>
    </div>
  );
};
