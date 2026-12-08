# Módulo Comercial — NEXUS v1.3

Módulo responsável pela **Gestão de Inteligência Comercial, Pipeline de Vendas, Projeções de Comissão e Simulador Financeiro** da NEXUS.

Este módulo foi modularizado no release **v1.3** seguindo integralmente o **Padrão Oficial de Desenvolvimento NEXUS v1.2.1**.

---

## 📁 Estrutura de Arquivos

```
Comercial/
├── components/
│   ├── HeaderComercial.tsx         # Banner superior e botões de controle
│   ├── MetasModal.tsx              # Modal de configuração das metas de vendas
│   ├── IndicadoresCards.tsx        # Grid de KPIs no topo e barras de progresso de metas
│   ├── AlertasComerciais.tsx       # Alertas de "Turmas sem Movimentação" e "Oportunidades Quentes"
│   ├── FunilComercial.tsx          # Funil comercial por etapas e visualização expandida
│   ├── RankingsComerciais.tsx      # Rankings de desempenho por Cidade, Curso e Universidade
│   ├── ProjecaoComissao.tsx        # Projeção executiva de comissões (Confirmado, Potencial, Risco)
│   ├── SimuladorRemuneracao.tsx    # Simulador interativo de remuneração
│   └── RegistrarContatoModal.tsx   # Modal de registro rápido de contato
├── hooks/
│   └── useComercial.ts             # Hook customizado centralizador de estado e lógica reativa
├── services/
│   └── comercialService.ts         # Camada de persistência (localStorage) e CRUD
├── types/
│   └── types.ts                    # Definições de tipos e interfaces do módulo
├── utils/
│   ├── comercialCalcs.ts           # Motor de cálculos de KPIs, rankings, funil e projeções
│   └── comercialFilters.ts         # Funções puras de filtragem por cidade, curso, fase e inatividade
├── index.tsx                       # Componente principal do módulo
└── README.md                       # Documentação técnica do módulo
```

---

## 🎯 Responsabilidades das Camadas

1. **`components/`**: Componentes puramente visuais, sem acesso direto ao `localStorage` ou cálculo de negócios inline.
2. **`hooks/useComercial.ts`**: Centraliza estados reativos, atalhos de ações do usuário e integra a UI aos serviços e cálculos.
3. **`services/comercialService.ts`**: Encapsula todas as chaves do `localStorage` (`ops_v3_comissoes`, `ops_v3_faculdades`, `ops_v3_hide_financial_values`, `ops_v3_annual_goal`, `ops_v3_monthly_goal`) e operações de persistência.
4. **`utils/comercialCalcs.ts`**: Funções puras para cálculos de KPIs, conversão, ticket médio, funil, rankings, projeções de comissão e inteligência comercial futura.
5. **`utils/comercialFilters.ts`**: Funções puras para aplicar filtros sem causar renderizações desnecessárias.
6. **`types/types.ts`**: Interfaces de domínio e contratos de dados.

---

## 🚀 Capacidades de Inteligência Comercial (Prontas para Expansão)

O serviço `comercialCalcs.ts` inclui funções utilitárias preparadas para os futuros relatórios e análises:
- `calculateCityReport`: Relatórios consolidados por praça/cidade.
- `calculateCourseReport`: Desempenho por curso.
- `calculateAverageTicket`: Ticket médio de fechamentos vs. pipeline total.
- `calculateConversionByPeriod`: Conversão temporal por safra/período.
- `calculateCommercialPerformance`: Desempenho individual por responsável.
- `calculateRevenueForecast`: Previsão ponderada de receita baseada na probabilidade das fases.
- `calculatePortfolioAnalysis`: Análise de carteira por ciclo de vida.
- `calculateWonLostComparison`: Comparativo detalhado entre oportunidades ganhas e perdidas.
