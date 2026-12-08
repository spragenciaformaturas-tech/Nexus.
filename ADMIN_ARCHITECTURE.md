# NEXUS v2.1 — Administração da Plataforma
## Diagnóstico Técnico & Plano Arquitetural Oficial

---

### 1. DIAGNÓSTICO DA ARQUITETURA ATUAL

#### 1.1 Mapeamento de Configurações Dispersas
Atualmente, as configurações da plataforma NEXUS encontram-se pulverizadas entre múltiplos arquivos de inicialização, constantes estáticas e chaves do `localStorage`:
- **Chaves de Persistência no `localStorage`:**
  - `ops_v3_comissoes`: Dados do Workspace de Turmas e parâmetros de contatos.
  - `ops_v3_tarefas`: Tarefas operacionais e prazos globais.
  - `ops_v3_reunioes`: Reuniões e eventos de agenda.
  - `ops_v3_viagens`: Frotas, deslocamentos e custos de viagens.
  - `ops_v3_alertas`: Alertas manuais e automáticos.
  - `ops_v3_hide_financial_values`: Configuração do Modo Privacidade (ocultar valores financeiros).
  - `nexus_user_session_v2` / `nexus_users_list_v2`: Sessões e lista de usuários do módulo de Autenticação RBAC.
  - `comercial_metas`: Metas anuais e mensais de vendas no Módulo Comercial.

#### 1.2 Regras e Valores Fixos (Hardcoded)
- **Regras Comerciais:**
  - Percentual padrão de comissão fixado em 10% (`c.commissionPercent || 10`).
  - Frequência padrão de contato fixada em 7 dias (`contactFrequencyDays || 7`).
  - Alerta de inatividade comercial acionado após 15 dias sem registros.
- **Regras Operacionais:**
  - Limites de km por viagem e orçamentos operacionais fixados por constantes em `deslocamentosService.ts`.
  - Data de referência para cálculos de atraso fixada em `'2026-07-07'`.
- **Regras Financeiras:**
  - Projeções e margens consolidadas por faixas percentuais em `commissionCalcs.ts`.
- **Dependências entre Módulos:**
  - O `ExecutiveDashboard` consome agregadamente dados de 10 módulos através do `ExecutiveDashboardAggregator`.
  - O `AcoesIniciativa` consome diretamente propriedades repassadas pelo `App.tsx`.
  - A `Central360` consome do `TurmasWorkspaceService` e `timelineService`.

---

### 2. MODELO DE DOMÍNIO DA ADMINISTRAÇÃO

Todas as entidades estenderão a interface padrão `BaseEntity` (`src/types.ts`):

```typescript
import { BaseEntity } from '../../types';
import { UserRole } from '../../core/auth/types';

// 1. Dados da Empresa
export interface CompanySettings extends BaseEntity {
  id: string;
  razaoSocial: string;
  nomeFantasia: string;
  cnpj: string;
  inscricaoEstadual?: string;
  emailContato: string;
  telefoneContato: string;
  endereco: {
    logradouro: string;
    numero: string;
    complemento?: string;
    bairro: string;
    cidade: string;
    estado: string;
    cep: string;
  };
  logoUrl?: string;
  websiteUrl?: string;
}

// 2. Parâmetros Comerciais
export interface CommercialSettings extends BaseEntity {
  id: string;
  comissaoPadraoPercent: number;      // ex: 10%
  metaAnualVendas: number;            // ex: R$ 12.000.000,00
  metaMensalVendasDefault: number;    // ex: R$ 1.000.000,00
  diasInatividadeAlerta: number;      // ex: 15 dias
  frequenciaContatoDefaultDays: number; // ex: 7 dias
  taxaConversaoMetaPercent: number;   // ex: 30%
}

// 3. Parâmetros Financeiros
export interface FinancialSettings extends BaseEntity {
  id: string;
  fundoGarantiaPercent: number;       // ex: 5%
  retencaoImpostosPercent: number;     // ex: 6%
  prazoLiquidacaoRepasseDays: number;  // ex: 30 dias
  moedaPadrao: 'BRL' | 'USD' | 'EUR';
  permitirEdicaoValoresFechados: boolean;
}

// 4. Parâmetros Operacionais e Frotas
export interface OperationalSettings extends BaseEntity {
  id: string;
  custoPorKmDefault: number;          // ex: R$ 2,50/km
  limiteDiarioKmSemAprovacao: number;  // ex: 500 km
  prazoAvisoPreEventoDays: number;     // ex: 60 dias
  autoAtribuirTarefasVencidas: boolean;
}

// 5. Configurações de Integrações
export interface IntegrationSettings extends BaseEntity {
  id: string;
  whatsappApiEnabled: boolean;
  googleCalendarEnabled: boolean;
  cloudStorageProvider: 'firebase' | 's3' | 'local';
  webhookNotificationUrl?: string;
}

// 6. Configurações de Auditoria e Sistema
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
```

---

### 3. ARQUITETURA DE COMUNICAÇÃO E DESACOPLAMENTO

O módulo de Administração funcionará como a fonte de autoridade central para parâmetros operacionais e comerciais. A comunicação com os demais módulos utilizará exclusivamente arquitetura orientada a eventos:

```
                  ┌─────────────────────────────────┐
                  │    Módulo Admin (v2.1)          │
                  └───────────────┬─────────────────┘
                                  │
                                  ▼
                  ┌─────────────────────────────────┐
                  │      AdminService / Storage     │
                  └───────────────┬─────────────────┘
                                  │
                   (Publica eventos de atualização)
                                  ▼
                  ┌─────────────────────────────────┐
                  │            EventBus             │
                  └───────────────┬─────────────────┘
                                  │
         ┌────────────────────────┼────────────────────────┐
         ▼                        ▼                        ▼
┌──────────────────┐    ┌──────────────────┐    ┌──────────────────┐
│ TurmasWorkspace  │    │ Módulo Comercial │    │ Deslocamentos    │
└──────────────────┘    └──────────────────┘    └──────────────────┘
```

---

### 4. ESTRUTURA DE ARQUIVOS PLANEJADA (`src/components/Admin/`)

Seguindo rigorosamente o padrão oficial NEXUS em 6 camadas:

```
src/components/Admin/
├── components/                      # Subcomponentes visuais e modais
│   ├── AdminHeader.tsx              # Cabeçalho executivo e salvamento global
│   ├── CompanySettingsTab.tsx       # Configuração de dados da empresa
│   ├── UsersManagementTab.tsx       # Gestão de usuários e convites
│   ├── RbacPermissionsTab.tsx       # Matriz interativa de perfis e regras RBAC
│   ├── CommercialSettingsTab.tsx    # Parâmetros de comissão, metas e alertas
│   ├── FinancialSettingsTab.tsx     # Parâmetros financeiros e impostos
│   ├── OperationalSettingsTab.tsx   # Frotas, custo/km e checklists globais
│   ├── IntegrationsTab.tsx          # Status de APIs, WhatsApp e Calendar
│   ├── AuditLogsTab.tsx             # Histórico de auditoria e segurança
│   └── BackupRestoreTab.tsx         # Importação/Exportação JSON de backup
├── hooks/
│   └── useAdmin.ts                  # Hook reativo com escuta ao EventBus
├── services/
│   └── adminService.ts              # Serviço de persistência e orquestração
├── types/
│   └── adminTypes.ts                # Interfaces de domínio e DTOs
├── utils/
│   ├── adminCalculators.ts          # Cálculos de simulação e margens
│   ├── adminValidators.ts           # Validações de CNPJ, e-mail e formulários
│   └── adminDefaults.ts             # Carga inicial e fallback de parâmetros
├── index.tsx                        # Ponto de entrada exportado
└── README.md                        # Documentação técnica do módulo
```

---

### 5. PLANEJAMENTO DOS SERVIÇOS (`adminService.ts`)

O `AdminService` implementará a persistência e orquestração:
- **`getSettings(): SystemSettings`**: Carrega as configurações ativas do `localStorage` ou retorna os padrões de `adminDefaults.ts`.
- **`saveSettings(settings: SystemSettings): boolean`**: Salva no `localStorage` e publica o evento `CONFIGURACAO_ATUALIZADA` no `EventBus`.
- **`resetToDefaults(): SystemSettings`**: Restaura os parâmetros de fábrica do sistema.
- **`exportBackup(): string`**: Gera um JSON consolidado de todas as chaves do sistema para backup local.
- **`importBackup(jsonData: string): boolean`**: Restaura os dados da plataforma a partir de um arquivo JSON validado.

---

### 6. PLANEJAMENTO DO HOOK (`useAdmin.ts`)

O hook `useAdmin` proverá o estado reativo para os componentes:
- Subscreve no `EventBus` para escutar atualizações de parâmetros em tempo real.
- Integra-se ao `useAuth()` para validar permissões de acesso (ex: apenas perfil `ADMIN` pode alterar configurações gerais).
- Fornece funções auxiliares (`updateCompanySettings`, `updateCommercialSettings`, `updateFinancialSettings`, `restoreDefaults`, `exportDatabase`).

---

### 7. PLANEJAMENTO DAS FUNÇÕES PURAS (`utils/`)

- **`adminDefaults.ts`**: Define o estado inicial completo da empresa, metas comerciais, retenções financeiras e custos operacionais.
- **`adminValidators.ts`**: Funções puras para validar formulários (máscaras de CNPJ, e-mail corporativo, limites percentuais).
- **`adminCalculators.ts`**: Simuladores de impacto de comissão e projeções financeiras com base nas alterações administrativas.

---

### 8. PLANEJAMENTO VISUAL E INTERFACE

A interface do Módulo Admin será organizada por abas intuitivas:
1. **🏢 Empresa**: Razão social, CNPJ, contatos e logo corporativo.
2. **👥 Usuários & Perfis**: Tabela de usuários, alteração de status e matriz RBAC.
3. **📈 Comercial & Vendas**: Comissões padrão, metas e régua de contatos.
4. **💰 Financeiro & Fiscal**: Retenções, prazos e regras de fechamento.
5. **🚚 Operacional & Frotas**: Reembolso de km, aviso prévio e frotas.
6. **🔌 Integrações**: Status da API, WhatsApp e Webhooks.
7. **🛡️ Auditoria & Logs**: Histórico imutável de alterações do sistema.
8. **💾 Backup & Restauração**: Download e upload de backups em JSON.

---

### 9. MATRIZ DE RISCOS E MITIGAÇÕES

| Risco Mapeado | Impacto | Estratégia de Mitigação |
| :--- | :--- | :--- |
| **Alteração inadvertida de parâmetros globais** | Alto | Exigir perfil `ADMIN` ativo e confirmação via modal antes de aplicar mudanças. |
| **Corrupção de dados na importação de Backup** | Crítico | Validação estrita de schema JSON em `adminValidators.ts` antes de aplicar no storage. |
| **Incompatibilidade com dados legados** | Médio | Implementar fallback automático para `adminDefaults.ts` caso campos novos estejam ausentes. |

---

### 10. CHECKLIST FINAL DE CERTIFICAÇÃO DA ETAPA

- [x] **Diagnóstico da arquitetura atual realizado com mapeamento de todas as chaves de dados.**
- [x] **Modelo de domínio da administração (`CompanySettings`, `SystemSettings`, etc.) projetado.**
- [x] **Estrutura do módulo `/src/components/Admin/` em 6 camadas estritamente planejada.**
- [x] **Matriz de riscos e mitigação documentada.**
- [x] **CONFIRMADO: Nenhuma linha de código funcional foi alterada.**
- [x] **CONFIRMADO: Nenhum layout, tela ou regra de negócio foi modificada.**
- [x] **CONFIRMADO: O sistema continua compilando perfeitamente, pronto para a implementação da v2.1.**
