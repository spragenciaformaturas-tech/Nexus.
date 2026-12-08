import React from 'react';
import { UserCheck, X, Check } from 'lucide-react';
import { Comissao } from '../types/types';

interface RegistrarContatoModalProps {
  selectedTurmaForContact: Comissao | null;
  setSelectedTurmaForContact: (turma: Comissao | null) => void;
  contactNote: string;
  setContactNote: (val: string) => void;
  handleQuickRegisterContact: (turma: Comissao) => void;
}

export const RegistrarContatoModal: React.FC<RegistrarContatoModalProps> = ({
  selectedTurmaForContact,
  setSelectedTurmaForContact,
  contactNote,
  setContactNote,
  handleQuickRegisterContact,
}) => {
  if (!selectedTurmaForContact) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 relative">
        <div className="flex justify-between items-center pb-3 border-b border-[#2A2A2A]">
          <div className="flex items-center space-x-2">
            <UserCheck className="w-5 h-5 text-amber-400" />
            <h3 className="text-xs font-bold text-white uppercase font-sans">Registrar Interação / Contato</h3>
          </div>
          <button onClick={() => setSelectedTurmaForContact(null)} className="text-[#7A7A7A] hover:text-white transition-colors cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div>
          <h4 className="text-xs font-bold text-white">{selectedTurmaForContact.name}</h4>
          <p className="text-[10px] text-[#7A7A7A] mt-0.5">{selectedTurmaForContact.university} • {selectedTurmaForContact.course}</p>
        </div>

        <div>
          <label className="block text-[10px] font-mono text-[#7A7A7A] uppercase font-bold mb-1.5">
            Observação do Contato (Opcional)
          </label>
          <textarea
            value={contactNote}
            onChange={(e) => setContactNote(e.target.value)}
            placeholder="Ex: Reunião realizada com a comissão; minuta enviada para aprovação do jurídico..."
            className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-3 text-xs text-white placeholder-[#7A7A7A] focus:outline-none focus:border-[#C9A227] h-24 resize-none"
          />
        </div>

        <div className="flex justify-end space-x-2 pt-3 border-t border-[#2A2A2A]">
          <button
            onClick={() => setSelectedTurmaForContact(null)}
            className="px-3.5 py-2 text-[#7A7A7A] hover:text-white text-xs font-mono font-bold uppercase transition-all"
          >
            Cancelar
          </button>
          <button
            onClick={() => handleQuickRegisterContact(selectedTurmaForContact)}
            className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-black font-bold text-xs font-mono rounded-xl uppercase transition-all cursor-pointer shadow-lg flex items-center"
          >
            <Check className="w-3.5 h-3.5 mr-1.5" /> Confirmar Contato Hoje
          </button>
        </div>
      </div>
    </div>
  );
};
