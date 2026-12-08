# NEXUS v1.5 — Diagnóstico Técnico & Plano Arquitetural: Módulo Timeline da Turma

Este documento apresenta o **Diagnóstico Técnico e Plano Arquitetural Oficial** para o desenvolvimento da **Timeline da Turma** (Memória Operacional e Trilha de Auditoria 360°) na plataforma NEXUS.

---

## 1. Visão Geral e Posicionamento Arquitetural

A **Timeline da Turma** é concebida como a **camada transversal de memória operacional oficial da NEXUS**. Ela funciona de maneira **desacoplada e orientada a eventos**, registrando em ordem cronológica todos os marcos, atendimentos, transições de fase, documentos, viagens de consultores, tarefas e decisões tomadas desde a prospecção inicial até a entrega e encerramento do evento de formatura.

### Diretrizes Fundamentais:
1. **Consumidora Passiva de Eventos (Event Consumer / Observer):** A Timeline **NÃO** altera dados da turma. Ela apenas consome e registra eventos publicados via `EventBus` ou gerados pelo `AutomationEngine`.
2. **Independência e Desacoplamento:** Não possui dependência direta dos módulos Comercial, Workspace, Agenda, Deslocamentos ou Central de Tarefas.
3. **Auditoria & Imutabilidade:** Cada evento gravado na Timeline é imutável e preserva a rastreabilidade completa (`quem`, `quando`, `o que`, `módulo de origem`, `payload`).
4. **Pronta para IA:** Estruturada com metadados e vetorização básica para permitir que agentes de Inteligência Artificial analisem a história da turma e gerem resumos preditivos.

---

## 2. Pontos de Integração na Plataforma

A Timeline se conectará de forma transparente e não-invasiva aos seguintes módulos:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           FONTES DE EVENTOS DE DOMÍNIO                      │
├───────────────┬───────────────┬───────────────┬───────────────┬─────────────┤
│  Workspace    │   Comercial   │    Agenda     │ Deslocamentos │ Central de  │
│  das Turmas   │  & Prospecção │  & Reuniões   │  & Logística  │   Tarefas   │
└───────┬───────┴───────┬───────┴───────┬───────┴───────┬───────┴───────┬─────┘
        │               │               │               │               │
        └───────────────┴───────┬───────┴───────────────┴───────────────┘
                                │ (publicam eventos)
                                ▼
                    ┌───────────────────────┐
                    │   EventBus Central    │
                    └───────────┬───────────┘
                                │ (notifica)
                                ▼
                    ┌───────────────────────┐
                    │   Automation Engine   │
                    └───────────┬───────────┘
                                │ (gera registro cronológico)
                                ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                           TIMELINE DA TURMA (VISÃO 360°)                     │
│                 Memória Operacional & Trilha de Auditoria                    │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Mapeamento de Integrações:
- **Workspace das Turmas:** Registra alterações de fase, edição cadastral, preenchimento de checklists operacionais e handoff para o pós-venda.
- **Comercial & Prospecção:** Registra contatos diários, reajustes em percentuais de comissão e projeções de receita.
- **Agenda & Reuniões:** Registra agendamentos de reuniões com comissões de formatura e atas de assembleia.
- **Gestão de Deslocamentos:** Registra viagens técnicas de consultores, check-ins e aprovações de quilometragem/custos.
- **Central de Tarefas:** Registra conclusão de pendências operacionais e avisos de vencimento.
- **Automation Engine:** Registra alertas automáticos disparados por regras de inatividade ou tarefas geradas por agentes de IA.

---

## 3. Catálogo de Eventos Rastreados na Timeline

A Timeline será alimentada automaticamente a partir dos seguintes eventos de domínio (mapeados no `EventTypes.ts`):

| Evento de Domínio | Categoria | Criticidade | Descrição / Exemplo na Timeline |
|---|---|---|---|
| `COMISSAO_CREATED` | `cadastro` | `media` | "Turma cadastrada no sistema (Medicina UEM 2028)." |
| `COMISSAO_UPDATED` | `cadastro` | `baixa` | "Dados gerais da turma atualizados (Endereço / Contatos)." |
| `COMISSAO_PHASE_CHANGED` | `jornada` | `alta` | "Fase alterada de 'Negociação' para 'Contrato Assinado'." |
| `CONTACT_REGISTERED` | `atendimento`| `baixa` | "Contato realizado via WhatsApp com o Presidente da Comissão." |
| `REUNIAO_REALIZADA` | `atendimento`| `media` | "Reunião de alinhamento orçamentário realizada presencialmente." |
| `DOCUMENT_UPDATED` | `juridico` | `alta` | "Minuta de contrato gerada / assinada digitalmente." |
| `CHECKLIST_UPDATED` | `operacional` | `baixa` | "Item 'Aprovação de Layout do Convite' concluído." |
| `DESLOCAMENTO_CREATED` | `logistica` | `media` | "Viagem técnica agendada para Maringá/PR em 15/08." |
| `META_UPDATED` | `financeiro` | `media` | "Meta de adesão ajustada de 70% para 85%." |
| `CONTRATO_ASSINADO` | `juridico` | `critica` | "Contrato oficial assinado! Handoff iniciado." |
| `PRE_EVENTO_INICIADO` | `operacional` | `alta` | "Iniciada fase de produção gráfica e reservas de espaço." |
| `EVENTO_REALIZADO` | `operacional` | `critica` | "Baile de formatura realizado com sucesso." |
| `TURMA_ENCERRADA` | `financeiro` | `alta` | "Prestação de contas concluída e turma encerrada." |

---

## 4. Especificação da Entidade `TimelineEvent`

A entidade oficial `TimelineEvent` estende `BaseEntity` para garantir conformidade total de auditoria na plataforma NEXUS.

```typescript
export type EventCategory = 
  | 'cadastro'
  | 'jornada'
  | 'atendimento'
  | 'juridico'
  | 'operacional'
  | 'logistica'
  | 'financeiro'
  | 'automacao'
  | 'ia_insight';

export type EventCriticality = 'baixa' | 'media' | 'alta' | 'critica';

export interface TimelineEvent extends BaseEntity {
  id: string;                         // UUID v4 único do evento
  comissaoId: string;                 // ID da turma associada
  tipoEvento: string;                 // Tipo mapeado em DOMAIN_EVENT_TYPES
  titulo: string;                     // Título curto exibido no card
  descricao: string;                  // Detalhamento do evento
  origem: string;                     // Módulo de origem (ex: 'turmas_workspace', 'deslocamentos')
  usuario: string;                    // Nome ou ID do usuário responsável (ou 'Sistema / IA')
  dataHora: string;                   // Data/Hora de ocorrência em formato ISO 8601
  icone?: string;                     // Identificador de ícone Lucide para a UI
  categoria: EventCategory;           // Categoria funcional para filtragem
  criticidade: EventCriticality;      // Nível de relevância técnica ou comercial
  payload?: Record<string, any>;      // Carga útil de dados originais para auditoria
}
```

---

## 5. Fluxo Arquitetural End-to-End

O fluxo completo de captura, processamento e renderização da Timeline ocorre em 4 passos assíncronos:

```
[ Ação do Usuário / Sistema ]
              │
              ▼ (1. Disparo)
  Módulo de Origem chama EventBus.publish(domainEvent)
              │
              ▼ (2. Barramento)
  EventBus entrega o evento para o AutomationEngine & Observers
              │
              ▼ (3. Persistência de Auditoria)
  TimelineService transforma o evento em TimelineEvent e salva no repositório
              │
              ▼ (4. Reatividade na UI)
  Componentes da Timeline atualizam em tempo real via Hook useTimeline(comissaoId)
```

---

## 6. Estrutura de Arquivos Prevista do Módulo

Seguindo rigorosamente o Padrão Oficial da NEXUS, o futuro módulo será estruturado em:

```
src/components/Timeline/
│
├── components/
│   ├── TimelineContainer.tsx        # Container principal com linha do tempo e filtros
│   ├── TimelineCard.tsx             # Card de renderização individual por tipo/criticidade
│   ├── TimelineFilterBar.tsx        # Filtros por categoria, criticidade e busca
│   └── Modals/
│       └── TimelineEventDetailModal.tsx # Detalhamento completo do payload e auditoria
│
├── hooks/
│   └── useTimeline.ts              # Custom Hook para busca, filtragem e ordenação
│
├── services/
│   └── timelineService.ts           # Camada de I/O e persistência dos eventos de timeline
│
├── types/
│   └── timelineTypes.ts             # Interfaces, enums e contratos da Timeline
│
├── utils/
│   └── timelineFormatters.ts        # Formatadores de data, agrupamento por mês/ano e ícones
│
├── index.tsx                        # Entrypoint e export do componente Timeline
└── README.md                        # Documentação técnica do módulo
```

---

## 7. Evoluções Futuras e Preparação para IA

A arquitetura da Timeline foi desenhada para suportar os seguintes avanços:

1. **Filtros e Busca Textual:** Filtragem instantânea por tipo de evento, período, consultor responsável ou palavras-chave.
2. **Anexos e Documentos Vinculados:** Exibição direta de PDFs de minutas e fotos de visitas técnicas direto na linha do tempo.
3. **Comentários e Interações da Equipe:** Permissão para consultores e gestores comentarem diretamente em eventos específicos da timeline.
4. **Agente de IA (Resumo de História da Turma):**
   - A IA lerá todo o histórico da Timeline e gerará relatórios automáticos como: *"Esta turma passou 45 dias em negociação devido a 2 semanas de provas na UEM. Teve 3 visitas do consultor Carlos e assinou o contrato em 12/05 com adesão de 82%."*
5. **Geração Automática de Relatórios de Auditoria:** Exportação em PDF do dossiê completo da turma para compliance e diretoria.

---

## 8. Matriz de Compatibilidade e Restrições

- **Compatibilidade 100%:** O diagnóstico garante zero alteração no código atual (`App.tsx`, `Comercial`, `Workspace`, `Deslocamentos`).
- **Nenhuma alteração de código realizada nesta fase.**
- **Pronto para implementação na fase NEXUS v1.5.**
