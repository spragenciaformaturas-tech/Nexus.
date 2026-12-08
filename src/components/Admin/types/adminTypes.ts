import { BaseEntity } from '../../../types';
import { User, UserRole, UserStatus } from '../../../core/auth/types';

// 1. Dados da Empresa
export interface CompanySettings extends BaseEntity {
  id: string;
  razaoSocial: string;
  nomeFantasia: string;
  cnpj: string;
  inscricaoEstadual?: string;
  emailContato: string;
  telefoneContato: string;
  websiteUrl?: string;
  logoUrl?: string;
  endereco: {
    logradouro: string;
    numero: string;
    complemento?: string;
    bairro: string;
    cidade: string;
    estado: string;
    cep: string;
  };
}

// 2. Configurações Comerciais
export interface CommercialSettings extends BaseEntity {
  id: string;
  metaAnualVendas: number;            // ex: 12000000
  metaMensalVendasDefault: number;    // ex: 1000000
  diasAlertaAmarelo: number;          // ex: 15
  diasAlertaVermelho: number;         // ex: 30
  comissaoPadraoPercent: number;      // ex: 10
  comissaoMinimaPercent: number;      // ex: 5
  comissaoMaximaPercent: number;      // ex: 20
  regrasBonusPadrao: string;          // Descrição das regras de bônus
}

// 3. Configurações Financeiras
export interface FinancialSettings extends BaseEntity {
  id: string;
  comissaoPadrao: number;             // ex: 10%
  moedaPadrao: 'BRL' | 'USD' | 'EUR';
  casasDecimais: number;              // ex: 2
  ocultacaoPadraoValores: boolean;    // ex: true
  impostoRetencaoPercent: number;     // ex: 6%
  fundoGarantiaPercent: number;       // ex: 5%
  prazoLiquidacaoRepasseDays: number; // ex: 30
}

// 4. Configurações Operacionais
export interface OperationalSettings extends BaseEntity {
  id: string;
  frequenciaContatoDefaultDays: number; // ex: 7
  diasEntreFollowups: number;           // ex: 3
  custoPorKmDefault: number;            // ex: 2.50
  limiteDiarioKmSemAprovacao: number;    // ex: 500
  prazoAvisoPreEventoDays: number;       // ex: 60
  autoAtribuirTarefasVencidas: boolean;
  checklistPadraoNome: string;
}

// 5. Configurações de Integrações
export interface IntegrationCard {
  id: string;
  name: string;
  category: 'Comunicação' | 'Calendário' | 'Armazenamento' | 'Autenticação' | 'API';
  description: string;
  iconName: string;
  status: 'CONECTADO' | 'NAO_CONFIGURADO' | 'ERRO' | 'MANUTENCAO';
  apiKey?: string;
  endpointUrl?: string;
  lastSyncAt?: string;
  isEnabled: boolean;
}

export interface IntegrationSettings extends BaseEntity {
  id: string;
  integrations: IntegrationCard[];
  webhookNotificationUrl?: string;
  globalApiToken?: string;
}

// 6. Auditoria
export interface AuditLogEntry extends BaseEntity {
  id: string;
  usuario: string;
  usuarioId?: string;
  data: string;
  acao: string;
  modulo: string;
  valorAntigo?: string;
  valorNovo?: string;
  detalhes?: string;
}

// 7. Configurações Gerais do Sistema (Consolidado)
export interface SystemSettings extends BaseEntity {
  id: string;
  company: CompanySettings;
  commercial: CommercialSettings;
  financial: FinancialSettings;
  operational: OperationalSettings;
  integrations: IntegrationSettings;
  modoManutencao: boolean;
  versaoPlataforma: string;
}

// 8. DTO de Backup
export interface NexusBackupPackage {
  version: string;
  exportedAt: string;
  exportedBy: string;
  systemSettings: SystemSettings;
  comissoes?: any[];
  tarefas?: any[];
  reunioes?: any[];
  alertas?: any[];
  users?: User[];
}
