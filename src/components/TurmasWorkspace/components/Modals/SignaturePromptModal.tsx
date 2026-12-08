import React from 'react';
import { X, CheckCircle, Calendar } from 'lucide-react';

interface SignaturePromptModalProps {
  isOpen: boolean;
  onClose: () => void;
  signatureDate: string;
  onSignatureDateChange: (date: string) => void;
  onConfirm: () => void;
}

export const SignaturePromptModal: React.FC<SignaturePromptModalProps> = ({
  isOpen,
  onClose,
  signatureDate,
  onSignatureDateChange,
  onConfirm
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#171717] border border-emerald-500/40 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
        <div className="flex justify-between items-center pb-2 border-b border-[#2A2A2A]">
          <div className="flex items-center space-x-2 text-emerald-400">
            <CheckCircle className="w-5 h-5" />
            <h3 className="text-sm font-bold uppercase tracking-wider font-mono">
              Confirmar Assinatura do Contrato
            </h3>
          </div>
          <button onClick={onClose} className="text-[#7A7A7A] hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-[#A3A3A3]">
          Você está movendo esta turma para a fase <strong>Contrato Assinado</strong>. Por favor, informe a data oficial em que o contrato foi assinado:
        </p>

        <div>
          <label className="block text-[10px] font-mono text-[#7A7A7A] uppercase mb-1">Data da Assinatura</label>
          <input
            type="date"
            value={signatureDate}
            onChange={(e) => onSignatureDateChange(e.target.value)}
            className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
          />
        </div>

        <div className="pt-3 border-t border-[#2A2A2A] flex justify-end space-x-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-[#0B0B0B] hover:bg-[#2A2A2A] text-[#7A7A7A] hover:text-white font-mono text-xs rounded-xl cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-5 py-2 bg-emerald-500 hover:bg-emerald-600 text-black font-mono font-bold text-xs rounded-xl uppercase flex items-center cursor-pointer shadow-lg"
          >
            Confirmar e Assinar
          </button>
        </div>
      </div>
    </div>
  );
};
