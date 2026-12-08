-- ==============================================================================
-- NEXUS v2.3.6 — BANCO INICIAL SUPABASE CLOUD BETA (POSTGRESQL DDL)
-- Este script provisiona as tabelas fundamentais de Usuários, RBAC e Auditoria
-- ==============================================================================

-- 1. EXTENSÕES POSTGRESQL NECESSÁRIAS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. TABELA DE USUÁRIOS (Substitui 'nexus_users_list_v2')
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(50),
  job_title VARCHAR(100),
  role VARCHAR(50) NOT NULL DEFAULT 'CONSULTOR_COMERCIAL' 
    CHECK (role IN ('ADMIN', 'DIRETOR', 'CONSULTOR_COMERCIAL', 'OPERACIONAL', 'FINANCEIRO')),
  avatar_url TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'active' 
    CHECK (status IN ('active', 'inactive', 'pending', 'blocked')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_login TIMESTAMPTZ
);

-- 3. TABELA DE LOGS DE AUDITORIA
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  user_email VARCHAR(255),
  action VARCHAR(100) NOT NULL,
  module VARCHAR(100) NOT NULL,
  details TEXT,
  ip_address VARCHAR(45),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. HABILITAÇÃO DE ROW LEVEL SECURITY (RLS)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- 5. POLÍTICAS RLS PARA TABELA DE USUÁRIOS ('users')
-- Leitura: Usuários logados podem ler lista de usuários da empresa
CREATE POLICY "Leitura de Usuarios" ON public.users
  FOR SELECT USING (true);

-- Edição: Apenas ADMIN pode atualizar dados cadastrais de outros usuários
CREATE POLICY "Gestao de Usuarios por ADMIN" ON public.users
  FOR ALL USING (
    auth.jwt() ->> 'role' = 'ADMIN' OR id = auth.uid()
  );

-- 6. POLÍTICAS RLS PARA AUDITORIA ('audit_logs')
-- Leitura: Apenas ADMIN e DIRETOR podem consultar logs globais de auditoria
CREATE POLICY "Leitura de Audit Logs por ADMIN e DIRETOR" ON public.audit_logs
  FOR SELECT USING (
    auth.jwt() ->> 'role' IN ('ADMIN', 'DIRETOR')
  );

-- Inserção: Qualquer usuário autenticado pode gerar log de auditoria de suas ações
CREATE POLICY "Criacao de Audit Log por Usuario" ON public.audit_logs
  FOR INSERT WITH CHECK (true);

-- 7. SEED DOS USUÁRIOS PILOTO BETA INICIAIS
INSERT INTO public.users (id, name, email, phone, job_title, role, avatar_url, status)
VALUES 
  (
    'a1b2c3d4-0000-4000-a000-000000000001',
    'Amanda Souza',
    'amanda.souza@nexus.com.br',
    '(11) 98765-4321',
    'Diretora de Operações & Admin',
    'ADMIN',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    'active'
  ),
  (
    'a1b2c3d4-0000-4000-a000-000000000002',
    'Carlos Eduardo',
    'comercial1@agenciaformaturas.com.br',
    '(11) 97654-3210',
    'Consultor Comercial Piloto',
    'CONSULTOR_COMERCIAL',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    'active'
  )
ON CONFLICT (email) DO UPDATE 
SET 
  role = EXCLUDED.role,
  job_title = EXCLUDED.job_title,
  updated_at = NOW();
