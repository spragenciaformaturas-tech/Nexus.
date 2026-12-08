# 📐 Documentação Técnica da Arquitetura — Central NEXUS

Este documento define os padrões arquiteturais, a estrutura de dados padronizada e as convenções de desenvolvimento do ecossistema **NEXUS**. Ele serve como um guia vivo para garantir consistência, manutenibilidade e facilidade na migração futura para **multiusuário (Auth)** e **banco de dados em nuvem (Cloud DB)**.

---

## 1. Estrutura Geral do Projeto

### Organização de Pastas (`/src`)

```
/src
├── components/            # Componentes de UI divididos por módulo
│   ├── GestaoDeslocamentos/ # Módulo Gestão de Deslocamentos (Modularizado v1.2)
│   ├── Comercial/           # Módulo Inteligência Comercial (Modularizado v1.3)
│   ├── GestaoDeslocamentos.tsx (re-exporta Módulo)
│   ├── Comercial.tsx           (re-exporta Módulo)
│   ├── TurmasWorkspace.tsx
│   ├── Planejamento.tsx
│   ├── AgendaVisitas.tsx
│   ├── CentralTarefas.tsx
│   ├── Header.tsx
│   └── ...
├── utils/                 # Funções utilitárias e gerenciadores
│   ├── entityUtils.ts     # Padronização de dados (BaseEntity) e geradores UUID
│   ├── dateUtils.ts       # Manipulação de datas e fuso horário (SP/BR)
│   └── commissionCalcs.ts # Regras de cálculo financeiro e comercial
├── types.ts               # Interfaces e enums globais do sistema
├── initialData.ts         # Dados de inicialização e mocks de demonstração
├── App.tsx                # Orquestrador principal de estado (State Lift)
├── main.tsx               # Entrypoint do React 18 / Vite
└── index.css              # Estilização global com Tailwind CSS
```

### Responsabilidade dos Diretórios

- **`/src/types.ts`**: Contém todas as definições TypeScript da NEXUS. Todas as entidades do sistema herdam da interface base `BaseEntity`.
- **`/src/utils/`**: Camada utilitária pura sem dependência de UI.
  - `entityUtils.ts`: Centraliza a fábrica de registros (`createBaseRecord`), mutação auditada (`updateBaseRecord`) e normalização retroativa (`normalizeEntityList`).
  - `dateUtils.ts`: Padronização de tratamento de fuso horário brasileiro (São Paulo).
- **`/src/components/`**: Apresentação visual e formulários de cada módulo funcional.
- **`/src/App.tsx`**: Gerencia o estado central da aplicação, persistência em `localStorage` e distribuidores de mutação (*mutators*).

---

## 2. Estrutura de Dados Padronizada (`BaseEntity`)

Todas as entidades da NEXUS (Turmas, Comercial, Deslocamentos, Tarefas, Reuniões, Calendário, Pré-Eventos, Manutenções, Rotas etc.) herdam os campos estruturais da interface `BaseEntity`.

### Interface TypeScript (`/src/types.ts`)

```typescript
export type EntityStatus = 'ativo' | 'arquivado' | 'excluido';

export interface BaseEntity {
  id: string;                     // ID Único no formato UUID v4
  createdAt?: string;             // Data e hora de criação (ISO string)
  updatedAt?: string;             // Data e hora da última alteração (ISO string)
  responsavel?: string;           // Usuário ou consultor responsável pelo registro
  createdBy?: string;             // Usuário que criou o registro
  updatedBy?: string;             // Usuário que realizou a última alteração
  registroStatus?: EntityStatus;  // Status operacional ('ativo' | 'arquivado' | 'excluido')
  observacoesInternas?: string;   // Notas e auditoria interna do sistema
}
```

### Finalidade de cada campo

| Campo | Tipo | Finalidade | Atualização Automática |
| :--- | :--- | :--- | :--- |
| `id` | `string` | Identificador único universal (UUID v4) | Gerado automaticamente via `createBaseRecord()` na criação. |
| `createdAt` | `string` (ISO) | Rastreabilidade do momento de criação do dado | Preenchido automaticamente no momento da criação. |
| `updatedAt` | `string` (ISO) | Auditoria temporal da última modificação | Renovado automaticamente a cada chamada de `updateBaseRecord()`. |
| `responsavel` | `string` | Responsável técnico ou consultor atrelado ao registro | Definido na criação ou herdado do contexto do usuário atual. |
| `createdBy` | `string` | Identificação do autor da inclusão | Atribuído automaticamente com a sessão do usuário ativo. |
| `updatedBy` | `string` | Auditoria de autoria da última alteração | Atualizado automaticamente com o ID/login do usuário que editou. |
| `registroStatus` | `EntityStatus` | Suporte a Soft Delete (Exclusão Lógica) | Padrão `'ativo'`. Permite arquivar ou restaurar sem apagar do banco. |
| `observacoesInternas` | `string` | Histórico técnico, tags de sistema e logs de alteração | Editável via formulários ou populado por automações do sistema. |

---

## 3. Módulo Utilitário de Entidades (`/src/utils/entityUtils.ts`)

O módulo `entityUtils.ts` isola a criação e auditoria de entidades.

### 1. `createBaseRecord<T>(data, currentUser)`
Cria um novo registro com todos os atributos estruturais preenchidos automaticamente.

- **Quando utilizar**: Sempre que o usuário adicionar um novo item (ex: nova viagem, nova turma, nova tarefa, novo pré-evento).
- **Comportamento**:
  ```typescript
  const novaViagem = createBaseRecord(dadosFormulario, 'AS');
  // Retorna o objeto com ID (UUID), createdAt (ISO), updatedAt (ISO), 
  // createdBy: 'AS', updatedBy: 'AS', registroStatus: 'ativo'
  ```

### 2. `updateBaseRecord<T>(existing, updates, currentUser)`
Aplica alterações parciais em um registro mantendo a integridade dos dados de criação e renovando o carimbo de data/autor da alteração.

- **Quando utilizar**: Ao editar ou alterar o status de qualquer registro existente no estado da aplicação.
- **Comportamento**:
  ```typescript
  const viagemAtualizada = updateBaseRecord(viagemAntiga, { cidade: 'Londrina' }, 'AS');
  // Preserva id e createdAt originais;
  // Atualiza updatedAt para o timestamp atual e updatedBy para 'AS'.
  ```

### 3. `normalizeEntityList<T>(list, defaultUser)`
Analisa dados carregados de fontes externas ou legadas (como `localStorage` antigo) e garante que 100% dos registros possuam a estrutura completa de `BaseEntity`.

- **Quando utilizar**: Na inicialização do estado (`useState(() => normalizeEntityList(savedData))`) ou ao receber coleções do banco de dados.

---

## 4. Padrão Oficial de Desenvolvimento da NEXUS (v1.2.1)

A partir da versão v1.2.1, todos os módulos do ecossistema NEXUS adotam obrigatoriamente a arquitetura modularizada em camadas. O módulo `GestaoDeslocamentos` serve como implementação de referência oficial.

### 4.1 Estrutura de Pastas Padrão para Módulos

Todo novo módulo ou módulo migrado **deve** ser alocado em `/src/components/[NomeDoModulo]/` e seguir estritamente a seguinte taxonomia de diretórios:

```
[NomeDoModulo]/
│
├── components/           # Subcomponentes visuais e modais desacoplados (Tabelas, Fichas, Modais)
├── hooks/                # State management, efeitos e bindings de UI
│   └── use[NomeDoModulo].ts
├── services/             # Abstração de I/O, leitura/gravação em storage e suporte a Cloud DB
│   └── [nomeDoModulo]Service.ts
├── types/                # Contratos de tipos, interfaces e enums específicos
│   └── types.ts (ou arquivo types.ts no diretório raiz do módulo)
├── utils/                # Regras de cálculo puras, transformadores de dados e validações
│   └── [nomeModulo]Utils.ts
├── index.tsx             # Ponto de entrada do módulo e montagem do layout principal
└── README.md             # Documentação técnica e guia do módulo
```

### 4.2 Responsabilidade de Cada Camada

| Camada | Arquivo/Pasta | Responsabilidade Principal |
| :--- | :--- | :--- |
| **Ponto de Entrada** | `index.tsx` | Renderiza a interface do módulo, orchestrando abas e modais. Consome o custom hook e repassa dados para os subcomponentes. |
| **Interface Visual** | `components/` | Subcomponentes visuais focados em apresentação (UI pura ou de controle simples), recebendo props declarativas. |
| **Gerenciamento de Estado** | `hooks/use[NomeDoModulo].ts` | Encapsula o estado reativo React (`useState`, `useMemo`, `useEffect`), conectando a UI com a camada de Service. |
| **Serviço de Dados** | `services/[nomeDoModulo]Service.ts` | Centraliza a persistência de dados (`localStorage` hoje, Cloud DB futuramente). **Nenhum componente visual acessa o storage diretamente.** |
| **Tipagem** | `types/types.ts` | Define as interfaces do módulo, garantindo que todas as entidades principais estendam `BaseEntity`. |
| **Cálculos & Utilitários** | `utils/[nomeModulo]Utils.ts` | Funções puras sem efeitos colaterais para cálculos de indicadores, filtros, relatórios e transformações financeiras/operacionais. |
| **Documentação** | `README.md` | Descreve o propósito do módulo, contratos de dados, dependências externas e guia de uso. |

---

## 5. Convenções de Nomenclatura e Fluxo de Dados

### 5.1 Convenções de Nomenclatura

- **Hooks**: `useNomeDoModulo` (ex: `useDeslocamentos`, `useComercial`, `useTurmas`)
- **Services**: `NomeDoModuloService` ou `nomeDoModuloService.ts` (ex: `DeslocamentosService`, `ComercialService`)
- **Types**: `types.ts` ou `/types/index.ts`
- **Utils**: `nomeModuloUtils.ts` ou `nomeModuloCalcs.ts` (ex: `deslocamentosCalcs.ts`)
- **Componentes**: Nomes claros em PascalCase referentes à sua função visual (ex: `ViagemModal.tsx`, `ResumoCards.tsx`)

### 5.2 Fluxo de Dados Unidirecional Oficial

O fluxo de dados da NEXUS é estritamente unidirecional e em camadas:

```
Interface (index.tsx / components/)
        │
        ▼ (Ações do usuário & Eventos)
Hook (useNomeDoModulo)
        │
        ▼ (Chamadas de Leitura / Mutação)
Service (NomeDoModuloService)
        │
        ▼ (Persistência Abstrata)
Storage / Banco de Dados (LocalStorage -> Firebase / Cloud SQL)
```

**Regra Fundamental**: A camada de UI nunca se comunica diretamente com a persistência de dados. Toda leitura, inserção, alteração ou exclusão passa obrigatoriamente pela classe de Service através do Hook.

### 5.3 Preparação para Autenticação e Banco de Dados em Nuvem (Cloud DB)

Para garantir que a NEXUS possa ser migrada sem atrito para **Firebase, Supabase ou PostgreSQL/Cloud SQL**:

1. **Abstração por Métodos Estáticos/Assíncronos**: Os Services encapsulam as chaves e operações de I/O. Futuramente, as chamadas síncronas de `localStorage` nos Services serão substituídas por `async/await` apontando para APIs/SDKs de banco sem impactar a UI.
2. **Identificação de Usuário Auditável**: Todo método do Service aceita o identificador do usuário (`user: string = 'AS'`), alimentando `createdBy` e `updatedBy` de `BaseEntity`.
3. **Persistência Reativa e Fallbacks**: Módulos inicializam seus dados de forma resiliente, garantindo tratamento para armazenamento vazio ou dados legados.

---

## 6. Checklist Padrão para Novos Módulos

Sempre que um novo módulo for desenvolvido ou refatorado na NEXUS, o seguinte checklist deve ser validado:

- [ ] **Estrutura de pastas criada**: Pasta `/src/components/[NomeDoModulo]/` estruturada com `components/`, `hooks/`, `services/`, `types/`, `utils/`, `index.tsx` e `README.md`.
- [ ] **Types implementados**: Todas as entidades principais herdam de `BaseEntity` (`id`, `createdAt`, `updatedAt`, `createdBy`, `updatedBy`, `registroStatus`).
- [ ] **Service implementado**: Leitura, gravação, atualização, exclusão e inicialização isoladas em `NomeDoModuloService`.
- [ ] **Hook implementado**: Reatividade e orquestração isoladas em `useNomeDoModulo`.
- [ ] **Utils implementados**: Regras de negócio, filtros e motores de cálculo isolados em funções puras.
- [ ] **Persistência isolada**: Nenhuma linha de código na UI acessa `localStorage` ou banco de dados diretamente.
- [ ] **Componentes desacoplados**: Componentes visuais limpos e modulares.
- [ ] **App.tsx sem lógica do módulo**: `App.tsx` apenas monta o componente raiz do módulo passando propriedades globais de contexto.
- [ ] **Sem alterações visuais ou quebras**: Layout e comportamento idênticos ao esperado pelo usuário.
- [ ] **Sem alteração de regras de negócio**: Regras operacionais preservadas com fidelidade.
- [x] **Documentação atualizada**: `README.md` do módulo preenchido e inserido na arquitetura geral.

---

## 7. Módulo Painel Executivo Operacional (v1.8)

O **Painel Executivo Operacional** (`src/components/ExecutiveDashboard/`) funciona como o centro de comando e a tela inicial oficial da plataforma NEXUS:

- **Arquitetura 100% Read-Only & Agregadora**: Consome dados das 10 fontes operacionais através de `ExecutiveDashboardAggregator.ts` sem duplicar estado nem alterar dados existentes.
- **Cálculos Desacoplados**: `executiveCalculators.ts` realiza filtragem de prioridades de hoje, turmas críticas, projeções financeiras e resumo logístico via funções puras.
- **Reatividade via EventBus**: O hook `useExecutiveDashboard.ts` escuta eventos do sistema no `eventBus` para renderização em tempo real.

---

## 8. Módulo de Autenticação, Usuários e Permissões (v2.0 RBAC)

O **Módulo de Autenticação e RBAC** (`src/core/auth/`) provê o controle centralizado de identidade e privilégios da plataforma NEXUS:

- **Infraestrutura em 6 Camadas (`src/core/auth/`)**:
  - `types.ts`: Interfaces oficiais `User`, `UserRole` (`ADMIN`, `CONSULTOR_COMERCIAL`, `OPERACIONAL`, `FINANCEIRO`, `DIRETOR`), `UserStatus` e `AuthSession`.
  - `permissions.ts`: Matriz pura de funções de verificação de permissão (`canAccessDashboard`, `canViewFinancial`, `canEditFinancial`, `canEditComissao`, `canManageUsers`, `canAccessModule`).
  - `authService.ts`: Gestor de persistência local, tokens JWT, usuários pré-configurados para testes e sessão de fallback **Guest Admin**.
  - `AuthContext.tsx` & `AuthProvider.tsx`: Provimento do contexto reativo com modal interativo de login e alternância de perfis.
  - `useAuth.ts`: Hook para consumo da autenticação na UI.
  - `LoginModal.tsx`: Interface para alternância rápida de perfis, login via credenciais corporativas e consulta à matriz RBAC.
- **Rastreabilidade e Auditoria**: Metadados `createdBy`, `updatedBy` e `userId` integrados ao `EventBus`.
- **Compatibilidade 100%**: Zero alterações de visual ou quebra nas telas, turmas, comercial, timeline ou painel executivo.

---

---

## 9. Arquitetura do Programa Beta Operacional, Busca Global e Filtros Inteligentes (v2.3.0)

A versão **NEXUS v2.3.0** implementa a fase oficial de estabilização da plataforma, garantindo performance, consistência visual e utilitários globais de produtividade para os consultores e gestores:

- **Busca Global Multimodular (`/src/components/GlobalSearchModal.tsx`)**:
  - Modal de pesquisa inteligente reativa com acionamento por atalho de teclado global (`Ctrl+K` / `Cmd+K`) ou acionador no `Header.tsx`.
  - Indexação em tempo real sem duplicação de estado para *Turmas, Faculdades, Consultores, Cidades, Viagens de Deslocamento, Reuniões e Tarefas*.
- **Armazenamento de Filtros Inteligentes (`/src/utils/filterStorage.ts`)**:
  - Camada pura de persistência no `localStorage` permitindo salvamento de filtros favoritos por módulo, restauração do último filtro aplicado e reset padronizado.
- **Painel de Diagnóstico do Programa Beta (`/src/components/Admin/components/BetaChecklistTab.tsx`)**:
  - Exibição de checklist interativo de prontidão da plataforma (10/10 validações) e metadados operacionais do ambiente (*Beta Version, Build Version, Environment Info, Última Atualização, Matriz de Status dos Módulos*).
- **Otimização de Performance O(n)**:
  - Memoização cirúrgica com `React.memo`, `useMemo` e `useCallback` para redução de re-renderizações desnecessárias e fluidez em telas com tabelas extensas.

---

## 10. Planejamento de Migração Cloud Beta (Supabase + Vercel) (v2.3.5)

A versão **NEXUS v2.3.5** estabelece o blueprint e diagnóstico arquitetural para a migração da plataforma para operação online em nuvem de alta disponibilidade, suportando uso simultâneo por múltiplos consultores:

- **Infraestrutura Serverless Target**: Frontend SPA hospedado na **Vercel** conectado ao backend relacional **Supabase** (PostgreSQL 15+, Auth JWT, Row Level Security, Realtime e Storage).
- **Isolamento Multiusuário RLS**: Mapeamento dos perfis piloto **Amanda (ADMIN)** com acesso total irrestrito e **Comercial Piloto (CONSULTOR_COMERCIAL)** com restrição de visibilidade às suas próprias turmas, negociações e deslocamentos.
- **Inventário de Persistência**: Mapeamento das 14 chaves operacionais do `localStorage` com priorização de carga (P0 a P3), mitigação de riscos e DDLs relacionais das tabelas (`users`, `turmas`, `negociacoes`, `viagens`, `audit_logs`).
- **Estratégia Híbrida Dual-Storage**: Abstração nos `Services` com escrita espelhada (Shadow Write) e contingência offline em `localStorage`.
- **Documentação de Referência**: Detalhada em `/CLOUD_ARCHITECTURE.md` e `/CLOUD_MIGRATION_PLAN.md`.

---

*Documentação atualizada em: Agosto/2026 — Arquitetura Central NEXUS v2.3.5.*

