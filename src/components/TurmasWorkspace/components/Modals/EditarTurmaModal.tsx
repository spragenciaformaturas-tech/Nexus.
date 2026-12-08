import React, { useState, useEffect } from 'react';
import { Comissao, Phase, Faculdade, BonusRule } from '../../types/types';
import { X, Edit, Save, Trash2 } from 'lucide-react';

interface EditarTurmaModalProps {
  comissao: Comissao | null;
  isOpen: boolean;
  onClose: () => void;
  faculdades: Faculdade[];
  onSubmit: (updated: Comissao) => void;
}

export const EditarTurmaModal: React.FC<EditarTurmaModalProps> = ({
  comissao,
  isOpen,
  onClose,
  faculdades,
  onSubmit
}) => {
  const [formData, setFormData] = useState<Partial<Comissao>>({});
  const [activeTab, setActiveTab] = useState<'geral' | 'financeiro' | 'transicao'>('geral');

  useEffect(() => {
    if (comissao) {
      setFormData({ ...comissao });
    }
  }, [comissao]);

  if (!isOpen || !comissao) return null;

  const handleChange = (field: keyof Comissao, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ ...comissao, ...formData } as Comissao);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
        <div className="flex justify-between items-center pb-3 border-b border-[#2A2A2A]">
          <div className="flex items-center space-x-2">
            <Edit className="w-4 h-4 text-[#C9A227]" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
              Editar Turma: {comissao.name}
            </h3>
          </div>
          <button onClick={onClose} className="text-[#7A7A7A] hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Headers */}
        <div className="flex border-b border-[#2A2A2A] space-x-4">
          {[
            { id: 'geral', label: 'Dados Gerais' },
            { id: 'financeiro', label: 'Financeiro & Bônus' },
            { id: 'transicao', label: 'Handoff / Pós-Assinatura' }
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as any)}
              className={`pb-2 text-xs font-mono font-bold uppercase cursor-pointer border-b-2 ${
                activeTab === t.id ? 'border-[#C9A227] text-[#C9A227]' : 'border-transparent text-[#7A7A7A] hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {activeTab === 'geral' && (
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="col-span-2">
                <label className="block text-[10px] font-mono text-[#7A7A7A] uppercase mb-1">Nome da Turma</label>
                <input
                  type="text"
                  value={formData.name || ''}
                  onChange={(e) => handleChange('name', e.target.value)}
                  className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-2.5 text-white focus:outline-none focus:border-[#C9A227]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#7A7A7A] uppercase mb-1">Curso</label>
                <input
                  type="text"
                  value={formData.course || ''}
                  onChange={(e) => handleChange('course', e.target.value)}
                  className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-2.5 text-white focus:outline-none focus:border-[#C9A227]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#7A7A7A] uppercase mb-1">Universidade</label>
                <input
                  type="text"
                  value={formData.university || ''}
                  onChange={(e) => handleChange('university', e.target.value)}
                  className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-2.5 text-white focus:outline-none focus:border-[#C9A227]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#7A7A7A] uppercase mb-1">Cidade</label>
                <input
                  type="text"
                  value={formData.cidade || ''}
                  onChange={(e) => handleChange('cidade', e.target.value)}
                  className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-2.5 text-white focus:outline-none focus:border-[#C9A227]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#7A7A7A] uppercase mb-1">Fase Atual</label>
                <select
                  value={formData.phase || 'prospeccao'}
                  onChange={(e) => handleChange('phase', e.target.value as Phase)}
                  className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-2.5 text-white focus:outline-none focus:border-[#C9A227]"
                >
                  <option value="prospeccao">Prospecção</option>
                  <option value="negociacao">Negociação</option>
                  <option value="confirmado">Confirmado</option>
                  <option value="contrato">Assinado</option>
                  <option value="perdido">Perdido</option>
                </select>
              </div>
            </div>
          )}

          {activeTab === 'financeiro' && (
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-[10px] font-mono text-[#7A7A7A] uppercase mb-1">Valor do Projeto (R$)</label>
                <input
                  type="number"
                  value={formData.projectValue || 0}
                  onChange={(e) => handleChange('projectValue', Number(e.target.value))}
                  className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-2.5 text-white focus:outline-none focus:border-[#C9A227]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#7A7A7A] uppercase mb-1">% Comissão Base</label>
                <input
                  type="number"
                  value={formData.commissionPercent || 10}
                  onChange={(e) => handleChange('commissionPercent', Number(e.target.value))}
                  className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-2.5 text-white focus:outline-none focus:border-[#C9A227]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#7A7A7A] uppercase mb-1">Meta de Adesão (%)</label>
                <input
                  type="number"
                  value={formData.membershipGoal || 70}
                  onChange={(e) => handleChange('membershipGoal', Number(e.target.value))}
                  className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-2.5 text-white focus:outline-none focus:border-[#C9A227]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#7A7A7A] uppercase mb-1">Adesão Atual (%)</label>
                <input
                  type="number"
                  value={formData.currentMembershipPercent || 0}
                  onChange={(e) => handleChange('currentMembershipPercent', Number(e.target.value))}
                  className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-2.5 text-white focus:outline-none focus:border-[#C9A227]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#7A7A7A] uppercase mb-1">Valor Inicial Negociado (R$)</label>
                <input
                  type="number"
                  placeholder="Ex: 400000"
                  value={formData.valorInicial ?? ''}
                  onChange={(e) => handleChange('valorInicial', e.target.value ? Number(e.target.value) : undefined)}
                  className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-2.5 text-white focus:outline-none focus:border-[#C9A227]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#7A7A7A] uppercase mb-1">Início da Negociação</label>
                <input
                  type="date"
                  value={formData.dataInicioNegociacao || formData.negotiationStartDate || ''}
                  onChange={(e) => {
                    handleChange('dataInicioNegociacao', e.target.value);
                    handleChange('negotiationStartDate', e.target.value);
                  }}
                  className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-2.5 text-white focus:outline-none focus:border-[#C9A227]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#7A7A7A] uppercase mb-1">Fechamento Comercial</label>
                <input
                  type="date"
                  value={formData.dataFechamentoComercial || formData.negotiationEndDate || ''}
                  onChange={(e) => {
                    handleChange('dataFechamentoComercial', e.target.value);
                    handleChange('negotiationEndDate', e.target.value);
                  }}
                  className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-2.5 text-white focus:outline-none focus:border-[#C9A227]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#7A7A7A] uppercase mb-1">Data Assinatura Contrato</label>
                <input
                  type="date"
                  value={formData.signatureDate || ''}
                  onChange={(e) => handleChange('signatureDate', e.target.value)}
                  className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-2.5 text-white focus:outline-none focus:border-[#C9A227]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#7A7A7A] uppercase mb-1">Responsável Comercial</label>
                <input
                  type="text"
                  placeholder="Nome do responsável comercial"
                  value={formData.responsavelComercial || formData.andamentoResponsible || ''}
                  onChange={(e) => {
                    handleChange('responsavelComercial', e.target.value);
                    handleChange('andamentoResponsible', e.target.value);
                  }}
                  className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-2.5 text-white focus:outline-none focus:border-[#C9A227]"
                />
              </div>
            </div>
          )}

          {activeTab === 'transicao' && (
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-[10px] font-mono text-[#7A7A7A] uppercase mb-1">Resp. Atendimento</label>
                <input
                  type="text"
                  placeholder="Nome do responsável pelo atendimento"
                  value={formData.atendimentoResponsavel || ''}
                  onChange={(e) => handleChange('atendimentoResponsavel', e.target.value)}
                  className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-2.5 text-white focus:outline-none focus:border-[#C9A227]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#7A7A7A] uppercase mb-1">Resp. Financeiro</label>
                <input
                  type="text"
                  placeholder="Nome do responsável financeiro"
                  value={formData.financeiroResponsavel || ''}
                  onChange={(e) => handleChange('financeiroResponsavel', e.target.value)}
                  className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-2.5 text-white focus:outline-none focus:border-[#C9A227]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#7A7A7A] uppercase mb-1">Data Handoff</label>
                <input
                  type="date"
                  value={formData.handoffDate || ''}
                  onChange={(e) => handleChange('handoffDate', e.target.value)}
                  className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-2.5 text-white focus:outline-none focus:border-[#C9A227]"
                />
              </div>
            </div>
          )}

          <div className="pt-3 border-t border-[#2A2A2A] flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-[#0B0B0B] hover:bg-[#2A2A2A] text-[#7A7A7A] hover:text-white font-mono text-xs rounded-xl cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-[#C9A227] hover:bg-[#B8860B] text-black font-mono font-bold text-xs rounded-xl uppercase flex items-center cursor-pointer"
            >
              <Save className="w-4 h-4 mr-1.5" /> Salvar Alterações
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
