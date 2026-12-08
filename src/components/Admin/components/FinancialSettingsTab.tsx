import React, { useState } from 'react';
import { DollarSign, Save, Eye, EyeOff, ShieldCheck, Percent, Coins } from 'lucide-react';
import { FinancialSettings } from '../types/adminTypes';

interface FinancialSettingsTabProps {
  initialFinancial: FinancialSettings;
  onSave: (financial: FinancialSettings) => boolean;
  isAdminUser: boolean;
  isSaving: boolean;
}

export const FinancialSettingsTab: React.FC<FinancialSettingsTabProps> = ({
  initialFinancial,
  onSave,
  isAdminUser,
  isSaving
}) => {
  const [formData, setFormData] = useState<FinancialSettings>(initialFinancial);

  const handleChange = (field: keyof FinancialSettings, value: any) => {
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
          <DollarSign className="w-5 h-5 text-[#C9A227]" />
          <div>
            <h2 className="text-base font-bold text-white">Configurações Financeiras e Fiscais</h2>
            <p className="text-xs text-[#A0A0A0]">Retenções tributárias, fundo de garantia, privacidade global de valores e moeda.</p>
          </div>
        </div>
        {isAdminUser && (
          <button
            type="submit"
            disabled={isSaving}
            className="flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold text-[#0B0B0B] bg-[#C9A227] hover:bg-[#D4AC2B] transition-all cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Salvando...' : 'Salvar Financeiro'}</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        
        {/* Moeda e Decimais */}
        <div>
          <label className="block text-xs font-mono text-[#A0A0A0] mb-1">Moeda Padrão</label>
          <div className="relative">
            <Coins className="w-4 h-4 absolute left-3 top-3 text-[#555]" />
            <select
              value={formData.moedaPadrao}
              onChange={e => handleChange('moedaPadrao', e.target.value)}
              disabled={!isAdminUser}
              className="w-full pl-10 pr-4 py-2.5 bg-[#0B0B0B] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#C9A227] disabled:opacity-60 font-mono"
            >
              <option value="BRL">BRL (Real Brasileiro - R$)</option>
              <option value="USD">USD (Dólar Americano - $)</option>
              <option value="EUR">EUR (Euro - €)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-mono text-[#A0A0A0] mb-1">Casas Decimais de Exibição</label>
          <select
            value={formData.casasDecimais}
            onChange={e => handleChange('casasDecimais', Number(e.target.value))}
            disabled={!isAdminUser}
            className="w-full px-4 py-2.5 bg-[#0B0B0B] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#C9A227] disabled:opacity-60 font-mono"
          >
            <option value={0}>0 (ex: R$ 100)</option>
            <option value={2}>2 (ex: R$ 100,00)</option>
          </select>
        </div>

        {/* Retenção Fiscal e Fundo */}
        <div>
          <label className="block text-xs font-mono text-[#A0A0A0] mb-1">Imposto Retido na Fonte (%)</label>
          <div className="relative">
            <Percent className="w-4 h-4 absolute left-3 top-3 text-[#555]" />
            <input
              type="number"
              step="0.1"
              value={formData.impostoRetencaoPercent}
              onChange={e => handleChange('impostoRetencaoPercent', Number(e.target.value))}
              disabled={!isAdminUser}
              className="w-full pl-10 pr-4 py-2.5 bg-[#0B0B0B] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#C9A227] disabled:opacity-60 font-mono"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-mono text-[#A0A0A0] mb-1">Fundo de Garantia de Formatura (%)</label>
          <div className="relative">
            <ShieldCheck className="w-4 h-4 absolute left-3 top-3 text-[#555]" />
            <input
              type="number"
              step="0.1"
              value={formData.fundoGarantiaPercent}
              onChange={e => handleChange('fundoGarantiaPercent', Number(e.target.value))}
              disabled={!isAdminUser}
              className="w-full pl-10 pr-4 py-2.5 bg-[#0B0B0B] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#C9A227] disabled:opacity-60 font-mono"
            />
          </div>
        </div>

      </div>

      {/* Privatização por padrão */}
      <div className="pt-4 border-t border-[#222222] flex items-center justify-between p-4 bg-[#0B0B0B] rounded-xl border border-[#222222]">
        <div className="flex items-center space-x-3">
          {formData.ocultacaoPadraoValores ? (
            <EyeOff className="w-5 h-5 text-[#C9A227]" />
          ) : (
            <Eye className="w-5 h-5 text-emerald-400" />
          )}
          <div>
            <h3 className="text-xs font-bold text-white font-sans">Ocultação Padrão de Valores Financeiros</h3>
            <p className="text-[11px] text-[#A0A0A0]">Inicia a sessão de novos usuários com valores financeiros confidenciais mascarados (R$ ••••••).</p>
          </div>
        </div>

        <button
          type="button"
          disabled={!isAdminUser}
          onClick={() => handleChange('ocultacaoPadraoValores', !formData.ocultacaoPadraoValores)}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
            formData.ocultacaoPadraoValores
              ? 'bg-[#C9A227]/20 text-[#C9A227] border border-[#C9A227]/30'
              : 'bg-[#222222] text-[#A0A0A0] border border-[#333333]'
          }`}
        >
          {formData.ocultacaoPadraoValores ? 'Ativado por Padrão' : 'Desativado'}
        </button>
      </div>

    </form>
  );
};
