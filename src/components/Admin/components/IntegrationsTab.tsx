import React, { useState } from 'react';
import { Network, MessageSquare, Calendar, HardDrive, Mail, Database, Code, CheckCircle2, AlertCircle, Save, ExternalLink } from 'lucide-react';
import { IntegrationSettings, IntegrationCard } from '../types/adminTypes';

interface IntegrationsTabProps {
  initialIntegrations: IntegrationSettings;
  onSave: (integrations: IntegrationSettings) => boolean;
  isAdminUser: boolean;
  isSaving: boolean;
}

export const IntegrationsTab: React.FC<IntegrationsTabProps> = ({
  initialIntegrations,
  onSave,
  isAdminUser,
  isSaving
}) => {
  const [formData, setFormData] = useState<IntegrationSettings>(initialIntegrations);

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'MessageSquare': return <MessageSquare className="w-5 h-5 text-emerald-400" />;
      case 'Calendar': return <Calendar className="w-5 h-5 text-blue-400" />;
      case 'HardDrive': return <HardDrive className="w-5 h-5 text-amber-400" />;
      case 'Mail': return <Mail className="w-5 h-5 text-purple-400" />;
      case 'Database': return <Database className="w-5 h-5 text-[#C9A227]" />;
      default: return <Code className="w-5 h-5 text-cyan-400" />;
    }
  };

  const toggleIntegration = (id: string) => {
    if (!isAdminUser) return;
    setFormData(prev => ({
      ...prev,
      integrations: prev.integrations.map(card => {
        if (card.id === id) {
          const nextState = !card.isEnabled;
          return {
            ...card,
            isEnabled: nextState,
            status: nextState ? 'CONECTADO' : 'NAO_CONFIGURADO'
          };
        }
        return card;
      })
    }));
  };

  const handleCardFieldChange = (id: string, field: keyof IntegrationCard, value: any) => {
    setFormData(prev => ({
      ...prev,
      integrations: prev.integrations.map(card => {
        if (card.id === id) {
          return { ...card, [field]: value };
        }
        return card;
      })
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-[#171717] border border-[#222222] rounded-2xl p-6 shadow-xl space-y-6">
      
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-[#222222]">
        <div className="flex items-center space-x-3">
          <Network className="w-5 h-5 text-[#C9A227]" />
          <div>
            <h2 className="text-base font-bold text-white">Central de Integrações e APIs</h2>
            <p className="text-xs text-[#A0A0A0]">Conectores nativos para WhatsApp, Google Workspace, Firebase e Webhooks externos.</p>
          </div>
        </div>
        {isAdminUser && (
          <button
            type="submit"
            disabled={isSaving}
            className="flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold text-[#0B0B0B] bg-[#C9A227] hover:bg-[#D4AC2B] transition-all cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Salvando...' : 'Salvar Conectores'}</span>
          </button>
        )}
      </div>

      {/* Grid de Cards de Integração */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {formData.integrations.map(card => {
          const isConnected = card.status === 'CONECTADO' && card.isEnabled;

          return (
            <div 
              key={card.id}
              className={`p-5 rounded-xl border transition-all space-y-4 bg-[#0B0B0B] ${
                isConnected 
                  ? 'border-emerald-500/30 shadow-lg shadow-emerald-500/5' 
                  : 'border-[#222222]'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2.5 rounded-xl bg-[#171717] border border-[#2A2A2A]">
                    {getIcon(card.iconName)}
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white font-sans">{card.name}</h3>
                    <span className="text-[10px] font-mono text-[#7A7A7A]">{card.category}</span>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <span className={`inline-flex items-center space-x-1 text-[9px] font-mono font-bold px-2 py-0.5 rounded-full border uppercase ${
                    isConnected
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                      : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                  }`}>
                    {isConnected ? (
                      <>
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                        <span>Conectado</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-3 h-3 text-amber-400" />
                        <span>Não Configurado</span>
                      </>
                    )}
                  </span>
                </div>
              </div>

              <p className="text-[11px] text-[#A0A0A0] leading-relaxed">{card.description}</p>

              {/* Input de Chave / Endpoint opcional */}
              <div className="pt-2 border-t border-[#1F1F1F] space-y-2">
                <div className="flex items-center justify-between text-[10px] font-mono text-[#7A7A7A]">
                  <span>API Key / Token</span>
                  <button
                    type="button"
                    onClick={() => toggleIntegration(card.id)}
                    disabled={!isAdminUser}
                    className="text-[#C9A227] hover:underline cursor-pointer disabled:opacity-50"
                  >
                    {card.isEnabled ? 'Desativar Conector' : 'Ativar Conector'}
                  </button>
                </div>

                <input
                  type="password"
                  value={card.apiKey || ''}
                  onChange={e => handleCardFieldChange(card.id, 'apiKey', e.target.value)}
                  disabled={!isAdminUser || !card.isEnabled}
                  placeholder="••••••••••••••••••••••••••••••••"
                  className="w-full px-3 py-1.5 bg-[#171717] border border-[#222222] rounded-lg text-xs text-white focus:outline-none focus:border-[#C9A227] disabled:opacity-40 font-mono"
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Webhook Global */}
      <div className="pt-4 border-t border-[#222222] space-y-3">
        <h3 className="text-xs font-bold text-white uppercase font-mono tracking-wider">
          Webhook de Notificações em Tempo Real
        </h3>

        <div>
          <label className="block text-xs font-mono text-[#A0A0A0] mb-1">URL Endpoint para recebimento de eventos (POST JSON)</label>
          <div className="relative">
            <ExternalLink className="w-4 h-4 absolute left-3 top-3 text-[#555]" />
            <input
              type="text"
              value={formData.webhookNotificationUrl || ''}
              onChange={e => setFormData(prev => ({ ...prev, webhookNotificationUrl: e.target.value }))}
              disabled={!isAdminUser}
              placeholder="https://api.empresa.com.br/nexus-webhook"
              className="w-full pl-10 pr-4 py-2.5 bg-[#0B0B0B] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#C9A227] disabled:opacity-60 font-mono"
            />
          </div>
        </div>
      </div>

    </form>
  );
};
