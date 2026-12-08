import React, { useState } from 'react';
import { TrendingUp, Save, AlertTriangle, Target, Percent, Calendar } from 'lucide-react';
import { CommercialSettings } from '../types/adminTypes';

interface CommercialSettingsTabProps {
  initialCommercial: CommercialSettings;
  onSave: (commercial: CommercialSettings) => boolean;
  isAdminUser: boolean;
  isSaving: boolean;
}

export const CommercialSettingsTab: React.FC<CommercialSettingsTabProps> = ({
  initialCommercial,
  onSave,
  isAdminUser,
  isSaving
}) => {
  const [formData, setFormData] = useState<CommercialSettings>(initialCommercial);

  const handleChange = (field: keyof CommercialSettings, value: any) => {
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
          <TrendingUp className="w-5 h-5 text-[#C9A227]" />
          <div>
            <h2 className="text-base font-bold text-white">Parâmetros e Regras Comerciais</h2>
            <p className="text-xs text-[#A0A0A0]">Metas anuais/mensais, prazos de alertas e limites de comissionamento.</p>
          </div>
        </div>
        {isAdminUser && (
          <button
            type="submit"
            disabled={isSaving}
            className="flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold text-[#0B0B0B] bg-[#C9A227] hover:bg-[#D4AC2B] transition-all cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Salvando...' : 'Salvar Regras Comerciais'}</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        
        {/* Metas */}
        <div>
          <label className="block text-xs font-mono text-[#A0A0A0] mb-1">Meta Anual de Vendas (R$)</label>
          <div className="relative">
            <Target className="w-4 h-4 absolute left-3 top-3 text-[#555]" />
            <input
              type="number"
              value={formData.metaAnualVendas}
              onChange={e => handleChange('metaAnualVendas', Number(e.target.value))}
              disabled={!isAdminUser}
              className="w-full pl-10 pr-4 py-2.5 bg-[#0B0B0B] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#C9A227] disabled:opacity-60 font-mono"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-mono text-[#A0A0A0] mb-1">Meta Mensal de Vendas Padrão (R$)</label>
          <div className="relative">
            <Target className="w-4 h-4 absolute left-3 top-3 text-[#555]" />
            <input
              type="number"
              value={formData.metaMensalVendasDefault}
              onChange={e => handleChange('metaMensalVendasDefault', Number(e.target.value))}
              disabled={!isAdminUser}
              className="w-full pl-10 pr-4 py-2.5 bg-[#0B0B0B] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#C9A227] disabled:opacity-60 font-mono"
            />
          </div>
        </div>

        {/* Alertas Temporais */}
        <div>
          <label className="block text-xs font-mono text-[#A0A0A0] mb-1">Alerta Amarelo (Dias sem contato)</label>
          <div className="relative">
            <AlertTriangle className="w-4 h-4 absolute left-3 top-3 text-amber-400" />
            <input
              type="number"
              value={formData.diasAlertaAmarelo}
              onChange={e => handleChange('diasAlertaAmarelo', Number(e.target.value))}
              disabled={!isAdminUser}
              className="w-full pl-10 pr-4 py-2.5 bg-[#0B0B0B] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#C9A227] disabled:opacity-60 font-mono"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-mono text-[#A0A0A0] mb-1">Alerta Vermelho (Dias sem contato)</label>
          <div className="relative">
            <AlertTriangle className="w-4 h-4 absolute left-3 top-3 text-rose-500" />
            <input
              type="number"
              value={formData.diasAlertaVermelho}
              onChange={e => handleChange('diasAlertaVermelho', Number(e.target.value))}
              disabled={!isAdminUser}
              className="w-full pl-10 pr-4 py-2.5 bg-[#0B0B0B] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#C9A227] disabled:opacity-60 font-mono"
            />
          </div>
        </div>

        {/* Limites de Comissão */}
        <div>
          <label className="block text-xs font-mono text-[#A0A0A0] mb-1">Comissão Padrão (%)</label>
          <div className="relative">
            <Percent className="w-4 h-4 absolute left-3 top-3 text-[#555]" />
            <input
              type="number"
              step="0.1"
              value={formData.comissaoPadraoPercent}
              onChange={e => handleChange('comissaoPadraoPercent', Number(e.target.value))}
              disabled={!isAdminUser}
              className="w-full pl-10 pr-4 py-2.5 bg-[#0B0B0B] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#C9A227] disabled:opacity-60 font-mono"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-mono text-[#A0A0A0] mb-1">Faixa de Comissão (Mínima % / Máxima %)</label>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              step="0.1"
              value={formData.comissaoMinimaPercent}
              onChange={e => handleChange('comissaoMinimaPercent', Number(e.target.value))}
              disabled={!isAdminUser}
              placeholder="Mín %"
              className="px-3 py-2.5 bg-[#0B0B0B] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#C9A227] disabled:opacity-60 font-mono"
            />
            <input
              type="number"
              step="0.1"
              value={formData.comissaoMaximaPercent}
              onChange={e => handleChange('comissaoMaximaPercent', Number(e.target.value))}
              disabled={!isAdminUser}
              placeholder="Máx %"
              className="px-3 py-2.5 bg-[#0B0B0B] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#C9A227] disabled:opacity-60 font-mono"
            />
          </div>
        </div>

      </div>

      {/* Regras de Bônus */}
      <div className="pt-4 border-t border-[#222222]">
        <label className="block text-xs font-mono text-[#A0A0A0] mb-1">Regras Padrão de Bônus e Premiações</label>
        <textarea
          rows={3}
          value={formData.regrasBonusPadrao}
          onChange={e => handleChange('regrasBonusPadrao', e.target.value)}
          disabled={!isAdminUser}
          className="w-full px-4 py-3 bg-[#0B0B0B] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#C9A227] disabled:opacity-60"
        />
      </div>

    </form>
  );
};
