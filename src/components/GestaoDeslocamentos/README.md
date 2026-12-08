# 🚘 Módulo: Gestão de Deslocamentos (NEXUS Reference Module)

Este módulo é a **implementação de referência oficial** para a arquitetura da NEXUS v1.2.1. Ele demonstra o isolamento completo de responsabilidades, fluxo unidirecional de dados, desacoplamento da camada de UI e abstração de persistência.

---

## 📁 Estrutura do Módulo

```
GestaoDeslocamentos/
├── AnaliseFinanceira/   # Módulo NEXUS v2.2.1/v2.2.2 de Análise Financeira
│   ├── components/      # FinancialSummaryCard, FuelCalculatorCard, MealsSection, HotelSection, PedagioSection, ExtraExpensesSection, EconomiaPrejuizoPanel, TripFinancialView
│   ├── hooks/           # useAnaliseFinanceira
│   ├── services/        # financialAnalyticsService
│   ├── types/           # Contratos de tipos da análise financeira
│   ├── utils/           # financialFormatters
│   └── README.md        # Documentação exclusiva da Análise Financeira
├── components/          # Subcomponentes visuais e modais desacoplados
├── hooks/               # State management e bindings de UI
│   └── useDeslocamentos.ts
├── services/            # Camada de Persistência, CRUD e regras de storage
│   └── deslocamentosService.ts
├── types/ ou types.ts   # Contratos de tipos TypeScript da Gestão de Deslocamentos
│   └── types.ts
├── utils/               # Motores de cálculo financeiro e transformações puras
│   └── deslocamentosCalcs.ts
├── index.tsx            # Ponto de entrada do módulo e montagem da UI principal
└── README.md            # Documentação técnica do módulo
```

---

## 🔄 Fluxo de Dados Oficial

```
┌─────────────────────────────────────────────────────────────┐
│ Interface Visual (index.tsx / subcomponentes em components/) │
└──────────────────────────────┬──────────────────────────────┘
                               │ (Ações do usuário / Re-renders)
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                      Hook (useDeslocamentos)                 │
└──────────────────────────────┬──────────────────────────────┘
                               │ (Chamadas de Leitura/Gravação)
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                Service (DeslocamentosService)               │
└──────────────────────────────┬──────────────────────────────┘
                               │ (I/O & Abstração)
                               ▼
┌─────────────────────────────────────────────────────────────┐
│    Camada de Persistência (LocalStorage / Cloud DB Futuro)  │
└─────────────────────────────────────────────────────────────┘
```

---

## 🎯 Regras Aplicadas

1. **Persistência Exclusiva via Service**: NENHUM componente visual acessa `localStorage` diretamente. Leitura e escrita são delegadas ao `DeslocamentosService`.
2. **Cálculos Puros em Utils**: Motores como `calcularResumoViagem` e `calcularConsolidadoGeral` vivem em `deslocamentosCalcs.ts` e possuem testabilidade isolada.
3. **Hook Customizado**: O hook `useDeslocamentos` expõe apenas os estados reativos e manipuladores limpos para a UI.
4. **App.tsx Enxuto**: O `App.tsx` apenas renderiza `<GestaoDeslocamentos />` repassando contexto global (ex: comissões e navegação) sem gerenciar o estado interno de viagens, veículos, políticas ou rotas.
