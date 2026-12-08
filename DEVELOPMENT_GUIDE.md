# 🛠️ Guia de Desenvolvimento de Módulos NEXUS

Este documento é o **Guia de Desenvolvimento Oficial** para engenheiros e desenvolvedores trabalhando no ecossistema **NEXUS**. Ele estabelece os padrões arquiteturais, convenções de nomenclatura, fluxo de dados e o checklist de validação que deve ser rigorosamente seguido em todos os módulos da aplicação.

---

## 1. Padrão de Arquitetura

A arquitetura da NEXUS baseia-se em **Design Modular Orientado a Camadas (Layered Modular Architecture)**. Cada funcionalidade do sistema é empacotada em um módulo autônomo e isolado dentro de `/src/components/[NomeDoModulo]/`.

### Princípios Norteadores:

1. **Separação Rígida de Responsabilidades**: A interface do usuário (UI) não executa operações de armazenamento nem cálculos complexos de negócio.
2. **Abstração de Persistência**: Toda gravação e leitura de dados ocorre via Services, isolando o `localStorage` (e futuros bancos em nuvem como Firebase/PostgreSQL) da camada visual.
3. **Auditoria Unificada (`BaseEntity`)**: Todas as entidades mantêm metadados de criação, edição, versão e status operacional.
4. **Desacoplamento do `App.tsx`**: O arquivo `App.tsx` funciona estritamente como um roteador e provedor de contexto global.

---

## 2. Convenções de Nomenclatura

A consistência de nomenclatura é indispensável para manutenibilidade e escalabilidade.

| Elemento | Convenção | Exemplo |
| :--- | :--- | :--- |
| **Pasta do Módulo** | `PascalCase` | `/src/components/GestaoDeslocamentos/` |
| **Ponto de Entrada** | `index.tsx` | `/src/components/GestaoDeslocamentos/index.tsx` |
| **Custom Hook** | `use[NomeDoModulo].ts` | `useDeslocamentos.ts` |
| **Service Class / Module** | `[nomeDoModulo]Service.ts` | `deslocamentosService.ts` |
| **Tipos e Interfaces** | `types.ts` ou `types/index.ts` | `types.ts` |
| **Cálculos & Utilitários** | `[nomeModulo]Utils.ts` ou `[nomeModulo]Calcs.ts` | `deslocamentosCalcs.ts` |
| **Subcomponentes UI** | `PascalCase.tsx` | `ViagemModal.tsx`, `HistoricoFiltros.tsx` |

---

## 3. Estrutura Padrão de um Módulo

Abaixo está a estrutura anatômica padrão de todo módulo NEXUS:

```
src/components/[NomeDoModulo]/
│
├── components/                  # Subcomponentes específicos do módulo
│   ├── Modais/
│   ├── Tabelas/
│   └── Cards/
├── hooks/                      # Custom hooks para encapsulamento de estado
│   └── use[NomeDoModulo].ts
├── services/                    # Camada de I/O e persistência
│   └── [nomeDoModulo]Service.ts
├── types/                       # Interfaces TypeScript do módulo
│   └── types.ts
├── utils/                       # Funções puras de cálculo e filtros
│   └── [nomeModulo]Utils.ts
├── index.tsx                    # Componente principal / container visual
└── README.md                    # Documentação técnica do módulo
```

---

## 4. Fluxo de Dados Oficial

O fluxo de informação dentro de qualquer módulo NEXUS deve seguir a sequência unidirecional abaixo:

```
[ Usuário Interage com a UI ]
               │
               ▼
   1. Interface Visual (index.tsx / components/)
               │
               ▼ (Chama manipuladores expostos)
   2. Custom Hook (use[NomeDoModulo].ts)
               │
               ▼ (Invoca métodos estáticos/CRUD)
   3. Service ([nomeDoModulo]Service.ts)
               │
               ▼ (Acessa storage ou API)
   4. Persistência (LocalStorage / Firebase / Cloud SQL)
```

### Regras do Fluxo:
- **UI → Hook**: A UI se conecta exclusivamente com o Custom Hook via props e retornos de estado.
- **Hook → Service**: O Hook coordena a reatividade do React (`useState`) e chama as funções do Service para persistir alterações.
- **Service → Storage**: O Service executa o I/O, gera carimbos de data/hora, aplica auditoria via `entityUtils.ts` e salva no repositório.

---

## 5. Boas Práticas de Desenvolvimento

1. **Imutabilidade de Dados**: Nunca modifique objetos de estado diretamente. Retorne sempre novas instâncias usando spread operators ou utilitários imutáveis.
2. **Nenhuma Referência Direta a `localStorage` na UI**: É proibido utilizar `localStorage.getItem` ou `localStorage.setItem` em componentes de apresentação (`.tsx`).
3. **Frequência de Refatoração e Testes**: Execute `npm run lint` ou `compile_applet` a cada alteração de camada para assegurar a integridade do compilador TypeScript.
4. **Resiliência a Dados Antigos**: Use a função `normalizeEntityList()` nos Services para converter dados salvos antigos na estrutura atualizada com `BaseEntity`.
5. **Zero Modificações no Layout Visual**: Refatorações arquiteturais devem manter a experiência visual, estilos e fluxos operacionais 100% idênticos.

---

## 6. Checklist de Validação para Módulos

Antes de considerar um módulo concluído ou refatorado na NEXUS, o desenvolvedor deve marcar cada um dos itens a seguir:

```markdown
- [ ] 1. Estrutura de pastas criada (/components, /hooks, /services, /types, /utils, index.tsx, README.md)
- [ ] 2. Interfaces TypeScript estendem BaseEntity
- [ ] 3. Custom Hook (use[NomeDoModulo]) encapsula todo o estado reativo
- [ ] 4. Service ([nomeDoModulo]Service) isola a persistência de dados
- [ ] 5. Motores de cálculo e filtros isolados em utils
- [ ] 6. Zero chamadas a localStorage em arquivos de UI
- [ ] 7. App.tsx limpo sem lógica de estado do módulo
- [ ] 8. Nenhuma alteração visual ou regresso de layout
- [ ] 9. Regras de negócio intactas
- [ ] 10. Compilação TypeScript e Linter sem erros (lint_applet e compile_applet aprovados)
- [ ] 11. README.md do módulo devidamente preenchido
```

---

*Guia publicado em: Julho/2026 — Padrão Oficial NEXUS v1.2.1.*
