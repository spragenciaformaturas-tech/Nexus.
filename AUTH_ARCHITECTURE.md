# NEXUS v1.9 — Sistema de Autenticação, Usuários e Permissões (RBAC)
## Diagnóstico Técnico & Plano Arquitetural Oficial

---

### 1. DIAGNÓSTICO DA ARQUITETURA ATUAL

#### 1.1 Inicialização e Ponto de Entrada (`App.tsx`)
Atualmente, o ponto de entrada da plataforma NEXUS (`App.tsx`) inicializa o estado global diretamente na memória e no `localStorage` do navegador:
- **Carregamento Inicial de Dados:** O `App.tsx` invoca inicializadores síncronos dos serviços (`TurmasWorkspaceService`, `comercialService`, `DeslocamentosService`, `timelineService`) e renderiza a interface diretamente no cabeçalho com o menu de navegação e as abas ativas.
- **Ponto de Injeção da Autenticação:** A camada de autenticação entrará como um **Wrapper Provider (`AuthProvider`)** encapsulando a árvore do `App.tsx` (ou sendo instanciada no topo da hierarquia em `main.tsx`/`App.tsx`).
- **Modo de Transição / Compatibilidade Suave:** Em um ambiente sem sessão de login ou enquanto o módulo de login estiver em desenvolvimento/configuração, o `AuthProvider` inicializará automaticamente um **Usuário Padrão Administrador (Guest Admin Session)**. Isso garante que:
  1. Nenhuma rota existente seja interrompida.
  2. Todos os testes automatizados, linters e compilações continuem 100% integrados e funcionais.
  3. Nenhum módulo atual (`Workspace`, `Comercial`, `Timeline`, `Central 360`, `ExecutiveDashboard`, `Deslocamentos`, `Planejamento`, `Configuracoes`) sofra alterações ou quebras.

#### 1.2 Módulos Impactados pela Camada de Controle de Acesso
A autenticação e o modelo RBAC atuarão em 3 níveis distintos:
1. **Nível de Rota / Navegação (`Header.tsx`):** Ocultar ou desabilitar abas de navegação caso o usuário autenticado não possua a permissão necessária (ex: ocultar 'Comercial' ou 'Configurações' para perfil estritamente Operacional).
2. **Nível de Visibilidade de Elementos / Ações (Botoes de Ação, Modais):** Bloquear botões de exclusão, edição contratual, reajuste de comissões ou relatórios financeiros de acordo com as funções do helper `permissions.ts`.
3. **Nível de Auditoria (Rastreabilidade):** Preencher automaticamente os campos `createdBy`, `updatedBy` e `responsavel` com os dados do usuário autenticado no momento de salvar interações, tarefas, reuniões ou notas de contato.

---

### 2. MODELO OFICIAL DE USUÁRIOS (`User`)

A entidade `User` estenderá a interface padrão `BaseEntity` de `/src/types.ts`:

```typescript
import { BaseEntity } from '../../types';

export type UserRole = 'ADMIN' | 'CONSULTOR_COMERCIAL' | 'OPERACIONAL' | 'FINANCEIRO' | 'DIRETOR';

export type UserStatus = 'active' | 'inactive' | 'pending' | 'blocked';

export interface User extends BaseEntity {
  id: string;                  // Identificador único UUID
  name: string;                // Nome completo do usuário
  email: string;               // E-mail de login e identificação
  phone?: string;              // Telefone / WhatsApp para notificações
  jobTitle?: string;           // Cargo formal (ex: "Consultor Sênior", "Coordenador Logístico")
  role: UserRole;              // Perfil RBAC de acesso
  avatarUrl?: string;          // Foto de perfil ou URL de avatar
  status: UserStatus;          // Estado do usuário na plataforma
  lastLogin?: string;          // Timestamp ISO do último acesso
  createdAt: string;           // Data de criação
  updatedAt: string;           // Data de última atualização
}
```

---

### 3. MODELO DE PERFIS E MATRIZ DE PERMISSÕES (RBAC)

A plataforma NEXUS v1.9 definirá 5 perfis hierárquicos:

| Perfil | Descrição & Escopo de Acesso | Permissões Principais | Proibições / Restrições |
| :--- | :--- | :--- | :--- |
| **Administrador (`ADMIN`)** | Acesso irrestrito a todas as funcionalidades do sistema, gestão de usuários, auditoria e configurações globais. | Acesso total a todas as rotas, leitura/escrita financeira, exclusão e gestão de acessos. | Nenhuma. |
| **Consultor Comercial (`CONSULTOR_COMERCIAL`)** | Foco na captação, negociação, atendimento a comissões e gestão de pipeline de vendas. | Cadastrar/editar turmas, registrar contatos, agendar reuniões, registrar visitas e checklists comerciais. | Proibido alterar configurações globais, gerenciar usuários, ou realizar exclusões de dados críticos. |
| **Operacional (`OPERACIONAL`)** | Gestão de logística de eventos, acompanhamento de cronogramas, frotas, viagens e minutas operacionais. | Visualizar turmas, atualizar checklists operacionais, gerenciar viagens e minutas documentais. | Proibido visualizar dados financeiros confidenciais, receitas de margem líquida e gerenciar permissões. |
| **Financeiro (`FINANCEIRO`)** | Acompanhamento de fluxo de caixa, repasses, comissões, recebíveis do fundo de formatura e conciliações. | Visualizar e editar valores contratuais, liberar pagamentos, conferir taxas de arrecadação e faturamento. | Proibido alterar regras operacionais ou realizar exclusões sem aprovação administrativa. |
| **Diretor (`DIRETOR`)** | Visão executiva de Business Intelligence (BI), auditoria geral e dashboards analíticos de alto nível. | Leitura completa de relatórios, dashboards executivos, metas globais e Health Score da operação. | Foco em auditoria e acompanhamento estratégico (escrita restrita a relatórios e aprovações). |

---

### 4. FLUXO DE AUTENTICAÇÃO E INICIALIZAÇÃO

O fluxo de autenticação e carregamento seguro seguirá a sequência:

```
    ┌──────────────────────────────────────────────┐
    │  1. Início da Aplicação (index.html / App)   │
    └──────────────────────┬───────────────────────┘
                           │
                           ▼
    ┌──────────────────────────────────────────────┐
    │  2. AuthProvider Inicializa (Session Check)  │
    └──────────────────────┬───────────────────────┘
                           │
             ┌─────────────┴─────────────┐
             ▼                           ▼
  [Sessão Ativa / Guest]         [Sessão Expirada]
             │                           │
             │                           ▼
             │               ┌───────────────────────┐
             │               │ 3. Exibir Modal Login │
             │               └───────────┬───────────┘
             │                           │
             │                           ▼
             │               ┌───────────────────────┐
             │               │ 4. Validar Credencial │
             │               └───────────┬───────────┘
             │                           │
             └─────────────┬─────────────┘
                           │
                           ▼
    ┌──────────────────────────────────────────────┐
    │ 5. Carregar Instância User & Permissões (RBAC)│
    └──────────────────────┬───────────────────────┘
                           │
                           ▼
    ┌──────────────────────────────────────────────┐
    │ 6. Autorizar Rotas & Renderizar Dashboard    │
    └──────────────────────────────────────────────┘
```

---

### 5. ESTRUTURA ARQUITETURAL PLANEJADA (`src/core/auth/`)

O módulo de autenticação será construído na diretoria central `src/core/auth/`:

```
src/core/auth/
├── AuthContext.tsx       # React Context para provimento do estado de usuário e sessão
├── AuthProvider.tsx      # Provider container com inicialização de sessão segura
├── authService.ts        # Serviço de autenticação, persistência de token e mock fallback
├── permissions.ts        # Matriz de funções puras de validação de permissões (RBAC)
├── useAuth.ts            # Hook customizado de acesso ao contexto de autenticação
├── types.ts              # Interface User, UserRole, UserStatus e DTOs de autenticação
└── README.md             # Manual de integração e controle de acesso
```

---

### 6. FUNÇÕES DE CONTROLE DE PERMISSÕES (`permissions.ts`)

A camada de permissões disponibilizará funções utilitárias puras:

```typescript
import { User, UserRole } from './types';

export function canAccessDashboard(user: User | null): boolean {
  if (!user) return false;
  return true; // Todos os perfis autenticados acessam o Painel Executivo
}

export function canViewFinancial(user: User | null): boolean {
  if (!user) return false;
  return ['ADMIN', 'FINANCEIRO', 'DIRETOR', 'CONSULTOR_COMERCIAL'].includes(user.role);
}

export function canEditFinancial(user: User | null): boolean {
  if (!user) return false;
  return ['ADMIN', 'FINANCEIRO'].includes(user.role);
}

export function canEditComissao(user: User | null): boolean {
  if (!user) return false;
  return ['ADMIN', 'CONSULTOR_COMERCIAL', 'OPERACIONAL'].includes(user.role);
}

export function canDeleteComissao(user: User | null): boolean {
  if (!user) return false;
  return user.role === 'ADMIN';
}

export function canManageUsers(user: User | null): boolean {
  if (!user) return false;
  return user.role === 'ADMIN';
}
```

---

### 7. GARANTIA DE COMPATIBILIDADE E RETROCOMPATIBILIDADE

Para assegurar que nenhum módulo existente sofra regressão:
- O `AuthProvider` injetará uma sessão padrão de fallback caso nenhuma credencial seja exigida.
- Os módulos `TurmasWorkspace`, `Comercial`, `Timeline`, `Central 360`, `ExecutiveDashboard`, `GestaoDeslocamentos`, `Planejamento` continuarão invocando seus respectivos serviços normalmente.
- Toda validação de UI utilizará checagem condicional graciosa (`if (canEditComissao(user)) { ... }`).

---

### 8. PREPARAÇÃO PARA MULTIUSUÁRIO & MULTI-TENANCY CLOUD

A arquitetura foi projetada para integração imediata com provedores Cloud:
- **Firebase Auth / Firestore:** O `authService.ts` abstrai chamadas de token e login, permitindo substituir o provedor local por SDK do Firebase sem alterar componentes.
- **PostgreSQL / Cloud SQL / Supabase:** Tokens JWT e cabeçalhos `Authorization: Bearer <token>` poderão ser propagados transparente aos endpoints backend Express/REST.

---

### 9. RASTREABILIDADE & AUDITORIA

Toda ação de gravação ou alteração de registros no sistema gravará metadados de auditoria:
- `createdBy`: ID ou e-mail do usuário que criou o registro.
- `updatedBy`: ID do último usuário que modificou o registro.
- `lastLogin`: Registro no log do sistema do horário de entrada.
- `userId`: Injeção automática em eventos publicados no `EventBus` para auditoria imutável na `Timeline`.

---

### 10. CHECKLIST FINAL DE PRONTIDÃO DA DOCUMENTAÇÃO

- [x] Diagnóstico da arquitetura atual realizado com mapeamento do `App.tsx`.
- [x] Modelo de entidade `User` e perfis de acesso (`RBAC`) definidos.
- [x] Estrutura do módulo `/src/core/auth/` projetada.
- [x] Matriz de permissões com funções utilitárias puras especificada.
- [x] Rastreabilidade e auditoria com `createdBy`/`updatedBy` mapeadas.
- [x] **CONFIRMADO:** Nenhuma linha de código funcional foi alterada nesta etapa.
- [x] **CONFIRMADO:** Nenhuma tela, layout ou regra de negócio existente foi modificada.
- [x] **CONFIRMADO:** A aplicação existente permanece 100% preservada, compilando e operacional.
