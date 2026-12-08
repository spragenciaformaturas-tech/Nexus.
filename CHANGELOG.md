# 📜 Changelog Oficial — NEXUS

Todas as alterações notáveis, melhorias, refatorações e correções realizadas na plataforma **NEXUS** serão documentadas neste arquivo.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.0.0/), e este projeto adere ao [Versioning Semântico](https://semver.org/lang/pt-BR/).

---

## [v2.3.6] - 2026-08-04

### ☁️ Adicionado & Implementado (NEXUS v2.3.6 — Fundação Cloud Beta)
- **Infraestrutura Cloud Beta (Vercel + Supabase)**:
  - Integração do SDK `@supabase/supabase-js` em `/src/core/supabase/supabaseClient.ts` com suporte a variáveis de ambiente (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) e fallback híbrido gracioso para preview/local.
  - Atualização do arquivo `/.env.example` com o schema de variáveis para deploy automático na **Vercel**.
- **Banco Inicial PostgreSQL (`/src/db/supabase_schema.sql`)**:
  - DDL de tabelas fundamentais: `public.users` (substituindo o antigo `nexus_users_list_v2`) com UUIDs, roles (`ADMIN`, `DIRETOR`, `CONSULTOR_COMERCIAL`, `OPERACIONAL`, `FINANCEIRO`), status, timestamps e `last_login`.
  - Tabela `public.audit_logs` para registro estruturado de auditoria (quem alterou, o que alterou, quando e módulo).
  - Políticas de Row Level Security (RLS) para isolamento multiusuário.
- **Migração de Autenticação & Usuários Beta**:
  - Integração de `authService.ts` com Supabase Auth (`signInWithPassword`, sync de usuários PostgreSQL, auditoria em nuvem e fallback transparente).
  - Usuários Piloto Beta configurados:
    - **Amanda Souza** (`ADMIN`): Acesso total e irrestrito a todos os módulos e configurações.
    - **Carlos Eduardo / Comercial Teste** (`CONSULTOR_COMERCIAL`): Acesso restrito (suas turmas, seus contatos, suas negociações, suas tarefas, seus deslocamentos). Bloqueio estrito de acesso a usuários, configurações, relatórios globais e financeiro geral.
- **Escopo Segurado (Para Validação de Login/Permissões)**:
  - Mantidos no modelo híbrido/local para migração gradual em versões futuras: Financeiro completo (v2.3.8), Deslocamentos (v2.3.8), Dashboard Executivo (v2.3.9) e Central 360 (v2.3.9).

---

## [v2.3.5] - 2026-08-04

### ☁️ Planejado & Documentado (NEXUS v2.3.5 — Migração Cloud Beta: Supabase + Vercel)
- **Diagnóstico Completo de Arquitetura & Persistência**:
  - Mapeamento detalhado das 14 chaves do `localStorage` (`ops_v3_comissoes`, `ops_v3_deslocamentos`, `nexus_users_list_v2`, etc.) com classificação de risco e ordem de priorização de carga (P0 a P3).
- **Especificação da Infraestrutura Cloud**:
  - Arquitetura Target Serverless com Frontend SPA React na **Vercel** e Backend PostgreSQL / Auth / RLS / Realtime / Storage no **Supabase**.
- **Modelagem Multiusuário Piloto & RBAC**:
  - Mapeamento dos perfis de teste: **Amanda (ADMIN com acesso irrestrito)** e **Comercial 1 (CONSULTOR_COMERCIAL com isolamento RLS para visualizar apenas suas próprias turmas, negociações e viagens)**.
- **Modelagem Relacional de Banco de Dados**:
  - Projeto DDL em PostgreSQL para tabelas `users`, `turmas`, `negociacoes`, `viagens`, `audit_logs` e políticas de Row Level Security.
- **Plano de Ingestão de Dados & Estratégia Híbrida**:
  - ETL automatizado com exportação JSON via Admin, validação de schema UUID e escrita espelhada (*Shadow Write*) com contingência local offline.
- **Novas Documentações de Arquitetura**:
  - Publicados os documentos oficiais `/CLOUD_ARCHITECTURE.md` e `/CLOUD_MIGRATION_PLAN.md`.
  - Atualizados `/ARCHITECTURE.md`, `/PRODUCT_ROADMAP.md` e `/CHANGELOG.md`.

---

## [v2.3.0] - 2026-08-04

### 🚀 Adicionado & Estabilizado (NEXUS v2.3.0 — Programa Beta Operacional, UX, Performance e Estabilidade)
- **Mecanismo de Busca Global (`/src/components/GlobalSearchModal.tsx`)**:
  - Modal de pesquisa inteligente com acionamento global por atalho (`Ctrl+K` / `Cmd+K`) ou botão dedicado no Header.
  - Indexação e sugestões em tempo real para Turmas, Faculdades/Instituições, Consultores, Cidades, Viagens de Deslocamento, Reuniões e Tarefas com navegação direta.
- **Gerenciador de Filtros Inteligentes (`/src/utils/filterStorage.ts`)**:
  - Utilitário centralizado para salvamento de filtros favoritos, restauração do último filtro aplicado e limpeza completa com armazenamento persistente via `localStorage`.
  - Integrado aos painéis do Dashboard Financeiro e Módulo de Deslocamentos.
- **Preparação para Programa Beta Operacional (`/src/components/Admin/components/BetaChecklistTab.tsx`)**:
  - Aba de diagnóstico e checklist interativo de validação da plataforma na área de Administração.
  - Exibição de metadados operacionais: *Beta Version (v2.3.0), Build Version (Build 2.3.0.20260804), Environment Info (Cloud Run / Node.js ESM), Última Atualização e Matriz de Status dos Módulos*.
- **Auditoria de Performance, Layout & Responsividade**:
  - Otimização com `React.memo`, `useMemo` e `useCallback` em componentes de alto consumo computacional e tabelas.
  - Padronização de design system (espamentos, cores `#0B0B0B` / `#C9A227`, badges, botões, bordas e estados vazios).
  - Suporte responsivo aprimorado para Notebooks, monitores Full HD, Ultrawide e Tablets sem quebra de tabelas ou layouts.

---

## [v2.2.4] - 2026-08-04

### 📄 Adicionado (NEXUS v2.2.4 — Relatórios Gerenciais, Dossiê Executivo e Exportações)
- **Relatório Gerencial e Dossiê Executivo (`/src/components/GestaoDeslocamentos/AnaliseFinanceira/components/`)**:
  - `ExecutiveReport.tsx`: Tela principal do relatório executivo unificando resumos, diagnósticos, rankings e botões de exportação em layout de alta densidade visual.
  - `ExecutiveSummary.tsx`: Painel consolidado exibindo *Total de viagens, KM rodados, Total gasto, Total recebido, Saldo acumulado, Custo médio/KM, Reembolso efetivo/KM, Valor ideal/KM e Defasagem %*.
  - `MealsAnalysis.tsx`: Análise discriminada por tipo de refeição (*Café da Manhã, Almoço e Jantar*) com comparativo de média gasta x recebida e cálculo da defasagem acumulada no período.
  - `FuelAnalysis.tsx`: Painel de eficiência e combustível auditando consumo médio do veículo (KM/L), litros consumidos, valor total gasto na bomba, reembolso por KM, valor ideal por KM e diferença acumulada.
  - `ManagementRecommendation.tsx`: Parecer técnico determinístico e laudo de recomendações para embasamento formal de reajuste de reembolso junto à diretoria (preparado arquiteturalmente para v2.3 AI).
  - `NegotiationMetrics.tsx`: Painel de indicadores de negociação (*Defasagem no KM, Defasagem Alimentação, Defasagem Hospedagem, Defasagem Pedágio, Prejuízo Mensal Médio e Prejuízo Anual Projetado*).
  - `PDFExportButton.tsx`: Gerador e exportador do Dossiê Executivo em formato PDF de alta resolução com Capa Oficial, Metadados, Tabela Discriminada de Deslocamentos, Diagnóstico e Assinaturas.
  - `CSVExportButton.tsx`: Exportador de dados brutos e métricas em CSV (com UTF-8 BOM e delimitador `;` para Excel em português).
  - `JSONExportButton.tsx`: Exportador de métricas e estrutura agregada do relatório em formato JSON estruturado.
- **Integração no Módulo Gestão de Deslocamentos**:
  - Nova sub-aba **"Relatório Executivo"** adicionada à sub-navegação principal do módulo de Gestão de Deslocamentos.
  - Total reatividade aos dados via React Hooks (`useMemo`, `useAnaliseFinanceira`), atualizando automaticamente laudos, rankings, PDFs e exportações sem duplicação de serviços ou estado paralelo.

---

## [v2.2.3] - 2026-08-04

### 📈 Adicionado (NEXUS v2.2.3 — Dashboard Financeiro Gerencial de Deslocamentos)
- **Dashboard Financeiro Gerencial (`/src/components/GestaoDeslocamentos/AnaliseFinanceira/components/`)**:
  - `FinancialDashboard.tsx`: Componente principal consolidando indicadores estratégicos, gráficos e rankings em grid responsivo, atuando estritamente como camada de leitura e agregação.
  - `FinancialKpiCards.tsx`: Painel de 8 KPIs executivos (*Total Gasto do Bolso, Total Reembolsado, Saldo Consolidado, Margem % Resultado, KM Rodados, Custo Médio/KM, Reembolso Médio/KM e Valor Ideal/KM*).
  - `KmAnalysisPanel.tsx`: Painel de auditoria de quilometragem comparando taxa paga por KM x custo real/KM x taxa ideal, com mensagem de síntese gerencial gerada automaticamente.
  - `MonthlyEvolutionChart.tsx`: Gráfico/Análise de evolução mensal de custos, reembolsos, saldos e quilometragens rodadas nos últimos meses.
  - `CostByCityChart.tsx`: Ranking por cidade ordenado pelo maior prejuízo (maior saída de bolso para o colaborador) ao menor.
  - `CostByInstitutionChart.tsx`: Ranking por faculdade/instituição mensurando o investimento operacional em deslocamento.
  - `CostByComissaoChart.tsx`: Ranking por turma/comissão de formatura detalhando o custo logístico envolvido no atendimento.
  - `FinancialFilters.tsx`: Barra de filtros dinâmicos por período (1, 3, 6, 12 meses ou acumulado), cidade, faculdade, comissão e consultor/responsável.
- **Integração no Módulo Gestão de Deslocamentos**:
  - Nova sub-aba **"Dashboard Financeiro"** adicionada à navegação principal do módulo, posicionada estrategicamente junto à Visão Geral e Análise Financeira.
  - Total reatividade aos dados do módulo sem criação de novas estruturas de armazenamento ou duplicação de fórmulas de cálculo.

---

## [v2.2.2] - 2026-08-04

### 💰 Adicionado (NEXUS v2.2.2 — Interface Operacional da Análise Financeira de Deslocamentos)
- **Camada Visual e Operacional da Análise Financeira (`/src/components/GestaoDeslocamentos/AnaliseFinanceira/components/`)**:
  - `FinancialSummaryCard.tsx`: Card consolidado do saldo da viagem mostrando Total Gasto do Bolso, Total Reembolsado pela Empresa, Saldo Final, Margem % do Resultado e badge de Status (*Lucro / Empate / Prejuízo*).
  - `FuelCalculatorCard.tsx`: Análise e calculadora de combustível exibindo KM rodado, consumo médio (KM/L), preço de bomba (R$/L), litros consumidos, custo real total, comparativo de taxa paga por KM, custo real por KM, **Valor Ideal de Reembolso por KM** e percentual de defasagem.
  - `MealsSection.tsx`: Análise discriminada por refeição (*Café da Manhã, Almoço e Jantar*) com comparativo entre gasto real, reembolso de política e saldo com indicadores visuais.
  - `HotelSection.tsx`: Seção dedicada à hospedagem comparando custo real e teto reembolsado.
  - `PedagioSection.tsx`: Seção de pedágios e praças de rodovia comparando valor pago e ressarcido.
  - `ExtraExpensesSection.tsx`: Gestão e modal de cadastro para despesas extras e avulsas ilimitadas (*Estacionamento, Uber, Táxi, Lavagem, Manutenção emergencial, Alimentação extra, Outros*) com recálculo reativo.
  - `EconomiaPrejuizoPanel.tsx`: Quadro resumido e tabela de balanço *"Economia x Prejuízo"* por categoria de despesa, apresentando o saldo total da viagem com destaque para lucro ou prejuízo.
  - `TripFinancialView.tsx`: Componente integrador reutilizando 100% da infraestrutura v2.2.1 (`useAnaliseFinanceira`, `financialAnalyticsService`, `financialFormatters`) com atualização reativa via `useMemo`.
- **Integração no Módulo Gestão de Deslocamentos**:
  - Nova sub-aba **"Análise Financeira"** adicionada à sub-navegação principal do módulo.
  - Nova aba **"Análise Financeira"** incorporada ao Modal de Detalhes da Viagem sem remover a aba existente de detalhes operacionais.
  - Retrocompatibilidade total preservada (sem alterações em regras de negócio anteriores ou cálculo duplicado).

---

## [v2.1] - 2026-08-03

### 🛠️ Adicionado (NEXUS v2.1 — Módulo de Administração da Plataforma)
- **Estrutura Arquitetural Rígida (`/src/components/Admin/`)**:
  - Implementação completa do Módulo de Administração seguindo as 6 camadas oficiais da arquitetura NEXUS.
  - Subcomponentes dedicados para as 9 abas de gestão: `CompanySettingsTab`, `UsersManagementTab`, `RbacPermissionsTab`, `CommercialSettingsTab`, `FinancialSettingsTab`, `OperationalSettingsTab`, `IntegrationsTab`, `AuditLogsTab` e `BackupRestoreTab`.
  - Serviço `AdminService` centralizado em `src/components/Admin/services/adminService.ts` sem acesso direto a LocalStorage por componentes visuais.
  - Evento de domínio `CONFIGURACAO_ATUALIZADA` no `EventBus` para reatividade global em tempo real em todos os módulos da plataforma.
  - Exportação e restauração completa de pacotes de backup em formato JSON com validação estrita de schema.
  - Trilha imutável de auditoria (`AuditLogEntry`) consumindo eventos e modificações de estado.
  - Suporte ao cadastramento, bloqueio/desbloqueio e alteração de perfis RBAC de usuários.

---

## [v2.0.1] - 2026-08-03

### 🔒 Modificado / Corrigido (NEXUS v2.0.1 — Privacy Mode Global Centralizado)
- **Hook Compartilhado (`src/core/privacy/useFinancialPrivacy.ts`)**:
  - Unificação de todo controle de privacidade financeira sob o hook reativo global `useFinancialPrivacy`.
  - Utilização estrita da chave oficial `ops_v3_hide_financial_values`.
  - Configuração de estado inicial protegido por padrão: se não definido no `localStorage`, inicializa automaticamente com `ops_v3_hide_financial_values = 'true'`.
  - Publicação automática do evento `FINANCIAL_VALUES_VISIBILITY_CHANGED` via `EventBus` a cada alteração.
  - Sincronização em tempo real entre todos os módulos e abas do navegador via `EventBus` e ouvinte `storage`.
- **Módulos Sincronizados**:
  - **Header**: Alternância de visibilidade integrada ao `useFinancialPrivacy`.
  - **Dashboard Executivo**: Ocultação automática de KPI Cards, receitas previstas e comissões.
  - **Comercial**: Funil de vendas, projeções e indicadores reativos ao evento central.
  - **Central 360°**: Resumos financeiros e fundo de formatura sincronizados.
  - **Workspace Central**: Indicadores de portfólio, cards e tabelas sincronizados.

---

## [v2.0] - 2026-08-03

### 🛡️ Adicionado (NEXUS v2.0 — Sistema de Autenticação e Permissões RBAC)
- **Módulo de Autenticação e RBAC (`/src/core/auth/`)**:
  - Implementação da infraestrutura de autenticação em 6 camadas estritas (`types.ts`, `permissions.ts`, `authService.ts`, `AuthContext.tsx`, `AuthProvider.tsx`, `useAuth.ts`, `LoginModal.tsx`, `README.md`).
  - **Entidade `User` e Perfis RBAC (`types.ts` & `permissions.ts`)**:
    - Suporte nativo aos 5 perfis de acesso: `ADMIN` (Administrador), `CONSULTOR_COMERCIAL` (Vendas/Atendimento), `OPERACIONAL` (Logística/Eventos), `FINANCEIRO` (Contas/Comissões) e `DIRETOR` (BI Executivo/Auditoria).
    - Matriz pura de funções de permissão: `canAccessDashboard`, `canViewFinancial`, `canEditFinancial`, `canEditComissao`, `canDeleteComissao`, `canManageUsers`, `canAccessModule`, `canManageSettings`, `canEditChecklists`.
  - **Serviço de Autenticação (`authService.ts`)**:
    - Gerenciamento de sessão em `localStorage` com suporte a tokens JWT e sessão de fallback **Guest Admin** (`Amanda Souza - ADMIN`).
    - Lista de 5 usuários pré-configurados representativos de cada função RBAC para alternância rápida e testes.
    - Helper de auditoria `getAuditMeta()` para gravação de `createdBy`, `updatedBy` e `userId`.
  - **Contexto & Modal Interativo (`AuthProvider.tsx` & `LoginModal.tsx`)**:
    - Central de autenticação acessível no cabeçalho para troca instantânea de usuários, perfis e testes da matriz RBAC.
    - Notificação em tempo real de alterações de sessão no `EventBus`.

---

## [v1.8] - 2026-08-03

### 📊 Adicionado (Painel Executivo Operacional — Executive Dashboard)
- **Novo Módulo Agregador Executivo (`/src/components/ExecutiveDashboard/`)**:
  - Implementação completa do Painel Executivo Operacional em 6 camadas estritas (`components/`, `hooks/`, `services/`, `types/`, `utils/`, `index.tsx`, `README.md`).
  - **Componentes Visuais (`/src/components/ExecutiveDashboard/components/`)**:
    - `ExecutiveHeader.tsx`: Cabeçalho executivo com indicadores macro de turmas ativas, Health Score médio, receita confirmada, comissão estimada e atalhos rápidos.
    - `TodayPrioritiesSection.tsx`: Central de prioridades com reuniões do dia, viagens em rota, tarefas atrasadas e turmas com contato excedido.
    - `CriticalClassesSection.tsx`: Monitor de turmas críticas com motivos detalhados de degradação da saúde e atalho para Central 360°.
    - `CommercialPipelineKpis.tsx`: Indicadores do funil comercial, receita prevista vs confirmada, comissões em risco e taxa de conversão.
    - `OperationalOverviewSection.tsx`: Visão geral de minutas pendentes, checklists operacionais e próximas viagens logísticas.
    - `ExecutiveKpiGrid.tsx`: Recomendações e insights preditivos preparados para inteligência artificial.
  - **Serviço Aggregator (`ExecutiveDashboardAggregator.ts`)**:
    - Camada de agregação 100% read-only consumindo 10 módulos sem duplicação de estado.
  - **Motor de Cálculos Puros (`executiveCalculators.ts`)**:
    - Calculadoras puras desacopladas para KPIs, prioridades, turmas críticas, receitas e resumos operacionais.
  - **Reatividade Reativa via EventBus (`useExecutiveDashboard.ts`)**:
    - Atualização em tempo real do painel escutando eventos do sistema.

---

## [v1.3] - 2026-07-31

### 🚀 Adicionado / Refatorado (Modularização do Módulo Comercial)
- **Arquitetura Modular em 6 Camadas (`/src/components/Comercial/`)**:
  - Refatoração completa do componente legado monolithic `Comercial.tsx` (1.312 linhas) na nova arquitetura modular oficial.
  - **Componentes Visuais Desacoplados (`/src/components/Comercial/components/`)**:
    - `HeaderComercial.tsx`: Cabeçalho executivo, título, breve descrição e botões de controle de privacidade, metas e simulador.
    - `MetasModal.tsx`: Painel/Modal de configuração e ajuste rápido de metas comerciais (Anual e Mensal).
    - `IndicadoresCards.tsx`: Grid de KPIs superiores (Negociações, Contratos Fechados, Taxa de Conversão, Valor Negociado, Valor Fechado e Ticket Médio) e barras de progresso das metas financeiras.
    - `AlertasComerciais.tsx`: Painel de inteligência comercial com detecção de *Turmas sem Movimentação* (&ge; 15 dias de inatividade) com registro rápido de contato e *Oportunidades Quentes*.
    - `FunilComercial.tsx`: Visualização do pipeline de vendas por 5 etapas operacionais (*Prospecção*, *Contato & Reunião*, *Negociação & Proposta*, *Contrato Fechado*, *Descartados*) com taxas de conversão inter-etapas e detalhamento expansível.
    - `RankingsComerciais.tsx`: Gráficos e rankings comparativos de volume financeiro e turmas fechadas por Cidade, Curso e Universidade.
    - `ProjecaoComissao.tsx`: Projeção executiva de comissões dividida em *Valores Confirmados*, *Valores Potenciais* e *Valores em Risco*, com tabela detalhada por turma.
    - `SimuladorRemuneracao.tsx`: Modal interativo para simulação de cenários de remuneração com variadores de valor de projeto, taxa comercial e percentual de adesão.
    - `RegistrarContatoModal.tsx`: Modal de registro rápido de contato com atualização automática de datas e adição de observações internas auditadas.
  - **Gerenciamento de Estado (`/src/components/Comercial/hooks/useComercial.ts`)**:
    - Custom Hook centralizador de reatividade, estado de metas, privacidade financeira, abas de rankings e integração com o serviço.
  - **Serviço de Dados (`/src/components/Comercial/services/comercialService.ts`)**:
    - Encapsulamento completo de I/O e persistência no `localStorage` (`ops_v3_comissoes`, `ops_v3_faculdades`, `ops_v3_hide_financial_values`, `ops_v3_annual_goal`, `ops_v3_monthly_goal`).
  - **Regras e Cálculos Puramente Funcionais (`/src/components/Comercial/utils/comercialCalcs.ts` e `comercialFilters.ts`)**:
    - Funções puras sem efeitos colaterais para cálculo de KPIs, funil, rankings, projeções de comissão e comparativos.
  - **Tipagem Dedicada (`/src/components/Comercial/types/types.ts`)**:
    - Definição completa dos contratos de dados do módulo comercial estendendo `BaseEntity`.
- **Documentação do Módulo**:
  - Inclusão do arquivo `README.md` exclusivo dentro da pasta `/src/components/Comercial/` detalhando a responsabilidade de cada camada.

### 🛡️ Mantido & Preservado
- Re-exportação mantida em `/src/components/Comercial.tsx` garantindo compatibilidade total com o `App.tsx` e sem quebras na aplicação.
- 100% das regras de negócio, layouts, estilos e comportamentos operacionais preservados.

---

## [v1.2.1] - 2026-06-15

### 📐 Adicionado (Consolidação do Padrão Oficial de Desenvolvimento)
- **Padrão Oficial de Arquitetura NEXUS**:
  - Definição formal do ecossistema de desenvolvimento em 6 camadas (`components/`, `hooks/`, `services/`, `types/`, `utils/`, `index.tsx`, `README.md`).
- **Guias de Engenharia de Software**:
  - Criação da documentação técnica completa em `/ARCHITECTURE.md`.
  - Atualização do `/DEVELOPMENT_GUIDE.md` estabelecendo diretrizes estritas de código, padronização de nomenclatura e fluxo de dados unidirecional.
- **Preparação para Nuvem e Auth**:
  - Isolamento total de acesso ao `localStorage` através das classes de Service, preparando a aplicação para migração assíncrona para Cloud SQL / Firebase.

---

## [v1.2] - 2026-05-20

### ⚙️ Adicionado / Refatorado (Padronização `BaseEntity` & Módulo Deslocamentos)
- **Estrutura de Dados Auditável (`BaseEntity`)**:
  - Introdução do contrato universal `BaseEntity` contendo `id` (UUID v4), `createdAt` (ISO), `updatedAt` (ISO), `createdBy`, `updatedBy`, `registroStatus` (`'ativo' | 'arquivado' | 'excluido'`) e `observacoesInternas`.
- **Módulo Utilitário de Entidades (`/src/utils/entityUtils.ts`)**:
  - Métodos utilitários globais: `createBaseRecord`, `updateBaseRecord` e `normalizeEntityList`.
- **Modularização do Módulo Gestão de Deslocamentos (`/src/components/GestaoDeslocamentos/`)**:
  - Primeira modularização oficial da plataforma, dividindo a gestão de itinerários, frotas, motoristas, hospedagem e calculadoras operacionais em subcomponentes visuais, hook `useDeslocamentos`, serviço `deslocamentosService` e utilitário `deslocamentosCalcs`.

---

## [v1.1] - 2026-03-10

### ✨ Adicionado & Aprimorado
- **Motor Financeiro & Bônus de Adesão**:
  - Implementação das regras de bônus progressivo de comissão baseadas nas faixas de adesão de formandos (50%, 60%, 70%, 80%+).
- **Gestão de Faculdades & Instituições**:
  - Inclusão do cadastro de faculdades parceiras e agrupamento de turmas por universidade.
- **Padronização Temporal de Fuso Horário**:
  - Ajuste e padronização global de manipuladores de data para o fuso horário oficial do Brasil (`America/Sao_Paulo`).
- **Refinamento de Design (Tema Dark de Alta Densidade)**:
  - Adoção da paleta de cores corporativa `#0B0B0B` (canvas), `#171717` (cards), `#2A2A2A` (bordas) e `#C9A227` (dourado executivo).

---

## [v1.0] - 2026-01-15

### 🎉 Lançamento Inicial (Fundação do Ecossistema NEXUS)
- **Lançamento da Plataforma Base**:
  - Aplicação React 18 + Vite + Tailwind CSS.
- **Workspace de Turmas**:
  - Gestão de turmas de formatura, quantidade de formandos, valor do projeto e ciclo de vendas.
- **Módulo Comercial Inicial**:
  - Pipeline básico de vendas e cálculo de comissões por porcentagem do projeto.
- **Controle Inicial de Deslocamentos**:
  - Registro de viagens, quilometragem, combustível e pedágios.
- **Central de Tarefas & Agenda**:
  - Controle básico de tarefas operacionais e agendamento de reuniões com comissões.
- **Persistência Local**:
  - Leitura e gravação de dados via `localStorage` no navegador.

---

*Changelog mantido ativamente pela equipe de desenvolvimento NEXUS.*
