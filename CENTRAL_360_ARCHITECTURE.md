# NEXUS v1.6 — Diagnóstico Técnico & Plano Arquitetural: Central 360° da Turma

Este documento apresenta o **Diagnóstico Técnico e Plano Arquitetural Oficial** para a **Central 360° da Turma**, o hub agregador e ponto único de inteligência operacional e consulta da plataforma NEXUS.

---

## 1. Visão Geral e Objetivo Arquitetural

A **Central 360° da Turma** é concebida como o **ponto único de verdade e consolidação da jornada completa de cada comissão de formatura (`Comissao`)**. 

Ela une em uma única interface intuitiva e de alta performance todas as dimensões do ciclo de vida da turma: desde os primeiros contatos comerciais, passando por negociações, minutas contratuais, gestão de bônus, viagens de consultores, agenda de eventos, checklists operacionais até a execução final das formaturas e fechamento financeiro.

### Diretrizes Fundamentais:
1. **Hub Agregador (Não-Proprietário de Dados):** A Central 360° **não possui dados isolados**. Ela atua como um visualizador inteligente e consolidador de informações provenientes de todos os módulos especialistas do sistema.
2. **Navegação Multidimensionada:** Estruturada em abas/painéis temáticos que oferecem desde visões executivas de alto nível para a diretoria até detalhamentos operacionais minuciosos para consultores e produtores.
3. **Sincronia Reativa via EventBus:** Atualiza seus indicadores e cronogramas reativamente com base em eventos emitidos pelo barramento do sistema (`EventBus`).
4. **Habilitada para Inteligência Artificial:** Projetada desde a base com contexto unificado para alimentar copilotos e agentes de IA que analisam a saúde operacional e comercial da turma em tempo real.

---

## 2. Fontes de Dados e Módulos Integrados

A Central 360° consome e agrega informações das seguintes fontes de dados e subsistemas:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                            MÓDULOS DE ORIGEM DE DADOS                       │
├───────────────┬───────────────┬───────────────┬───────────────┬─────────────┤
│   Workspace   │   Comercial   │   Timeline    │    Agenda     │Deslocamentos│
│  (Comissão)   │  & Prospecção │  (Auditoria)  │  & Reuniões   │ & Logística │
├───────────────┼───────────────┼───────────────┼───────────────┼─────────────┤
│  Tarefas &    │  Financeiro   │  Checklists   │  Documentos   │Pré-Eventos &│
│ Pendências    │    & Bônus    │ Operacionais  │  & Contratos  │ Realização  │
└───────┬───────┴───────┬───────┴───────┬───────┴───────┬───────┴───────┬─────┘
        │               │               │               │               │
        └───────────────┴───────┬───────┴───────────────┴───────────────┘
                                │ (consolidação)
                                ▼
                    ┌───────────────────────┐
                    │  CENTRAL 360° TURMA   │
                    │   (Hub Unificado)     │
                    └───────────────────────┘
```

### Mapeamento das Fontes:
- **Workspace de Turmas:** Dados mestre do contrato, faculdade (IES), curso, contatos da comissão, meta de adesão e fase atual.
- **Comercial & Prospecção:** Projeções de faturamento, histórico de valores de projeto, regras de comissão base e bônus progressivos.
- **Timeline de Auditoria:** Memória operacional cronológica imutável, registrando todas as ocorrências passadas.
- **Agenda & Eventos:** Calendário de assembleias, pré-eventos, ensaios, bailes, colações e eventos acadêmicos da IES.
- **Gestão de Deslocamentos:** Histórico de viagens, visitas presenciais dos consultores e custos logísticos acumulados.
- **Central de Tarefas:** Pendências com prazos, responsáveis atribuídos e alertas de vencimento.
- **Financeiro:** Status de pagamentos de adesões, comissões liberadas e balanços de arrecadação.
- **Checklists & Documentos:** Percentual de conclusão das etapas e status das minutas/contratos assinados.

---

## 3. Estrutura Visual Prevista & Identidade NEXUS

A interface da Central 360° manterá rigorosamente os padrões de design da NEXUS (temas escuros de alto contraste, tipografia técnica monoespaçada e visualização limpa), utilizando uma navegação por abas modulares:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ NEXUS 360° — Medicina UEM 2028 | FASE: CONTRATO ASSINADO                    │
├──────────┬──────────┬──────────┬──────────┬──────────┬──────────┬───────────┤
│ Resumo   │ Timeline │ Comercial│ Operação │Financeiro│Documentos│ Agente IA │
│Executivo │ (Hist.)  │  & Metas │& Checkl. │ & Bônus  │ & Minutas│ Insights  │
└──────────┴──────────┴──────────┴──────────┴──────────┴──────────┴───────────┘
```

### Detalhamento das Abas:
1. **Resumo Executivo (Dashboard 360°):** KPIs primários (adesão atual vs meta, valor do projeto, comissão estimada, dias sem contato, saúde da turma).
2. **Timeline Operacional:** Linha do tempo cronológica com busca, filtros de criticidade e rastreabilidade total.
3. **Comercial & Metas:** Desempenho de vendas, regras de bônus ativas, simulador de cenários e comissões do consultor.
4. **Operação & Checklists:** Progresso das etapas técnicas de produção, tarefas pendentes, cronograma de pré-eventos e visitas de logística.
5. **Financeiro & Arrecadação:** Visão do fundo de formatura, inadimplência de formandos e comissões pagas/pendentes.
6. **Documentos & Minutas:** Biblioteca de contratos, atas de reunião, procurações e minutas assinadas.
7. **Contatos & Comissão:** Dados dos membros da comissão de formatura, preferências de comunicação e histórico de atendimentos.
8. **Agente IA (Insights & Predição):** Painel alimentado por inteligência artificial com diagnósticos de risco, probabilidade de cancelamento e sugestões de negociação.

---

## 4. Fluxo Arquitetural End-to-End

O fluxo de dados da Central 360° segue um pipeline desacoplado e reativo de ponta a ponta:

```
[ Mutações nos Módulos Origem ]
 (Novo Contato, Troca de Fase, Viagem Agendada, Doc Assinado)
              │
              ▼
    1. Publicação do Evento de Domínio (`DomainEvent`)
              │
              ▼
    2. Barramento Central (`EventBus`)
              │
              ▼
    3. Processamento via Motor de Automações (`AutomationEngine`)
              │
              ▼
    4. Atualização da Memória Operacional (`Timeline`)
              │
              ▼
    5. Consolidação e Renderização Instantânea na Central 360°
```

---

## 5. Estrutura Oficial de Módulo Prevista

Seguindo a arquitetura padrão da NEXUS, o futuro módulo será organizado em:

```
src/components/Central360/
│
├── components/
│   ├── Central360Header.tsx        # Resumo executivo do topo e seletor de turmas
│   ├── Central360Tabs.tsx          # Barra de navegação por abas modulares
│   ├── Tabs/
│   │   ├── AbaResumoExecutivo.tsx  # Visão geral de indicadores e saúde da turma
│   │   ├── AbaTimeline.tsx         # Renderizador da linha do tempo imutável
│   │   ├── AbaComercial.tsx        # Detalhamento de valores,metas e bônus
│   │   ├── AbaOperacao.tsx         # Checklists, tarefas e logística
│   │   ├── AbaFinanceiro.tsx       # Fundo de formatura e repasses
│   │   ├── AbaDocumentos.tsx       # Minutas e contratos
│   │   └── AbaIAInsights.tsx       # Sugestões preditivas e resumos de IA
│   └── Modals/
│       └── Central360ExportModal.tsx # Exportação de relatórios executivos em PDF/Excel
│
├── hooks/
│   └── useCentral360.ts            # Hook agregador de estados de múltiplos módulos
│
├── services/
│   └── central360Aggregator.ts     # Serviço consolidador de chamadas e cálculo de saúde
│
├── types/
│   └── central360Types.ts          # Definições de interfaces, tipos e métricas da Central
│
├── utils/
│   └── healthCalculator.ts         # Algoritmo puro para cálculo do índice de saúde da turma
│
├── index.tsx                        # Entrypoint principal do componente Central360
└── README.md                        # Documentação técnica oficial do módulo
```

---

## 6. Evoluções Futuras e Recursos de Inteligência

A Central 360° foi desenhada para suportar os seguintes avanços:

1. **Índice de Saúde da Turma (Health Score 360°):** Algoritmo que pondera adesão, engajamento da comissão, dias sem contato e pendências para gerar uma nota de 0 a 100 de saúde do contrato.
2. **Resumos Narrativos por IA:** Botão "Gerar Dossiê IA" que lê todo o histórico da turma e compõe um resumo executivo para reuniões de diretoria.
3. **Integração Nativa com WhatsApp:** Disparo de mensagens e visualização do histórico de conversas direto na aba de contatos.
4. **Exportação Executiva em Um Clique:** Geração de relatórios completos para apresentação à comissão de formatura.

---

## 7. Matriz de Compatibilidade e Restrições

- **Compatibilidade Total:** Nenhuma alteração foi realizada no código existente da aplicação (`App.tsx`, `Comercial`, `Workspace`, `Deslocamentos`, `EventBus`, `AutomationEngine`).
- **Nenhuma implementação visual ou código executável foi introduzido nesta fase.**
- **O documento estabelece o plano oficial para a versão NEXUS v1.6.**
