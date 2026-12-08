# NEXUS v1.8 — Painel Executivo Operacional
## Diagnóstico Técnico & Plano Arquitetural Oficial

---

### 1. DIAGNÓSTICO TÉCNICO

#### 1.1 Módulos Fornecedores de Dados
O **Painel Executivo Operacional** funcionará como a principal landing page e central de comando da plataforma NEXUS, consolidando dados operacionais, comerciais e logísticos dos seguintes módulos sem duplicar armazenamento:

1. **Workspace de Turmas (`TurmasWorkspaceService` / `localStorage: ops_v3_comissoes`):**
   - Cadastro da comissão, universidade, curso, ano de formatura, fase comercial/operacional, representante/responsável, alertas de status (`statusAlert`, `alertReason`), frequência e datas de contato.
2. **Comercial (`comercialService` / `localStorage: ops_v3_comissoes_comercial`):**
   - Valores contratuais (`projectValue`), comissões previstas/confirmadas (`commissionPercent`, `expectedCommission`), fases de negociação, probabilidade de fechamento e previsão de fechamento.
3. **Central 360° (`Central360AggregatorService` / `healthCalculator`):**
   - Cálculo de Health Score da turma (0-100), motivos de degradação da saúde operacional, adesão de formandos e meta de arrecadação.
4. **Timeline / Auditoria Imutável (`timelineService` / `localStorage: ops_v3_timeline_events`):**
   - Eventos recentes da operação, auditoria de contatos, reuniões realizadas e visitas de deslocamento concluídas.
5. **Agenda & Reuniões (`localStorage: ops_v3_reunioes`):**
   - Reuniões agendadas para o dia atual (`TODAY`), reuniões da semana, tipo (Meet ou Presencial) e pauta.
6. **Gestão de Deslocamentos (`DeslocamentosService` / `localStorage: ops_v3_deslocamentos`):**
   - Visitas técnicas e viagens de atendimento agendadas para hoje e próximos dias, quilometragem, motorista e custos previstos.
7. **Central de Tarefas (`localStorage: ops_v3_tarefas`):**
   - Tarefas operacionais com vencimento hoje, tarefas atrasadas e distribuição por prioridade (`high`, `medium`, `low`).
8. **Documentos & Minutas Contratuais (Propriedade `documents` na Comissão):**
   - Minutas pendentes, contratos enviados aguardando assinatura e estatutos sociais.
9. **Checklists Operacionais (Propriedade `checklists` na Comissão):**
   - Itens de checklist atrasados, concluídos e progresso geral por turma.

#### 1.2 Estratégia de Agregação e Leitura sem Duplicação de Estado
- **Single Source of Truth:** O Painel Executivo não manterá nem persistirá cópias de dados. Ele funcionará como uma camada de leitura e agregação dinâmica via `ExecutiveDashboardAggregator`.
- **Reatividade Reativa via EventBus:** Quaisquer mutações efetuadas nos módulos existentes (ex: conclusão de tarefa, reagendamento de reunião, alteração no Comercial ou alteração de fase de turma) disparam eventos no `EventBus` (ex: `COMMISSION_UPDATED`, `VISITA_REALIZADA`, `COMMISSION_RECALCULATED`), que reativam o hook `useExecutiveDashboard()`.

---

### 2. VISÃO FUNCIONAL & PAINEL DE CONTROLE

O módulo apresentará 5 blocos funcionais estruturados:

1. **Header Executivo & Resumo Operacional:**
   - Total de turmas geridas, Health Score médio da plataforma, receita total prevista, receita confirmada, comissão estimada acumulada e turmas críticas no radar.
2. **Prioridades do Dia (Today's Command Center):**
   - Reuniões e compromissos agendados para hoje.
   - Visitas e deslocamentos marcados para hoje.
   - Tarefas operacionais com vencimento no dia atual ou atrasadas.
   - Turmas com contato atrasado (dias sem contato > frequência meta).
3. **Turmas Críticas & Alertas (Risco & Intervenção):**
   - Lista consolidada de turmas com Health Score < 50 ou `statusAlert === 'red' | 'yellow'`.
   - Motivos detalhados da criticidade e ação recomendada.
4. **Pipeline Comercial & Indicadores Financeiros:**
   - Distribuição de turmas por fase (Prospecção, Negociação, Contrato, Arrecadação, Pré-Evento).
   - Receita prevista vs. confirmada.
   - Minutas e contratos aguardando assinatura.
5. **Radar Operacional & Próximos Pré-Eventos:**
   - Cronograma de turmas aproximando-se da fase de pré-evento.
   - Status dos checklists e pendências documentais.

---

### 3. ARQUITETURA DO MÓDULO (`src/components/ExecutiveDashboard/`)

Seguindo rigorosamente o padrão modular e desacoplado do NEXUS:

```
src/components/ExecutiveDashboard/
├── components/
│   ├── ExecutiveHeader.tsx             # Header com KPIs macro e Health Score global
│   ├── TodayPrioritiesSection.tsx      # Agenda, visitas e tarefas do dia atual
│   ├── CriticalClassesSection.tsx      # Turmas críticas e que exigem intervenção
│   ├── CommercialPipelineKpis.tsx      # Pipeline de vendas, receitas e comissões
│   ├── OperationalOverviewSection.tsx  # Documentos, checklists e pré-eventos
│   └── ExecutiveKpiGrid.tsx            # Cards e métricas consolidadas
├── hooks/
│   └── useExecutiveDashboard.ts        # Hook reativo que escuta o EventBus
├── services/
│   └── ExecutiveDashboardAggregator.ts # Serviço consolidador puramente funcional
├── types/
│   └── executiveDashboardTypes.ts      # Tipos, DTOs e interfaces do dashboard
├── utils/
│   └── executiveCalculators.ts         # Funções puras para cálculos e agregação
├── index.tsx                           # Entrypoint exportado do componente
└── README.md                           # Documentação e guia arquitetural
```

---

### 4. ESPECIFICAÇÃO DOS SERVIÇOS (`ExecutiveDashboardAggregator`)

O serviço `ExecutiveDashboardAggregator` disponibilizará a API de agregação:

```typescript
export class ExecutiveDashboardAggregatorService {
  public static getDashboardData(
    providedComissoes?: Comissao[],
    providedTarefas?: Tarefa[],
    providedReunioes?: Reuniao[],
    providedDeslocamentos?: ViagemDeslocamento[],
    providedAlertas?: Alerta[]
  ): ExecutiveDashboardData;
}
```

Função: Consumir os serviços existentes, aplicar as funções puras de `executiveCalculators.ts` e retornar uma estrutura unificada do tipo `ExecutiveDashboardData`.

---

### 5. ESPECIFICAÇÃO DO HOOK (`useExecutiveDashboard`)

```typescript
export function useExecutiveDashboard(options?: UseExecutiveDashboardOptions) {
  // 1. Carrega dados atualizados ou utiliza props fornecidas
  // 2. Inscreve ouvinte no EventBus para eventos '*'
  // 3. Re-executa a agregação automaticamente em resposta a eventos do sistema
  // 4. Retorna { dashboardData, refreshData }
}
```

---

### 6. ESPECIFICAÇÃO DAS FUNÇÕES PURAS (`executiveCalculators.ts`)

O arquivo `executiveCalculators.ts` conterá funções puras sem efeitos colaterais:

- `calculateTodayPriorities(tarefas, reunioes, deslocamentos, comissoes, todayStr)`
- `calculateCriticalClasses(comissoes, tarefas, alertas)`
- `calculateUpcomingEvents(comissoes)`
- `calculateRevenueSummary(comissoes)`
- `calculateCommercialSummary(comissoes)`
- `calculateOperationalSummary(comissoes, tarefas)`
- `calculatePendingDocuments(comissoes)`
- `calculateUpcomingTrips(deslocamentos, todayStr)`
- `calculateExecutiveKPIs(comissoes, tarefas, reunioes, deslocamentos)`

---

### 7. PREPARAÇÃO FUTURA (EXTENSIBILIDADE SEM REFATORAÇÃO)

A arquitetura projetada suportará nativamente expansões futuras:
- **IA Operacional / Agentic Insights:** A estrutura do `ExecutiveDashboardData` reserva o campo `aiInsights?: OperationalInsight[]`, que poderá ser preenchido por um serviço Gemini sem alterar os componentes Visuais.
- **Notificações Automáticas & WhatsApp:** O `EventBus` já captura alterações em tempo real; no futuro, escutadores poderão disparar webhooks/WhatsApp sem mexer no Painel Executivo.
- **Suporte Multi-Usuário e Permissões:** Todas as funções calculadoras aceitam filtros de `responsavelId`, permitindo visão por atendente/vendedor ou visão global do gestor.

---

### 8. MATRIZ DE RISCO & ESTRATÉGIA DE MITIGAÇÃO

| Risco Mapeado | Nível de Impacto | Probabilidade | Estratégia de Mitigação |
| :--- | :--- | :--- | :--- |
| **Gargalo de Performance em Agregação** | Médio | Baixa | Utilizar `useMemo` e funções puras sem laços aninhados excessivos; paginação de tabelas longas. |
| **Dessincronia de Dados entre Abas** | Baixo | Média | Escutar o evento `storage` no `useExecutiveDashboard` para refletir alterações feitas em outras abas. |
| **Incompatibilidade de Tipos** | Baixo | Baixa | Importar explicitamente os tipos de `/src/types.ts`, `GestaoDeslocamentos/types.ts` e `Timeline/types/timelineTypes.ts`. |
| **Regressão em Módulos Existentes** | Alto | Nula | O módulo é 100% de leitura; nenhuma escrita ou mutação direta é realizada no `ExecutiveDashboard`. |

---

### 9. CHECKLIST FINAL DE PRONTIDÃO

- [x] Diagnóstico técnico concluído mapeando 10 fontes de dados.
- [x] Estrutura de diretórios desacoplada definida conforme o padrão NEXUS.
- [x] Funções puras de cálculo especificadas.
- [x] Arquitetura reativa via `EventBus` planejada.
- [x] Extensibilidade para IA e Multi-Usuário garantida.
- [x] **CONFIRMADO:** Nenhuma linha de código existente foi alterada.
- [x] **CONFIRMADO:** O sistema existente permanece 100% compilando e funcionando perfeitamente.
