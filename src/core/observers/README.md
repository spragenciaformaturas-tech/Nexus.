# NEXUS Core Observers Module (v1.4.1)

Este diretório reservado abrigará os **Observadores de Domínio (Domain Observers / Event Consumers)** da plataforma NEXUS.

---

## 1. Objetivo

Enquanto o `EventBus` retransmite eventos, os **Observers** são módulos especializados que reagem a tipos de eventos específicos para executar efeitos colaterais de negócio (side-effects), tais como:
- Atualização e recalculo automático de metas comerciais.
- Agendamento automático de deslocamentos e logística quando turmas entram em negociação ou fecham contratos.
- Disparo de notificações de inatividade ou alertas de alerta operacional.
- Sincronização de relatórios e relatórios de inteligência artificial.

---

## 2. Padrão de Implementação Futura

Cada Observer deve ser uma classe ou função simples inscrita no `EventBus` durante a inicialização do módulo correspondente:

```typescript
import { eventBus } from '../events/EventBus';
import { DOMAIN_EVENT_TYPES } from '../events/EventTypes';

export function registerDeslocamentoObservers() {
  eventBus.subscribe(DOMAIN_EVENT_TYPES.COMISSAO_PHASE_CHANGED, (event) => {
    if (event.payload.newPhase === 'negociacao') {
      // Sugerir ou criar proposta de deslocamento para visita técnica
    }
  });
}
```

---

## 3. Benefícios Arquiteturais

1. **Desacoplamento Total**: O Módulo de Turmas não sabe que o Módulo de Deslocamentos ou o Módulo Financeiro existem.
2. **Facilidade de Testes**: Cada observer pode ser testado isoladamente simulando disparos de eventos.
3. **Escalabilidade**: Novos módulos (ex: IA Preditiva, CRM externo) podem ser integrados apenas adicionando novos Observers sem alterar o código legado.
