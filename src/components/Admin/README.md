# Módulo de Administração da Plataforma — NEXUS v2.1

## Visão Geral
O módulo **Administração** (`src/components/Admin/`) é o núcleo centralizado de configurações globais, gestão de usuários, controle de permissões RBAC, parâmetros de negócio e integrações do ecossistema NEXUS.

---

## Estrutura Arquitetural Rígida (6 Camadas NEXUS)

```
src/components/Admin/
├── components/               # Subcomponentes das 9 abas de configuração
│   ├── AdminHeader.tsx
│   ├── CompanySettingsTab.tsx
│   ├── UsersManagementTab.tsx
│   ├── RbacPermissionsTab.tsx
│   ├── CommercialSettingsTab.tsx
│   ├── FinancialSettingsTab.tsx
│   ├── OperationalSettingsTab.tsx
│   ├── IntegrationsTab.tsx
│   ├── AuditLogsTab.tsx
│   └── BackupRestoreTab.tsx
├── hooks/
│   └── useAdmin.ts           # Hook de estado reativo e RBAC
├── services/
│   └── adminService.ts       # Camada de persistência, auditoria e backups
├── types/
│   └── adminTypes.ts         # Interfaces e DTOs de configuração
├── utils/
│   ├── adminCalculators.ts   # Cálculos operacionais e margens
│   ├── adminDefaults.ts      # Valores padrão de fábrica
│   └── adminValidators.ts    # Validadores de formulários e CNPJ/Email/JSON
├── index.tsx                 # Entrada principal e roteador das abas
└── README.md
```

---

## Funcionalidades das Abas

1. **Empresa**: Configuração da Razão Social, Nome Fantasia, CNPJ, Inscrição Estadual, Telefone, E-mail, Logo URL e Endereço Sede.
2. **Usuários**: Listagem completa de contas de usuários, criação de novos usuários, ativação/bloqueio, redefinição de perfil e monitoramento do último acesso.
3. **Perfis (RBAC)**: Matriz interativa de controle de acesso aos módulos do sistema para os perfis `ADMIN`, `DIRETOR`, `CONSULTOR_COMERCIAL`, `OPERACIONAL` e `FINANCEIRO`.
4. **Comercial**: Metas anuais e mensais de vendas, limites de comissão (mínima, máxima e padrão), parâmetros de alertas amarelho/vermelho por inatividade e regras de bônus.
5. **Financeiro**: Percentual de comissão padrão, moeda de exibição (BRL/USD/EUR), retenção fiscal (IRRF/ISS), Fundo de Garantia de Formatura e privacidade padrão.
6. **Operacional**: Frequência padrão de contatos e follow-ups, custo por Km percorrido, aviso prévio para pré-eventos e nome do checklist operacional padrão.
7. **Integrações**: Cards de status para WhatsApp, Google Calendar, Google Drive, Gmail, Firebase e API REST Gateway, além de endpoint para Webhook em tempo real.
8. **Auditoria**: Tabela imutável de logs de auditoria mostrando Usuário, Data, Hora, Ação, Módulo e alteração de valores.
9. **Backup & Restauração**: Exportação instantânea em JSON, validação de schema e importação/restauração de backups com preparação para backup em nuvem.

---

## Integração com EventBus
Toda modificação realizada no Módulo de Administração emite o evento `CONFIGURACAO_ATUALIZADA` no `EventBus` global. Todos os módulos da plataforma (Comercial, Workspace, Financeiro, Dashboard) sincronizam seus estados imediatamente.
