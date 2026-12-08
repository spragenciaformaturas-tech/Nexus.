export type EntityStatus = 'ativo' | 'arquivado' | 'excluido';

export interface BaseEntity {
  id: string;
  createdAt?: string;            // Data de criação (ISO string)
  updatedAt?: string;            // Data da última atualização (ISO string)
  responsavel?: string;          // Responsável pelo registro
  createdBy?: string;            // Criado por (usuário)
  updatedBy?: string;            // Última alteração realizada por
  registroStatus?: EntityStatus; // Status do registro (Ativo, Arquivado ou Excluído)
  observacoesInternas?: string;  // Observações internas
}

export interface Faculdade extends BaseEntity {
  name: string;
  active: boolean;
}

export type Phase = 
  | 'prospeccao' 
  | 'negociacao' 
  | 'confirmado'
  | 'contrato' 
  | 'perdido'
  | 'arrecadacao' 
  | 'pre_evento'
  | 'concluido'
  | 'cancelado';

export type AndamentoStatus = 'prospeccao' | 'negociacao' | 'confirmado' | 'assinado' | 'perdido' | 'concluido' | 'cancelado';

export const MOTIVOS_CANCELAMENTO_PADRAO = [
  'Cancelamento solicitado pela turma',
  'Cancelamento por decisão da instituição',
  'Cancelamento por baixa adesão',
  'Cancelamento por questões financeiras',
  'Cancelamento por mudança de comissão',
  'Cancelamento por concorrência',
  'Cancelamento por mudança de fornecedor',
  'Cancelamento por decisão comercial',
  'Outro'
] as const;

export type MotivoCancelamento = typeof MOTIVOS_CANCELAMENTO_PADRAO[number] | string;

export interface CancelamentoInfo {
  dataCancelamento: string; // YYYY-MM-DD
  motivoCancelamento: string;
  motivoOutro?: string;
  responsavelCancelamento: string;
  valorContratoCancelado: number;
  percentualAdesaoCancelamento?: number;
  observacoes?: string;
  etapaAnterior?: Phase;
  dataRegistro?: string; // ISO string
}

export interface AndamentoHistoryEntry {
  id: string;
  status: AndamentoStatus;
  date: string; // YYYY-MM-DD
  responsible: string;
  motivoPerda?: string;
}

export interface Documento {
  id: string;
  name: string;
  type: 'contrato' | 'estatuto' | 'adesao' | 'fornecedor';
  status: 'pending' | 'sent' | 'signed';
  dueDate: string;
}

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
  completedAt?: string;
  completedBy?: string;
  dueDate?: string; // YYYY-MM-DD
}

export interface Checklist {
  id: string;
  title: string;
  items: ChecklistItem[];
}

export interface BonusRule {
  id: string;
  membershipPercent: number; // e.g. 70 for 70%
  bonusPercent: number;      // e.g. 20 for 20%
}

export interface CommissionHistoryEntry {
  id: string;
  date: string;       // YYYY-MM-DD
  description: string;
}

export interface Comissao extends BaseEntity {
  name: string; // e.g. "Medicina UNICAMP 2027"
  course: string;
  university: string;
  cidade?: string;
  graduationYear: number;
  phase: Phase;
  fundraisingGoal: number;
  currentFundraised: number;
  studentCount: number;
  totalStudentsExpected: number;
  statusAlert: 'green' | 'yellow' | 'red';
  alertReason?: string;
  lastContactDate: string; // YYYY-MM-DD
  nextContactDate: string; // YYYY-MM-DD
  contactFrequencyDays: number;
  documents: Documento[];
  checklists: Checklist[];
  signatureDate?: string; // YYYY-MM-DD
  negotiationStartDate?: string; // YYYY-MM-DD
  negotiationEndDate?: string; // YYYY-MM-DD
  
  // Commission Specific fields
  projectValue?: number;                 // Valor total do contrato/projeto
  commissionPercent?: number;           // Percentual de comissão
  membershipGoal?: number;               // Meta de adesão (%)
  currentMembershipPercent?: number;     // Percentual atual de adesão (%)
  commissionStatus?: 'prevista' | 'em_andamento' | 'meta_atingida' | 'bonus_conquistado' | 'recebida' | 'finalizada'; // Status da comissão
  commissionNotes?: string;              // Observações
  bonusRules?: BonusRule[];              // Regras flexíveis de bônus
  commissionHistory?: CommissionHistoryEntry[]; // Histórico de alterações

  // Pós-Assinatura and Period fields
  atendimentoResponsavel?: string;
  financeiroResponsavel?: string;
  handoffDate?: string;
  transitionNotes?: string;
  courseStartDate?: string;
  courseEndDate?: string;

  // Andamento das Turmas fields
  andamentoStatus?: AndamentoStatus;
  andamentoLastUpdate?: string; // YYYY-MM-DD
  andamentoResponsible?: string;
  andamentoPerdaMotivo?: string;
  andamentoHistory?: AndamentoHistoryEntry[];
  observacaoPerdido?: string;

  // Registro de Cancelamento
  cancelamentoInfo?: CancelamentoInfo;

  // Relatório Comercial & Histórico de Negociação Efetiva
  dataInicioNegociacao?: string; // YYYY-MM-DD (Data efetiva de início da negociação)
  dataFechamentoComercial?: string; // YYYY-MM-DD (Data efetiva de fechamento comercial)
  valorInicial?: number; // Valor inicialmente negociado, caso exista histórico
  responsavelComercial?: string; // Responsável comercial direto pela negociação
}

export interface Tarefa extends BaseEntity {
  text: string;
  dueDate: string; // YYYY-MM-DD
  done: boolean;
  priority: 'high' | 'medium' | 'low';
  category: 'operacao' | 'relacionamento' | 'evento' | 'financeiro' | 'documento' | 'comercial';
  linkedComissaoId?: string;
  createdAt?: string; // string ISO
}

export interface Reuniao extends BaseEntity {
  title: string;
  dateTime: string; // YYYY-MM-DDTHH:MM
  type: 'meet' | 'presencial' | 'pessoal';
  locationOrLink: string;
  linkedComissaoId?: string;
  customParticipant?: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  observations?: string;
}

export interface Alerta extends BaseEntity {
  title: string;
  type: 'danger' | 'warning' | 'info';
  description: string;
  actionText: string;
  actionType: 'contact' | 'document' | 'checklist' | 'finance' | 'visit';
  linkedComissaoId: string;
  resolved: boolean;
}

export type EventoAcademicoTipo = 'vacation' | 'exams' | 'academic_week' | 'pre_evento';
export type EventoAcademicoImpacto = 'low' | 'medium' | 'high';

export type PreEventoStatus = 
  | 'not_started' 
  | 'budgeting' 
  | 'pending_approval' 
  | 'confirmed' 
  | 'completed' 
  | 'cancelled';

export interface PreEventoChecklist {
  budgetRequested: boolean;
  proposalSent: boolean;
  budgetApproved: boolean;
  contractSigned: boolean;
}

export interface CalendarioEvento extends BaseEntity {
  name: string;
  university: string;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  eventType: EventoAcademicoTipo;
  impactLevel: EventoAcademicoImpacto;
  observations?: string;
  
  // Pre-event specific fields
  comissaoId?: string; // Linked commission / Turma
  preEventoStatus?: PreEventoStatus;
  preEventoChecklist?: PreEventoChecklist;
  deadlineDate?: string; // Data limite para definição (YYYY-MM-DD)
  location?: string; // Local (opcional)
}

export interface PeriodoJustificativo extends BaseEntity {
  name: string;
  category: 'férias' | 'semana acadêmica' | 'feriado' | 'outros' | string;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  observation?: string;
  active: boolean;
}

export type PreEventoStatusNovo = 'planejado' | 'aguardando_resposta' | 'confirmado' | 'concluido' | 'cancelado';

export interface PreEvento extends BaseEntity {
  name: string;
  comissaoId: string; // ID da Turma/Comissão vinculada
  date: string; // Data do pré-evento (YYYY-MM-DD)
  responsavel: string;
  deadlineDate: string; // Data limite de respostas (YYYY-MM-DD)
  description?: string;
  status: PreEventoStatusNovo;

  // Informações Financeiras e de Público
  formandosAderidos?: number;
  valorPorFormando?: number;
  pessoasOrcamento?: number;
  valorConvite?: number;
  verbaChacara?: number;
  valorTotalEstimado?: number;
}

// ==========================================
// TYPES: GESTÃO DE DESLOCAMENTOS & VIAGENS
// ==========================================

export interface ReembolsoPolitica {
  valorKm: number;               // R$ por km rodado (ex: 1.20)
  limiteHospedagem: number;      // R$ por diária de hotel (ex: 250.00)
  limiteCafe: number;            // R$ café da manhã (ex: 25.00)
  limiteAlmoco: number;          // R$ almoço (ex: 45.00)
  limiteJantar: number;          // R$ jantar (ex: 55.00)
  reembolsaPedagioIntegral: boolean;
  reembolsaOutrasDespesas: boolean;
}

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
  kmNoMomento: number;
  oficina?: string;
}

export interface VeiculoInfo {
  modelo: string;
  placa: string;
  consumoMedioKmL: number;      // km/L (ex: 11.5)
  precoCombustivel: number;     // R$/L (ex: 5.89)
  kmAtual: number;              // km (ex: 48500)
  custoOperacionalPorKm?: number; // R$/km de custo operacional total (ex: 1.45)
  manutencoes: ManutencaoVeiculo[];
}

export interface RotaCadastrada extends BaseEntity {
  origem: string;               // ex: Maringá
  destino: string;              // ex: Londrina
  distanciaKmIda: number;       // ex: 100
  pedagioEstimadoIda?: number;  // ex: 18.50
}

export type MotivoViagem = 
  | 'reuniao' 
  | 'negociacao' 
  | 'visita_tecnica' 
  | 'pre_evento' 
  | 'prospeccao' 
  | 'outros';

export interface ViagemDeslocamento extends BaseEntity {
  data: string;                  // YYYY-MM-DD
  cidade: string;
  instituicao?: string;          // Para retrocompatibilidade/resumo de instituições
  motivo: MotivoViagem;
  comissaoId?: string;           // Vínculo opcional com comissão

  // Roteiro de Atendimentos
  roteiroAtendimentos?: AtendimentoRoteiro[];
  kmInternaRoteiro?: number;

  // Rota e Quilometragem
  distanciaKmIda: number;
  eIdaEVolta: boolean;
  kmTotalCalculado: number;

  // Despesas da Viagem (Gasto x Referência)
  pedagio: number;
  pedagioRef?: number;
  hotel: number;
  hotelRef?: number;
  cafe: number;
  cafeRef?: number;
  almoco: number;
  almocoRef?: number;
  jantar: number;
  jantarRef?: number;
  
  // Despesas Extras
  despesasExtras?: DespesaExtra[];
  outrasDespesas: number;
  outrasDespesasDescricao?: string;

  // Totais Agrupados
  totalAlimentacaoGasto?: number;
  totalAlimentacaoReembolso?: number;
  totalHospedagemGasto?: number;
  totalHospedagemReembolso?: number;
  totalPedagiosGasto?: number;
  totalPedagiosReembolso?: number;
  totalDespesasExtrasGasto?: number;
  reembolsoKmTotal?: number;

  // Valores Calculados
  estimativaCombustivelLitros: number;
  estimativaCombustivelCusto: number;
  custoRealTotal: number;
  reembolsoEmpresa: number;
  diferencaEmpresaVsReal: number; // reembolsoEmpresa - custoRealTotal

  observacoes?: string;
  responsavel?: string;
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
  statusReembolso: StatusReembolsoDespesa;
  valorRecebido?: number;        // Valor efetivamente recebido/reembolsado
  dataRecebimento?: string;      // YYYY-MM-DD da data em que o reembolso foi recebido
  observacaoRecebimento?: string;// Observação sobre o recebimento
  observacoes?: string;
  comissaoId?: string;
  responsavel?: string;
  comprovanteUrl?: string;
  tipoRegistro?: 'despesa_avulsa';
}



