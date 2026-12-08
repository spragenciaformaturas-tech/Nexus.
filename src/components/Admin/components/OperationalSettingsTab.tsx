import React, { useState } from 'react';
import { Sliders, Save, Clock, MapPin, CheckSquare, Calendar } from 'lucide-react';
import { OperationalSettings } from '../types/adminTypes';

interface OperationalSettingsTabProps {
  initialOperational: OperationalSettings;
  onSave: (operational: OperationalSettings) => boolean;
  isAdminUser: boolean;
  isSaving: boolean;
}

export const OperationalSettingsTab: React.FC<OperationalSettingsTabProps> = ({
  initialOperational,
  onSave,
  isAdminUser,
  isSaving
}) => {
  const [formData, setFormData] = useState<OperationalSettings>(initialOperational);

  const handleChange = (field: keyof OperationalSettings, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-[#171717] border border-[#222222] rounded-2xl p-6 shadow-xl space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-[#222222]">
        <div className="flex items-center space-x-3">
          <Sliders className="w-5 h-5 text-[#C9A227]" />
          <div>
            <h2 className="text-base font-bold text-white">Regras e Parâmetros Operacionais</h2>
            <p className="text-xs text-[#A0A0A0]">Prazos de follow-ups com turmas, custos por km de frota e nome do checklist operacional.</p>
          </div>
        </div>
        {isAdminUser && (
          <button
            type="submit"
            disabled={isSaving}
            className="flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold text-[#0B0B0B] bg-[#C9A227] hover:bg-[#D4AC2B] transition-all cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Salvando...' : 'Salvar Regras Operacionais'}</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        
        {/* Prazos e Follow-ups */}
        <div>
          <label className="block text-xs font-mono text-[#A0A0A0] mb-1">Frequência Padrão de Contato (Dias)</label>
          <div className="relative">
            <Clock className="w-4 h-4 absolute left-3 top-3 text-[#555]" />
            <input
              type="number"
              value={formData.frequenciaContatoDefaultDays}
              onChange={e => handleChange('frequenciaContatoDefaultDays', Number(e.target.value))}
              disabled={!isAdminUser}
              className="w-full pl-10 pr-4 py-2.5 bg-[#0B0B0B] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#C9A227] disabled:opacity-60 font-mono"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-mono text-[#A0A0A0] mb-1">Intervalo entre Follow-ups (Dias)</label>
          <div className="relative">
            <Clock className="w-4 h-4 absolute left-3 top-3 text-[#555]" />
            <input
              type="number"
              value={formData.diasEntreFollowups}
              onChange={e => handleChange('diasEntreFollowups', Number(e.target.value))}
              disabled={!isAdminUser}
              className="w-full pl-10 pr-4 py-2.5 bg-[#0B0B0B] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#C9A227] disabled:opacity-60 font-mono"
            />
          </div>
        </div>

        {/* Custos por Km e Limites */}
        <div>
          <label className="block text-xs font-mono text-[#A0A0A0] mb-1">Custo por Km de Deslocamento (R$)</label>
          <div className="relative">
            <MapPin className="w-4 h-4 absolute left-3 top-3 text-[#555]" />
            <input
              type="number"
              step="0.05"
              value={formData.custoPorKmDefault}
              onChange={e => handleChange('custoPorKmDefault', Number(e.target.value))}
              disabled={!isAdminUser}
              className="w-full pl-10 pr-4 py-2.5 bg-[#0B0B0B] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#C9A227] disabled:opacity-60 font-mono"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-mono text-[#A0A0A0] mb-1">Prazo Aviso Pré-Evento (Dias)</label>
          <div className="relative">
            <Calendar className="w-4 h-4 absolute left-3 top-3 text-[#555]" />
            <input
              type="number"
              value={formData.prazoAvisoPreEventoDays}
              onChange={e => handleChange('prazoAvisoPreEventoDays', Number(e.target.value))}
              disabled={!isAdminUser}
              className="w-full pl-10 pr-4 py-2.5 bg-[#0B0B0B] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#C9A227] disabled:opacity-60 font-mono"
            />
          </div>
        </div>

      </div>

      {/* Nome do Checklist */}
      <div className="pt-4 border-t border-[#222222]">
        <label className="block text-xs font-mono text-[#A0A0A0] mb-1">Checklist Padrão de Acompanhamento</label>
        <div className="relative">
          <CheckSquare className="w-4 h-4 absolute left-3 top-3 text-[#555]" />
          <input
            type="text"
            value={formData.checklistPadraoNome}
            onChange={e => handleChange('checklistPadraoNome', e.target.value)}
            disabled={!isAdminUser}
            className="w-full pl-10 pr-4 py-2.5 bg-[#0B0B0B] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#C9A227] disabled:opacity-60"
          />
        </div>
      </div>

    </form>
  );
};
