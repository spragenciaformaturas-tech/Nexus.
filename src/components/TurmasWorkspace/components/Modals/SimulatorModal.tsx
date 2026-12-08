import React, { useState } from 'react';
import { X, Calculator } from 'lucide-react';
import { calculateCommission, DEFAULT_BONUS_RULES } from '../../../../utils/commissionCalcs';
import { renderMoney } from '../../utils/turmasWorkspaceCalcs';

interface SimulatorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SimulatorModal: React.FC<SimulatorModalProps> = ({ isOpen, onClose }) => {
  const [valA, setValA] = useState(500000);
  const [percA, setPercA] = useState(10);
  const [membA, setMembA] = useState(70);

  const [valB, setValB] = useState(750000);
  const [percB, setPercB] = useState(12);
  const [membB, setMembB] = useState(85);

  if (!isOpen) return null;

  const resA = calculateCommission(
    valA,
    percA,
    membA,
    DEFAULT_BONUS_RULES
  );

  const resB = calculateCommission(
    valB,
    percB,
    membB,
    DEFAULT_BONUS_RULES
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#171717] border border-[#C9A227]/40 rounded-2xl w-full max-w-2xl p-6 space-y-5 shadow-2xl">
        <div className="flex justify-between items-center pb-3 border-b border-[#2A2A2A]">
          <div className="flex items-center space-x-2 text-[#C9A227]">
            <Calculator className="w-5 h-5" />
            <h3 className="text-sm font-bold uppercase tracking-wider font-mono">
              Simulador Comparativo de Comissões e Bônus
            </h3>
          </div>
          <button onClick={onClose} className="text-[#7A7A7A] hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Option A */}
          <div className="bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-4 space-y-3">
            <span className="text-xs font-bold text-white font-mono uppercase block border-b border-[#2A2A2A] pb-1.5">
              Cenário A (Conservador)
            </span>
            <div className="space-y-2 text-xs">
              <div>
                <label className="text-[10px] text-[#7A7A7A] uppercase">Valor do Projeto (R$)</label>
                <input
                  type="number"
                  value={valA}
                  onChange={(e) => setValA(Number(e.target.value))}
                  className="w-full bg-[#171717] border border-[#2A2A2A] rounded p-1.5 text-white font-mono"
                />
              </div>
              <div>
                <label className="text-[10px] text-[#7A7A7A] uppercase">% Comissão Base</label>
                <input
                  type="number"
                  value={percA}
                  onChange={(e) => setPercA(Number(e.target.value))}
                  className="w-full bg-[#171717] border border-[#2A2A2A] rounded p-1.5 text-white font-mono"
                />
              </div>
              <div>
                <label className="text-[10px] text-[#7A7A7A] uppercase">% Adesão Atingida</label>
                <input
                  type="number"
                  value={membA}
                  onChange={(e) => setMembA(Number(e.target.value))}
                  className="w-full bg-[#171717] border border-[#2A2A2A] rounded p-1.5 text-white font-mono"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-[#2A2A2A] space-y-1">
              <span className="text-[10px] text-[#7A7A7A] uppercase block">Comissão Total Estimada:</span>
              <span className="text-base font-black text-[#C9A227] font-mono block">
                {renderMoney(resA.totalCommission, 2)}
              </span>
            </div>
          </div>

          {/* Option B */}
          <div className="bg-[#0B0B0B] border border-[#C9A227]/30 rounded-xl p-4 space-y-3">
            <span className="text-xs font-bold text-[#C9A227] font-mono uppercase block border-b border-[#2A2A2A] pb-1.5">
              Cenário B (Otimista / Bônus)
            </span>
            <div className="space-y-2 text-xs">
              <div>
                <label className="text-[10px] text-[#7A7A7A] uppercase">Valor do Projeto (R$)</label>
                <input
                  type="number"
                  value={valB}
                  onChange={(e) => setValB(Number(e.target.value))}
                  className="w-full bg-[#171717] border border-[#2A2A2A] rounded p-1.5 text-white font-mono"
                />
              </div>
              <div>
                <label className="text-[10px] text-[#7A7A7A] uppercase">% Comissão Base</label>
                <input
                  type="number"
                  value={percB}
                  onChange={(e) => setPercB(Number(e.target.value))}
                  className="w-full bg-[#171717] border border-[#2A2A2A] rounded p-1.5 text-white font-mono"
                />
              </div>
              <div>
                <label className="text-[10px] text-[#7A7A7A] uppercase">% Adesão Atingida</label>
                <input
                  type="number"
                  value={membB}
                  onChange={(e) => setMembB(Number(e.target.value))}
                  className="w-full bg-[#171717] border border-[#2A2A2A] rounded p-1.5 text-white font-mono"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-[#2A2A2A] space-y-1">
              <span className="text-[10px] text-[#7A7A7A] uppercase block">Comissão Total Estimada:</span>
              <span className="text-base font-black text-emerald-400 font-mono block">
                {renderMoney(resB.totalCommission, 2)}
              </span>
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-[#2A2A2A] flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-[#0B0B0B] hover:bg-[#2A2A2A] text-white font-mono text-xs rounded-xl cursor-pointer"
          >
            Fechar Simulador
          </button>
        </div>
      </div>
    </div>
  );
};
