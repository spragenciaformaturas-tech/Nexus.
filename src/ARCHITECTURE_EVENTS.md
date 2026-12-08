# NEXUS v1.4.1 — Arquitetura Orientada a Eventos de Domínio

Este documento descreve a transição arquitetural da NEXUS para um modelo **Orientado a Eventos de Domínio (Event-Driven Domain Architecture)**.

---

## 1. Contexto & Evolução Arquitetural

### 🏛️ Modelo Anterior (Acoplamento Direto)
No modelo tradicional, chamadas de métodos e repasses de callbacks conectavam os módulos diretamente:

```
[ Módulo Comercial ]
        │ (chamada direta / props)
        ▼
[ Workspace das Turmas ]
        │ (chamada direta)
        ▼
[ Módulo de Deslocamentos ]
```

**Limitações do modelo anterior:**
- Alterar a regra de um módulo exigia modificar os outros módulos que dependiam dele.
- Dificuldade para adicionar novos módulos (ex: Financeiro, Agenda de Reuniões, IA Preditiva) sem criar uma "teia de acoplamento".

---

### ⚡ Modelo Novo: Event-Driven Architecture (NEXUS v1.4.1)
Com a introdução da camada `core/events`, os módulos reagem a **Eventos de Domínio** publicados no `EventBus` central:

```
                        ┌────────────────────────┐
                        │   Workspace das Turmas │
                        └───────────┬────────────┘
                                    │ (publica evento)
                                    ▼
                        ┌────────────────────────┐
                        │   EventBus Central     │
                        └───────────┬────────────┘
                                    │
         ┌──────────────────────────┼──────────────────────────┐
         │ (notifica inscritos)     │                          │
         ▼                          ▼                          ▼
┌──────────────────┐      ┌──────────────────┐       ┌──────────────────┐
│ Módulo Comercial │      │   Deslocamentos  │       │ Agenda / Visitas │
└──────────────────┘      └──────────────────┘       └──────────────────┘
         │                          │                          │
         ▼                          ▼                          ▼
┌──────────────────┐      ┌──────────────────┐       ┌──────────────────┐
│    Financeiro    │      │  Auditoria 360°  │       │    Módulo IA     │
└──────────────────┘      └──────────────────┘       └──────────────────┘
```

---

## 2. Tipos de Eventos Oficiais

Os eventos de domínio oficiais estão declarados em `/src/core/events/EventTypes.ts`:

- `COMISSAO_CREATED`: Disparado ao cadastrar uma nova turma.
- `COMISSAO_UPDATED`: Disparado ao atualizar informações cadastrais de uma turma.
- `COMISSAO_PHASE_CHANGED`: Disparado ao transicionar a fase da jornada (ex: Prospecção ➔ Negociação ➔ Contrato Assinado).
- `CONTACT_REGISTERED`: Disparado ao registrar um atendimento ou contato com comissão.
- `CHECKLIST_UPDATED`: Disparado ao marcar ou desmarcar pendências do checklist operacional.
- `DOCUMENT_UPDATED`: Disparado ao atualizar status de minuta ou contrato.
- `DESLOCAMENTO_CREATED`: Disparado ao planejar uma viagem técnica ou visita.
- `DESLOCAMENTO_UPDATED`: Disparado ao alterar status ou custos de um deslocamento.
- `META_UPDATED`: Disparado ao recalcular metas individuais ou coletivas.
- `FINANCIAL_VALUES_VISIBILITY_CHANGED`: Disparado ao alternar visibilidade de valores monetários.
- `FACULDADE_CREATED` / `FACULDADE_UPDATED`: Disparado ao manipular dados das IES/Universidades.

---

## 3. Garantia de Retrocompatibilidade (v1.4.1)

A transição para a Arquitetura de Eventos foi projetada em **estágios graduais e seguros**:

1. **Camada Transparente:** A infraestrutura de eventos (`/src/core/events`) está pronta e 100% isolada.
2. **Zero Breaking Changes:** Nenhum componente React, hook existente ou fluxo do usuário foi alterado nesta versão.
3. **Migração Gradual (Futuro):** Os serviços de domínio existentes serão incrementados com chamadas `eventBus.publish()` sem alterar a assinatura de suas funções públicas.

---

## 4. Próximos Passos (Evolução Futura)

- **Fase 1 (Atual - v1.4.1):** Infraestrutura do `EventBus`, tipagens e documentação técnica criados.
- **Fase 2:** Conectar `TurmasWorkspaceService` e `Deslocamentos` para publicarem eventos quando ocorrerem mutações.
- **Fase 3:** Registrar Observers para reações automáticas (ex: recálculo de comissão, agendamento de lembretes e atualização de metas).
