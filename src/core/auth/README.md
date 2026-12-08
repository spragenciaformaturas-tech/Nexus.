# NEXUS v2.0 — Módulo de Autenticação e Controle de Acesso (RBAC)

O módulo `src/core/auth/` implementa a infraestrutura central de autenticação, gestão de usuários e controle de permissões baseado em funções (Role-Based Access Control — RBAC) da plataforma NEXUS.

---

## 1. Arquitetura do Módulo (`src/core/auth/`)

```
src/core/auth/
├── AuthContext.tsx       # Contexto React de Autenticação
├── AuthProvider.tsx      # Provider container com sessão local e modal global
├── authService.ts        # Serviço de persistência, tokens JWT e usuários mock
├── permissions.ts        # Matriz de funções puras de validação de permissões RBAC
├── useAuth.ts            # Hook customizado para consumo da autenticação
├── types.ts              # Interfaces User, UserRole, UserStatus e DTOs
├── index.ts              # Exportações consolidadas
├── components/
│   └── LoginModal.tsx    # Modal interativo para login e alternância de perfis RBAC
└── README.md             # Documentação técnica oficial
```

---

## 2. Perfis de Acesso (RBAC)

A plataforma define 5 perfis de acesso:

1. **`ADMIN` (Administrador):** Acesso irrestrito a todas as rotas, exclusões, gestão de usuários e configurações globais.
2. **`CONSULTOR_COMERCIAL`:** Gestão de turmas, contatos, reuniões, visitas e pipeline de vendas.
3. **`OPERACIONAL`:** Acompanhamento de logística, deslocamentos, cronogramas, minutas e checklists.
4. **`FINANCEIRO`:** Acesso a valores contratuais, repasses, comissões, faturamento e conciliações.
5. **`DIRETOR`:** Visão executiva de Business Intelligence (BI), relatórios consolidados e auditoria.

---

## 3. Funções Puras de Validação (`permissions.ts`)

Para verificar permissões em qualquer componente:

```typescript
import { useAuth } from '@/core/auth';
import { canEditFinancial, canManageUsers } from '@/core/auth/permissions';

const { user } = useAuth();

if (canEditFinancial(user)) {
  // Exibir controles financeiros
}

if (canManageUsers(user)) {
  // Exibir painel de gestão de usuários
}
```

---

## 4. Rastreabilidade & Auditoria

O serviço `authService` disponibiliza o helper `getAuditMeta()` para registrar metadados de auditoria em inserções e atualizações:

```typescript
import { authService } from '@/core/auth';

const audit = authService.getAuditMeta();

const novaInteracao = {
  id: '123',
  descricao: 'Contato realizado',
  createdBy: audit.createdBy,
  updatedBy: audit.updatedBy,
  updatedAt: audit.updatedAt
};
```

---

## 5. Compatibilidade e Migração Cloud

- **Modo Atual:** Persistência em `localStorage` com sessão de fallback **Guest Admin**.
- **Pronto para Cloud:** Estrutura baseada em DTOs e tokens JWT, pronta para substituição do serviço `authService` por Firebase Auth, Supabase Auth ou backend Express com Cloud SQL sem alterar nenhum componente da UI.
