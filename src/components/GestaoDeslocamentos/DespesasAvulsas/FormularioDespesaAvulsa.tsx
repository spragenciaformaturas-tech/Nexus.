import React, { useState } from 'react';
import { 
  Receipt, Calendar, Tag, DollarSign, MapPin, CreditCard, UserCheck, 
  Building2, Check, AlertCircle, Sparkles, HelpCircle, ShieldCheck, X, CheckCircle2 
} from 'lucide-react';
import { DespesaAvulsa, CategoriaDespesaAvulsa, FormaPagamentoDespesa, PagoPorDespesa, StatusReembolsoDespesa } from '../types';
import { Comissao } from '../../../types';
import { CATEGORIAS_DESPESA_AVULSA, FORMAS_PAGAMENTO_DESPESA, calcularValoresDespesa, getStatusReembolsoBadge } from './despesaAvulsaUtils';

interface FormularioDespesaAvulsaProps {
  comissoes: Comissao[];
  onSubmit: (despesa: Omit<DespesaAvulsa, 'id'>) => void;
  onCancel?: () => void;
}

export const FormularioDespesaAvulsa: React.FC<FormularioDespesaAvulsaProps> = ({
  comissoes,
  onSubmit,
  onCancel
}) => {
  const todayStr = new Date().toISOString().split('T')[0];
  const yesterdayStr = new Date(Date.now() - 86400000).toISOString().split('T')[0];

  const [data, setData] = useState<string>(todayStr);
  const [categoria, setCategoria] = useState<CategoriaDespesaAvulsa>('alimentacao');
  const [descricao, setDescricao] = useState<string>('');
  const [valor, setValor] = useState<number | string>('');
  const [cidade, setCidade] = useState<string>('');
  const [formaPagamento, setFormaPagamento] = useState<FormaPagamentoDespesa>('cartao_credito');
  const [pagoPor, setPagoPor] = useState<PagoPorDespesa>('usuario');
  const [reembolsavel, setReembolsavel] = useState<boolean>(true);
  
  // Controle de recebimento no cadastro
  const [jaRecebido, setJaRecebido] = useState<boolean>(false);
  const [valorRecebido, setValorRecebido] = useState<string>('');
  const [dataRecebimento, setDataRecebimento] = useState<string>(todayStr);
  const [observacaoRecebimento, setObservacaoRecebimento] = useState<string>('');

  const [comissaoId, setComissaoId] = useState<string>('');
  const [responsavel, setResponsavel] = useState<string>('');
  const [observacoes, setObservacoes] = useState<string>('');

  const valorNum = typeof valor === 'string' ? parseFloat(valor.replace(',', '.')) || 0 : Number(valor) || 0;
  const valorRecebidoNum = jaRecebido 
    ? (typeof valorRecebido === 'string' ? parseFloat(valorRecebido.replace(',', '.')) || 0 : Number(valorRecebido) || 0)
    : 0;

  // Calculo derivado
  const calc = calcularValoresDespesa({
    valor: valorNum,
    pagoPor,
    reembolsavel,
    valorRecebido: valorRecebidoNum
  });

  const statusBadge = getStatusReembolsoBadge(
    calc.statusCalculado, 
    reembolsavel, 
    pagoPor, 
    calc.valorRecebido, 
    calc.valorTotal
  );

  const handlePagoPorChange = (novoPagoPor: PagoPorDespesa) => {
    setPagoPor(novoPagoPor);
    if (novoPagoPor === 'empresa') {
      setJaRecebido(false);
      setValorRecebido('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!descricao.trim()) {
      alert('Por favor, informe a descrição detalhada da despesa.');
      return;
    }

    if (valorNum <= 0) {
      alert('Por favor, informe um valor válido maior que zero.');
      return;
    }

    const novaDespesa: Omit<DespesaAvulsa, 'id'> = {
      data,
      categoria,
      descricao: descricao.trim(),
      valor: Number(valorNum.toFixed(2)),
      cidade: cidade.trim() || 'Não especificada',
      formaPagamento,
      pagoPor,
      reembolsavel,
      statusReembolso: calc.statusCalculado,
      valorRecebido: jaRecebido && valorRecebidoNum > 0 ? Number(valorRecebidoNum.toFixed(2)) : 0,
      dataRecebimento: jaRecebido && valorRecebidoNum > 0 ? (dataRecebimento || todayStr) : undefined,
      observacaoRecebimento: jaRecebido && observacaoRecebimento.trim() ? observacaoRecebimento.trim() : undefined,
      comissaoId: comissaoId || undefined,
      responsavel: responsavel.trim() || undefined,
      observacoes: observacoes.trim() || undefined,
      tipoRegistro: 'despesa_avulsa'
    };

    onSubmit(novaDespesa);
  };

  const formatMoney = (val: number) => `R$ ${val.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <form onSubmit={handleSubmit} className="space-y-6 animate-in fade-in duration-200">
      
      {/* Banner Informativo de Filosofia da Despesa Avulsa */}
      <div className="bg-gradient-to-r from-amber-950/40 via-[#181818] to-amber-950/20 border border-amber-500/30 rounded-xl p-4 shadow-lg">
        <div className="flex items-start space-x-3">
          <div className="p-2 bg-amber-500/10 border border-amber-500/30 rounded-lg text-amber-400 mt-0.5">
            <Receipt className="w-5 h-5" />
          </div>
          <div className="flex-1 space-y-1">
            <div className="flex items-center gap-2">
              <h3 className="text-xs font-bold text-amber-300 uppercase tracking-wider font-mono">
                Lançamento de Despesa Profissional Avulsa (Sem KM)
              </h3>
              <span className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2 py-0.5 rounded-full font-mono font-semibold">
                Independente de Veículo
              </span>
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed">
              Ideal para registrar <strong>almoços com clientes/comissões, estacionamentos pontuais, cafés de alinhamento, hospedagens avulsas e pequenos gastos operacionais</strong> quando não houve viagem com veículo ou quando não se justifica lançar quilometragem.
            </p>
            <p className="text-[11px] text-amber-400/90 font-mono">
              ✓ Permite controle financeiro detalhado de <strong>quanto já foi cadastrado, quanto já foi recebido e quanto ainda está pendente de recebimento</strong>.
            </p>
          </div>
        </div>
      </div>

      <div className="bg-[#121212] border border-[#222222] rounded-xl p-6 shadow-xl space-y-6">
        
        {/* Header do Formulário */}
        <div className="border-b border-[#222222] pb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Receipt className="w-5 h-5 text-amber-400" />
              <span>Dados da Despesa Avulsa</span>
            </h2>
            <p className="text-xs text-[#A0A0A0] mt-0.5">
              Preencha os dados do comprovante e selecione a modalidade de pagamento e reembolso
            </p>
          </div>
        </div>

        {/* Linha 1: Data, Categoria e Valor */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          
          {/* Data com atalhos Hoje e Ontem */}
          <div className="md:col-span-4 space-y-1.5">
            <label className="block text-xs font-semibold text-[#A0A0A0]">
              Data da Despesa *
            </label>
            <div className="space-y-1.5">
              <input
                type="date"
                required
                value={data}
                onChange={(e) => setData(e.target.value)}
                className="w-full bg-[#181818] border border-[#2A2A2A] rounded-lg px-3 py-2 text-xs text-white focus:border-amber-400 outline-none"
              />
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setData(todayStr)}
                  className={`text-[10px] px-2 py-0.5 rounded border transition cursor-pointer ${
                    data === todayStr 
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 font-bold' 
                      : 'bg-[#1A1A1A] text-[#888] border-[#333] hover:text-white'
                  }`}
                >
                  Hoje
                </button>
                <button
                  type="button"
                  onClick={() => setData(yesterdayStr)}
                  className={`text-[10px] px-2 py-0.5 rounded border transition cursor-pointer ${
                    data === yesterdayStr 
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 font-bold' 
                      : 'bg-[#1A1A1A] text-[#888] border-[#333] hover:text-white'
                  }`}
                >
                  Ontem
                </button>
              </div>
            </div>
          </div>

          {/* Categoria */}
          <div className="md:col-span-4 space-y-1.5">
            <label className="block text-xs font-semibold text-[#A0A0A0]">
              Categoria da Despesa *
            </label>
            <select
              value={categoria}
              onChange={(e) => setCategoria(e.target.value as CategoriaDespesaAvulsa)}
              className="w-full bg-[#181818] border border-[#2A2A2A] rounded-lg px-3 py-2 text-xs text-white focus:border-amber-400 outline-none cursor-pointer"
            >
              {CATEGORIAS_DESPESA_AVULSA.map(cat => (
                <option key={cat.id} value={cat.id}>
                  {cat.label} ({cat.descricao})
                </option>
              ))}
            </select>
            <p className="text-[10px] text-[#777]">
              {CATEGORIAS_DESPESA_AVULSA.find(c => c.id === categoria)?.descricao}
            </p>
          </div>

          {/* Valor da Despesa (R$) */}
          <div className="md:col-span-4 space-y-1.5">
            <label className="block text-xs font-semibold text-[#A0A0A0]">
              Valor da Despesa (R$) *
            </label>
            <div className="relative">
              <span className="absolute left-3 top-2 text-xs font-mono text-[#888]">R$</span>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                placeholder="0,00"
                value={valor}
                onChange={(e) => setValor(e.target.value)}
                className="w-full bg-[#181818] border border-[#2A2A2A] rounded-lg pl-9 pr-3 py-2 text-xs text-emerald-400 font-mono font-bold focus:border-amber-400 outline-none"
              />
            </div>
            <p className="text-[10px] text-[#777]">Valor total conforme cupom fiscal/comprovante</p>
          </div>

        </div>

        {/* Linha 2: Descrição e Local/Cidade */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          
          <div className="md:col-span-7 space-y-1.5">
            <label className="block text-xs font-semibold text-[#A0A0A0]">
              Descrição do Gasto Profissional *
            </label>
            <input
              type="text"
              required
              placeholder="ex: Almoço com presidente da comissão Direito UNICAMPO, Estacionamento aeroporto..."
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              className="w-full bg-[#181818] border border-[#2A2A2A] rounded-lg px-3 py-2 text-xs text-white focus:border-amber-400 outline-none"
            />
          </div>

          <div className="md:col-span-5 space-y-1.5">
            <label className="block text-xs font-semibold text-[#A0A0A0]">
              Cidade / Estabelecimento / Local
            </label>
            <input
              type="text"
              placeholder="ex: Maringá - Restaurante XYZ"
              value={cidade}
              onChange={(e) => setCidade(e.target.value)}
              className="w-full bg-[#181818] border border-[#2A2A2A] rounded-lg px-3 py-2 text-xs text-white focus:border-amber-400 outline-none"
            />
          </div>

        </div>

        {/* Linha 3: Forma de Pagamento, Quem Pagou, Reembolsável */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#181818]/60 border border-[#222222] rounded-xl p-4">
          
          {/* Forma de Pagamento */}
          <div>
            <label className="block text-xs font-semibold text-[#A0A0A0] mb-1">
              Forma de Pagamento
            </label>
            <select
              value={formaPagamento}
              onChange={(e) => setFormaPagamento(e.target.value as FormaPagamentoDespesa)}
              className="w-full bg-[#1A1A1A] border border-[#333] rounded-lg px-2.5 py-2 text-xs text-white focus:border-amber-400 outline-none cursor-pointer"
            >
              {FORMAS_PAGAMENTO_DESPESA.map(fp => (
                <option key={fp.id} value={fp.id}>{fp.label}</option>
              ))}
            </select>
          </div>

          {/* Quem Pagou */}
          <div>
            <label className="block text-xs font-semibold text-[#A0A0A0] mb-1">
              Quem Pagou a Despesa?
            </label>
            <div className="grid grid-cols-2 gap-1 bg-[#121212] p-1 rounded-lg border border-[#333]">
              <button
                type="button"
                onClick={() => handlePagoPorChange('usuario')}
                className={`text-[11px] py-1.5 rounded transition text-center font-medium cursor-pointer ${
                  pagoPor === 'usuario'
                    ? 'bg-amber-500 text-black font-bold shadow-sm'
                    : 'text-[#888] hover:text-white'
                }`}
              >
                👤 Meu Bolso
              </button>
              <button
                type="button"
                onClick={() => handlePagoPorChange('empresa')}
                className={`text-[11px] py-1.5 rounded transition text-center font-medium cursor-pointer ${
                  pagoPor === 'empresa'
                    ? 'bg-indigo-600 text-white font-bold shadow-sm'
                    : 'text-[#888] hover:text-white'
                }`}
              >
                🏢 Empresa
              </button>
            </div>
          </div>

          {/* É Reembolsável? */}
          <div>
            <label className="block text-xs font-semibold text-[#A0A0A0] mb-1">
              É Reembolsável?
            </label>
            <div className="grid grid-cols-2 gap-1 bg-[#121212] p-1 rounded-lg border border-[#333]">
              <button
                type="button"
                onClick={() => setReembolsavel(true)}
                className={`text-[11px] py-1.5 rounded transition text-center font-medium cursor-pointer ${
                  reembolsavel
                    ? 'bg-emerald-600 text-white font-bold shadow-sm'
                    : 'text-[#888] hover:text-white'
                }`}
              >
                ✓ Sim
              </button>
              <button
                type="button"
                onClick={() => {
                  setReembolsavel(false);
                  setJaRecebido(false);
                }}
                className={`text-[11px] py-1.5 rounded transition text-center font-medium cursor-pointer ${
                  !reembolsavel
                    ? 'bg-zinc-700 text-zinc-200 font-bold shadow-sm'
                    : 'text-[#888] hover:text-white'
                }`}
              >
                ✕ Não
              </button>
            </div>
          </div>

        </div>

        {/* Linha Opcional de Recebimento já Efetuado no ato do Cadastro */}
        {reembolsavel && pagoPor === 'usuario' && (
          <div className="bg-[#181818] border border-[#2A2A2A] rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="jaRecebidoCheck"
                  checked={jaRecebido}
                  onChange={(e) => {
                    setJaRecebido(e.target.checked);
                    if (e.target.checked && !valorRecebido && valorNum > 0) {
                      setValorRecebido(valorNum.toFixed(2));
                    }
                  }}
                  className="rounded bg-[#121212] border-[#333] text-emerald-500 focus:ring-emerald-500 cursor-pointer"
                />
                <label htmlFor="jaRecebidoCheck" className="text-xs font-semibold text-white cursor-pointer select-none">
                  Já recebi o reembolso desta despesa (Total ou Parcial)
                </label>
              </div>

              <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-medium inline-flex items-center gap-1 ${statusBadge.bgClass}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${statusBadge.dotClass}`} />
                {statusBadge.label}
              </span>
            </div>

            {jaRecebido && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#262626] animate-in fade-in">
                <div>
                  <label className="block text-[11px] font-semibold text-[#A0A0A0] mb-1">
                    Valor Já Recebido (R$) *
                  </label>
                  <div className="relative">
                    <span className="absolute left-2.5 top-2 text-xs font-mono text-emerald-400">R$</span>
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      required={jaRecebido}
                      placeholder="0,00"
                      value={valorRecebido}
                      onChange={(e) => setValorRecebido(e.target.value)}
                      className="w-full bg-[#121212] border border-[#333] rounded-lg pl-8 pr-2.5 py-1.5 text-xs text-emerald-400 font-mono font-bold focus:border-emerald-500 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#A0A0A0] mb-1">
                    Data do Recebimento *
                  </label>
                  <input
                    type="date"
                    required={jaRecebido}
                    value={dataRecebimento}
                    onChange={(e) => setDataRecebimento(e.target.value)}
                    className="w-full bg-[#121212] border border-[#333] rounded-lg px-2.5 py-1.5 text-xs text-white focus:border-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#A0A0A0] mb-1">
                    Observação do Recebimento (Opcional)
                  </label>
                  <input
                    type="text"
                    placeholder="ex: PIX recebido, Lote #12..."
                    value={observacaoRecebimento}
                    onChange={(e) => setObservacaoRecebimento(e.target.value)}
                    className="w-full bg-[#121212] border border-[#333] rounded-lg px-2.5 py-1.5 text-xs text-white focus:border-emerald-500 outline-none"
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Linha 4: Turma / Comissão e Responsável */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          <div>
            <label className="block text-xs font-semibold text-[#A0A0A0] mb-1">
              Turma / Comissão Vinculada (Opcional)
            </label>
            <select
              value={comissaoId}
              onChange={(e) => setComissaoId(e.target.value)}
              className="w-full bg-[#181818] border border-[#2A2A2A] rounded-lg px-3 py-2 text-xs text-white focus:border-amber-400 outline-none cursor-pointer"
            >
              <option value="">Nenhuma comissão específica (Gasto Geral)</option>
              {comissoes.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name} - {c.university}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#A0A0A0] mb-1">
              Responsável / Consultor
            </label>
            <input
              type="text"
              placeholder="Nome do consultor ou responsável pelo gasto"
              value={responsavel}
              onChange={(e) => setResponsavel(e.target.value)}
              className="w-full bg-[#181818] border border-[#2A2A2A] rounded-lg px-3 py-2 text-xs text-white focus:border-amber-400 outline-none"
            />
          </div>

        </div>

        {/* Linha 5: Observações */}
        <div>
          <label className="block text-xs font-semibold text-[#A0A0A0] mb-1">
            Observações / Justificativa Operacional (Opcional)
          </label>
          <textarea
            rows={2}
            placeholder="Detalhes da reunião, motivo da despesa ou número da nota fiscal..."
            value={observacoes}
            onChange={(e) => setObservacoes(e.target.value)}
            className="w-full bg-[#181818] border border-[#2A2A2A] rounded-lg px-3 py-2 text-xs text-white focus:border-amber-400 outline-none"
          />
        </div>

        {/* Resumo Financeiro da Despesa Avulsa */}
        <div className="bg-[#181818] border border-[#2A2A2A] rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] font-mono text-[#888] uppercase tracking-wider block">
              Resumo do Impacto Financeiro
            </span>
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="text-zinc-300">
                Valor Total: <strong className="text-white font-mono">{formatMoney(calc.valorTotal)}</strong>
              </span>
              <span className="text-zinc-500">•</span>
              <span className="text-zinc-300">
                Quem Pagou: <strong className="text-amber-300">{pagoPor === 'usuario' ? '👤 Usuário (Meu Bolso)' : '🏢 Empresa'}</strong>
              </span>
              <span className="text-zinc-500">•</span>
              <span className="text-zinc-300">
                Recebido: <strong className="text-emerald-400 font-mono">{formatMoney(calc.valorRecebido)}</strong>
              </span>
              <span className="text-zinc-500">•</span>
              <span className="text-zinc-300">
                A Receber: <strong className="text-orange-400 font-mono">{formatMoney(calc.valorPendente)}</strong>
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-3 w-full sm:w-auto justify-end">
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2 bg-[#222] text-[#A0A0A0] hover:text-white text-xs rounded-lg transition cursor-pointer"
              >
                Cancelar
              </button>
            )}
            <button
              type="submit"
              className="px-6 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 text-black font-semibold text-xs rounded-lg hover:brightness-110 transition shadow-md cursor-pointer flex items-center space-x-2"
            >
              <Check className="w-4 h-4" />
              <span>Salvar Despesa Avulsa</span>
            </button>
          </div>
        </div>

      </div>

    </form>
  );
};
