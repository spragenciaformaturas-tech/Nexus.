# NEXUS v1.7 — Central 360° da Turma

A **Central 360° da Turma** é o hub consolidador e ponto único de consulta operacional para turmas e comissões de formatura na plataforma NEXUS.

## Arquitetura e Princípios

1. **Visão Consolidada ("Single Source of Truth"):** A Central 360° consome dados existentes de múltiplos serviços (`TurmasWorkspaceService`, `DeslocamentosService`, `timelineService`, etc.) sem duplicar nem isolar registros.
2. **Somente Leitura e Desacoplado:** Não edita diretamente dados mestre. Oferece botões para navegar até os módulos operacionais onde edições e mutações ocorrem.
3. **Reatividade Reativa via EventBus:** O hook `useCentral360` reage a eventos publicados pelo `EventBus` e atualiza a interface instantaneamente.
4. **Cálculo de Saúde (Health Score):** O utilitário `healthCalculator` analisa periodicamente dias sem contato, tarefas atrasadas, pendências contratuais e alertas do sistema.

## Estrutura do Módulo

```
src/components/Central360/
├── components/
│   ├── Central360Header.tsx          # Seletor de turmas, cabeçalho e pontuação de saúde
│   ├── Central360SummaryCards.tsx    # KPIs primários (Valores, Comissão, Adesão, Prazos)
│   ├── Central360FinancialSection.tsx# Fundo de formatura e repasses
│   ├── Central360TasksSection.tsx    # Lista de próximas tarefas
│   ├── Central360MeetingsSection.tsx # Lista de próximos compromissos
│   ├── Central360ChecklistSection.tsx# Progresso e itens de checklist
│   ├── Central360DocumentsSection.tsx# Situação de minutas e contratos
│   └── Central360TimelineSection.tsx # Auditoria cronológica imutável da turma
├── hooks/
│   └── useCentral360.ts              # Hook consolidador com escuta de eventos
├── services/
│   └── central360Aggregator.ts       # Serviço de agregação e cálculos
├── types/
│   └── central360Types.ts            # Tipos e interfaces oficiais da Central 360°
├── utils/
│   └── healthCalculator.ts           # Algoritmo do Índice de Saúde 360°
└── index.tsx                         # Entrypoint principal do componente
```
