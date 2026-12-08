# 📊 Módulo Executive Dashboard — NEXUS v1.8

## Visão Geral
O **Painel Executivo Operacional** (`ExecutiveDashboard`) é o centro de comando e a tela inicial oficial da plataforma NEXUS. Ele consolida informações operacionais, comerciais, logísticas e regulatórias provenientes de todos os módulos existentes, operando puramente como uma camada de **agregação e leitura (read-only)**, sem duplicar o estado nem alterar regras de negócio.

---

## Estrutura em 6 Camadas (Padrão Oficial NEXUS)

```
src/components/ExecutiveDashboard/
├── components/                     # Subcomponentes visuais e desacoplados
│   ├── ExecutiveHeader.tsx          # Cabeçalho executivo e KPIs macro
│   ├── ExecutiveKpiGrid.tsx         # Cards de Insights IA e recomendações
│   ├── TodayPrioritiesSection.tsx   # Compromissos, tarefas e visitas do dia
│   ├── CriticalClassesSection.tsx   # Turmas em atenção crítica e intervenção
│   ├── CommercialPipelineKpis.tsx   # Pipeline comercial e comissões
│   └── OperationalOverviewSection.tsx # Documentos, checklists e frotas
├── hooks/
│   └── useExecutiveDashboard.ts     # Hook reativo com escuta no EventBus
├── services/
│   └── ExecutiveDashboardAggregator.ts # Serviço consolidador de dados
├── types/
│   └── executiveDashboardTypes.ts   # Interfaces e tipos do módulo
├── utils/
│   └── executiveCalculators.ts      # Funções puras para cálculos e KPIs
├── index.tsx                        # Ponto de entrada exportado
└── README.md                        # Documentação do módulo
```

---

## Fluxo de Dados e Reatividade

1. **Camada Service (`ExecutiveDashboardAggregator`)**: Consome os serviços de dados e o `localStorage` existente através do `TurmasWorkspaceService`, `DeslocamentosService` e utilitários da plataforma.
2. **Cálculos Puros (`executiveCalculators.ts`)**: Executa filtragens, ordenações e agregações sem efeitos colaterais.
3. **Reatividade via EventBus**: O hook `useExecutiveDashboard` subscreve no `eventBus` para o evento `'*'` e no listener `'storage'`, garantindo atualização instantânea quando qualquer módulo sofre alterações.
4. **Interface de Apresentação**: Os subcomponentes em `components/` são 100% declarativos e apenas exibem props formatadas.

---

## Preparado para o Futuro
- **IA Operacional (NEXUS AI)**: Suporta o objeto `aiInsights` para injeção de diagnósticos preditivos do Gemini.
- **Multiusuário e Cloud DB**: A separação por `Service` e `Hook` garante compatibilidade total com chamadas assíncronas no futuro.
