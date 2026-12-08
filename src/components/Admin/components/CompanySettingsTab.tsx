import React, { useState } from 'react';
import { Building2, Save, MapPin, Globe, Mail, Phone, Hash, Image } from 'lucide-react';
import { CompanySettings } from '../types/adminTypes';
import { validateCompanySettings } from '../utils/adminValidators';

interface CompanySettingsTabProps {
  initialCompany: CompanySettings;
  onSave: (company: CompanySettings) => boolean;
  isAdminUser: boolean;
  isSaving: boolean;
}

export const CompanySettingsTab: React.FC<CompanySettingsTabProps> = ({
  initialCompany,
  onSave,
  isAdminUser,
  isSaving
}) => {
  const [formData, setFormData] = useState<CompanySettings>(initialCompany);
  const [errors, setErrors] = useState<string[]>([]);

  const handleChange = (field: keyof CompanySettings, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleAddressChange = (addressField: keyof CompanySettings['endereco'], value: string) => {
    setFormData(prev => ({
      ...prev,
      endereco: {
        ...prev.endereco,
        [addressField]: value
      }
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateCompanySettings(formData);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    setErrors([]);
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-[#171717] border border-[#222222] rounded-2xl p-6 shadow-xl space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-[#222222]">
        <div className="flex items-center space-x-3">
          <Building2 className="w-5 h-5 text-[#C9A227]" />
          <div>
            <h2 className="text-base font-bold text-white">Dados da Empresa</h2>
            <p className="text-xs text-[#A0A0A0]">Informações institucionais, razão social, CNPJ e contatos corporativos.</p>
          </div>
        </div>
        {isAdminUser && (
          <button
            type="submit"
            disabled={isSaving}
            className="flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold text-[#0B0B0B] bg-[#C9A227] hover:bg-[#D4AC2B] transition-all cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Salvando...' : 'Salvar Empresa'}</span>
          </button>
        )}
      </div>

      {errors.length > 0 && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs space-y-1">
          {errors.map((err, idx) => (
            <p key={idx}>• {err}</p>
          ))}
        </div>
      )}

      {/* Inputs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-xs font-mono text-[#A0A0A0] mb-1">Razão Social *</label>
          <div className="relative">
            <Building2 className="w-4 h-4 absolute left-3 top-3 text-[#555]" />
            <input
              type="text"
              value={formData.razaoSocial}
              onChange={e => handleChange('razaoSocial', e.target.value)}
              disabled={!isAdminUser}
              className="w-full pl-10 pr-4 py-2.5 bg-[#0B0B0B] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#C9A227] disabled:opacity-60"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-mono text-[#A0A0A0] mb-1">Nome Fantasia *</label>
          <input
            type="text"
            value={formData.nomeFantasia}
            onChange={e => handleChange('nomeFantasia', e.target.value)}
            disabled={!isAdminUser}
            className="w-full px-4 py-2.5 bg-[#0B0B0B] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#C9A227] disabled:opacity-60"
          />
        </div>

        <div>
          <label className="block text-xs font-mono text-[#A0A0A0] mb-1">CNPJ *</label>
          <div className="relative">
            <Hash className="w-4 h-4 absolute left-3 top-3 text-[#555]" />
            <input
              type="text"
              value={formData.cnpj}
              onChange={e => handleChange('cnpj', e.target.value)}
              disabled={!isAdminUser}
              placeholder="00.000.000/0000-00"
              className="w-full pl-10 pr-4 py-2.5 bg-[#0B0B0B] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#C9A227] disabled:opacity-60 font-mono"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-mono text-[#A0A0A0] mb-1">Inscrição Estadual</label>
          <input
            type="text"
            value={formData.inscricaoEstadual || ''}
            onChange={e => handleChange('inscricaoEstadual', e.target.value)}
            disabled={!isAdminUser}
            className="w-full px-4 py-2.5 bg-[#0B0B0B] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#C9A227] disabled:opacity-60 font-mono"
          />
        </div>

        <div>
          <label className="block text-xs font-mono text-[#A0A0A0] mb-1">E-mail de Contato *</label>
          <div className="relative">
            <Mail className="w-4 h-4 absolute left-3 top-3 text-[#555]" />
            <input
              type="email"
              value={formData.emailContato}
              onChange={e => handleChange('emailContato', e.target.value)}
              disabled={!isAdminUser}
              className="w-full pl-10 pr-4 py-2.5 bg-[#0B0B0B] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#C9A227] disabled:opacity-60"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-mono text-[#A0A0A0] mb-1">Telefone Principal</label>
          <div className="relative">
            <Phone className="w-4 h-4 absolute left-3 top-3 text-[#555]" />
            <input
              type="text"
              value={formData.telefoneContato}
              onChange={e => handleChange('telefoneContato', e.target.value)}
              disabled={!isAdminUser}
              className="w-full pl-10 pr-4 py-2.5 bg-[#0B0B0B] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#C9A227] disabled:opacity-60 font-mono"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-mono text-[#A0A0A0] mb-1">Website Oficial</label>
          <div className="relative">
            <Globe className="w-4 h-4 absolute left-3 top-3 text-[#555]" />
            <input
              type="text"
              value={formData.websiteUrl || ''}
              onChange={e => handleChange('websiteUrl', e.target.value)}
              disabled={!isAdminUser}
              placeholder="https://..."
              className="w-full pl-10 pr-4 py-2.5 bg-[#0B0B0B] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#C9A227] disabled:opacity-60 font-mono"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-mono text-[#A0A0A0] mb-1">URL do Logo Corporativo</label>
          <div className="relative">
            <Image className="w-4 h-4 absolute left-3 top-3 text-[#555]" />
            <input
              type="text"
              value={formData.logoUrl || ''}
              onChange={e => handleChange('logoUrl', e.target.value)}
              disabled={!isAdminUser}
              placeholder="https://..."
              className="w-full pl-10 pr-4 py-2.5 bg-[#0B0B0B] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#C9A227] disabled:opacity-60 font-mono"
            />
          </div>
        </div>
      </div>

      {/* Endereço */}
      <div className="pt-4 border-t border-[#222222] space-y-4">
        <h3 className="text-xs font-bold text-white uppercase font-mono tracking-wider flex items-center space-x-2">
          <MapPin className="w-4 h-4 text-[#C9A227]" />
          <span>Endereço Sede</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-mono text-[#A0A0A0] mb-1">Logradouro / Rua</label>
            <input
              type="text"
              value={formData.endereco.logradouro}
              onChange={e => handleAddressChange('logradouro', e.target.value)}
              disabled={!isAdminUser}
              className="w-full px-4 py-2 bg-[#0B0B0B] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#C9A227] disabled:opacity-60"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-[#A0A0A0] mb-1">Número</label>
            <input
              type="text"
              value={formData.endereco.numero}
              onChange={e => handleAddressChange('numero', e.target.value)}
              disabled={!isAdminUser}
              className="w-full px-4 py-2 bg-[#0B0B0B] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#C9A227] disabled:opacity-60 font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-[#A0A0A0] mb-1">Bairro</label>
            <input
              type="text"
              value={formData.endereco.bairro}
              onChange={e => handleAddressChange('bairro', e.target.value)}
              disabled={!isAdminUser}
              className="w-full px-4 py-2 bg-[#0B0B0B] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#C9A227] disabled:opacity-60"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-[#A0A0A0] mb-1">Cidade</label>
            <input
              type="text"
              value={formData.endereco.cidade}
              onChange={e => handleAddressChange('cidade', e.target.value)}
              disabled={!isAdminUser}
              className="w-full px-4 py-2 bg-[#0B0B0B] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#C9A227] disabled:opacity-60"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-[#A0A0A0] mb-1">Estado (UF)</label>
            <input
              type="text"
              value={formData.endereco.estado}
              onChange={e => handleAddressChange('estado', e.target.value)}
              disabled={!isAdminUser}
              className="w-full px-4 py-2 bg-[#0B0B0B] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#C9A227] disabled:opacity-60 font-mono uppercase"
            />
          </div>
        </div>
      </div>
    </form>
  );
};
