import React, { useState, useEffect } from 'react';
import { Comissao, Phase } from '../types/types';
import { X, Save, DollarSign, Calendar, User, FileText, AlertCircle } from 'lucide-react';
import { PHASE_LABELS } from '../utils/relatorioComercialUtils';

interface ModalEditarDadosComerciaisProps {
  comissao: Comissao | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updated: Comissao) => void;
}

export const ModalEditarDadosComerciais: React.FC<ModalEditarDadosComerciaisProps> = ({
  comissao,
  isOpen,
  onClose,
  onSave
}) => {
  const [dataInicioNegociacao, setDataInicioNegociacao] = useState<string>('');
  const [dataFechamentoComercial, setDataFechamentoComercial] = useState<string>('');
  const [dataAssinatura, setDataAssinatura] = useState<string>('');
  const [valorInicial, setValorInicial] = useState<string>('');
  const [valorFinal, setValorFinal] = useState<string>('');
  const [responsavelComercial, setResponsavelComercial] = useState<string>('');
  const [phase, setPhase] = useState<Phase>('prospeccao');
  const [motivoPerda, setMotivoPerda] = useState<string>('');
  const [observacoes, setObservacoes] = useState<string>('');

  useEffect(() => {
    if (comissao) {
      setDataInicioNegociacao(comissao.dataInicioNegociacao || comissao.negotiationStartDate || '');
      setDataFechamentoComercial(
        comissao.dataFechamentoComercial || 
        comissao.negotiationEndDate || 
        (['confirmado', 'contrato', 'arrecadacao', 'pre_evento', 'concluido'].includes(comissao.phase) ? (comissao.signatureDate || '') : '')
      );
      setDataAssinatura(comissao.signatureDate || '');
      setValorInicial(comissao.valorInicial !== undefined && comissao.valorInicial !== null ? comissao.valorInicial.toString() : '');
      setValorFinal(comissao.projectValue !== undefined && comissao.projectValue !== null ? comissao.projectValue.toString() : (comissao.fundraisingGoal?.toString() || ''));
      setResponsavelComercial(comissao.responsavelComercial || comissao.andamentoResponsible || comissao.responsavel || '');
      setPhase(comissao.phase || 'prospeccao');
      setMotivoPerda(comissao.andamentoPerdaMotivo || comissao.observacaoPerdido || comissao.cancelamentoInfo?.motivoCancelamento || '');
      setObservacoes(comissao.commissionNotes || comissao.observacoesInternas || '');
    }
  }, [comissao]);

  if (!isOpen || !comissao) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const parsedValInicial = valorInicial.trim() !== '' ? Number(valorInicial) : undefined;
    const parsedValFinal = valorFinal.trim() !== '' ? Number(valorFinal) : undefined;

    const updated: Comissao = {
      ...comissao,
      dataInicioNegociacao: dataInicioNegociacao.trim() || undefined,
      negotiationStartDate: dataInicioNegociacao.trim() || comissao.negotiationStartDate,
      dataFechamentoComercial: dataFechamentoComercial.trim() || undefined,
      negotiationEndDate: dataFechamentoComercial.trim() || comissao.negotiationEndDate,
      signatureDate: dataAssinatura.trim() || undefined,
      valorInicial: parsedValInicial,
      projectValue: parsedValFinal !== undefined ? parsedValFinal : comissao.projectValue,
      responsavelComercial: responsavelComercial.trim() || undefined,
      andamentoResponsible: responsavelComercial.trim() || comissao.andamentoResponsible,
      phase,
      andamentoPerdaMotivo: ['perdido', 'cancelado'].includes(phase) ? (motivoPerda.trim() || undefined) : comissao.andamentoPerdaMotivo,
      commissionNotes: observacoes.trim() || comissao.commissionNotes
    };

    onSave(updated);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl relative">
        <div className="flex justify-between items-start pb-3 border-b border-[#2A2A2A]">
          <div>
            <span className="text-[10px] font-mono font-bold text-[#C9A227] uppercase tracking-wider block">
              Atualização Comercial
            </span>
            <h3 className="text-base font-bold text-white font-sans mt-0.5">
              {comissao.name}
            </h3>
            <p className="text-xs text-[#8A8A8A] mt-0.5">
              {comissao.university} • {comissao.course} • Formatura {comissao.graduationYear}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-[#7A7A7A] hover:text-white rounded-lg hover:bg-[#2A2A2A] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Alerta de conformidade histórica */}
          <div className="bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-3 flex items-start space-x-2.5 text-[#B8B8B8]">
            <AlertCircle className="w-4 h-4 text-[#C9A227] shrink-0 mt-0.5" />
            <p className="text-[11px] leading-relaxed">
              Preencha as datas efetivas e valores acordados. Campos não preenchidos serão exibidos como <strong>"Não informado"</strong> no relatório sem inventar dados retroativos.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* Data Início Negociação */}
            <div>
              <label className="block text-[10px] font-mono font-bold text-[#8A8A8A] uppercase mb-1 flex items-center">
                <Calendar className="w-3 h-3 mr-1 text-[#C9A227]" />
                Início Efetivo da Negociação
              </label>
              <input
                type="date"
                value={dataInicioNegociacao}
                onChange={(e) => setDataInicioNegociacao(e.target.value)}
                className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#C9A227]"
              />
              <span className="text-[9px] text-[#666] mt-0.5 block">Início das tratativas comerciais</span>
            </div>

            {/* Data Fechamento Comercial */}
            <div>
              <label className="block text-[10px] font-mono font-bold text-[#8A8A8A] uppercase mb-1 flex items-center">
                <Calendar className="w-3 h-3 mr-1 text-emerald-400" />
                Fechamento Comercial Efetivo
              </label>
              <input
                type="date"
                value={dataFechamentoComercial}
                onChange={(e) => setDataFechamentoComercial(e.target.value)}
                className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#C9A227]"
              />
              <span className="text-[9px] text-[#666] mt-0.5 block">Momento do acordo comercial</span>
            </div>

            {/* Data Assinatura Contrato */}
            <div>
              <label className="block text-[10px] font-mono font-bold text-[#8A8A8A] uppercase mb-1 flex items-center">
                <FileText className="w-3 h-3 mr-1 text-[#C9A227]" />
                Assinatura do Contrato
              </label>
              <input
                type="date"
                value={dataAssinatura}
                onChange={(e) => setDataAssinatura(e.target.value)}
                className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#C9A227]"
              />
              <span className="text-[9px] text-[#666] mt-0.5 block">Formalização jurídica/assinatura</span>
            </div>

            {/* Responsável Comercial */}
            <div>
              <label className="block text-[10px] font-mono font-bold text-[#8A8A8A] uppercase mb-1 flex items-center">
                <User className="w-3 h-3 mr-1 text-[#C9A227]" />
                Responsável Comercial
              </label>
              <input
                type="text"
                placeholder="Nome do responsável comercial"
                value={responsavelComercial}
                onChange={(e) => setResponsavelComercial(e.target.value)}
                className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl px-3 py-2 text-white placeholder-[#555] focus:outline-none focus:border-[#C9A227]"
              />
              <span className="text-[9px] text-[#666] mt-0.5 block">Executivo de contas / Negociador</span>
            </div>

            {/* Valor Inicial Negociado */}
            <div>
              <label className="block text-[10px] font-mono font-bold text-[#8A8A8A] uppercase mb-1 flex items-center">
                <DollarSign className="w-3 h-3 mr-1 text-[#C9A227]" />
                Valor Inicial Negociado (R$)
              </label>
              <input
                type="number"
                step="any"
                placeholder="Ex: 500000"
                value={valorInicial}
                onChange={(e) => setValorInicial(e.target.value)}
                className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl px-3 py-2 text-white placeholder-[#555] focus:outline-none focus:border-[#C9A227]"
              />
              <span className="text-[9px] text-[#666] mt-0.5 block">Primeira proposta / valor de abertura</span>
            </div>

            {/* Valor Final Negociado */}
            <div>
              <label className="block text-[10px] font-mono font-bold text-[#8A8A8A] uppercase mb-1 flex items-center">
                <DollarSign className="w-3 h-3 mr-1 text-emerald-400" />
                Valor Final Negociado (R$)
              </label>
              <input
                type="number"
                step="any"
                placeholder="Ex: 620000"
                value={valorFinal}
                onChange={(e) => setValorFinal(e.target.value)}
                className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl px-3 py-2 text-white placeholder-[#555] focus:outline-none focus:border-[#C9A227]"
              />
              <span className="text-[9px] text-[#666] mt-0.5 block">Valor final fechado do projeto</span>
            </div>
          </div>

          {/* Status da Negociação */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 border-t border-[#2A2A2A]">
            <div>
              <label className="block text-[10px] font-mono font-bold text-[#8A8A8A] uppercase mb-1">
                Status da Negociação
              </label>
              <select
                value={phase}
                onChange={(e) => setPhase(e.target.value as Phase)}
                className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#C9A227]"
              >
                {Object.entries(PHASE_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>{label}</option>
                ))}
              </select>
            </div>

            {/* Motivo da Perda (caso seja perdido ou cancelado) */}
            {['perdido', 'cancelado'].includes(phase) && (
              <div>
                <label className="block text-[10px] font-mono font-bold text-rose-400 uppercase mb-1">
                  Motivo da Perda / Cancelamento
                </label>
                <input
                  type="text"
                  placeholder="Ex: Concorrência desleal, desistência da comissão"
                  value={motivoPerda}
                  onChange={(e) => setMotivoPerda(e.target.value)}
                  className="w-full bg-[#0B0B0B] border border-rose-500/30 rounded-xl px-3 py-2 text-white placeholder-[#555] focus:outline-none focus:border-rose-400"
                />
              </div>
            )}
          </div>

          {/* Observações Comerciais */}
          <div>
            <label className="block text-[10px] font-mono font-bold text-[#8A8A8A] uppercase mb-1">
              Notas & Histórico Comercial
            </label>
            <textarea
              rows={2}
              placeholder="Histórico relevante das negociações..."
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
              className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-2.5 text-white placeholder-[#555] focus:outline-none focus:border-[#C9A227]"
            />
          </div>

          <div className="pt-3 border-t border-[#2A2A2A] flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-[#0B0B0B] hover:bg-[#2A2A2A] text-[#8A8A8A] hover:text-white font-mono text-xs rounded-xl cursor-pointer transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-[#C9A227] hover:bg-[#B8860B] text-black font-mono font-bold text-xs rounded-xl uppercase flex items-center cursor-pointer shadow-lg transition-colors"
            >
              <Save className="w-4 h-4 mr-1.5" /> Salvar Histórico Comercial
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
