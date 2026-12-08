import { CategoriaDespesaAvulsa, FormaPagamentoDespesa, PagoPorDespesa, StatusReembolsoDespesa, DespesaAvulsa } from '../types';

export const CATEGORIAS_DESPESA_AVULSA: Array<{
  id: CategoriaDespesaAvulsa;
  label: string;
  descricao: string;
  iconName: string;
  color: string;
  bgBadge: string;
  borderBadge: string;
}> = [
  {
    id: 'alimentacao',
    label: 'Alimentação',
    descricao: 'Almoço, café ou jantar com cliente/comissão',
    iconName: 'UtensilsCrossed',
    color: 'text-amber-400',
    bgBadge: 'bg-amber-500/10 text-amber-300',
    borderBadge: 'border-amber-500/30'
  },
  {
    id: 'estacionamento',
    label: 'Estacionamento',
    descricao: 'Estacionamento pontual em reunião, cartório ou cliente',
    iconName: 'Car',
    color: 'text-blue-400',
    bgBadge: 'bg-blue-500/10 text-blue-300',
    borderBadge: 'border-blue-500/30'
  },
  {
    id: 'pedagio',
    label: 'Pedágio Avulso',
    descricao: 'Tarifa de pedágio não vinculada a viagem cadastrada',
    iconName: 'Navigation',
    color: 'text-purple-400',
    bgBadge: 'bg-purple-500/10 text-purple-300',
    borderBadge: 'border-purple-500/30'
  },
  {
    id: 'hospedagem',
    label: 'Hospedagem',
    descricao: 'Diária de hotel ou estadia avulsa',
    iconName: 'Building2',
    color: 'text-indigo-400',
    bgBadge: 'bg-indigo-500/10 text-indigo-300',
    borderBadge: 'border-indigo-500/30'
  },
  {
    id: 'material',
    label: 'Material / Insumos',
    descricao: 'Impressões, material de reunião, brindes, suprimentos',
    iconName: 'Briefcase',
    color: 'text-cyan-400',
    bgBadge: 'bg-cyan-500/10 text-cyan-300',
    borderBadge: 'border-cyan-500/30'
  },
  {
    id: 'outros',
    label: 'Outros Gastos Profissionais',
    descricao: 'Pequenos gastos operacionais sem vínculo com KM',
    iconName: 'Receipt',
    color: 'text-zinc-300',
    bgBadge: 'bg-zinc-700/30 text-zinc-200',
    borderBadge: 'border-zinc-600/40'
  }
];

export const FORMAS_PAGAMENTO_DESPESA: Array<{
  id: FormaPagamentoDespesa;
  label: string;
}> = [
  { id: 'cartao_credito', label: 'Cartão de Crédito' },
  { id: 'cartao_debito', label: 'Cartão de Débito' },
  { id: 'pix', label: 'PIX' },
  { id: 'dinheiro', label: 'Dinheiro (Espécie)' },
  { id: 'faturado_empresa', label: 'Faturado / Conta Empresa' },
  { id: 'outros', label: 'Outro Método' }
];

export function getCategoriaDespesaInfo(categoria?: string) {
  const cat = (categoria || 'outros').toLowerCase();
  const found = CATEGORIAS_DESPESA_AVULSA.find(c => c.id === cat);
  if (found) return found;

  return {
    id: cat,
    label: categoria ? categoria.charAt(0).toUpperCase() + categoria.slice(1) : 'Outros',
    descricao: 'Despesa profissional avulsa',
    iconName: 'Receipt',
    color: 'text-[#C9A227]',
    bgBadge: 'bg-[#C9A227]/10 text-[#C9A227]',
    borderBadge: 'border-[#C9A227]/30'
  };
}

export function getFormaPagamentoLabel(forma?: string): string {
  const found = FORMAS_PAGAMENTO_DESPESA.find(f => f.id === forma);
  return found ? found.label : forma || 'Não informada';
}

/**
 * Realiza os cálculos financeiros canônicos de uma Despesa Avulsa:
 * - Valor total original
 * - Valor recebido
 * - Valor pendente de recebimento
 * - Status de reembolso calculado ('pendente' | 'parcial' | 'recebido' | 'nao_reembolsavel')
 */
export function calcularValoresDespesa(d: Partial<DespesaAvulsa>) {
  const valorTotal = Number(d.valor) || 0;
  const pagoPor = d.pagoPor || 'usuario';
  const reembolsavel = d.reembolsavel !== false;

  // Valor recebido informado ou herdado de status legado
  let valorRecebido = Number(d.valorRecebido);
  if (isNaN(valorRecebido) || valorRecebido === undefined) {
    if (d.statusReembolso === 'recebido' || (d.statusReembolso as any) === 'reembolsado') {
      valorRecebido = valorTotal;
    } else {
      valorRecebido = 0;
    }
  }

  // Garantir limites coerentes (não negativo)
  valorRecebido = Math.max(0, valorRecebido);

  // Valor pendente a receber (se pago pela empresa ou não reembolsável, o saldo pendente a receber pelo usuário é R$ 0,00)
  let valorPendente = 0;
  if (reembolsavel && pagoPor === 'usuario') {
    valorPendente = Math.max(0, valorTotal - valorRecebido);
  }

  // Status calculado automático
  let statusCalculado: StatusReembolsoDespesa = 'pendente';
  if (!reembolsavel || pagoPor === 'empresa') {
    statusCalculado = 'nao_reembolsavel';
  } else if (valorRecebido >= valorTotal && valorTotal > 0) {
    statusCalculado = 'recebido';
  } else if (valorRecebido > 0 && valorRecebido < valorTotal) {
    statusCalculado = 'parcial';
  } else {
    statusCalculado = 'pendente';
  }

  return {
    valorTotal,
    valorRecebido,
    valorPendente,
    pagoPor,
    reembolsavel,
    statusCalculado
  };
}

export function getStatusReembolsoBadge(
  status?: StatusReembolsoDespesa,
  reembolsavel: boolean = true,
  pagoPor?: PagoPorDespesa,
  valorRecebido?: number,
  valorTotal?: number
) {
  if (!reembolsavel) {
    return {
      status: 'nao_reembolsavel' as StatusReembolsoDespesa,
      label: 'Não Reembolsável',
      shortLabel: 'Não Reemb.',
      bgClass: 'bg-zinc-800 text-zinc-400 border border-zinc-700',
      dotClass: 'bg-zinc-500',
      iconEmoji: '⚪'
    };
  }

  if (pagoPor === 'empresa') {
    return {
      status: 'nao_reembolsavel' as StatusReembolsoDespesa,
      label: 'Pago pela Empresa',
      shortLabel: 'Empresa',
      bgClass: 'bg-indigo-500/10 text-indigo-300 border border-indigo-500/30',
      dotClass: 'bg-indigo-400',
      iconEmoji: '🏢'
    };
  }

  // Normalização de status legado
  const normStatus = (status === ('reembolsado' as any) ? 'recebido' : status) || 'pendente';

  // Se tiver valores explícitos, infere o status com máxima precisão
  if (valorTotal !== undefined && valorRecebido !== undefined) {
    if (valorRecebido >= valorTotal && valorTotal > 0) {
      return {
        status: 'recebido' as StatusReembolsoDespesa,
        label: 'Recebido',
        shortLabel: 'Recebido',
        bgClass: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
        dotClass: 'bg-emerald-400',
        iconEmoji: '🟢'
      };
    }
    if (valorRecebido > 0 && valorRecebido < valorTotal) {
      return {
        status: 'parcial' as StatusReembolsoDespesa,
        label: 'Parcialmente Recebido',
        shortLabel: 'Parcial',
        bgClass: 'bg-yellow-500/15 text-yellow-400 border border-yellow-500/40',
        dotClass: 'bg-yellow-400',
        iconEmoji: '🟡'
      };
    }
  }

  switch (normStatus) {
    case 'recebido':
      return {
        status: 'recebido' as StatusReembolsoDespesa,
        label: 'Recebido',
        shortLabel: 'Recebido',
        bgClass: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
        dotClass: 'bg-emerald-400',
        iconEmoji: '🟢'
      };
    case 'parcial':
      return {
        status: 'parcial' as StatusReembolsoDespesa,
        label: 'Parcialmente Recebido',
        shortLabel: 'Parcial',
        bgClass: 'bg-yellow-500/15 text-yellow-400 border border-yellow-500/40',
        dotClass: 'bg-yellow-400',
        iconEmoji: '🟡'
      };
    case 'aprovado':
      return {
        status: 'aprovado' as StatusReembolsoDespesa,
        label: 'Aprovado para Pagamento',
        shortLabel: 'Aprovado',
        bgClass: 'bg-blue-500/15 text-blue-400 border border-blue-500/30',
        dotClass: 'bg-blue-400',
        iconEmoji: '🔵'
      };
    case 'nao_reembolsavel':
      return {
        status: 'nao_reembolsavel' as StatusReembolsoDespesa,
        label: 'Não Reembolsável',
        shortLabel: 'Não Reemb.',
        bgClass: 'bg-zinc-800 text-zinc-400 border border-zinc-700',
        dotClass: 'bg-zinc-500',
        iconEmoji: '⚪'
      };
    case 'pendente':
    default:
      return {
        status: 'pendente' as StatusReembolsoDespesa,
        label: 'Pendente',
        shortLabel: 'Pendente',
        bgClass: 'bg-orange-500/15 text-orange-400 border border-orange-500/30',
        dotClass: 'bg-orange-400',
        iconEmoji: '🟠'
      };
  }
}
