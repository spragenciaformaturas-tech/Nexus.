# 🚀 Plano de Migração Cloud Beta (Supabase + Vercel) — NEXUS v2.3.5

Este documento apresenta o planejamento estratégico, técnico e operacional para a migração segura da plataforma **NEXUS** da arquitetura local (`localStorage`) para uma infraestrutura **Cloud Relacional Escalável (Supabase + Vercel)**.

---

## ⚠️ Diretrizes e Premissas Fundamentais

1. **Zero Impacto no Código Operacional**: Toda esta etapa consiste estritamente em **diagnóstico técnico e planejamento detalhado**. Nenhuma tela, regra de negócio, estado ou serviço foi alterado no código ativo.
2. **Preservação de Compatibilidade**: A camada visual React continuará consumindo as funções puras de cálculo e os contratos de serviços existentes.
3. **Migração Sem Perda de Dados**: Todos os registros acumulados no `localStorage` serão preservados e migrados com validação de paridade de 100%.

---

## 1. Mapeamento Detalhado de Persistência (Inventário do LocalStorage)

Mapeamento completo de todas as chaves de persistência atualmente utilizadas na plataforma NEXUS, com avaliação de risco e ordem de priorização para carga no Supabase.

| Chave `localStorage` | Módulo Responsável | Estrutura de Dados | Risco de Migração | Prioridade Cloud |
| :--- | :--- | :--- | :--- | :--- |
| `ops_v3_comissoes` | Workspace de Turmas | Array de `Comissao` (ID, nome, curso, faculdade, cidade, status, healthScore) | Baixo | **P1 (Fase 3)** |
| `ops_v3_comissoes_comercial` | Inteligência Comercial | Array de `ComissaoComercial` (Funil, probabilidade, valor, etapas, proposta) | Médio | **P1 (Fase 3)** |
| `ops_v3_tarefas` | Central de Tarefas | Array de `Tarefa` (Título, responsável, vencimento, prioridade, checklist) | Baixo | **P1 (Fase 3)** |
| `ops_v3_reunioes` | Agenda & Planejamento | Array de `Reuniao` (Data/hora, pauta, ata, compromissos, convidados) | Baixo | **P1 (Fase 3)** |
| `ops_v3_deslocamentos` | Gestão de Deslocamentos | Array de `ViagemDeslocamento` (Gastos, KM, hospedagem, refeições, reembolso) | Médio | **P2 (Fase 4)** |
| `ops_v3_timeline_events` | Linha do Tempo | Array de `TimelineEvent` (Marcos históricos de cada turma/comissão) | Baixo | **P2 (Fase 4)** |
| `nexus_users_list_v2` | Gestão de Usuários RBAC | Array de `User` (Perfis, cargos, status, credenciais hash) | Alto | **P0 (Fase 2)** |
| `nexus_auth_session` | Autenticação & Sessão | Objeto `AuthSession` (Usuário ativo, token JWT, timestamp expiração) | Alto | **P0 (Fase 2)** |
| `comercial_metas` | Gestão Comercial | Array de Metas por Consultor / Trimestre | Baixo | **P2 (Fase 4)** |
| `ops_v3_hide_financial_values` | Preferências do Usuário | Booleano (Ocultar/Exibir valores sensíveis na UI) | Mínimo | **P3 (Client Local)** |
| `nexus_filter_last_*` | Filtros Inteligentes | Objeto JSON (Último filtro aplicado em Deslocamentos, Comercial, etc.) | Mínimo | **P3 (Client Local)** |
| `nexus_filter_favorites_*` | Filtros Favoritos | Array de Filtros salvos por módulo pelo usuário | Mínimo | **P3 (Client Local)** |
| `nexus_admin_settings_v2` | Configurações Empresa | Objeto de parâmetros globais da empresa e taxas de KM | Médio | **P1 (Fase 2)** |
| `nexus_admin_audit_logs_v2` | Logs de Auditoria | Array de `AuditLogEntry` (Histórico de acessos e mutações de dados) | Médio | **P2 (Fase 4)** |

---

## 2. Estratégia de Migração de Dados (ETL & Ingestão)

```
┌───────────────────────────┐
│     LOCALSTORAGE          │
│  (Base de Dados Atual)    │
└─────────────┬─────────────┘
              │
              ▼ 1. Exportação JSON Unificada (Ferramenta Interna Admin)
┌───────────────────────────┐
│   EXPORT_BACKUP.JSON      │
└─────────────┬─────────────┘
              │
              ▼ 2. Validação de Schema & Normalização UUID (entityUtils.ts)
┌───────────────────────────┐
│    TRANSFORMED DATA       │
└─────────────┬─────────────┘
              │
              ▼ 3. Ingestão em Lotes com Preservação de IDs (Supabase API)
┌───────────────────────────┐
│  SUPABASE POSTGRESQL DB   │
└─────────────┬─────────────┘
              │
              ▼ 4. Auditoria de Paridade & Integridade Referencial (100% Match)
┌───────────────────────────┐
│  VALIDAÇÃO CONCLUÍDA      │
└───────────────────────────┘
```

### 2.1 Passos do Processo de ETL:
1. **Exportação Controlada**: A ferramenta de Administração (`/admin`) gera um arquivo consolidado `NEXUS_Cloud_Migration_Backup.json` contendo o conteúdo completo de todas as chaves operacionais.
2. **Transformação e Mapeamento**:
   - Conversão de datas formatadas em texto para o padrão `TIMESTAMPTZ` (ISO 8601 UTC).
   - Garantia de que todos os IDs utilizem a especificação UUID v4 nativa.
   - Vinculação de `consultor_id` e `created_by` com os UUIDs oficiais cadastrados na tabela `public.users`.
3. **Ingestão no Supabase**: Execução de scripts NodeJS via Supabase Service Role Key em lotes de 100 registros por transação, preservando o histórico de criação original (`created_at`).
4. **Validação de Paridade**: Verificação automatizada que compara a contagem de registros e somatórios financeiros (Total Gasto, Total Reembolsado, KM Rodados) entre o backup local e as tabelas PostgreSQL.

---

## 3. Estratégia Híbrida Inicial (Dual-Storage & Shadow Write)

Para garantir segurança total durante os testes do Programa Beta e evitar qualquer paralisação operacional dos consultores:

1. **Escrita Dupla (Shadow Write)**:
   - Toda mutação realizada (criação de viagem, alteração de etapa comercial, conclusão de tarefa) é salva primeiramente no banco Cloud (Supabase).
   - Em background, uma cópia espelho é atualizada no `localStorage` do navegador do usuário.
2. **Fallback Transparente Offline**:
   - Caso a conexão com a internet oscile em viagens de campo, o Service detecta a falha de rede e armazena a transação em uma fila local de pendências (`nexus_offline_queue`).
   - Assim que a conexão for reestabelecida, o Service sincroniza automaticamente a fila com o Supabase Realtime.

---

## 4. Cronograma em 4 Fases de Implantação Beta

```
FASE 1: Infraestrutura Cloud (Dia 1 - Dia 2)
  ├── Criação do Projeto Supabase & Configuração de Região (sa-east-1 São Paulo)
  ├── Deploy da Aplicação no Vercel & Configuração de Domínio SSL
  └── Execução dos Scripts DDL SQL & Ativação de RLS

FASE 2: Identidade, Usuários & RBAC (Dia 3 - Dia 4)
  ├── Migração da Camada /src/core/auth/ para Supabase Auth
  ├── Criação das Contas Piloto: Amanda (ADMIN) e Comercial 1 (CONSULTOR_COMERCIAL)
  └── Testes de Bloqueio RLS & Sessões JWT

FASE 3: Módulos Operacionais Core (Dia 5 - Dia 7)
  ├── Migração dos Services de Turmas, Comercial, Agenda e Tarefas
  ├── Ingestão da Carga Inicial dos Registros do Workspace
  └── Validação Multiusuário Simultânea em Tempo Real

FASE 4: Deslocamentos, Financeiro & Dashboard Executivo (Dia 8 - Dia 10)
  ├── Migração do Módulo Gestão de Deslocamentos & Dossiê Executivo
  ├── Sincronização em Nuvem dos Relatórios Financeiros e PDFs
  └── Validação dos Critérios de Sucesso & Homologação Beta Oficial
```

---

## 5. Matriz de Critérios de Sucesso do Programa Beta

A migração Cloud v2.3.5 será considerada 100% homologada quando todos os critérios abaixo forem validados com êxito:

- [x] **Diagnóstico da Arquitetura Atual**: Mapeamento completo de componentes, hooks, services, EventBus e fontes de persistência efetuado.
- [x] **Inventário do LocalStorage**: 14 chaves identificadas, classificadas por risco e alocadas na matriz de migração.
- [x] **Estratégia Cloud Definida**: Arquitetura Vercel + Supabase (PostgreSQL, Auth, RLS, Storage, Realtime) completamente projetada.
- [x] **Perfis Piloto Mapeados**: Matriz de privilégios e isolamento RLS para Amanda (ADMIN) e Comercial Piloto (CONSULTOR_COMERCIAL) estabelecida.
- [x] **Schema DDL Projetado**: Estrutura das tabelas relacionais (`users`, `turmas`, `negociacoes`, `viagens`, `audit_logs`, etc.) formalizada.
- [x] **Plano de Ingestão de Dados**: Processo de ETL via JSON, script de carga em lotes e auditoria de paridade especificados.
- [x] **Mecanismo Híbrido & Fallback**: Estratégia Shadow Write e contingência offline projetadas para zero perda de informação.
- [x] **Cronograma de Implantação**: Mapeamento de Fases 1 a 4 com prazos e entregáveis definidos.
- [x] **Código Integro**: Nenhuma alteração destrutiva ou quebra de tela foi efetuada na base atual.

---

*Planejamento estratégico de migração homologado pela Gestão de Engenharia NEXUS — Agosto/2026.*
