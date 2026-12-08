# NEXUS Core Events Module (v1.4.1)

Este diretório contém a infraestrutura para a **Camada de Eventos de Domínio** da plataforma NEXUS.

---

## 1. Objetivo

A camada de eventos permite a comunicação **desacoplada e assíncrona** entre módulos da NEXUS (Comercial, Workspace de Turmas, Deslocamentos, Financeiro, Agenda e Inteligência Artificial). 

Ao utilizar o `EventBus`, um módulo pode emitir o registro de uma alteração no sistema sem precisar conhecer os outros módulos que reagirão a essa mudança.

---

## 2. Estrutura do Módulo

- **`DomainEvent.ts`**: Contrato genérico e padronizado para a estrutura de um evento (`id`, `type`, `timestamp`, `originModule`, `payload`).
- **`EventTypes.ts`**: Catálogo constante dos tipos oficiais de eventos suportados pelo domínio.
- **`EventBus.ts`**: Barramento Pub/Sub em TypeScript puro para subscrição (`subscribe`), publicação (`publish`) e cancelamento (`unsubscribe`).

---

## 3. Como Usar (Futuro)

### Publicando um Evento
```typescript
import { eventBus } from './EventBus';
import { DOMAIN_EVENT_TYPES } from './EventTypes';

eventBus.publish({
  id: 'evt_123456',
  type: DOMAIN_EVENT_TYPES.COMISSAO_PHASE_CHANGED,
  timestamp: new Date().toISOString(),
  originModule: 'turmas_workspace',
  payload: {
    comissaoId: 'com_123',
    oldPhase: 'negociacao',
    newPhase: 'contrato'
  }
});
```

### Escutando um Evento
```typescript
import { eventBus } from './EventBus';
import { DOMAIN_EVENT_TYPES } from './EventTypes';

const unsubscribe = eventBus.subscribe(
  DOMAIN_EVENT_TYPES.COMISSAO_PHASE_CHANGED,
  (event) => {
    console.log(`Turma ${event.payload.comissaoId} mudou para fase ${event.payload.newPhase}`);
  }
);

// Quando não for mais necessário:
unsubscribe();
```

---

## 4. Diretrizes de Uso

### Quando Usar Eventos de Domínio
1. **Comunicação Cross-Module**: Quando uma ação em um módulo precisa refletir em outro módulo de forma assíncrona (ex: assinar contrato de turma reajusta metas ou cria deslocamento).
2. **Histórico e Auditoria**: Registro de logs de auditoria e linha do tempo (Timeline 360°).
3. **Automações de IA e Notificações**: Disparo de alertas, sugestões preditivas ou atualizações em tempo real.

### Quando NÃO Usar Eventos de Domínio
1. **Fluxo Local do Componente React**: Não use `EventBus` para gerenciar estados locais da UI (ex: abrir/fechar modal, alternar aba).
2. **Comunicação Direta Pai-Filho em React**: Utilize `props` ou React Context standard para hierarquias diretas.
3. **Cálculos Síncronos em Linha**: Funções puras de cálculo (`utils/`) devem ser invocadas diretamente, sem depender de Pub/Sub.
