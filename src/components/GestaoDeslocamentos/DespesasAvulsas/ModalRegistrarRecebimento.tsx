import React, { useState } from 'react';
import { 
  X, Check, DollarSign, Calendar, FileText, ArrowRight, ShieldCheck, 
  Sparkles, AlertCircle, RotateCcw 
} from 'lucide-react';
import { DespesaAvulsa } from '../types';
import { calcularValoresDespesa, getStatusReembolsoBadge } from './despesaAvulsaUtils';

interface ModalRegistrarRecebimentoProps {
  despesa: DespesaAvulsa | null;
  onClose: () => void;
  onConfirm: (updated: DespesaAvulsa) => void;
}

export const ModalRegistrarRecebimento: React.FC<ModalRegistrarRecebimentoProps> = ({
  despesa,
  onClose,
  onConfirm
}) => {
  if (!despesa) return null;

  const todayStr = new Date().toISOString().split('T')[0];
  const yesterdayStr = new Date(Date.now() - 86400000).toISOString().split('T')[0];

  const calcInicial = calcularValoresDespesa(despesa);

  // Estados locais do modal
  const [valorRecebidoInput, setValorRecebidoInput] = useState<string>(
    calcInicial.valorRecebido > 0 ? calcInicial.valorRecebido.toFixed(2) : calcInicial.valorTotal.toFixed(2)
  );
  const [dataRecebimento, setDataRecebimento] = useState<string>(
    despesa.dataRecebimento || todayStr
  );
  const [observacaoRecebimento, setObservacaoRecebimento] = useState<string>(
    despesa.observacaoRecebimento || ''
  );

  // Valor numérico parseado
  const numRecebido = parseFloat(valorRecebidoInput.replace(',', '.')) || 0;
  const saldoPendenteResultante = Math.max(0, calcInicial.valorTotal - numRecebido);

  // Pré-visualização do status resultante
  let statusResultantePreview: 'recebido' | 'parcial' | 'pendente' = 'pendente';
  if (numRecebido >= calcInicial.valorTotal && calcInicial.valorTotal > 0) {
    statusResultantePreview = 'recebido';
  } else if (numRecebido > 0 && numRecebido < calcInicial.valorTotal) {
    statusResultantePreview = 'parcial';
  } else {
    statusResultantePreview = 'pendente';
  }

  const badgePreview = getStatusReembolsoBadge(
    statusResultantePreview,
    true,
    'usuario',
    numRecebido,
    calcInicial.valorTotal
  );

  const formatMoney = (val: number) => `R$ ${val.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (numRecebido < 0) {
      alert('O valor recebido não pode ser negativo.');
      return;
    }

    const updatedDespesa: DespesaAvulsa = {
      ...despesa,
      valorRecebido: Number(numRecebido.toFixed(2)),
      dataRecebimento: numRecebido > 0 ? (dataRecebimento || todayStr) : undefined,
      observacaoRecebimento: observacaoRecebimento.trim() || undefined,
      statusReembolso: statusResultantePreview
    };

    onConfirm(updatedDespesa);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#121212] border border-[#2A2A2A] rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="p-5 border-b border-[#222222] flex items-center justify-between bg-[#161616]">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-emerald-500/15 border border-emerald-500/30 rounded-xl text-emerald-400">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Registrar Recebimento / Reembolso</h2>
              <p className="text-xs text-[#888]">
                Confirme os valores devolvidos/reembolsados desta despesa
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-white rounded-lg hover:bg-[#222] transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-5">
          
          {/* Card Resumo do Registro */}
          <div className="bg-[#181818] border border-[#262626] rounded-xl p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[10px] font-mono uppercase text-[#888] block">Despesa</span>
                <h3 className="text-sm font-bold text-white leading-tight mt-0.5">{despesa.descricao}</h3>
                <span className="text-xs text-zinc-400">{despesa.data} • {despesa.cidade || 'Local não especificado'}</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-mono uppercase text-[#888] block">Valor Total</span>
                <span className="text-base font-bold font-mono text-emerald-400">
                  {formatMoney(calcInicial.valorTotal)}
                </span>
              </div>
            </div>

            {/* Comparativo: Total vs Recebido vs Pendente */}
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#262626] text-center">
              <div className="bg-[#121212] p-2 rounded-lg border border-[#222]">
                <span className="text-[9px] font-mono text-[#888] block uppercase">Gasto Total</span>
                <span className="text-xs font-mono font-bold text-white">{formatMoney(calcInicial.valorTotal)}</span>
              </div>
              <div className="bg-[#121212] p-2 rounded-lg border border-emerald-500/20">
                <span className="text-[9px] font-mono text-emerald-400 block uppercase">Já Recebido</span>
                <span className="text-xs font-mono font-bold text-emerald-400">{formatMoney(numRecebido)}</span>
              </div>
              <div className="bg-[#121212] p-2 rounded-lg border border-amber-500/20">
                <span className="text-[9px] font-mono text-amber-400 block uppercase">Pendente</span>
                <span className="text-xs font-mono font-bold text-amber-400">{formatMoney(saldoPendenteResultante)}</span>
              </div>
            </div>
          </div>

          {/* Campo: Valor Recebido */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-[#A0A0A0]">
                Valor Efetivamente Recebido (R$) *
              </label>
              <span className="text-[10px] text-zinc-400">
                Pode ser parcial ou total
              </span>
            </div>

            <div className="relative">
              <span className="absolute left-3 top-2.5 text-xs font-mono text-emerald-400 font-bold">R$</span>
              <input
                type="number"
                step="0.01"
                min="0"
                max={calcInicial.valorTotal * 2} // margem para pequenas correções
                required
                value={valorRecebidoInput}
                onChange={(e) => setValorRecebidoInput(e.target.value)}
                className="w-full bg-[#181818] border border-[#333] rounded-lg pl-9 pr-3 py-2 text-sm text-emerald-400 font-mono font-bold focus:border-emerald-500 outline-none"
              />
            </div>

            {/* Botões de Preenchimento Rápido */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => setValorRecebidoInput(calcInicial.valorTotal.toFixed(2))}
                className="text-[11px] px-2.5 py-1 rounded bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 transition cursor-pointer font-medium"
              >
                ✓ Quitar Total ({formatMoney(calcInicial.valorTotal)})
              </button>

              <button
                type="button"
                onClick={() => setValorRecebidoInput((calcInicial.valorTotal / 2).toFixed(2))}
                className="text-[11px] px-2.5 py-1 rounded bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 transition cursor-pointer font-medium"
              >
                ½ 50% ({formatMoney(calcInicial.valorTotal / 2)})
              </button>

              <button
                type="button"
                onClick={() => setValorRecebidoInput('0.00')}
                className="text-[11px] px-2.5 py-1 rounded bg-[#1F1F1F] hover:bg-[#282828] text-zinc-400 hover:text-white border border-[#333] transition cursor-pointer"
              >
                <RotateCcw className="w-3 h-3 inline mr-1" />
                Zerar (Pendente)
              </button>
            </div>
          </div>

          {/* Campo: Data do Recebimento */}
          {numRecebido > 0 && (
            <div className="space-y-1.5 animate-in fade-in">
              <label className="block text-xs font-semibold text-[#A0A0A0]">
                Data do Recebimento / Reembolso *
              </label>
              <div className="space-y-1.5">
                <input
                  type="date"
                  required
                  value={dataRecebimento}
                  onChange={(e) => setDataRecebimento(e.target.value)}
                  className="w-full bg-[#181818] border border-[#333] rounded-lg px-3 py-2 text-xs text-white focus:border-emerald-500 outline-none"
                />
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setDataRecebimento(todayStr)}
                    className={`text-[10px] px-2 py-0.5 rounded border transition cursor-pointer ${
                      dataRecebimento === todayStr 
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 font-bold' 
                        : 'bg-[#1A1A1A] text-[#888] border-[#333] hover:text-white'
                    }`}
                  >
                    Hoje
                  </button>
                  <button
                    type="button"
                    onClick={() => setDataRecebimento(yesterdayStr)}
                    className={`text-[10px] px-2 py-0.5 rounded border transition cursor-pointer ${
                      dataRecebimento === yesterdayStr 
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 font-bold' 
                        : 'bg-[#1A1A1A] text-[#888] border-[#333] hover:text-white'
                    }`}
                  >
                    Ontem
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Campo: Observações do Recebimento */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#A0A0A0]">
              Observação sobre o Recebimento (Opcional)
            </label>
            <input
              type="text"
              placeholder="ex: Transferência PIX realizada pelo Financeiro, lote #45..."
              value={observacaoRecebimento}
              onChange={(e) => setObservacaoRecebimento(e.target.value)}
              className="w-full bg-[#181818] border border-[#333] rounded-lg px-3 py-2 text-xs text-white focus:border-emerald-500 outline-none"
            />
          </div>

          {/* Status Resultante */}
          <div className="bg-[#181818] border border-[#2A2A2A] rounded-xl p-3 flex items-center justify-between">
            <span className="text-xs text-zinc-300">Status resultante da despesa:</span>
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${badgePreview.bgClass}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${badgePreview.dotClass}`} />
              {badgePreview.label}
            </span>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-[#222]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-[#222] hover:bg-[#333] text-zinc-400 hover:text-white rounded-lg text-xs font-medium transition cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-black font-bold rounded-lg text-xs transition shadow-lg cursor-pointer flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>Salvar Recebimento</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
