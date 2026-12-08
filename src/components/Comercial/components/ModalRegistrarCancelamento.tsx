import React, { useState, useEffect } from 'react';
import { X, AlertTriangle, AlertOctagon, Calendar, User, DollarSign, Percent, FileText, Check } from 'lucide-react';
import { Comissao, CancelamentoInfo, MOTIVOS_CANCELAMENTO_PADRAO, Phase } from '../types/types';
import { getTodayStrSaoPaulo } from '../../../utils/dateUtils';

interface ModalRegistrarCancelamentoProps {
  turma: Comissao | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (turma: Comissao, cancelamentoInfo: CancelamentoInfo) => void;
  currentUserName?: string;
}

export const ModalRegistrarCancelamento: React.FC<ModalRegistrarCancelamentoProps> = ({
  turma,
  isOpen,
  onClose,
  onConfirm,
  currentUserName = 'Operador Comercial'
}) => {
  if (!isOpen || !turma) return null;

  const todayStr = getTodayStrSaoPaulo();

  const [dataCancelamento, setDataCancelamento] = useState<string>(todayStr);
  const [motivoSelecionado, setMotivoSelecionado] = useState<string>(MOTIVOS_CANCELAMENTO_PADRAO[0]);
  const [motivoOutro, setMotivoOutro] = useState<string>('');
  const [responsavel, setResponsavel] = useState<string>(
    turma.responsavel || turma.andamentoResponsible || currentUserName
  );
  const [valorContrato, setValorContrato] = useState<number>(turma.projectValue || 0);
  const [percentualAdesao, setPercentualAdesao] = useState<number>(() => {
    if (turma.currentMembershipPercent !== undefined) return turma.currentMembershipPercent;
    if (turma.totalStudentsExpected && turma.totalStudentsExpected > 0) {
      return Math.round((turma.studentCount / turma.totalStudentsExpected) * 100);
    }
    return 0;
  });
  const [observacoes, setObservacoes] = useState<string>('');
  const [erroValidacao, setErroValidacao] = useState<string | null>(null);

  // Reset values when opened for a new turma
  useEffect(() => {
    if (turma) {
      setDataCancelamento(getTodayStrSaoPaulo());
      setMotivoSelecionado(MOTIVOS_CANCELAMENTO_PADRAO[0]);
      setMotivoOutro('');
      setResponsavel(turma.responsavel || turma.andamentoResponsible || currentUserName);
      setValorContrato(turma.projectValue || 0);
      const calculatedAdesao = turma.currentMembershipPercent !== undefined 
        ? turma.currentMembershipPercent 
        : (turma.totalStudentsExpected && turma.totalStudentsExpected > 0 
            ? Math.round((turma.studentCount / turma.totalStudentsExpected) * 100) 
            : 0);
      setPercentualAdesao(calculatedAdesao);
      setObservacoes('');
      setErroValidacao(null);
    }
  }, [turma, currentUserName]);

  const handleSalvar = (e: React.FormEvent) => {
    e.preventDefault();

    if (!dataCancelamento) {
      setErroValidacao('Informe a data do cancelamento.');
      return;
    }

    if (!motivoSelecionado) {
      setErroValidacao('Selecione um motivo para o cancelamento.');
      return;
    }

    if (motivoSelecionado === 'Outro' && !motivoOutro.trim()) {
      setErroValidacao('Por favor, especifique o motivo no campo "Outro".');
      return;
    }

    if (!responsavel.trim()) {
      setErroValidacao('Informe o nome do responsável pelo registro.');
      return;
    }

    const cancelamentoInfo: CancelamentoInfo = {
      dataCancelamento,
      motivoCancelamento: motivoSelecionado === 'Outro' ? motivoOutro.trim() : motivoSelecionado,
      motivoOutro: motivoSelecionado === 'Outro' ? motivoOutro.trim() : undefined,
      responsavelCancelamento: responsavel.trim(),
      valorContratoCancelado: Number(valorContrato) || 0,
      percentualAdesaoCancelamento: Number(percentualAdesao) || 0,
      observacoes: observacoes.trim() || undefined,
      etapaAnterior: turma.phase as Phase,
      dataRegistro: new Date().toISOString()
    };

    onConfirm(turma, cancelamentoInfo);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div 
        className="relative w-full max-w-xl bg-[#141414] border border-rose-500/40 rounded-2xl shadow-2xl overflow-hidden my-8"
        role="dialog"
        aria-modal="true"
      >
        {/* Header com destaque vermelho */}
        <div className="bg-gradient-to-r from-rose-950/80 via-[#1A1114] to-[#141414] border-b border-rose-500/30 p-5 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-rose-500/20 text-rose-400 rounded-xl border border-rose-500/30">
              <AlertOctagon className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase font-bold text-rose-400 tracking-wider">
                Módulo Comercial / Contratos
              </span>
              <h2 className="text-lg font-bold text-white font-sans">
                Registrar Cancelamento de Turma
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-xl transition-all"
            title="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Resumo da Turma Identificada */}
        <div className="bg-[#1C1517] px-6 py-3 border-b border-[#2D2024] flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-sm font-bold text-white block">{turma.name}</span>
            <span className="text-xs text-zinc-400 font-mono">
              {turma.university} • {turma.cidade || 'São Paulo'} • {turma.year}/{turma.period}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono px-2 py-0.5 bg-zinc-800 text-zinc-300 rounded border border-zinc-700">
              Etapa Atual: <strong className="capitalize text-[#C9A227]">{turma.phase}</strong>
            </span>
            <span className="text-[11px] font-mono px-2 py-0.5 bg-emerald-500/10 text-emerald-400 rounded border border-emerald-500/30">
              R$ {(turma.projectValue || 0).toLocaleString('pt-BR')}
            </span>
          </div>
        </div>

        {/* Formulário */}
        <form onSubmit={handleSalvar} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Caixa de Atenção e Integridade dos Dados */}
          <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-start space-x-3">
            <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            <div className="text-xs space-y-1">
              <strong className="text-rose-300 font-bold block">
                Preservação Integral do Histórico Comercial
              </strong>
              <p className="text-zinc-300 leading-relaxed">
                O registro de cancelamento <strong>NÃO excluirá a turma nem o contrato</strong>. Toda a negociação original, 
                valores e histórico serão mantidos intactos, alterando apenas a situação da turma para 
                <span className="text-rose-400 font-mono font-bold ml-1">🔴 CANCELADO</span>.
              </p>
            </div>
          </div>

          {erroValidacao && (
            <div className="p-3 bg-red-950/60 border border-red-500/50 rounded-lg text-red-300 text-xs flex items-center gap-2">
              <AlertOctagon className="w-4 h-4 shrink-0" />
              <span>{erroValidacao}</span>
            </div>
          )}

          {/* Linha 1: Data do Cancelamento & Responsável */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono font-bold text-zinc-300 uppercase mb-1.5 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-rose-400" />
                Data do Cancelamento *
              </label>
              <input
                type="date"
                required
                value={dataCancelamento}
                onChange={(e) => setDataCancelamento(e.target.value)}
                className="w-full bg-[#0D0D0D] border border-zinc-700 focus:border-rose-500 rounded-xl px-3 py-2 text-sm text-white font-mono outline-none transition-all"
              />
              <span className="text-[10px] text-zinc-500 font-mono block mt-1">Preenchido com a data atual</span>
            </div>

            <div>
              <label className="block text-xs font-mono font-bold text-zinc-300 uppercase mb-1.5 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-rose-400" />
                Responsável pelo Registro *
              </label>
              <input
                type="text"
                required
                value={responsavel}
                onChange={(e) => setResponsavel(e.target.value)}
                placeholder="Ex: João Silva"
                className="w-full bg-[#0D0D0D] border border-zinc-700 focus:border-rose-500 rounded-xl px-3 py-2 text-sm text-white outline-none transition-all"
              />
              <span className="text-[10px] text-zinc-500 font-mono block mt-1">Usuário registrando o cancelamento</span>
            </div>
          </div>

          {/* Linha 2: Motivo do Cancelamento */}
          <div>
            <label className="block text-xs font-mono font-bold text-zinc-300 uppercase mb-1.5 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-rose-400" />
              Motivo do Cancelamento *
            </label>
            <select
              value={motivoSelecionado}
              onChange={(e) => setMotivoSelecionado(e.target.value)}
              className="w-full bg-[#0D0D0D] border border-zinc-700 focus:border-rose-500 rounded-xl px-3 py-2 text-sm text-white outline-none transition-all"
            >
              {MOTIVOS_CANCELAMENTO_PADRAO.map((motivo) => (
                <option key={motivo} value={motivo} className="bg-[#1A1A1A]">
                  {motivo}
                </option>
              ))}
            </select>
          </div>

          {/* Campo adicional para "Outro" */}
          {motivoSelecionado === 'Outro' && (
            <div className="bg-[#1B1214] border border-rose-500/30 rounded-xl p-3">
              <label className="block text-xs font-mono font-bold text-rose-300 uppercase mb-1.5">
                Descreva o Motivo Específico *
              </label>
              <input
                type="text"
                required
                value={motivoOutro}
                onChange={(e) => setMotivoOutro(e.target.value)}
                placeholder="Especifique detalhadamente a razão do cancelamento..."
                className="w-full bg-[#0D0D0D] border border-zinc-700 focus:border-rose-500 rounded-lg px-3 py-2 text-sm text-white outline-none"
              />
            </div>
          )}

          {/* Linha 3: Valor no Cancelamento & Adesão */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono font-bold text-zinc-300 uppercase mb-1.5 flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 text-rose-400" />
                Valor do Contrato no Cancelamento (R$) *
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                required
                value={valorContrato}
                onChange={(e) => setValorContrato(Number(e.target.value))}
                className="w-full bg-[#0D0D0D] border border-zinc-700 focus:border-rose-500 rounded-xl px-3 py-2 text-sm text-white font-mono outline-none transition-all"
              />
              <span className="text-[10px] text-zinc-500 font-mono block mt-1">
                Puxado do contrato original: R$ {(turma.projectValue || 0).toLocaleString('pt-BR')}
              </span>
            </div>

            <div>
              <label className="block text-xs font-mono font-bold text-zinc-300 uppercase mb-1.5 flex items-center gap-1.5">
                <Percent className="w-3.5 h-3.5 text-rose-400" />
                Adesão no Momento do Cancelamento (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={percentualAdesao}
                onChange={(e) => setPercentualAdesao(Number(e.target.value))}
                className="w-full bg-[#0D0D0D] border border-zinc-700 focus:border-rose-500 rounded-xl px-3 py-2 text-sm text-white font-mono outline-none transition-all"
              />
              <span className="text-[10px] text-zinc-500 font-mono block mt-1">
                Adesão estimada de formandos ({turma.studentCount} alunos)
              </span>
            </div>
          </div>

          {/* Linha 4: Observações adicionais */}
          <div>
            <label className="block text-xs font-mono font-bold text-zinc-300 uppercase mb-1.5">
              Observações Adicionais
            </label>
            <textarea
              rows={3}
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
              placeholder="Descreva detalhes relevantes sobre as tratativas de cancelamento, reuniões, restituições ou acordos..."
              className="w-full bg-[#0D0D0D] border border-zinc-700 focus:border-rose-500 rounded-xl px-3 py-2 text-sm text-white outline-none resize-none transition-all"
            />
          </div>

          {/* Footer com botões de ação */}
          <div className="pt-3 border-t border-zinc-800 flex flex-col sm:flex-row items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-mono font-bold uppercase rounded-xl transition-all"
            >
              Voltar / Fechar
            </button>
            <button
              type="submit"
              className="w-full sm:w-auto px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-mono font-bold uppercase rounded-xl transition-all shadow-lg shadow-rose-900/40 flex items-center justify-center gap-2 border border-rose-400"
            >
              <AlertOctagon className="w-4 h-4" />
              Confirmar Cancelamento
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
