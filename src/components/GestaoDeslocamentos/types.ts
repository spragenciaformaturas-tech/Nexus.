import { BaseEntity, Comissao, Faculdade } from '../../types';

export type MotivoViagem = 
  | 'reuniao' 
  | 'visita' 
  | 'evento' 
  | 'alinhamento' 
  | 'prospeccao' 
  | 'outros';

export interface AtendimentoRoteiro extends BaseEntity {
  instituicaoOuLocal: string;
  kmDeslocamentoInterno?: number;
  observacoes?: string;
}

export interface DespesaExtra extends BaseEntity {
  categoria: string; // Estacionamento, Uber, Lavagem do veículo, Impressões, Café com clientes/comissões, Outros...
  valorEmpresa?: number;
  valorGasto: number;
  descricao?: string;
}

export interface ManutencaoVeiculo extends BaseEntity {
  data: string;                  // YYYY-MM-DD
  tipo: 'oleo' | 'pneus' | 'alinhamento' | 'mecanica' | 'seguro' | 'ipva' | 'outros';
  descricao: string;
  valor: number;
  kmVeiculo?: number;            // Hodômetro no momento da manutenção
}

export interface VeiculoInfo {
  modelo: string;                // ex: Honda Civic 2.0
  ano?: string;                  // ex: 2021
  placa?: string;
  consumoKmL?: number;           // ex: 10.5 km/l
  consumoMedioKmL?: number;      // alias compatível
  precoCombustivelLitro?: number; // ex: 5.89 R$/L
  precoCombustivel?: number;     // alias compatível
  tipoCombustivel?: 'gasolina' | 'etanol' | 'diesel' | 'flex';
  kmAtual?: number;
  custoOperacionalPorKm?: number; // Custo operacional total do veículo por KM (desgaste, seguro, ipva, depreciação)
  manutencoes: ManutencaoVeiculo[];
}

export interface ReembolsoPolitica {
  valorKmRodadoEmpresa?: number; // R$/km pago pela empresa
  valorKm?: number;              // alias compatível
  limiteAlmoco: number;          // R$ max para almoço
  limiteJantar: number;          // R$ max para jantar
  limiteCafe: number;            // R$ max para café
  limiteHospedagem: number;      // R$ max diária hotel
  exigeComprovanteAcimaDe?: number; // R$ a partir do qual nota fiscal é obrigatória
  reembolsaPedagioIntegral?: boolean;
  reembolsaOutrasDespesas: boolean;
}

export interface RotaCadastrada extends BaseEntity {
  origem: string;               // ex: Maringá
  destino: string;              // ex: Londrina
  distanciaKmIda: number;       // ex: 100
  pedagioEstimadoIda: number;   // ex: 15.00
  tempoMedioMinutos?: number;   // ex: 90
}

export interface ViagemDeslocamento extends BaseEntity {
  data: string;                  // YYYY-MM-DD
  cidade: string;
  instituicao?: string;          // Para retrocompatibilidade/resumo de instituições
  motivo: MotivoViagem;
  comissaoId?: string;           // Vínculo opcional com comissão/turma
  distanciaKmIda: number;        // Distância de ida em km
  eIdaEVolta: boolean;           // Se true, dobra a distância no cálculo final
  roteiroAtendimentos?: AtendimentoRoteiro[]; // Instituições/locais visitados na mesma cidade
  pedagio: number;               // Valor efetivo/solicitado
  pedagioRef?: number;           // Referência de política
  hotel: number;
  hotelRef?: number;             // Limite aplicado
  cafe: number;
  cafeRef?: number;
  almoco: number;
  almocoRef?: number;
  jantar: number;
  jantarRef?: number;
  despesasExtras?: DespesaExtra[];
  outrasDespesas?: number;
  outrasDespesasDescricao?: string;
  observacoes?: string;
  responsavel?: string;
  statusAprovacao?: 'pendente' | 'aprovado' | 'ajustado';
}

export type CategoriaDespesaAvulsa = 
  | 'alimentacao' 
  | 'estacionamento' 
  | 'pedagio' 
  | 'hospedagem' 
  | 'material' 
  | 'outros'
  | string;

export type FormaPagamentoDespesa = 
  | 'cartao_credito' 
  | 'cartao_debito' 
  | 'pix' 
  | 'dinheiro' 
  | 'faturado_empresa' 
  | 'outros'
  | string;

export type PagoPorDespesa = 'usuario' | 'empresa';

export type StatusReembolsoDespesa = 'pendente' | 'parcial' | 'recebido' | 'nao_reembolsavel' | 'aprovado';

export interface DespesaAvulsa extends BaseEntity {
  data: string;                  // YYYY-MM-DD
  categoria: CategoriaDespesaAvulsa;
  descricao: string;
  valor: number;
  cidade: string;                // Cidade / Local / Estabelecimento
  formaPagamento: FormaPagamentoDespesa;
  pagoPor: PagoPorDespesa;       // 'usuario' (reembolsável se pago do próprio bolso) | 'empresa' (já pago direto pela empresa)
  reembolsavel: boolean;         // Sim / Não
  statusReembolso: StatusReembolsoDespesa; // 'pendente' | 'parcial' | 'recebido' | 'nao_reembolsavel'
  valorRecebido?: number;        // Valor efetivamente recebido/reembolsado
  dataRecebimento?: string;      // YYYY-MM-DD da data em que o reembolso foi recebido
  observacaoRecebimento?: string;// Observação sobre o recebimento
  observacoes?: string;
  comissaoId?: string;           // Vínculo opcional com comissão/turma
  responsavel?: string;
  comprovanteUrl?: string;
  tipoRegistro?: 'despesa_avulsa';
}

export interface GestaoDeslocamentosProps {
  viagens?: ViagemDeslocamento[];
  despesasAvulsas?: DespesaAvulsa[];
  veiculo?: VeiculoInfo;
  politica?: ReembolsoPolitica;
  rotas?: RotaCadastrada[];
  comissoes: Comissao[];
  faculdades: Faculdade[];
  onAddViagem?: (v: Omit<ViagemDeslocamento, 'id'>) => void;
  onUpdateViagem?: (v: ViagemDeslocamento) => void;
  onDeleteViagem?: (id: string) => void;
  onAddDespesaAvulsa?: (d: Omit<DespesaAvulsa, 'id'>) => void;
  onUpdateDespesaAvulsa?: (d: DespesaAvulsa) => void;
  onDeleteDespesaAvulsa?: (id: string) => void;
  onUpdateVeiculo?: (v: VeiculoInfo) => void;
  onAddManutencao?: (m: Omit<ManutencaoVeiculo, 'id'>) => void;
  onDeleteManutencao?: (id: string) => void;
  onUpdatePolitica?: (p: ReembolsoPolitica) => void;
  onAddRota?: (r: Omit<RotaCadastrada, 'id'>) => void;
  onNavigateToTab?: (tab: string, arg?: any) => void;
}
