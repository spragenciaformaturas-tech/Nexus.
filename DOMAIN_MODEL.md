# NEXUS v1.4.3 — Documento Oficial do Modelo de Domínio (Domain Model)

Este documento estabelece o **Modelo de Domínio Oficial da Plataforma NEXUS**, detalhando as entidades centrais, seus relacionamentos, ciclos de vida e invariantes de negócio. Ele serve como referência viva para todas as expansões funcionais e técnicas do sistema.

---

## 1. Visão Geral da Arquitetura de Domínio

A plataforma **NEXUS** é um sistema de gestão comercial, operacional e logística especializado no mercado de formaturas. O modelo de domínio é centrado na entidade **Turma (Comissão)**, em torno da qual orbitam todas as operações de prospecção, atendimento, documentação, gestão de bônus, logística de deslocamentos e auditoria.

```
                   ┌───────────────────────────┐
                   │    Faculdade (IES)        │
                   └─────────────┬─────────────┘
                                 │ 1
                                 │
                                 │ N
                   ┌─────────────┴─────────────┐
                   │   Turma (Comissao)        │ ◄───── Entidade Central
                   └─────────────┬─────────────┘
                                 │
         ┌───────────────────────┼───────────────────────┬───────────────────────┐
         │ 1                     │ 1                     │ 1                     │ 1
         │ N                     │ N                     │ N                     │ N
         ▼                       ▼                       ▼                       ▼
┌──────────────────┐   ┌──────────────────┐    ┌──────────────────┐    ┌──────────────────┐
│    Checklist     │   │    Documento     │    │ CommissionHistory│    │  TimelineEvent   │
│  (ChecklistItem) │   │ (Minutas/Contrat)│    │   (Histórico)    │    │   (Visão 360°)   │
└──────────────────┘   └──────────────────┘    └──────────────────┘    └──────────────────┘
         ▲                       ▲                       ▲                       ▲
         └───────────────────────┴───────────────────────┴───────────────────────┘
                                 │ (Eventos de Domínio)
                                 ▼
                       ┌──────────────────┐
                       │   EventBus /     │
                       │ AutomationEngine │
                       └─────────┬────────┘
                                 │
                                 ▼
                       ┌──────────────────┐
                       │  Deslocamento /  │
                       │    Logística     │
                       └──────────────────┘
```

---

## 2. Entidade Fundamental (BaseEntity)

Todas as entidades persistentes do sistema estendem o contrato **`BaseEntity`**, garantindo padronização em auditoria e ciclo de vida de dados.

### Campos do BaseEntity
- `id` (`string`): Identificador único universal (UUID v4).
- `createdAt` (`string`): Data e hora de criação no formato ISO 8601.
- `updatedAt` (`string`): Data e hora da última modificação no formato ISO 8601.
- `responsavel` (`string`): Identificador ou nome do usuário responsável pelo registro.
- `registroStatus` (`'ativo' | 'inativo' | 'excluido'`): Status de auditoria para exclusão lógica (soft delete).
- `observacao` (`string` [opcional]): Notas livres de auditoria.

---

## 3. Entidades Centrais do Domínio

### 3.1. Turma (`Comissao`) — Entidade Raiz (Aggregate Root)

Representa uma comissão ou turma de formatura negociada pela agência. É a entidade agregadora do sistema.

#### Atributos Principais:
- **Identificação:** `name` (Nome da Turma), `course` (Curso), `university` (Faculdade/IES), `cidade`, `state`.
- **Estágio Operacional:** `phase` (`prospeccao` | `negociacao` | `confirmado` | `contrato` | `perdido` | `arrecadacao` | `pre_evento`).
- **Métricas Financeiras & Metas:**
  - `projectValue` (`number`): Valor total estimado do contrato em R$.
  - `commissionPercent` (`number`): Percentual de comissão base do consultor.
  - `commissionStatus` (`'pendente' | 'em_andamento' | 'pago' | 'cancelado'`).
  - `studentCount` (`number`): Quantidade de formandos já aderidos.
  - `totalStudentsExpected` (`number`): Meta total de formandos da turma.
  - `membershipGoal` (`number`): Percentual alvo de adesão (ex: 70%).
  - `currentMembershipPercent` (`number`): Percentual atual atingido.
- **Rastreamento de Atendimento:**
  - `lastContactDate` (`string` YYYY-MM-DD): Data do último atendimento realizado.
  - `nextContactDate` (`string` YYYY-MM-DD): Data prevista para o próximo contato.
  - `contactFrequencyDays` (`number`): Periodicidade ideal de contato (em dias).
  - `statusAlert` (`'green' | 'yellow' | 'red'`): Indicador automático de inatividade/risco.
- **Transição & Pós-Assinatura (Handoff):**
  - `atendimentoResponsavel` (`string`): Consultor responsável pelo atendimento pós-contrato.
  - `financeiroResponsavel` (`string`): Analista responsável pela gestão financeira.
  - `signatureDate` (`string` YYYY-MM-DD): Data oficial da assinatura do contrato.
  - `handoffDate` (`string` YYYY-MM-DD): Data de transferência para a operação.
- **Sub-coleções Agregadas:**
  - `checklists`: Lista de `Checklist` (etapas e tarefas operacionais).
  - `documents`: Lista de `Documento` (minutas, contratos e anexos).
  - `commissionHistory`: Histórico cronológico de marcos (`CommissionHistoryEntry`).
  - `bonusRules`: Regras escalonadas de comissionamento bônus (`BonusRule[]`).

---

### 3.2. Faculdade (`Faculdade` / IES)

Representa a Instituição de Ensino Superior onde as turmas estão matriculadas.

#### Atributos Principais:
- `name` (`string`): Nome oficial ou fantasia da instituição (ex: "UFPR", "PUCPR").
- `city` (`string`), `state` (`string`).
- `campus` (`string` [opcional]): Campus ou unidade da faculdade.
- `academicCalendar` (`CalendarioEvento[]`): Calendário com vestibulares, formaturas e eventos da IES.

---

### 3.3. Período Justificativo (`PeriodoJustificativo`)

Registra janelas de bloqueio acadêmico na faculdade (ex: períodos de provas, recessos, férias) em que contatos com comissões de formatura sofrem justificativa ou suspensão de contagem de inatividade.

#### Atributos Principais:
- `universityId` (`string`): ID da faculdade vinculada.
- `startDate` (`string`), `endDate` (`string`).
- `reason` (`string`): Motivo da suspensão (ex: "Semana de Provas Finais").

---

### 3.4. Deslocamento (`Deslocamento`)

Representa o planejamento e registro logístico de viagens e visitas técnicas realizadas pelos consultores.

#### Atributos Principais:
- `comissaoId` (`string` [opcional]): Turma associada à visita.
- `consultor` (`string`): Nome do consultor comercial.
- `originCity` (`string`), `destinationCity` (`string`).
- `travelDate` (`string` YYYY-MM-DD).
- `status` (`'planejado' | 'em_andamento' | 'concluido' | 'cancelado'`).
- `estimatedKm` (`number`), `estimatedCost` (`number`).

---

### 3.5. Eventos de Domínio & Automação (`DomainEvent` & `AutomationRule`)

Infraestrutura desacoplada para comunicação interna entre módulos (conforme refatoração v1.4.1 e v1.4.2).

#### Atributos do DomainEvent:
- `id` (`string`): Identificador do evento.
- `type` (`DomainEventType`): Código oficial da ocorrência (ex: `COMISSAO_PHASE_CHANGED`).
- `timestamp` (`string` ISO 8601).
- `originModule` (`string`): Módulo emissor (ex: `'turmas_workspace'`).
- `payload` (`Record<string, any>`): Dados específicos da ocorrência.

---

## 4. Matriz de Ciclo de Vida da Turma (`Phase`)

O ciclo de vida de uma turma evolui através das seguintes fases de jornada:

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐     ┌──────────────┐
│ Prospecção  │ ──► │ Negociação  │ ──► │ Confirmado  │ ──► │ Contrato     │
└──────┬──────┘     └──────┬──────┘     └──────┬──────┘     │ (Assinado)   │
       │                   │                   │            └──────┬───────┘
       ▼                   ▼                   ▼                   │
┌─────────────────────────────────────────────────────┐            ▼
│                      Perdido                        │    ┌──────────────┐
└─────────────────────────────────────────────────────┘    │ Arrecadação  │
                                                           └──────┬───────┘
                                                                  │
                                                                  ▼
                                                           ┌──────────────┐
                                                           │ Pré-Evento   │
                                                           └──────────────┘
```

---

## 5. Invariantes de Negócio

1. **Unicidade de Identificadores:** Todas as entidades possuem um `id` imutável.
2. **Histórico de Alterações:** Mutações de fase (`phase`) devem registrar compulsoriamente um registro no `commissionHistory` da turma.
3. **Cálculo de Comissão:** O valor de comissão estimada é sempre calculado através da função pura `calculateCommission(projectValue, commissionPercent, currentMembershipPercent, bonusRules)`.
4. **Preservação de Dados (Auditoria):** Exclusões de turmas utilizam soft-delete ajustando `registroStatus = 'excluido'`, preservando histórico legal e financeiro.
5. **Desacoplamento via Eventos:** Nenhuma alteração de estado no Workspace de Turmas deve invocar diretamente telas de outros módulos; a comunicação entre módulos é mediada pelo `EventBus`.

---

## 6. Versionamento do Documento

- **Versão:** 1.4.3
- **Data:** 03 de Agosto de 2026
- **Status:** Oficial & Homologado
