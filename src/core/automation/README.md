# NEXUS Automation Engine Module (v1.4.2)

Este diretório contém a infraestrutura e especificações do **Motor de Automações (Automation Engine)** da plataforma NEXUS.

---

## 1. Visão Geral e Arquitetura

O **Automation Engine** é a camada central responsável por orquestrar reações automáticas com base nos eventos de domínio publicados via `EventBus`.

```
[ Módulo de Origem ] 
       │
       ▼ (publica evento)
┌──────────────┐
│   EventBus   │
└──────┬───────┘
       │
       ▼ (notifica)
┌────────────────────────────────┐
│       AutomationEngine         │
│ ┌────────────────────────────┐ │
│ │  Avalia Condições (Rule)   │ │
│ └──────────────┬─────────────┘ │
│                ▼               │
│ ┌────────────────────────────┐ │
│ │  Executa Ações Programadas │ │
│ └────────────────────────────┘ │
└────────────────────────────────┘
```

---

## 2. Estrutura de Regras de Automação

Cada regra de automação (`AutomationRule`) possui o seguinte contrato:

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | `string` | Identificador único da regra. |
| `name` | `string` | Nome legível e descritivo da automação. |
| `description` | `string` | Objetivo comercial ou operacional. |
| `triggerEvent` | `string` | Tipo de evento do `EventBus` observado. |
| `condition` | `Function` | Expressão lógica para validação de execução. |
| `action` | `Function` | Executável assíncrono que realiza o trabalho da automação. |
| `active` | `boolean` | Flag de ativado/desativado. |

---

## 3. Capacidades Futuras Suportadas

A infraestrutura foi desenhada para suportar nativamente as seguintes categorias de automação:

1. **Lembretes Automáticos:** Alertas de acompanhamento de turmas inativas.
2. **Atualização de Indicadores:** Recálculo em tempo real de taxas de conversão e ticket médio.
3. **Geração Automática de Tarefas:** Criação de pendências pós-assinatura de contrato.
4. **Atualização de Agenda:** Agendamento automático de visitas técnicas e viagens de consultores.
5. **Disparos WhatsApp / E-mail:** Envio de e-mails de boas-vindas e mensagens para comissões.
6. **Notificações Internas:** Popups e banners no painel do consultor.
7. **Sincronização entre Módulos:** Ajuste de agendas e metas quando turmas mudam de fase.
8. **Agentes de IA:** Disparo de agentes inteligentes para análise preditiva e sugestões de negociação.

---

## 4. Integração com IA Preditiva (Preparação)

O `AutomationEngine` permite registrar regras acionadas por modelos de Inteligência Artificial. 

Por exemplo, um agente de IA pode atuar como um `AutomationRule` que analisa a probabilidade de fechamento de uma turma e insere insights diretamente no histórico da `Comissao` sem interferir na UI.

---

## 5. Boas Práticas de Desenvolvimento

- **Execução Assíncrona e Não-Bloqueante:** Toda ação (`action`) deve ser assíncrona para não paralisar o fluxo principal do usuário na UI.
- **Idempotência:** Ações automáticas devem verificar se a operação já foi executada para evitar duplicidade.
- **Isolamento de Erros:** Exceções ocorridas dentro de uma regra de automação são capturadas pelo motor e não afetam os outros módulos.
