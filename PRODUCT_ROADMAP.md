# 🗺️ Planejamento Estratégico do Produto — NEXUS

Este documento define o **Product Roadmap oficial da plataforma NEXUS**, estabelecendo a visão, os objetivos de negócio, a filosofia de produto, a arquitetura de funcionalidades por versões e os critérios para a evolução consistente do sistema.

---

## 1. Visão do Produto

A **NEXUS** é uma plataforma integrada de **Inteligência Comercial, Gestão Operacional e Planejamento Logístico** projetada especificamente para o segmento de formaturas e grandes eventos.

A visão do produto é consolidar toda a jornada operacional e financeira das comissões de formatura em um único ecossistema fluido, eliminando planilhas fragmentadas, falhas de comunicação no campo e gargalos na projeção de receitas e comissões.

---

## 2. Objetivo Principal da Plataforma

Capacitar gestores, consultores comerciais e equipes de logística com ferramentas de alta performance em tempo real que permitam:

- **Maximizar o Fechamento de Contratos**: Acompanhamento rigoroso de funil comercial, alertas de inatividade e metas de vendas.
- **Otimizar Custos Operacionais**: Planejamento e controle detalhado de frotas, motoristas, deslocamentos e hospedagens.
- **Garantir Transparência Financeira**: Projeções automáticas de comissão, cálculo de bônus por taxa de adesão e simulação de cenários.
- **Assegurar Governança e Auditabilidade**: Rastreabilidade completa de alterações (`BaseEntity`) com fuso horário padronizado (Horário de Brasília / São Paulo).

---

## 3. Filosofia da NEXUS

A filosofia do produto baseia-se em quatro princípios fundamentais:

1. **Zero Ruído Visual (Anti-Slop)**: Interfaces limpas, de alta densidade informativa, sem elementos decorativos desnecessários ou menus redundantes.
2. **Alta Velocidade Operacional**: Respostas instantâneas, navegação reativa e atalhos diretos para tomada de decisão no dia a dia.
3. **Decisão Baseada em Dados**: Indicadores numéricos, gráficos e rankings que substituem palpites por métricas consolidadas.
4. **Fidelidade e Estabilidade Arquitetural**: Respeito rigoroso às regras de negócio e à separação de camadas, garantindo previsibilidade no desenvolvimento.

---

## 4. Pilares do Sistema

```
                      ┌───────────────────────────────────────────┐
                      │              ECOSSISTEMA NEXUS            │
                      └─────────────────────┬─────────────────────┘
                                            │
        ┌───────────────────┬───────────────┴───────────────┬───────────────────┐
        │                   │                               │                   │
┌───────▼──────────┐ ┌──────▼───────────┐         ┌─────────▼───────────┐ ┌─────▼──────────┐
│  INTELIGÊNCIA    │ │  EFICIÊNCIA      │         │  PADRONIZAÇÃO       │ │  PRONTIDÃO PARA │
│  COMERCIAL &     │ │  LOGÍSTICA &     │         │  ARQUITETURAL       │ │  CLOUD & IA     │
│  FINANCEIRA      │ │  OPERACIONAL     │         │  (`BaseEntity`)     │ │  PREDITIVA      │
└──────────────────┘ └──────────────────┘         └─────────────────────┘ └─────────────────┘
```

1. **Inteligência Comercial & Financeira**: Gestão de turmas, funil comercial por etapas, projeção executiva de comissões, bônus de adesão e rankings de liquidez por praça, curso e universidade.
2. **Eficiência Logística & Operacional**: Mapeamento de rotas de visitas, gestão de combustível e pedagio, agendamento de frotas e controle de hospedagem/diárias.
3. **Padronização Arquitetural (`BaseEntity`)**: Todas as entidades possuem rastreabilidade universal (UUID v4, timestamps ISO auditáveis, soft delete e identificação de autor).
4. **Prontidão para Cloud & IA Preditiva**: Arquitetura desacoplada em camadas (`UI -> Hook -> Service -> Utils`) preparada para transição transparente para banco de dados em nuvem, autenticação multiusuário e agentes de inteligência artificial.

---

## 5. Roadmap por Versões (Linha do Tempo Estratégica)

```
 [v1.0 Base Inicial] ➔ [v1.1 Aprimoramentos] ➔ [v1.2 Padronização BaseEntity & Deslocamentos]
                                                                  │
 [v2.0 Cloud & Multiusuário]  [v1.4 Modularização Total]  [v1.3 Módulo Comercial]
           │
           ▼
 [v3.0 IA Preditiva Operacional]
```

---

## 6. Funcionalidades Concluídas

### 🟢 Versão 1.0 (Janeiro / 2026) — *Fundação do Ecossistema*
- [x] Estrutura base da aplicação React + Vite + Tailwind CSS.
- [x] Workspace central de turmas e acompanhamento de propostas.
- [x] Cadastro de comissões e valores de projetos.
- [x] Gestão básica de deslocamentos e visitas de consultores.
- [x] Central de tarefas e agendamento de reuniões.
- [x] Persistência local inicial via `localStorage`.

### 🟢 Versão 1.1 (Março / 2026) — *Regras Financeiras & Padronização de Fuso*
- [x] Implementação das regras de bônus por taxa de adesão dos formandos.
- [x] Módulo de gestão de faculdades e instituições de ensino parceiras.
- [x] Interface moderna com tema escuro profissional (`#0B0B0B` / `#171717` com acentos `#C9A227`).
- [x] Padronização de datas para o fuso horário oficial do Brasil (America/Sao_Paulo).
- [x] Melhorias de UX no registro e acompanhamento de contatos comerciais.

### 🟢 Versão 1.2 (Maio / 2026) — *Padronização `BaseEntity` & Modularização de Deslocamentos*
- [x] Criação da interface universal `BaseEntity` (`id`, `createdAt`, `updatedAt`, `createdBy`, `updatedBy`, `registroStatus`, `observacoesInternas`).
- [x] Desenvolvimento de `entityUtils.ts` (`createBaseRecord`, `updateBaseRecord`, `normalizeEntityList`) com suporte a UUID v4 e soft delete.
- [x] Refatoração e modularização completa do **Módulo Gestão de Deslocamentos** em `/src/components/GestaoDeslocamentos/`.
- [x] Cálculo automático de diárias, quilometragem, combustível e taxa de pedagio por viagem.

### 🟢 Versão 1.2.1 (Junho / 2026) — *Consolidação do Padrão Oficial de Desenvolvimento*
- [x] Instituição da Arquitetura Padrão NEXUS em 6 Camadas (`components/`, `hooks/`, `services/`, `types/`, `utils/`, `index.tsx`, `README.md`).
- [x] Publicação dos guias técnicos `ARCHITECTURE.md` e `DEVELOPMENT_GUIDE.md`.
- [x] Desacoplamento rigoroso: Proibição de acesso direto da UI ao `localStorage`.

### 🟢 Versão 1.3 (Julho / 2026) — *Modularização da Inteligência Comercial*
- [x] Refatoração e modularização do **Módulo Comercial** em `/src/components/Comercial/`.
- [x] Desacoplamento da UI nos componentes `HeaderComercial`, `MetasModal`, `IndicadoresCards`, `AlertasComerciais`, `FunilComercial`, `RankingsComerciais`, `ProjecaoComissao`, `SimuladorRemuneracao` e `RegistrarContatoModal`.
- [x] Criação do hook `useComercial.ts` e do serviço de dados `comercialService.ts`.
- [x] Implementação das funções puras `comercialCalcs.ts` e `comercialFilters.ts`.
- [x] Modo de Privacidade Financeira (Toggle de ocultação de valores `••••••`).
- [x] Painel de Alertas Inteligentes: *Turmas sem Movimentação* (&ge; 15 dias) e *Oportunidades Quentes*.
- [x] Simulador Interativo de Remuneração e metas de vendas dinâmicas (Anual e Mensal).

### 🟢 Versão 1.8 (Agosto / 2026) — *Painel Executivo Operacional*
- [x] Implementação do **Painel Executivo Operacional (`ExecutiveDashboard`)** como centro de comando e tela inicial.
- [x] Consolidação de 10 módulos (Workspace, Comercial, Central 360, Timeline, Agenda, Deslocamentos, Tarefas, Financeiro, Documentos, Checklists).
- [x] Agregação de dados puramente read-only através de `ExecutiveDashboardAggregator.ts` sem duplicação de estado.
- [x] Regras de agregação e métricas desacopladas em funções puras em `executiveCalculators.ts`.
- [x] Atualização reativa em tempo real via `EventBus`.
- [x] Visualização de Prioridades do Dia, Turmas Críticas, Pipeline de Vendas, Resumo Operacional e Insights Inteligentes.

### 🟢 Versão 2.0 (Agosto / 2026) — *Sistema de Autenticação e Permissões (RBAC)*
- [x] Criação da infraestrutura de autenticação em 6 camadas em `/src/core/auth/`.
- [x] Implementação do modelo oficial `User`, `UserRole` (`ADMIN`, `CONSULTOR_COMERCIAL`, `OPERACIONAL`, `FINANCEIRO`, `DIRETOR`), `UserStatus` e `AuthSession`.
- [x] Implementação do `permissions.ts` com funções puras de validação RBAC (`canAccessDashboard`, `canViewFinancial`, `canEditFinancial`, `canEditComissao`, `canManageUsers`, `canAccessModule`).
- [x] Serviço `authService.ts` com persistência em `localStorage`, tokens JWT e sessão de fallback **Guest Admin**.
- [x] `AuthProvider` e `useAuth` com modal interativo de login e alternância rápida de perfis e usuários.
- [x] Suporte a auditoria (`createdBy`, `updatedBy`, `userId`) e publicação de eventos de autenticação no `EventBus`.
- [x] Preservação de 100% das telas, layouts, funcionalidades, regras de negócio e reatividade.

### 🟢 Versão 2.2.2 (Agosto / 2026) — *Interface Operacional da Análise Financeira de Deslocamentos*
- [x] Criação da interface operacional em `/src/components/GestaoDeslocamentos/AnaliseFinanceira/components/`.
- [x] Implementação de `FinancialSummaryCard` (Gasto, Reembolso, Saldo, Margem %, Status Lucro/Empate/Prejuízo).
- [x] Implementação de `FuelCalculatorCard` (KM, Consumo, Preço/L, Custo/KM, Valor Ideal/KM e Defasagem %).
- [x] Implementação de `MealsSection` (Café, Almoço, Jantar e diferenças).
- [x] Implementação de `HotelSection` e `PedagioSection`.
- [x] Implementação de `ExtraExpensesSection` e modal de cadastro de despesas extras ilimitadas (Uber, Táxi, Estacionamento, etc.).
- [x] Implementação do painel `EconomiaPrejuizoPanel` com consolidação por categoria e destaque de saldo.
- [x] Integração da aba "Análise Financeira" no detalhe e sub-navegação da Gestão de Deslocamentos.
- [x] Reutilização de 100% da infraestrutura v2.2.1 sem duplicação de lógica ou alteração de regras vigentes.

### 🟢 Versão 2.2.3 (Agosto / 2026) — *Dashboard Financeiro Gerencial de Deslocamentos*
- [x] Implementação do Dashboard Financeiro Gerencial em `/src/components/GestaoDeslocamentos/AnaliseFinanceira/components/FinancialDashboard.tsx`.
- [x] Exibição de 8 KPIs executivos com `FinancialKpiCards.tsx` (Gasto, Reembolsado, Saldo, Margem %, KM Rodados, Custo Médio/KM, Reembolso Médio/KM, Valor Ideal/KM).
- [x] Painel de auditoria de quilometragem `KmAnalysisPanel.tsx` com diagnóstico e comparativo de defasagem.
- [x] Gráfico e análise de evolução mensal `MonthlyEvolutionChart.tsx`.
- [x] Ranking de cidades `CostByCityChart.tsx` ordenado do maior prejuízo (saída do bolso) ao menor.
- [x] Ranking por faculdade/instituição `CostByInstitutionChart.tsx` e por turma/comissão `CostByComissaoChart.tsx`.
- [x] Filtros dinâmicos `FinancialFilters.tsx` por período, cidade, faculdade, comissão e consultor/responsável.
- [x] Adição da sub-aba "Dashboard Financeiro" no Módulo de Gestão de Deslocamentos.
- [x] Total reatividade O(n) aos dados sem criação de estruturas paralelas de armazenamento ou duplicação de fórmulas.

### 🟢 Versão 2.2.4 (Agosto / 2026) — *Relatórios Gerenciais, Dossiê Executivo e Exportações*
- [x] Tela principal do Relatório Executivo e Dossiê em `ExecutiveReport.tsx`.
- [x] Resumo Executivo em `ExecutiveSummary.tsx` mostrando viagens, KM, gastos, reembolso, saldo, custo/KM, recebido/KM, ideal/KM e defasagem.
- [x] Análise discriminada de refeições (Café, Almoço, Jantar) com médias e defasagem acumulada em `MealsAnalysis.tsx`.
- [x] Análise de eficiência e combustível (KM/L, litros, gasto bomba, recebido/KM, ideal/KM, diferença) em `FuelAnalysis.tsx`.
- [x] Parecer técnico determinístico e laudo para diretoria em `ManagementRecommendation.tsx` (preparado para futuro AI v2.3).
- [x] Painel de métricas de negociação em `NegotiationMetrics.tsx` (defasagens de KM, alimentação, hotel, pedágio, prejuízos mensal e anual).
- [x] Exportador de Dossiê Executivo em PDF com Capa Oficial e Assinaturas em `PDFExportButton.tsx`.
- [x] Exportador de dados e métricas em CSV com UTF-8 BOM em `CSVExportButton.tsx`.
- [x] Exportador de estrutura JSON em `JSONExportButton.tsx`.
- [x] Sub-aba "Relatório Executivo" no Módulo de Gestão de Deslocamentos.
- [x] Reatividade total O(n) com `useMemo` aos dados de viagens sem alterar regras operacionais vigentes.

### 🟢 Versão 2.3.0 (Agosto / 2026) — *Programa Beta Operacional, UX, Performance e Estabilidade*
- [x] Busca Global Inteligente com atalho `Ctrl+K` / `Cmd+K` e indexação multimodular em `GlobalSearchModal.tsx`.
- [x] Gerenciador e armazenamento de Filtros Inteligentes Favoritos e Restauração de Último Filtro em `filterStorage.ts`.
- [x] Aba de Diagnóstico e Checklist do Programa Beta Operacional na área de Administração em `BetaChecklistTab.tsx`.
- [x] Exibição de metadados operacionais do ambiente (Versão Beta, Build, Runtime Cloud Run, Última Atualização, Matriz de Status dos Módulos).
- [x] Padronização completa do Design System (espaçamentos, fontes, badges, cores `#0B0B0B` / `#C9A227`, estados vazios e toasts).
- [x] Otimização de performance com `React.memo`, `useMemo` e `useCallback` sem re-renders desnecessários.
- [x] Garantia de responsividade fluida para Notebooks, monitores Full HD, Ultrawide e Tablets com rolagem limpa em tabelas.

### 🟢 Versão 2.3.5 (Agosto / 2026) — *Diagnóstico Técnico e Planejamento da Migração Cloud Beta (Supabase + Vercel)*
- [x] Diagnóstico completo da arquitetura frontend (React 18 + Vite) e mapeamento de dependências de persistência.
- [x] Inventário detalhado das 14 chaves do `localStorage` (`ops_v3_comissoes`, `ops_v3_deslocamentos`, `nexus_users_list_v2`, etc.) com classificação de risco e prioridade de carga (P0 a P3).
- [x] Especificação da infraestrutura Cloud Vercel (Frontend SPA) + Supabase (PostgreSQL, Auth, RLS, Realtime e Storage).
- [x] Mapeamento dos perfis piloto multiusuário: Amanda (ADMIN com acesso total) e Comercial 1 (CONSULTOR_COMERCIAL com isolamento RLS de turmas, negociações e deslocamentos próprios).
- [x] Modelo DDL relacional em PostgreSQL para tabelas `users`, `turmas`, `negociacoes`, `viagens`, `audit_logs` e políticas RLS.
- [x] Plano de ETL e Ingestão de Dados via exportação JSON, script de carga em lotes e auditoria de paridade de 100%.
- [x] Estratégia Híbrida Dual-Storage com Shadow Write no Supabase e contingência offline local.
- [x] Criação da documentação arquitetural e plano de migração em `/CLOUD_ARCHITECTURE.md` e `/CLOUD_MIGRATION_PLAN.md`.

### 🟢 Versão 2.3.6 (Agosto / 2026) — *Fundação Cloud Beta (Supabase + Vercel + Auth Real + Banco Inicial)*
- [x] **Configuração da Infraestrutura Cloud**:
  - Integração do SDK `@supabase/supabase-js` em `/src/core/supabase/supabaseClient.ts` com suporte a variáveis de ambiente (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) e fallback híbrido gracioso para preview/local.
  - Atualização de `/.env.example` com credenciais para deploy automático na **Vercel**.
- [x] **Banco Inicial PostgreSQL (`/src/db/supabase_schema.sql`)**:
  - Tabela `public.users` (substituindo o antigo `nexus_users_list_v2`) com UUIDs, roles (`ADMIN`, `DIRETOR`, `CONSULTOR_COMERCIAL`, `OPERACIONAL`, `FINANCEIRO`), status e `last_login`.
  - Tabela `public.audit_logs` para registrar quem alterou, o que alterou, quando e módulo.
  - Políticas de Row Level Security (RLS) para isolamento multiusuário.
- [x] **Migração de Autenticação & Usuários Piloto Beta**:
  - `authService.ts` integrado com Supabase Auth (`signInWithPassword`, sync PostgreSQL, auditoria em nuvem e fallback transparente).
  - Usuários Piloto Beta configurados:
    - **Amanda Souza** (`ADMIN`): Acesso total e irrestrito.
    - **Carlos Eduardo / Comercial Teste** (`CONSULTOR_COMERCIAL`): Acesso restrito às suas turmas, contatos, negociações, tarefas, deslocamentos; sem acesso a usuários, configurações, relatórios globais e financeiro geral.
- [x] **Preservação Módulos Não-Migrados (Segurados)**:
  - Mantidos no modelo local/híbrido para migração gradual e segura: Financeiro completo, Deslocamentos, Dashboard Executivo e Central 360.

### 🟡 Versão 2.3.7 (Próxima Fase) — *Migração Comercial & CRM na Nuvem*
- [ ] Migração do banco de Turmas (`ops_v3_comissoes`), Contatos, Negociações e Agenda de Visitas para o Supabase PostgreSQL.
- [ ] RLS comercial ativado por Consultor.

### 🟡 Versão 2.3.8 (Fase Futura) — *Migração Operacional & Financeiro*
- [ ] Migração de Deslocamentos, Frotas e Módulo Financeiro com tabelas relacionais `viagens` e `transacoes`.

### 🟡 Versão 2.3.9 (Fase Futura) — *Inteligência & Central 360*
- [ ] Migração do Dashboard Executivo, Central 360 e Assistente IA com dados consolidados da nuvem.

---

## 7. Funcionalidades Planejadas (Próximos Ciclos)

### 🟡 Versão 1.4 (Planejada) — *Modularização Total dos Módulos Legados*
- [ ] Refatoração e modularização do **Workspace de Turmas** (`/src/components/TurmasWorkspace/`).
- [ ] Modularização da **Central de Tarefas** (`/src/components/CentralTarefas/`).
- [ ] Modularização da **Agenda de Visitas** (`/src/components/AgendaVisitas/`).
- [ ] Modularização do **Módulo de Planejamento** (`/src/components/Planejamento/`).
- [ ] Exportação nativa de relatórios consolidados em formato PDF e Excel (XLSX).
- [ ] Dashboard Executivo Consolidado com métricas cruzadas entre comercial e deslocamentos.

### 🔵 Versão 2.0 (Estratégica) — *NEXUS Cloud & Arquitetura Multiusuário*
- [ ] Integração com banco de dados em nuvem (Firebase Firestore ou PostgreSQL via Cloud SQL).
- [ ] Autenticação de Usuários (Firebase Auth / OAuth2) com suporte a perfis de acesso (RBAC):
  - *Administrador / Diretoria*: Acesso total e configuração de metas globais.
  - *Gerente Comercial*: Visão geral de equipes e aprovação de propostas.
  - *Consultor Comercial*: Acesso restrito às suas turmas e negociações.
  - *Coordenador de Logística*: Acesso ao módulo de deslocamentos e frotas.
- [ ] Sincronização em tempo real entre dispositivos e equipes de campo.
- [ ] Multi-tenant / Divisão por filiais e regionais.

### 🟣 Versão 3.0 (Visão do Futuro) — *IA Operacional & Preditiva (NEXUS AI)*
- [ ] **Análise Preditiva de Churn de Negociações**: Identificação precoce de turmas com alto risco de desistência com base em comportamento histórico e dias de inatividade.
- [ ] **Assistente Conversacional de Logística**: Recomendação de rotas otimizadas e reagendamento inteligente de visitas comerciais.
- [ ] **Sugestões de Ação para Consultores**: Recomendações automáticas do sistema para atingimento de faixas superiores de bônus de comissão.
- [ ] **Geração Automática de Minutas e Propostas**: Criação de minutas contratuais pré-preenchidas com base nas taxas e prazos negociados.

---

## 8. Critérios para Inclusão de Novas Funcionalidades

Para que qualquer nova funcionalidade seja aprovada e incorporada ao ecossistema NEXUS, ela deve atender obrigatoriamente aos seguintes critérios:

1. **Alinhamento Estratégico**: A funcionalidade deve trazer ganho real de produtividade, receita ou controle operacional.
2. **Conformidade com a Arquitetura em Camadas (v1.2.1)**:
   - Apresentação isolada em `components/`.
   - Lógica de estado no Hook `use[Modulo].ts`.
   - Persistência isolada no Service `[modulo]Service.ts`.
   - Regras puras no arquivo `utils/[modulo]Calcs.ts`.
3. **Auditabilidade de Dados**: Obrigatoriedade de herança da interface `BaseEntity` com timestamps ISO e identificação de usuário.
4. **Respeito às Interfaces do Usuário**: Não alterar comportamentos visuais consolidados sem aprovação do comitê de produto.
5. **Zero Impacto no Desempenho**: Manter carregamento instantâneo da interface sem bloqueio de thread principal.

---

*Documento mantido pela Equipe de Gestão de Produto NEXUS — Julho/2026.*
