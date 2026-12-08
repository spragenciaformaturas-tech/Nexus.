# ☁️ Arquitetura Cloud NEXUS (Supabase + Vercel) — Versão 2.3.5

Este documento define a arquitetura técnica completa para a migração do ecossistema **NEXUS** da infraestrutura atual (Single-User com `localStorage`) para um ambiente **Cloud Multiusuário Realtime (Supabase + Vercel)**.

---

## 1. Visão Geral da Infraestrutura Cloud

A arquitetura de produção do NEXUS Cloud é composta por duas camadas principais gerenciadas em ambiente Serverless/Edge:

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           CAMADA FRONTEND                               │
│  Vercel Edge Network (React 18 + Vite + TypeScript + Tailwind CSS)     │
│  - Hospedagem Global SPA / CDN                                         │
│  - CI/CD Automático via Repositório Git                                 │
│  - SSL Nativo & Headers de Segurança HTTP                               │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │
                     Supabase JS Client / HTTPS REST & WSS
                                     │
┌────────────────────────────────────▼────────────────────────────────────┐
│                        CAMADA BACKEND & DATA                            │
│  Supabase Cloud Platform (PostgreSQL 15+)                               │
│  ┌────────────────────────┐  ┌────────────────────────┐                 │
│  │ Supabase Auth          │  │ PostgreSQL 15 Database │                 │
│  │ - JWT Auth & Sessions  │  │ - Schemas Relacionais  │                 │
│  │ - Managed Users        │  │ - RLS (Row Level Sec) │                 │
│  └────────────────────────┘  └────────────────────────┘                 │
│  ┌────────────────────────┐  ┌────────────────────────┐                 │
│  │ Supabase Realtime      │  │ Supabase Storage       │                 │
│  │ - Multi-user Sockets   │  │ - Comprovantes / Notas │                 │
│  │ - Pub/Sub EventBus     │  │ - Dossiês & Documentos │                 │
│  └────────────────────────┘  └────────────────────────┘                 │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Responsabilidade das Camadas

### 2.1 Camada Frontend (Vercel)
- **Hospedagem & Delivery**: Distribuição global do build estático SPA (React 18 + Vite) com suporte a HTTP/2 e HTTP/3.
- **Roteamento & Estado Local**: Execução client-side dos módulos (Comercial, Turmas, Deslocamentos, Dashboard Executivo, Central 360°, Timeline, Admin).
- **Abstração de Services**: Manutenção dos contratos dos `Services` existentes (`DeslocamentosService`, `ComercialService`, `authService`, `AdminService`). A comunicação com o Supabase é encapsulada dentro das classes de Service, mantendo a camada de UI totalmente desacoplada da infraestrutura de banco.

### 2.2 Camada Backend (Supabase)
- **PostgreSQL 15+ Engine**: Banco de dados relacional com suporte a tipos nativos (UUID, JSONB, Timestamps com fuso horário).
- **Row Level Security (RLS)**: Regras de segurança executadas diretamente pelo motor do banco para garantir isolamento multiusuário rigoroso.
- **Supabase Auth**: Gerenciamento de identidade, emissão e validação de tokens JWT (`Bearer Token`), refresh automático e hash bcrypt de senhas.
- **Supabase Realtime**: Notificações bi-direcionais via WebSockets para sincronização instantânea de tarefas, agendas e viagens entre múltiplos consultores.
- **Supabase Storage**: Armazenamento seguro de imagens de recibos de combustível, notas fiscais e dossiês exportados em PDF com buckets protegidos por RLS.

---

## 3. Modelo Multiusuário & Perfis Piloto Beta

A arquitetura Cloud transiciona o NEXUS do modelo local para o modelo colaborativo com privilégios baseados em perfil (RBAC) e propriedade de registro.

### 3.1 Definição dos Perfis Piloto Beta

```
                     ┌──────────────────────────┐
                     │     NEXUS SUPABASE AUTH  │
                     └─────────────┬────────────┘
                                   │
              ┌────────────────────┴────────────────────┐
              ▼                                         ▼
   ┌──────────────────────┐                  ┌──────────────────────┐
   │    Perfil: ADMIN     │                  │ Perfil: CONSULTOR    │
   │    Amanda            │                  │ Comercial Piloto     │
   ├──────────────────────┤                  ├──────────────────────┤
   │ • Acesso Total       │                  │ • Acesso Restrito    │
   │ • Relatórios Globais │                  │ • Suas Turmas        │
   │ • Financeiro Total   │                  │ • Suas Negociações   │
   │ • Gestão Usuários    │                  │ • Seus Deslocamentos │
   │ • Logs de Auditoria  │                  │ • Sem Acesso Admin   │
   └──────────────────────┘                  └──────────────────────┘
```

#### 1. Usuária Piloto Admin — Amanda (`spr.agenciaformaturas@gmail.com`)
- **Role**: `ADMIN`
- **Permissões RLS**: Leitura e escrita irrestrita em 100% das tabelas.
- **Capacidades**:
  - Visualização de todas as turmas, negociações comerciais e relatórios globais.
  - Acesso ao módulo de Administração, gestão de usuários e atribuição de perfis RBAC.
  - Aprovação de reembolsos e auditoria de viagens de deslocamento de todos os consultores.
  - Acesso às métricas financeiras completas e exportações de Dossiê Executivo.

#### 2. Usuário Piloto Comercial — Comercial 1 (`comercial1@agenciaformaturas.com.br`)
- **Role**: `CONSULTOR_COMERCIAL`
- **Permissões RLS**: Leitura e escrita restrita aos registros onde `consultor_id = auth.uid()` ou `created_by = auth.uid()`.
- **Capacidades**:
  - Acesso exclusivo às suas turmas atribuídas e negociações do funil comercial.
  - Gestão de seus próprios contatos, agenda de reuniões e tarefas.
  - Registro e acompanhamento de seus próprios deslocamentos e comprovantes.
- **Restrições RLS**:
  - Bloqueio de acesso às telas e APIs de Administração (`/admin`).
  - Bloqueio de acesso a relatórios financeiros globais e margens de outros consultores.
  - Bloqueio de alteração de configurações de empresas ou taxas globais do sistema.

---

## 4. Estratégia RBAC em Nuvem (Supabase RLS & Auth)

O modelo RBAC v2.0 do NEXUS (`/src/core/auth/`) é mapeado diretamente para tabelas relacionais do PostgreSQL integradas à função `auth.uid()` do Supabase.

### 4.1 Matriz de Roles Oficiais PostgreSQL
1. `ADMIN`: Administrador geral da plataforma.
2. `DIRETOR`: Membro da diretoria com visão analítica e financeira completa.
3. `CONSULTOR_COMERCIAL`: Consultor de campo com acesso isolado à sua carteira.
4. `OPERACIONAL`: Coordenador de eventos e logísticas.
5. `FINANCEIRO`: Analista financeiro focado em reembolso, auditoria de gastos e Dossiês.

### 4.2 Exemplo de Políticas Row Level Security (RLS) PostgreSQL

```sql
-- Habilita RLS na tabela de viagens
ALTER TABLE public.viagens ENABLE ROW LEVEL SECURITY;

-- Política de Leitura: ADMIN e DIRETOR lêem tudo; CONSULTOR lê apenas seus deslocamentos
CREATE POLICY "Leitura de Viagens por Perfil" ON public.viagens
FOR SELECT USING (
  auth.jwt() ->> 'role' IN ('ADMIN', 'DIRETOR', 'FINANCEIRO')
  OR consultor_id = auth.uid()
);

-- Política de Inserção: Usuário insere vinculando a si mesmo
CREATE POLICY "Insercao de Viagens por Consultor" ON public.viagens
FOR INSERT WITH CHECK (
  auth.uid() = consultor_id
);

-- Política de Edição: ADMIN edita tudo; CONSULTOR edita apenas viagens pendentes próprias
CREATE POLICY "Edicao de Viagens" ON public.viagens
FOR UPDATE USING (
  auth.jwt() ->> 'role' = 'ADMIN'
  OR (consultor_id = auth.uid() AND status = 'pendente')
);
```

---

## 5. Schema Relacional Inicial (PostgreSQL DDL)

### 5.1 Tabela de Usuários (`public.users`)
```sql
CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nome VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  telefone VARCHAR(50),
  cargo VARCHAR(100),
  role VARCHAR(50) NOT NULL DEFAULT 'CONSULTOR_COMERCIAL',
  status VARCHAR(20) NOT NULL DEFAULT 'ativo',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_login TIMESTAMPTZ
);
```

### 5.2 Tabela de Turmas / Workspace (`public.turmas`)
```sql
CREATE TABLE public.turmas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(50) UNIQUE,
  name VARCHAR(255) NOT NULL,
  course_name VARCHAR(255),
  institution VARCHAR(255),
  city VARCHAR(100),
  state VARCHAR(10),
  graduation_year INTEGER,
  graduation_semester INTEGER,
  consultor_id UUID REFERENCES public.users(id),
  status VARCHAR(50) DEFAULT 'ativa',
  health_score INTEGER DEFAULT 100,
  created_by UUID REFERENCES public.users(id),
  updated_by UUID REFERENCES public.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

### 5.3 Tabela de Funil Comercial (`public.negociacoes`)
```sql
CREATE TABLE public.negociacoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  turma_id UUID REFERENCES public.turmas(id) ON DELETE SET NULL,
  comissao_name VARCHAR(255) NOT NULL,
  etapa VARCHAR(50) NOT NULL DEFAULT 'prospeccao',
  valor_estimado NUMERIC(12, 2) DEFAULT 0.00,
  probabilidade INTEGER DEFAULT 50,
  consultor_id UUID REFERENCES public.users(id),
  data_previsao_fechamento DATE,
  observacoes TEXT,
  created_by UUID REFERENCES public.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

### 5.4 Tabela de Deslocamentos (`public.viagens`)
```sql
CREATE TABLE public.viagens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  consultor_id UUID REFERENCES public.users(id) NOT NULL,
  data DATE NOT NULL,
  cidade VARCHAR(100) NOT NULL,
  estado VARCHAR(10) DEFAULT 'PR',
  instituicao VARCHAR(255),
  motivo VARCHAR(255) NOT NULL,
  distancia_km_ida NUMERIC(8, 2) NOT NULL DEFAULT 0.00,
  distancia_km_total NUMERIC(8, 2) NOT NULL DEFAULT 0.00,
  gasto_combustivel NUMERIC(10, 2) DEFAULT 0.00,
  gasto_alimentacao NUMERIC(10, 2) DEFAULT 0.00,
  gasto_pedagio NUMERIC(10, 2) DEFAULT 0.00,
  gasto_hospedagem NUMERIC(10, 2) DEFAULT 0.00,
  gasto_outros NUMERIC(10, 2) DEFAULT 0.00,
  gasto_total_bolso NUMERIC(10, 2) DEFAULT 0.00,
  valor_reembolsado NUMERIC(10, 2) DEFAULT 0.00,
  status VARCHAR(50) DEFAULT 'concluido',
  observacoes TEXT,
  created_by UUID REFERENCES public.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

### 5.5 Tabela de Logs de Auditoria (`public.audit_logs`)
```sql
CREATE TABLE public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id),
  user_email VARCHAR(255),
  action VARCHAR(100) NOT NULL,
  module VARCHAR(100) NOT NULL,
  details TEXT,
  ip_address VARCHAR(45),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

---

## 6. Sincronização e Comunicação em Tempo Real

1. **Pub/Sub desacoplado**: O `EventBus` existente em memória (`/src/core/events/EventBus.ts`) continuará sendo a interface interna de eventos no frontend.
2. **Bridge Supabase Realtime**: Um listener no Service traduz eventos do Supabase Realtime WebSockets (`postgres_changes`) diretamente em emissões do `EventBus` local, atualizando os React Hooks (`useDeslocamentos`, `useComercial`, `useExecutiveDashboard`) sem re-renderizações desnecessárias.

---

*Documento mantido pela Equipe de Arquitetura de Software NEXUS — Agosto/2026.*
