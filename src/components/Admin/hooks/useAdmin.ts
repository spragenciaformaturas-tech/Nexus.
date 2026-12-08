import { useState, useEffect, useCallback } from 'react';
import { 
  SystemSettings, 
  CompanySettings, 
  CommercialSettings, 
  FinancialSettings, 
  OperationalSettings, 
  IntegrationSettings, 
  AuditLogEntry 
} from '../types/adminTypes';
import { AdminService } from '../services/adminService';
import { useAuth } from '../../../core/auth';
import { authService, PREDEFINED_USERS } from '../../../core/auth/authService';
import { User, UserRole } from '../../../core/auth/types';
import { eventBus } from '../../../core/events/EventBus';
import { DOMAIN_EVENT_TYPES } from '../../../core/events/EventTypes';
import { CLOUD_HYDRATED_EVENT } from '../../../core/supabase/nexusCloudSync';

export type AdminTab = 
  | 'beta'
  | 'empresa' 
  | 'usuarios' 
  | 'perfis' 
  | 'comercial' 
  | 'financeiro' 
  | 'operacional' 
  | 'integracoes' 
  | 'auditoria' 
  | 'backup';

export function useAdmin() {
  const { user, isLoginModalOpen, openLoginModal } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('beta');
  const [settings, setSettings] = useState<SystemSettings>(() => AdminService.getSettings());
  const [users, setUsers] = useState<User[]>(() => authService.getUsers());
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() => AdminService.getAuditLogs());
  
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  // RBAC guard: Apenas perfil ADMIN possui permissão completa no módulo de Administração
  const isAdminUser = user?.role === 'ADMIN';

  const showToast = useCallback((type: 'success' | 'error' | 'info', text: string) => {
    setToastMessage({ type, text });
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  }, []);

  // Recarrega as configurações locais
  const reloadSettings = useCallback(() => {
    setSettings(AdminService.getSettings());
    setUsers(authService.getUsers());
    setAuditLogs(AdminService.getAuditLogs());
  }, []);

  // Inscrição reativa no EventBus para sincronização instantânea
  useEffect(() => {
    const unsubConfig = eventBus.subscribe(
      DOMAIN_EVENT_TYPES.CONFIGURACAO_ATUALIZADA,
      () => {
        reloadSettings();
      }
    );

    const unsubAuth = eventBus.subscribe(
      DOMAIN_EVENT_TYPES.AUTH_SESSION_CHANGED,
      () => {
        reloadSettings();
      }
    );

    const handleHydrated = () => {
      reloadSettings();
    };
    window.addEventListener(CLOUD_HYDRATED_EVENT, handleHydrated);

    return () => {
      unsubConfig();
      unsubAuth();
      window.removeEventListener(CLOUD_HYDRATED_EVENT, handleHydrated);
    };
  }, [reloadSettings]);

  // Ações de atualização por módulo
  const handleSaveCompany = useCallback((companyData: CompanySettings) => {
    if (!isAdminUser) {
      showToast('error', 'Apenas usuários com perfil Administrador (ADMIN) podem alterar as configurações.');
      return false;
    }
    setIsSaving(true);
    const success = AdminService.saveCompanySettings(companyData, user?.name || 'Administrador');
    setIsSaving(false);
    if (success) {
      showToast('success', 'Dados da empresa atualizados com sucesso!');
    } else {
      showToast('error', 'Falha ao salvar dados da empresa.');
    }
    return success;
  }, [isAdminUser, user, showToast]);

  const handleSaveCommercial = useCallback((commercialData: CommercialSettings) => {
    if (!isAdminUser) {
      showToast('error', 'Apenas administradores podem alterar regras comerciais.');
      return false;
    }
    setIsSaving(true);
    const success = AdminService.saveCommercialSettings(commercialData, user?.name || 'Administrador');
    setIsSaving(false);
    if (success) {
      showToast('success', 'Parâmetros comerciais atualizados com sucesso!');
    } else {
      showToast('error', 'Falha ao salvar parâmetros comerciais.');
    }
    return success;
  }, [isAdminUser, user, showToast]);

  const handleSaveFinancial = useCallback((financialData: FinancialSettings) => {
    if (!isAdminUser) {
      showToast('error', 'Apenas administradores podem alterar parâmetros financeiros.');
      return false;
    }
    setIsSaving(true);
    const success = AdminService.saveFinancialSettings(financialData, user?.name || 'Administrador');
    setIsSaving(false);
    if (success) {
      showToast('success', 'Configurações financeiras salvas com sucesso!');
    } else {
      showToast('error', 'Falha ao salvar configurações financeiras.');
    }
    return success;
  }, [isAdminUser, user, showToast]);

  const handleSaveOperational = useCallback((operationalData: OperationalSettings) => {
    if (!isAdminUser) {
      showToast('error', 'Apenas administradores podem alterar regras operacionais.');
      return false;
    }
    setIsSaving(true);
    const success = AdminService.saveOperationalSettings(operationalData, user?.name || 'Administrador');
    setIsSaving(false);
    if (success) {
      showToast('success', 'Parâmetros operacionais salvos com sucesso!');
    } else {
      showToast('error', 'Falha ao salvar parâmetros operacionais.');
    }
    return success;
  }, [isAdminUser, user, showToast]);

  const handleSaveIntegrations = useCallback((integrationsData: IntegrationSettings) => {
    if (!isAdminUser) {
      showToast('error', 'Apenas administradores podem alterar integrações do sistema.');
      return false;
    }
    setIsSaving(true);
    const success = AdminService.saveIntegrationSettings(integrationsData, user?.name || 'Administrador');
    setIsSaving(false);
    if (success) {
      showToast('success', 'Configurações de integrações atualizadas com sucesso!');
    } else {
      showToast('error', 'Falha ao salvar configurações de integrações.');
    }
    return success;
  }, [isAdminUser, user, showToast]);

  // Restauração para padrões de fábrica
  const handleResetDefaults = useCallback(() => {
    if (!isAdminUser) {
      showToast('error', 'Permissão negada. Apenas Administradores podem restaurar padrões.');
      return;
    }
    if (window.confirm('Tem certeza de que deseja restaurar todas as configurações para os padrões de fábrica?')) {
      AdminService.resetToDefaults(user?.name || 'Administrador');
      showToast('info', 'Todas as configurações foram restauradas para o padrão de fábrica.');
    }
  }, [isAdminUser, user, showToast]);

  // Gestão de Usuários
  const handleToggleBlockUser = useCallback((userId: string) => {
    if (!isAdminUser) {
      showToast('error', 'Apenas Administradores podem gerenciar o status de usuários.');
      return;
    }
    const currentUsers = authService.getUsers();
    const updatedUsers = currentUsers.map(u => {
      if (u.id === userId) {
        const newStatus = u.status === 'blocked' ? 'active' : 'blocked';
        AdminService.logAuditAction(
          'ALTERACAO_STATUS_USUARIO',
          'Administração - Usuários',
          user?.name || 'Administrador',
          u.status,
          newStatus,
          `Usuário ${u.name} teve o status alterado para ${newStatus}.`
        );
        return { ...u, status: newStatus };
      }
      return u;
    });

    localStorage.setItem('nexus_users_list_v2', JSON.stringify(updatedUsers));
    setUsers(updatedUsers);
    showToast('info', 'Status do usuário atualizado.');
  }, [isAdminUser, user, showToast]);

  const handleUpdateUserRole = useCallback((userId: string, newRole: UserRole) => {
    if (!isAdminUser) {
      showToast('error', 'Apenas Administradores podem alterar privilégios de perfis RBAC.');
      return;
    }
    const currentUsers = authService.getUsers();
    const updatedUsers = currentUsers.map(u => {
      if (u.id === userId) {
        AdminService.logAuditAction(
          'ALTERACAO_PERFIL_RBAC_USUARIO',
          'Administração - Perfis',
          user?.name || 'Administrador',
          u.role,
          newRole,
          `Perfil de ${u.name} alterado de ${u.role} para ${newRole}.`
        );
        return { ...u, role: newRole };
      }
      return u;
    });

    localStorage.setItem('nexus_users_list_v2', JSON.stringify(updatedUsers));
    setUsers(updatedUsers);
    showToast('success', 'Perfil do usuário atualizado.');
  }, [isAdminUser, user, showToast]);

  const handleCreateUser = useCallback((newUser: Partial<User>) => {
    if (!isAdminUser) {
      showToast('error', 'Apenas Administradores podem cadastrar novos usuários.');
      return false;
    }
    const created = authService.registerUser(newUser);
    setUsers(authService.getUsers());
    AdminService.logAuditAction(
      'CRIACAO_NOVO_USUARIO',
      'Administração - Usuários',
      user?.name || 'Administrador',
      '-',
      created.email,
      `Novo usuário ${created.name} (${created.role}) cadastrado.`
    );
    showToast('success', `Usuário ${created.name} cadastrado com sucesso!`);
    return true;
  }, [isAdminUser, user, showToast]);

  // Exportação e Importação de Backup
  const handleExportBackup = useCallback(() => {
    if (!isAdminUser) {
      showToast('error', 'Apenas Administradores podem exportar o backup completo.');
      return;
    }
    const jsonStr = AdminService.exportBackup(user?.name || 'Administrador');
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `NEXUS_BACKUP_GLOBAL_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('success', 'Backup exportado com sucesso em formato JSON!');
  }, [isAdminUser, user, showToast]);

  const handleImportBackup = useCallback((jsonStr: string) => {
    if (!isAdminUser) {
      showToast('error', 'Apenas Administradores podem importar arquivos de backup.');
      return false;
    }
    const result = AdminService.importBackup(jsonStr, user?.name || 'Administrador');
    if (result.success) {
      showToast('success', result.message);
      reloadSettings();
    } else {
      showToast('error', result.message);
    }
    return result.success;
  }, [isAdminUser, user, reloadSettings, showToast]);

  return {
    user,
    isAdminUser,
    activeTab,
    setActiveTab,
    settings,
    users,
    auditLogs,
    isSaving,
    toastMessage,
    showToast,
    reloadSettings,
    handleSaveCompany,
    handleSaveCommercial,
    handleSaveFinancial,
    handleSaveOperational,
    handleSaveIntegrations,
    handleResetDefaults,
    handleToggleBlockUser,
    handleUpdateUserRole,
    handleCreateUser,
    handleExportBackup,
    handleImportBackup,
    openLoginModal
  };
}
