# NEXUS Automation Rules Directory (v1.4.2)

Este diretório é destinado ao armazenamento modular das **Regras Oficiais de Automação** do sistema NEXUS.

---

## Convenção de Organização Futura

As regras devem ser agrupadas por domínio funcional ou módulo:

```
src/core/automation/rules/
├── turmas/
│   ├── lembreteInatividadeRule.ts
│   └── handoffAutomaticoRule.ts
├── deslocamentos/
│   └── sugestaoViagemRule.ts
├── financeiro/
│   └── recalculoBonusRule.ts
└── README.md
```

---

## Padrão de Exportação de Regras

Cada arquivo de regra deve exportar um objeto compatível com `AutomationRule`:

```typescript
import { AutomationRule } from '../AutomationRule';
import { DOMAIN_EVENT_TYPES } from '../../events/EventTypes';

export const lembreteInatividadeRule: AutomationRule = {
  id: 'rule_lembrete_inatividade',
  name: 'Lembrete de Inatividade de Turma',
  description: 'Gera notificação quando uma turma fica mais de 7 dias sem contato.',
  triggerEvent: DOMAIN_EVENT_TYPES.CONTACT_REGISTERED,
  active: true,
  condition: async (event) => {
    // Avalia condição
    return true;
  },
  action: async (event, context) => {
    // Executa ação
    return {
      success: true,
      ruleId: 'rule_lembrete_inatividade',
      eventId: event.id,
      executedAt: new Date().toISOString(),
      actionType: 'LEMBRETE_AUTOMATICO'
    };
  }
};
```
