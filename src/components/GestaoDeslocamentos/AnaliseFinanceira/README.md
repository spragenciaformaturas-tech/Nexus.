# NEXUS v2.2.2 / v2.2.3 / v2.2.4 — Análise Financeira, Dashboard & Dossiê Executivo de Deslocamentos

## Visão Geral
As versões **v2.2.2**, **v2.2.3** e **v2.2.4** implementam a camada visual, operacional, o **Dashboard Financeiro Gerencial** e o **Relatório Gerencial / Dossiê Executivo com Exportações em PDF, CSV e JSON** dentro do módulo **Gestão de Deslocamentos**. A interface reutiliza integralmente a infraestrutura técnica v2.2.1 (`useAnaliseFinanceira`, `financialAnalyticsService`, `financialFormatters`, types) sem alterar regras de negócio ou duplicar lógica de cálculo.

---

## Estrutura do Módulo Visual (`components/`)

```
/src/components/GestaoDeslocamentos/AnaliseFinanceira/
├── components/
│   ├── ExecutiveReport.tsx        # Tela principal do relatório executivo e dossiê (v2.2.4)
│   ├── ExecutiveSummary.tsx       # Resumo executivo consolidado com 9 KPIs agregados (v2.2.4)
│   ├── MealsAnalysis.tsx          # Análise discriminada de refeições (Café, Almoço, Jantar) e defasagem (v2.2.4)
│   ├── FuelAnalysis.tsx           # Análise de consumo de combustível (KM/L), litros e auditoria por KM (v2.2.4)
│   ├── ManagementRecommendation.tsx # Parecer técnico determinístico e recomendações para diretoria (v2.2.4)
│   ├── NegotiationMetrics.tsx     # Painel de indicadores de negociação e projeção anual de prejuízo (v2.2.4)
│   ├── PDFExportButton.tsx        # Gerador do Dossiê Executivo em PDF com Capa Oficial e Assinaturas (v2.2.4)
│   ├── CSVExportButton.tsx        # Exportador de dados brutos e métricas em CSV com UTF-8 BOM (v2.2.4)
│   ├── JSONExportButton.tsx       # Exportador de estrutura agregada em JSON (v2.2.4)
│   ├── FinancialDashboard.tsx     # Tela principal do Dashboard Gerencial (v2.2.3)
│   ├── FinancialKpiCards.tsx      # Cards de KPI (Gasto, Reembolsado, Saldo, KM, Médias e Valor Ideal/KM) (v2.2.3)
│   ├── KmAnalysisPanel.tsx        # Painel comparativo de custo x reembolso por KM com resumo automático (v2.2.3)
│   ├── MonthlyEvolutionChart.tsx  # Gráfico/Análise da evolução mensal de custos e KM (v2.2.3)
│   ├── CostByCityChart.tsx        # Ranking de cidades ordenado pelo maior prejuízo (v2.2.3)
│   ├── CostByInstitutionChart.tsx # Ranking por faculdade/instituição (v2.2.3)
│   ├── CostByComissaoChart.tsx    # Ranking por comissão/turma de formatura (v2.2.3)
│   ├── FinancialFilters.tsx       # Barra de filtros (período, cidade, faculdade, comissão, consultor) (v2.2.3)
│   ├── FinancialSummaryCard.tsx   # Card com Total Gasto do Bolso, Total Reembolsado e Saldo (v2.2.2)
│   ├── FuelCalculatorCard.tsx     # Calculadora e Análise de KM, consumo (KM/L) e combustível (v2.2.2)
│   ├── MealsSection.tsx           # Análise discriminada por Café da Manhã, Almoço e Jantar (v2.2.2)
│   ├── HotelSection.tsx           # Análise de Hospedagem / Hotel vs. teto (v2.2.2)
│   ├── PedagioSection.tsx         # Análise de Pedágios (v2.2.2)
│   ├── ExtraExpensesSection.tsx   # Gestão e cadastro de despesas extras (v2.2.2)
│   ├── EconomiaPrejuizoPanel.tsx  # Quadro "Economia x Prejuízo" consolidado da viagem (v2.2.2)
│   ├── TripFinancialView.tsx      # Componente integrador da visão individual de viagem (v2.2.2)
│   └── index.ts                   # Re-export de componentes
├── hooks/
│   └── useAnaliseFinanceira.ts    # Hook reativo para geração de análises
├── services/
│   └── financialAnalyticsService.ts # Serviços de cálculo e regras financeiras
├── types/
│   └── index.ts                   # Contratos TypeScript das entidades financeiras
├── utils/
│   └── financialFormatters.ts    # Formatadores de moeda, KM, percentuais e taxas
└── README.md                      # Documentação técnica oficial
```

---

## Componentes do Dossiê Executivo & Relatórios (v2.2.4)

1. **`ExecutiveReport`**: Tela principal do Relatório Executivo que consome `useAnaliseFinanceira` e `gerarRelatorioAgregado` para formar o dossiê completo.
2. **`ExecutiveSummary`**: Exibe as 9 principais métricas consolidadas (Viagens, KM, Gasto, Reembolso, Saldo, Custo/KM, Recebido/KM, Ideal/KM e Defasagem %).
3. **`MealsAnalysis`**: Detalhamento em 3 categorias de refeição com gastos médios, reembolsos e defasagem acumulada.
4. **`FuelAnalysis`**: Auditoria térmica e de combustível do veículo (KM/L, litros queimados, gasto na bomba, custo por KM x taxa ideal).
5. **`ManagementRecommendation`**: Parecer técnico determinístico e síntese para embasamento de pedidos de reajuste de ressarcimento junto à diretoria (preparado para expansão com IA em v2.3).
6. **`NegotiationMetrics`**: Quadro de defasagens por tipo de gasto, prejuízo mensal médio e prejuízo anual projetado.
7. **`PDFExportButton`**: Gera o Dossiê Executivo em formato de documento PDF imprimível de alta qualidade com Capa Oficial, Tabelas Discriminadas e Assinaturas.
8. **`CSVExportButton`**: Exporta a tabela financeira e agregados em CSV com UTF-8 BOM para fácil leitura no Excel.
9. **`JSONExportButton`**: Exporta o conjunto completo de métricas em JSON estruturado.

---

## Garantias de Qualidade e Retrocompatibilidade
- **100% Consumidor de Dados**: Não cria novos `localStorage`, estados duplicados ou tabelas paralelas.
- **Performance O(n)**: Recálculo instantâneo via `useMemo` acionado por alterações em viagens, políticas ou veículos.
- **Lint & Build**: Código totalmente auditado e aprovado.
