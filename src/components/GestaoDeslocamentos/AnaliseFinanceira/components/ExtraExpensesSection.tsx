import React, { useState } from 'react';
import { Plus, Trash2, Tag, DollarSign, X, Check, FileText } from 'lucide-react';
import { DespesaExtra } from '../types';
import { formatCurrency } from '../utils/financialFormatters';

export const CATEGORIAS_EXTRA = [
  'Estacionamento',
  'Uber',
  'Táxi',
  'Lavagem',
  'Manutenção emergencial',
  'Alimentação extra',
  'Outros'
] as const;

interface ExtraExpensesSectionProps {
  despesas: DespesaExtra[];
  onAddDespesa: (novaDespesa: DespesaExtra) => void;
  onRemoveDespesa: (id: string) => void;
}

export const ExtraExpensesSection: React.FC<ExtraExpensesSectionProps> = ({
  despesas,
  onAddDespesa,
  onRemoveDespesa
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [categoria, setCategoria] = useState<string>('Estacionamento');
  const [descricao, setDescricao] = useState('');
  const [valorGasto, setValorGasto] = useState<number | ''>('');
  const [valorEmpresa, setValorEmpresa] = useState<number | ''>('');

  const totalGasto = despesas.reduce((acc, curr) => acc + (curr.valorGasto || 0), 0);
  const totalReembolsado = despesas.reduce((acc, curr) => acc + (curr.valorEmpresa || 0), 0);
  const saldoExtras = totalReembolsado - totalGasto;

  const handleSubmitNewExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!valorGasto || Number(valorGasto) <= 0) {
      alert('Informe um valor de gasto válido.');
      return;
    }

    const nova: DespesaExtra = {
      id: `ex_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      categoria,
      descricao: descricao.trim() || categoria,
      valorGasto: Number(valorGasto) || 0,
      valorEmpresa: valorEmpresa !== '' ? Number(valorEmpresa) : Number(valorGasto)
    };

    onAddDespesa(nova);

    // Reset Form
    setCategoria('Estacionamento');
    setDescricao('');
    setValorGasto('');
    setValorEmpresa('');
    setIsModalOpen(false);
  };

  return (
    <div className="bg-[#121212] border border-[#2A2A2A] rounded-xl p-5 shadow-lg space-y-4">
      <div className="flex items-center justify-between border-b border-[#222222] pb-3">
        <div className="flex items-center space-x-2">
          <Tag className="w-5 h-5 text-teal-400" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
            Despesas Extras e Avulsas da Viagem
          </h3>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="bg-[#181818] hover:bg-[#222] text-[#C9A227] border border-[#C9A227]/30 text-xs px-3 py-1.5 rounded-lg transition cursor-pointer flex items-center gap-1 font-semibold"
        >
          <Plus className="w-4 h-4" />
          <span>Cadastrar Despesa Extra</span>
        </button>
      </div>

      {/* Resumo de Despesas Extras */}
      {despesas.length === 0 ? (
        <div className="text-center py-6 text-[#A0A0A0] text-xs border border-dashed border-[#222] rounded-lg">
          Nenhuma despesa extra cadastrada para este deslocamento.
        </div>
      ) : (
        <div className="space-y-3">
          <div className="divide-y divide-[#222222] border border-[#222222] rounded-lg overflow-hidden bg-[#181818]">
            {despesas.map((item) => (
              <div
                key={item.id}
                className="p-3 flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-2 hover:bg-[#1f1f1f] transition"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center space-x-2">
                    <span className="bg-[#121212] text-teal-300 px-2 py-0.5 rounded text-[10px] font-mono border border-teal-500/20 font-bold">
                      {item.categoria}
                    </span>
                    <span className="font-bold text-white">{item.descricao || item.categoria}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end space-x-4 font-mono">
                  <div>
                    <span className="text-[10px] text-[#A0A0A0] block">Gasto:</span>
                    <span className="text-white font-bold">{formatCurrency(item.valorGasto)}</span>
                  </div>

                  <div>
                    <span className="text-[10px] text-[#A0A0A0] block">Empresa:</span>
                    <span className="text-sky-400 font-bold">
                      {formatCurrency(item.valorEmpresa || 0)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemoveDespesa(item.id)}
                    className="text-rose-400 hover:text-rose-300 p-1.5 rounded hover:bg-rose-500/10 cursor-pointer transition"
                    title="Remover Despesa Extra"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-between items-center text-xs font-mono bg-[#181818] p-3 rounded-lg border border-[#222]">
            <span className="text-[#A0A0A0]">Total Despesas Extras:</span>
            <div className="space-x-3">
              <span className="text-white">Gasto: <strong>{formatCurrency(totalGasto)}</strong></span>
              <span className="text-sky-400">Reembolso: <strong>{formatCurrency(totalReembolsado)}</strong></span>
              <span className={saldoExtras >= 0 ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                Saldo: {saldoExtras > 0 ? `+${formatCurrency(saldoExtras)}` : formatCurrency(saldoExtras)}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Cadastro de Despesa Extra */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmitNewExpense}
            className="bg-[#121212] border border-[#333] rounded-xl p-6 max-w-md w-full space-y-4 shadow-2xl animate-in fade-in duration-200"
          >
            <div className="flex justify-between items-center border-b border-[#222] pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Tag className="w-4 h-4 text-[#C9A227]" />
                <span>Cadastrar Nova Despesa Extra</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-[#A0A0A0] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[#A0A0A0] mb-1 font-semibold">Categoria da Despesa</label>
                <select
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value)}
                  className="w-full bg-[#181818] border border-[#2A2A2A] rounded-lg px-3 py-2 text-white focus:border-[#C9A227] outline-none"
                >
                  {CATEGORIAS_EXTRA.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[#A0A0A0] mb-1 font-semibold">Descrição / Observação</label>
                <input
                  type="text"
                  placeholder="ex: Estacionamento no Centro de Convenções"
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  className="w-full bg-[#181818] border border-[#2A2A2A] rounded-lg px-3 py-2 text-white focus:border-[#C9A227] outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#A0A0A0] mb-1 font-semibold">Valor Gasto (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    placeholder="0,00"
                    value={valorGasto}
                    onChange={(e) =>
                      setValorGasto(e.target.value === '' ? '' : parseFloat(e.target.value))
                    }
                    className="w-full bg-[#181818] border border-[#2A2A2A] rounded-lg px-3 py-2 text-white font-mono focus:border-[#C9A227] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[#A0A0A0] mb-1 font-semibold">Reembolso Empresa (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="Deixe vazio p/ igualar"
                    value={valorEmpresa}
                    onChange={(e) =>
                      setValorEmpresa(e.target.value === '' ? '' : parseFloat(e.target.value))
                    }
                    className="w-full bg-[#181818] border border-[#2A2A2A] rounded-lg px-3 py-2 text-sky-400 font-mono focus:border-[#C9A227] outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-3 border-t border-[#222]">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 bg-[#222] text-[#A0A0A0] hover:text-white text-xs rounded-lg transition"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[#C9A227] text-black font-semibold text-xs rounded-lg hover:brightness-110 transition flex items-center gap-1 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Salvar Despesa</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
