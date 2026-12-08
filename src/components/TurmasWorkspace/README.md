# NEXUS v1.4 — Arquitetura Oficial: Módulo Workspace das Turmas

Este documento estabelece o Padrão Oficial de Arquitetura da NEXUS para o **Módulo Workspace das Turmas** (`TurmasWorkspace`), considerado o núcleo central (Visão 360°) de toda a plataforma operacional.

---

## 1. Visão Geral e Responsabilidades

O **Workspace das Turmas** gerencia o ciclo de vida completo de cada turma de formatura (entidade `Comissao`), desde a prospecção inicial até a entrega e encerramento dos eventos.

### Premissas do Módulo:
1. **Turma como Núcleo (Comissao):** Centraliza negociações, contatos, documentos, checklists, regras de comissão e histórico de interações.
2. **Preservação Total:** Nenhuma alteração visual, de layout, UX ou regras comerciais foi introduzida. A refatoração foi estritamente estrutural.
3. **Orientado à IA:** Toda a lógica de negócios, cálculos de bônus, filtros e projeções estão concentrados em funções puras (`utils/`) e serviços (`services/`), permitindo que agentes inteligentes consumam essas regras diretamente sem depender do React.
4. **BaseEntity & Auditoria:** Todos os registros e alterações são auditados via `BaseEntity` com carimbos de tempo em padrão ISO e registros de autor/histórico (`commissionHistory`).

---

## 2. Estrutura Interna do Módulo

```
/src/components/TurmasWorkspace/
├── components/
│   ├── HeaderWorkspace.tsx        # Barra de navegação por abas e busca do workspace
│   ├── PortfolioTurmas.tsx        # Visão de Portfólio de Turmas com cartões e indicadores
│   ├── JornadaKanban.tsx          # Visão Kanban de fases da jornada com seletor e badges
│   ├── DetalheTurma360.tsx        # Painel detalhado 360° da turma selecionada
│   └── Modals/
│       ├── NovaTurmaModal.tsx     # Modal de cadastro de nova turma
│       ├── EditarTurmaModal.tsx    # Modal de edição com abas (Geral, Financeiro, Handoff)
│       ├── SignaturePromptModal.tsx # Confirmação da data oficial de assinatura
│       └── SimulatorModal.tsx     # Simulador de cenários comparativos de comissão
├── hooks/
│   └── useTurmasWorkspace.ts      # Custom Hook centralizador de estado, ações e reatividade
├── services/
│   └── turmasWorkspaceService.ts  # Camada de I/O e persistência no localStorage (ops_v3_comissoes)
├── types/
│   └── types.ts                   # Contratos de dados, enums e interfaces estendidas do BaseEntity
├── utils/
│   ├── turmasWorkspaceCalcs.ts    # Funções puras de cálculo de comissões, checklists, inatividade e linha do tempo
│   └── turmasWorkspaceFilters.ts  # Funções puras de busca e filtragem por fase, IES, curso, cidade
├── index.tsx                      # Entrypoint principal do componente TurmasWorkspace
└── README.md                      # Documentação técnica oficial
```

---

## 3. Preparação para Visão 360° e Integração Futura

- **Visão 360°:** O componente `DetalheTurma360.tsx` combina dados comerciais, financeiros, legais (documentos), operacionais (checklists), de transição (handoff) e históricos em uma única interface modular.
- **Preparação para Nuvem e Multiusuário:** Todos os métodos do `TurmasWorkspaceService` e do `useTurmasWorkspace` foram estruturados de forma assíncrona/compatível com futuras chamadas API/PostgreSQL via Cloud SQL ou Firestore.
- **Retrocompatibilidade:** O arquivo `/src/components/TurmasWorkspace.tsx` funciona como re-export e wrapper transparente do novo módulo, mantendo compatibilidade 100% retroativa com o restante do sistema (`App.tsx`, `Comercial`, etc.).
