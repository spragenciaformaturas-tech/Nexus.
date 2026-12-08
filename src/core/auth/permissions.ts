import { User, UserRole } from './types';

/**
 * Matriz de permissões puras para o sistema RBAC da NEXUS v2.0
 */

export function canAccessDashboard(user: User | null): boolean {
  if (!user) return false;
  return true; // Todos os perfis autenticados acessam o Painel Executivo
}

export function canViewFinancial(user: User | null): boolean {
  if (!user) return false;
  return ['ADMIN', 'FINANCEIRO', 'DIRETOR'].includes(user.role);
}

export function canEditFinancial(user: User | null): boolean {
  if (!user) return false;
  return ['ADMIN', 'FINANCEIRO'].includes(user.role);
}

export function canEditComissao(user: User | null): boolean {
  if (!user) return false;
  return ['ADMIN', 'CONSULTOR_COMERCIAL', 'OPERACIONAL', 'DIRETOR'].includes(user.role);
}

export function canDeleteComissao(user: User | null): boolean {
  if (!user) return false;
  return user.role === 'ADMIN';
}

export function canManageUsers(user: User | null): boolean {
  if (!user) return false;
  return user.role === 'ADMIN';
}

export function canManageSettings(user: User | null): boolean {
  if (!user) return false;
  return user.role === 'ADMIN';
}

export function canEditChecklists(user: User | null): boolean {
  if (!user) return false;
  return ['ADMIN', 'CONSULTOR_COMERCIAL', 'OPERACIONAL', 'DIRETOR'].includes(user.role);
}

export function canAccessModule(user: User | null, tab: string): boolean {
  if (!user) return true; // Fallback permissivo durante transições
  if (user.role === 'ADMIN' || user.role === 'DIRETOR') return true;

  const role: UserRole = user.role;

  switch (tab) {
    case 'comercial':
      return role === 'CONSULTOR_COMERCIAL' || role === 'FINANCEIRO';
    case 'financeiro':
    case 'relatorios':
      return role === 'FINANCEIRO';
    case 'configuracoes':
    case 'admin':
    case 'usuarios':
      return false; // Usuários e Configurações apenas para ADMIN
    case 'workspace':
    case 'timeline':
    case 'deslocamentos':
    case 'central360':
    case 'dashboard':
    default:
      return true;
  }
}

export function getRoleBadgeInfo(role: UserRole): { label: string; colorClass: string; description: string } {
  switch (role) {
    case 'ADMIN':
      return {
        label: 'Administrador',
        colorClass: 'bg-amber-400/10 text-amber-400 border-amber-400/30',
        description: 'Acesso total a todas as funções e configurações globais'
      };
    case 'CONSULTOR_COMERCIAL':
      return {
        label: 'Consultor Comercial',
        colorClass: 'bg-emerald-400/10 text-emerald-400 border-emerald-400/30',
        description: 'Gestão de turmas, contatos, reuniões e pipeline de vendas'
      };
    case 'OPERACIONAL':
      return {
        label: 'Operacional',
        colorClass: 'bg-blue-400/10 text-blue-400 border-blue-400/30',
        description: 'Gestão logística, deslocamentos, cronogramas e checklists'
      };
    case 'FINANCEIRO':
      return {
        label: 'Financeiro',
        colorClass: 'bg-purple-400/10 text-purple-400 border-purple-400/30',
        description: 'Controle de receitas, repasses, comissões e fluxo financeiro'
      };
    case 'DIRETOR':
      return {
        label: 'Diretor',
        colorClass: 'bg-cyan-400/10 text-cyan-400 border-cyan-400/30',
        description: 'Visão executiva completa de BI, relatórios e auditoria'
      };
    default:
      return {
        label: 'Usuário',
        colorClass: 'bg-neutral-400/10 text-neutral-400 border-neutral-400/30',
        description: 'Acesso padrão à plataforma'
      };
  }
}
