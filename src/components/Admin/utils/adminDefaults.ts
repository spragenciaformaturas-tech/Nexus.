import { 
  CompanySettings, 
  CommercialSettings, 
  FinancialSettings, 
  OperationalSettings, 
  IntegrationSettings, 
  SystemSettings 
} from '../types/adminTypes';

export const DEFAULT_COMPANY_SETTINGS: CompanySettings = {
  id: 'company-default-1',
  razaoSocial: 'NEXUS Formaturas e Eventos Ltda.',
  nomeFantasia: 'NEXUS Eventos',
  cnpj: '12.345.678/0001-90',
  inscricaoEstadual: '123.456.789.110',
  emailContato: 'diretoria@nexuseventos.com.br',
  telefoneContato: '(41) 3344-5566',
  websiteUrl: 'https://nexuseventos.com.br',
  logoUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=150',
  endereco: {
    logradouro: 'Avenida Sete de Setembro',
    numero: '4200',
    complemento: 'Conj. 1201',
    bairro: 'Batel',
    cidade: 'Curitiba',
    estado: 'PR',
    cep: '80250-210'
  },
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-08-03T00:00:00.000Z',
  createdBy: 'Sistema',
  updatedBy: 'Sistema'
};

export const DEFAULT_COMMERCIAL_SETTINGS: CommercialSettings = {
  id: 'commercial-default-1',
  metaAnualVendas: 12000000,
  metaMensalVendasDefault: 1000000,
  diasAlertaAmarelo: 15,
  diasAlertaVermelho: 30,
  comissaoPadraoPercent: 10,
  comissaoMinimaPercent: 5,
  comissaoMaximaPercent: 20,
  regrasBonusPadrao: 'Bônus de +2% para fechamentos antecipados acima de R$ 500.000 com arrecadação adiantada.',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-08-03T00:00:00.000Z',
  createdBy: 'Sistema',
  updatedBy: 'Sistema'
};

export const DEFAULT_FINANCIAL_SETTINGS: FinancialSettings = {
  id: 'financial-default-1',
  comissaoPadrao: 10,
  moedaPadrao: 'BRL',
  casasDecimais: 2,
  ocultacaoPadraoValores: true,
  impostoRetencaoPercent: 6,
  fundoGarantiaPercent: 5,
  prazoLiquidacaoRepasseDays: 30,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-08-03T00:00:00.000Z',
  createdBy: 'Sistema',
  updatedBy: 'Sistema'
};

export const DEFAULT_OPERATIONAL_SETTINGS: OperationalSettings = {
  id: 'operational-default-1',
  frequenciaContatoDefaultDays: 7,
  diasEntreFollowups: 3,
  custoPorKmDefault: 2.50,
  limiteDiarioKmSemAprovacao: 500,
  prazoAvisoPreEventoDays: 60,
  autoAtribuirTarefasVencidas: true,
  checklistPadraoNome: 'Checklist Padrão da Jornada Operacional da Turma',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-08-03T00:00:00.000Z',
  createdBy: 'Sistema',
  updatedBy: 'Sistema'
};

export const DEFAULT_INTEGRATION_SETTINGS: IntegrationSettings = {
  id: 'integrations-default-1',
  integrations: [
    {
      id: 'int-whatsapp',
      name: 'WhatsApp Business API',
      category: 'Comunicação',
      description: 'Envio automático de alertas de reuniões e avisos para comissões de formatura.',
      iconName: 'MessageSquare',
      status: 'NAO_CONFIGURADO',
      isEnabled: false
    },
    {
      id: 'int-google-calendar',
      name: 'Google Calendar API',
      category: 'Calendário',
      description: 'Sincronização bidirecional das reuniões de alinhamento e pré-eventos.',
      iconName: 'Calendar',
      status: 'NAO_CONFIGURADO',
      isEnabled: false
    },
    {
      id: 'int-google-drive',
      name: 'Google Drive / Cloud Storage',
      category: 'Armazenamento',
      description: 'Upload e armazenamento seguro de minutas, contratos e documentos das turmas.',
      iconName: 'HardDrive',
      status: 'NAO_CONFIGURADO',
      isEnabled: false
    },
    {
      id: 'int-gmail',
      name: 'Gmail SMTP / OAuth2',
      category: 'Comunicação',
      description: 'Disparo corporativo de e-mails de acompanhamento de propostas e boletos.',
      iconName: 'Mail',
      status: 'NAO_CONFIGURADO',
      isEnabled: false
    },
    {
      id: 'int-firebase',
      name: 'Firebase Firestore & Auth',
      category: 'Autenticação',
      description: 'Persistência na nuvem e autenticação distribuída para equipe.',
      iconName: 'Database',
      status: 'NAO_CONFIGURADO',
      isEnabled: false
    },
    {
      id: 'int-api-rest',
      name: 'API REST NEXUS Gateway',
      category: 'API',
      description: 'Webhooks e integração externa com sistemas ERP e contábeis.',
      iconName: 'Code',
      status: 'NAO_CONFIGURADO',
      isEnabled: false
    }
  ],
  webhookNotificationUrl: '',
  globalApiToken: '',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-08-03T00:00:00.000Z',
  createdBy: 'Sistema',
  updatedBy: 'Sistema'
};

export const DEFAULT_SYSTEM_SETTINGS: SystemSettings = {
  id: 'nexus-system-settings-v1',
  company: DEFAULT_COMPANY_SETTINGS,
  commercial: DEFAULT_COMMERCIAL_SETTINGS,
  financial: DEFAULT_FINANCIAL_SETTINGS,
  operational: DEFAULT_OPERATIONAL_SETTINGS,
  integrations: DEFAULT_INTEGRATION_SETTINGS,
  modoManutencao: false,
  versaoPlataforma: 'NEXUS v2.1',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-08-03T00:00:00.000Z',
  createdBy: 'Sistema',
  updatedBy: 'Sistema'
};
