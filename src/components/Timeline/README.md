# NEXUS Timeline da Turma (v1.6.1)

O módulo **Timeline da Turma** é a camada de **Memória Operacional Oficial e Trilha de Auditoria 360°** da plataforma NEXUS.

---

## 1. Visão Geral da Arquitetura

A Timeline opera como uma **consumidora passiva reativa de eventos (Observer)**:
- Não altera dados das turmas.
- Escuta todos os eventos de domínio publicados via `EventBus`.
- Transforma os eventos em registros auditáveis e imutáveis da classe `TimelineEvent` (que estende `BaseEntity`).
- Permite consulta cronológica agrupada por Mês/Ano com filtros de categoria, criticidade e busca textual.

```
[ Ação / Módulo ] ────► [ EventBus ] ────► [ TimelineService ] ────► [ LocalStorage / Repository ]
                                                                             │
                                                                             ▼
                                                                     [ useTimeline Hook ]
                                                                             │
                                                                             ▼
                                                                    [ TimelineContainer UI ]
```

---

## 2. Estrutura do Módulo

```
src/components/Timeline/
├── components/
│   ├── TimelineCard.tsx               # Componente de exibição de cada evento
│   ├── TimelineFilterBar.tsx          # Barra de filtros (busca, categoria, criticidade)
│   ├── TimelineContainer.tsx          # Container principal reativo com linha do tempo
│   └── Modals/
│       └── TimelineEventDetailModal.tsx # Modal de inspeção e auditoria do payload JSON
├── hooks/
│   └── useTimeline.ts                 # Hook customizado para consulta e reatividade
├── services/
│   └── timelineService.ts             # Serviço de persistência e subscrição ao EventBus
├── types/
│   └── timelineTypes.ts               # Contratos e tipos (TimelineEvent, EventCategory, etc.)
├── utils/
│   └── timelineFormatters.ts          # Formatadores de data, badges e tradução de eventos
├── index.tsx                          # Exportações oficiais do módulo
└── README.md                          # Esta documentação
```

---

## 3. Exemplo de Uso

### Uso do Componente Reativo UI
```tsx
import Timeline from '@/components/Timeline';

export function MinhaPaginaTurma() {
  return (
    <Timeline 
      comissaoId="com_med_uem_2028" 
      title="Histórico Completo da Turma"
    />
  );
}
```

### Uso do Hook `useTimeline`
```tsx
import { useTimeline } from '@/components/Timeline';

export function PainelCustomizado() {
  const { filteredEvents, summary, addTimelineEvent } = useTimeline('com_med_uem_2028');

  return (
    <div>
      <p>Total de Registros: {summary.totalEvents}</p>
      <p>Críticos: {summary.criticalEventsCount}</p>
    </div>
  );
}
```

---

## 4. Integração com EventBus e Automation Engine

Quando qualquer módulo da NEXUS publica um evento no `EventBus`:
```typescript
import { eventBus } from '@/core/events/EventBus';
import { DOMAIN_EVENT_TYPES } from '@/core/events/EventTypes';

eventBus.publish({
  id: 'evt_123',
  type: DOMAIN_EVENT_TYPES.COMISSAO_PHASE_CHANGED,
  timestamp: new Date().toISOString(),
  originModule: 'turmas_workspace',
  payload: {
    comissaoId: 'com_med_uem_2028',
    oldPhase: 'negociacao',
    newPhase: 'contrato'
  }
});
```

O `TimelineService` captura o evento automaticamente, extrai a categoria e a criticidade, cria um registro `TimelineEvent` estendendo `BaseEntity` e atualiza a interface reativamente.

---

## 5. Preparação para Central 360° e IA

A Timeline está pronta para ser consumida como uma aba oficial na **Central 360° (NEXUS v1.6)** e para alimentar agentes de Inteligência Artificial com relatórios e resumos executivos do histórico da turma.
