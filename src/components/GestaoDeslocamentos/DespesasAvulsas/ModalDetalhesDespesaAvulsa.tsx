import React, { useState } from 'react';
import { 
  X, Receipt, Calendar, MapPin, Tag, DollarSign, CreditCard, UserCheck, 
  Building2, Edit3, Trash2, Check, AlertCircle, CheckCircle2, Clock, RotateCcw 
} from 'lucide-react';
import { DespesaAvulsa, CategoriaDespesaAvulsa, FormaPagamentoDespesa, PagoPorDespesa, StatusReembolsoDespesa } from '../types';
import { Comissao } from '../../../types';
import { 
  CATEGORIAS_DESPESA_AVULSA, FORMAS_PAGAMENTO_DESPESA, 
  getCategoriaDespesaInfo, getFormaPagamentoLabel, getStatusReembolsoBadge,
  calcularValoresDespesa 
} from './despesaAvulsaUtils';

interface ModalDetalhesDespesaAvulsaProps {
  despesa: DespesaAvulsa | null;
  comissoes: Comissao[];
  onClose: () => void;
  onUpdate: (updated: DespesaAvulsa) => void;
  onDelete: (id: string) => void;
  onOpenRecebimento?: (d: DespesaAvulsa) => void;
}

export const ModalDetalhesDespesaAvulsa: React.FC<ModalDetalhesDespesaAvulsaProps> = ({
  despesa,
  comissoes,
  onClose,
  onUpdate,
  onDelete,
  onOpenRecebimento
}) => {
  if (!despesa) return null;

  const todayStr = new Date().toISOString().split('T')[0];

  const [isEditing, setIsEditing] = useState(false);
  const [data, setData] = useState(despesa.data);
  const [categoria, setCategoria] = useState<CategoriaDespesaAvulsa>(despesa.categoria);
  const [descricao, setDescricao] = useState(despesa.descricao);
  const [valor, setValor] = useState<number | string>(despesa.valor);
  const [cidade, setCidade] = useState(despesa.cidade || '');
  const [formaPagamento, setFormaPagamento] = useState<FormaPagamentoDespesa>(despesa.formaPagamento);
  const [pagoPor, setPagoPor] = useState<PagoPorDespesa>(despesa.pagoPor);
  const [reembolsavel, setReembolsavel] = useState<boolean>(despesa.reembolsavel);
  const [valorRecebido, setValorRecebido] = useState<number | string>(despesa.valorRecebido !== undefined ? despesa.valorRecebido : '');
  const [dataRecebimento, setDataRecebimento] = useState(despesa.dataRecebimento || todayStr);
  const [observacaoRecebimento, setObservacaoRecebimento] = useState(despesa.observacaoRecebimento || '');
  const [comissaoId, setComissaoId] = useState(despesa.comissaoId || '');
  const [responsavel, setResponsavel] = useState(despesa.responsavel || '');
  const [observacoes, setObservacoes] = useState(despesa.observacoes || '');

  const formatMoney = (val: number) => `R$ ${(val || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const calc = calcularValoresDespesa(despesa);
  const catInfo = getCategoriaDespesaInfo(despesa.categoria);
  const statusBadge = getStatusReembolsoBadge(
    calc.statusCalculado, 
    calc.reembolsavel, 
    calc.pagoPor, 
    calc.valorRecebido, 
    calc.valorTotal
  );

  // Cálculos no modo de edição
  const valorNumEdit = typeof valor === 'string' ? parseFloat(valor.replace(',', '.')) || 0 : Number(valor) || 0;
  const valorRecebidoNumEdit = typeof valorRecebido === 'string' 
    ? (valorRecebido.trim() ? parseFloat(valorRecebido.replace(',', '.')) || 0 : 0) 
    : Number(valorRecebido) || 0;

  const calcEdit = calcularValoresDespesa({
    valor: valorNumEdit,
    pagoPor,
    reembolsavel,
    valorRecebido: valorRecebidoNumEdit
  });

  const statusBadgeEdit = getStatusReembolsoBadge(
    calcEdit.statusCalculado,
    reembolsavel,
    pagoPor,
    calcEdit.valorRecebido,
    calcEdit.valorTotal
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    if (!descricao.trim() || valorNumEdit <= 0) {
      alert('Preencha os campos obrigatórios com valores válidos.');
      return;
    }

    const updatedDespesa: DespesaAvulsa = {
      ...despesa,
      data,
      categoria,
      descricao: descricao.trim(),
      valor: Number(valorNumEdit.toFixed(2)),
      cidade: cidade.trim() || 'Não especificada',
      formaPagamento,
      pagoPor,
      reembolsavel,
      statusReembolso: calcEdit.statusCalculado,
      valorRecebido: valorRecebidoNumEdit > 0 ? Number(valorRecebidoNumEdit.toFixed(2)) : 0,
      dataRecebimento: valorRecebidoNumEdit > 0 ? (dataRecebimento || todayStr) : undefined,
      observacaoRecebimento: valorRecebidoNumEdit > 0 && observacaoRecebimento.trim() ? observacaoRecebimento.trim() : undefined,
      comissaoId: comissaoId || undefined,
      responsavel: responsavel.trim() || undefined,
      observacoes: observacoes.trim() || undefined
    };

    onUpdate(updatedDespesa);
    setIsEditing(false);
  };

  const handleDelete = () => {
    if (confirm('Tem certeza de que deseja excluir este registro de despesa avulsa?')) {
      onDelete(despesa.id);
      onClose();
    }
  };

  const comissaoVinculada = comissoes.find(c => c.id === despesa.comissaoId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#121212] border border-[#222222] rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl space-y-5 p-6">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[#222222] pb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-400">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white">
                  {isEditing ? 'Editar Despesa Avulsa' : 'Detalhes da Despesa Avulsa'}
                </h2>
                <span className="text-[10px] bg-amber-500/10 text-amber-400 border border-amber-500/30 px-2 py-0.5 rounded font-mono">
                  Sem KM
                </span>
              </div>
              <p className="text-xs text-[#888]">
                Registro financeiro profissional independente de veículo
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="p-2 bg-[#1E1E1E] hover:bg-[#2A2A2A] text-amber-400 rounded-lg border border-[#333] transition cursor-pointer"
                title="Editar Despesa"
              >
                <Edit3 className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 bg-[#1E1E1E] hover:bg-[#2A2A2A] text-zinc-400 hover:text-white rounded-lg border border-[#333] transition cursor-pointer"
              title="Fechar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* View Mode vs Edit Mode */}
        {!isEditing ? (
          <div className="space-y-5">
            
            {/* Top Highlight Cards - 4 Indicadores Estratégicos */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              
              <div className="bg-[#181818] border border-[#2A2A2A] rounded-xl p-3">
                <span className="text-[9px] font-mono uppercase text-[#888] block mb-1">Total da Despesa</span>
                <div className="text-base font-bold font-mono text-white">
                  {formatMoney(calc.valorTotal)}
                </div>
                <span className="text-[10px] text-[#777]">Valor registrado</span>
              </div>

              <div className="bg-[#181818] border border-[#2A2A2A] rounded-xl p-3">
                <span className="text-[9px] font-mono uppercase text-[#888] block mb-1">Quem Pagou</span>
                <div className="text-xs font-bold text-amber-300 flex items-center gap-1 mt-0.5">
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>{calc.pagoPor === 'usuario' ? 'Meu Bolso' : 'Empresa'}</span>
                </div>
                <span className="text-[10px] text-[#777]">{calc.reembolsavel ? 'Reembolsável' : 'Não reemb.'}</span>
              </div>

              <div className="bg-[#181818] border border-emerald-500/20 bg-emerald-950/10 rounded-xl p-3">
                <span className="text-[9px] font-mono uppercase text-emerald-400 block mb-1">Valor Recebido</span>
                <div className="text-base font-bold font-mono text-emerald-400">
                  {formatMoney(calc.valorRecebido)}
                </div>
                <span className="text-[10px] text-emerald-500/80">Reembolsado</span>
              </div>

              <div className="bg-[#181818] border border-orange-500/20 bg-orange-950/10 rounded-xl p-3">
                <span className="text-[9px] font-mono uppercase text-orange-400 block mb-1">A Receber</span>
                <div className="text-base font-bold font-mono text-orange-400">
                  {formatMoney(calc.valorPendente)}
                </div>
                <span className="text-[10px] text-orange-500/80">Pendente</span>
              </div>

            </div>

            {/* Status e Ação Rápida de Recebimento */}
            <div className="bg-[#181818] border border-[#262626] rounded-xl p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center space-x-2.5">
                <span className="text-xs text-[#888]">Status do Reembolso:</span>
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusBadge.bgClass}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${statusBadge.dotClass}`} />
                  {statusBadge.label}
                </span>
              </div>

              {calc.reembolsavel && calc.pagoPor === 'usuario' && onOpenRecebimento && (
                <button
                  onClick={() => {
                    onOpenRecebimento(despesa);
                  }}
                  className="px-3 py-1.5 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-black font-bold text-xs rounded-lg transition shadow flex items-center gap-1.5 cursor-pointer"
                >
                  <DollarSign className="w-3.5 h-3.5" />
                  <span>
                    {calc.statusCalculado === 'recebido' ? 'Alterar Recebimento' : 'Registrar Recebimento'}
                  </span>
                </button>
              )}
            </div>

            {/* Detailed Info List */}
            <div className="bg-[#181818]/60 border border-[#222222] rounded-xl p-4 divide-y divide-[#222222] text-xs">
              
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-[#888] flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-zinc-400" /> Data da Despesa:
                </span>
                <span className="font-mono text-white font-semibold">{despesa.data}</span>
              </div>

              <div className="py-2.5 flex items-center justify-between">
                <span className="text-[#888] flex items-center gap-2">
                  <Tag className="w-4 h-4 text-zinc-400" /> Categoria:
                </span>
                <span className={`px-2.5 py-0.5 rounded border text-xs font-semibold ${catInfo.bgBadge} ${catInfo.borderBadge}`}>
                  {catInfo.label}
                </span>
              </div>

              <div className="py-2.5 flex items-center justify-between">
                <span className="text-[#888] flex items-center gap-2">
                  <Receipt className="w-4 h-4 text-zinc-400" /> Descrição:
                </span>
                <span className="text-white font-medium text-right max-w-xs">{despesa.descricao}</span>
              </div>

              <div className="py-2.5 flex items-center justify-between">
                <span className="text-[#888] flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-zinc-400" /> Cidade / Local:
                </span>
                <span className="text-white">{despesa.cidade || 'Não especificada'}</span>
              </div>

              <div className="py-2.5 flex items-center justify-between">
                <span className="text-[#888] flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-zinc-400" /> Forma de Pagamento:
                </span>
                <span className="text-white">{getFormaPagamentoLabel(despesa.formaPagamento)}</span>
              </div>

              {/* Informações de Recebimento */}
              {calc.valorRecebido > 0 && (
                <>
                  <div className="py-2.5 flex items-center justify-between bg-emerald-950/20 px-2 rounded-lg my-1 border border-emerald-500/20">
                    <span className="text-emerald-400 flex items-center gap-2 font-semibold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Data do Recebimento:
                    </span>
                    <span className="font-mono text-emerald-300 font-bold">
                      {despesa.dataRecebimento || despesa.data}
                    </span>
                  </div>

                  {despesa.observacaoRecebimento && (
                    <div className="py-2.5 space-y-1 bg-[#151515] p-2.5 rounded-lg border border-[#2A2A2A] my-1">
                      <span className="text-[#888] block text-[11px]">Observação do Recebimento:</span>
                      <p className="text-emerald-300/90 leading-relaxed font-mono text-[11px]">
                        {despesa.observacaoRecebimento}
                      </p>
                    </div>
                  )}
                </>
              )}

              {comissaoVinculada && (
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-[#888] flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-zinc-400" /> Turma / Comissão:
                  </span>
                  <span className="text-amber-400 font-semibold">{comissaoVinculada.name} ({comissaoVinculada.university})</span>
                </div>
              )}

              {despesa.responsavel && (
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-[#888] flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-zinc-400" /> Responsável:
                  </span>
                  <span className="text-white">{despesa.responsavel}</span>
                </div>
              )}

              {despesa.observacoes && (
                <div className="py-2.5 space-y-1">
                  <span className="text-[#888] block">Observações / Justificativa:</span>
                  <p className="text-zinc-300 bg-[#121212] p-2.5 rounded-lg border border-[#2A2A2A] leading-relaxed">
                    {despesa.observacoes}
                  </p>
                </div>
              )}

            </div>

            {/* Footer Actions */}
            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={handleDelete}
                className="px-4 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Excluir Despesa</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 bg-[#222] hover:bg-[#333] text-white rounded-lg text-xs font-medium transition cursor-pointer"
              >
                Fechar
              </button>
            </div>

          </div>
        ) : (
          /* Edit Form Mode */
          <form onSubmit={handleSave} className="space-y-4">
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#888] mb-1">Data da Despesa *</label>
                <input
                  type="date"
                  required
                  value={data}
                  onChange={e => setData(e.target.value)}
                  className="w-full bg-[#181818] border border-[#2A2A2A] rounded-lg px-3 py-2 text-xs text-white focus:border-amber-400 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs text-[#888] mb-1">Categoria *</label>
                <select
                  value={categoria}
                  onChange={e => setCategoria(e.target.value as CategoriaDespesaAvulsa)}
                  className="w-full bg-[#181818] border border-[#2A2A2A] rounded-lg px-3 py-2 text-xs text-white focus:border-amber-400 outline-none cursor-pointer"
                >
                  {CATEGORIAS_DESPESA_AVULSA.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs text-[#888] mb-1">Descrição do Gasto *</label>
                <input
                  type="text"
                  required
                  value={descricao}
                  onChange={e => setDescricao(e.target.value)}
                  className="w-full bg-[#181818] border border-[#2A2A2A] rounded-lg px-3 py-2 text-xs text-white focus:border-amber-400 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs text-[#888] mb-1">Valor Total (R$) *</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={valor}
                  onChange={e => setValor(e.target.value)}
                  className="w-full bg-[#181818] border border-[#2A2A2A] rounded-lg px-3 py-2 text-xs text-emerald-400 font-mono font-bold focus:border-amber-400 outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#888] mb-1">Cidade / Local</label>
                <input
                  type="text"
                  value={cidade}
                  onChange={e => setCidade(e.target.value)}
                  className="w-full bg-[#181818] border border-[#2A2A2A] rounded-lg px-3 py-2 text-xs text-white focus:border-amber-400 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs text-[#888] mb-1">Forma de Pagamento</label>
                <select
                  value={formaPagamento}
                  onChange={e => setFormaPagamento(e.target.value as FormaPagamentoDespesa)}
                  className="w-full bg-[#181818] border border-[#2A2A2A] rounded-lg px-3 py-2 text-xs text-white focus:border-amber-400 outline-none cursor-pointer"
                >
                  {FORMAS_PAGAMENTO_DESPESA.map(fp => (
                    <option key={fp.id} value={fp.id}>{fp.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Pagamento e Reembolsável */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#181818] p-3 rounded-xl border border-[#2A2A2A]">
              <div>
                <label className="block text-[11px] text-[#888] mb-1">Quem Pagou?</label>
                <select
                  value={pagoPor}
                  onChange={e => setPagoPor(e.target.value as PagoPorDespesa)}
                  className="w-full bg-[#121212] border border-[#333] rounded px-2.5 py-1.5 text-xs text-white"
                >
                  <option value="usuario">👤 Meu Bolso</option>
                  <option value="empresa">🏢 Empresa</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] text-[#888] mb-1">É Reembolsável?</label>
                <select
                  value={reembolsavel ? 'sim' : 'nao'}
                  onChange={e => setReembolsavel(e.target.value === 'sim')}
                  className="w-full bg-[#121212] border border-[#333] rounded px-2.5 py-1.5 text-xs text-white"
                >
                  <option value="sim">✓ Sim</option>
                  <option value="nao">✕ Não</option>
                </select>
              </div>
            </div>

            {/* Gestão de Recebimento no Modo de Edição */}
            {reembolsavel && pagoPor === 'usuario' && (
              <div className="bg-[#181818] p-3.5 rounded-xl border border-emerald-500/20 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                    <DollarSign className="w-4 h-4" /> Controle de Recebimento / Reembolso
                  </span>
                  <span className={`text-[10px] px-2 py-0.2 rounded-full font-medium ${statusBadgeEdit.bgClass}`}>
                    {statusBadgeEdit.label}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] text-[#888] mb-1">Valor Recebido (R$)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0,00"
                      value={valorRecebido}
                      onChange={e => setValorRecebido(e.target.value)}
                      className="w-full bg-[#121212] border border-[#333] rounded px-2.5 py-1.5 text-xs text-emerald-400 font-mono font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-[#888] mb-1">Data do Recebimento</label>
                    <input
                      type="date"
                      value={dataRecebimento}
                      onChange={e => setDataRecebimento(e.target.value)}
                      className="w-full bg-[#121212] border border-[#333] rounded px-2.5 py-1.5 text-xs text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-[#888] mb-1">Saldo Pendente</label>
                    <div className="bg-[#121212] border border-[#333] rounded px-2.5 py-1.5 text-xs text-orange-400 font-mono font-bold">
                      {formatMoney(calcEdit.valorPendente)}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] text-[#888] mb-1">Observação do Recebimento</label>
                  <input
                    type="text"
                    placeholder="ex: PIX recebido, reembolso lote #42..."
                    value={observacaoRecebimento}
                    onChange={e => setObservacaoRecebimento(e.target.value)}
                    className="w-full bg-[#121212] border border-[#333] rounded px-2.5 py-1.5 text-xs text-white"
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#888] mb-1">Turma / Comissão</label>
                <select
                  value={comissaoId}
                  onChange={e => setComissaoId(e.target.value)}
                  className="w-full bg-[#181818] border border-[#2A2A2A] rounded-lg px-3 py-2 text-xs text-white"
                >
                  <option value="">Nenhuma comissão vinculada</option>
                  {comissoes.map(c => (
                    <option key={c.id} value={c.id}>{c.name} - {c.university}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-[#888] mb-1">Responsável</label>
                <input
                  type="text"
                  value={responsavel}
                  onChange={e => setResponsavel(e.target.value)}
                  className="w-full bg-[#181818] border border-[#2A2A2A] rounded-lg px-3 py-2 text-xs text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#888] mb-1">Observações</label>
              <textarea
                rows={2}
                value={observacoes}
                onChange={e => setObservacoes(e.target.value)}
                className="w-full bg-[#181818] border border-[#2A2A2A] rounded-lg px-3 py-2 text-xs text-white"
              />
            </div>

            <div className="flex items-center justify-end space-x-3 pt-3 border-t border-[#222]">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 bg-[#222] hover:bg-[#333] text-[#888] hover:text-white rounded-lg text-xs transition cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-bold rounded-lg text-xs transition shadow-md cursor-pointer flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>Salvar Alterações</span>
              </button>
            </div>

          </form>
        )}

      </div>
    </div>
  );
};
