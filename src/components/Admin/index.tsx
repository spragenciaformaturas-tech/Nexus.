import React from 'react';
import { 
  Building2, Users, ShieldCheck, TrendingUp, DollarSign, 
  Sliders, Network, History, Database, CheckCircle2, AlertCircle, Info, Lock
} from 'lucide-react';
import { useAdmin, AdminTab } from './hooks/useAdmin';
import { AdminHeader } from './components/AdminHeader';
import { CompanySettingsTab } from './components/CompanySettingsTab';
import { UsersManagementTab } from './components/UsersManagementTab';
import { RbacPermissionsTab } from './components/RbacPermissionsTab';
import { CommercialSettingsTab } from './components/CommercialSettingsTab';
import { FinancialSettingsTab } from './components/FinancialSettingsTab';
import { OperationalSettingsTab } from './components/OperationalSettingsTab';
import { IntegrationsTab } from './components/IntegrationsTab';
import { AuditLogsTab } from './components/AuditLogsTab';
import { BackupRestoreTab } from './components/BackupRestoreTab';
import { BetaChecklistTab } from './components/BetaChecklistTab';
import { Sparkles } from 'lucide-react';

export default function AdminModule() {
  const {
    user,
    isAdminUser,
    activeTab,
    setActiveTab,
    settings,
    users,
    auditLogs,
    isSaving,
    toastMessage,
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
  } = useAdmin();

  const tabs: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'beta', label: 'Programa Beta', icon: <Sparkles className="w-4 h-4 text-[#C9A227]" /> },
    { id: 'empresa', label: 'Empresa', icon: <Building2 className="w-4 h-4" /> },
    { id: 'usuarios', label: 'Usuários', icon: <Users className="w-4 h-4" /> },
    { id: 'perfis', label: 'Perfis (RBAC)', icon: <ShieldCheck className="w-4 h-4" /> },
    { id: 'comercial', label: 'Comercial', icon: <TrendingUp className="w-4 h-4" /> },
    { id: 'financeiro', label: 'Financeiro', icon: <DollarSign className="w-4 h-4" /> },
    { id: 'operacional', label: 'Operacional', icon: <Sliders className="w-4 h-4" /> },
    { id: 'integracoes', label: 'Integrações', icon: <Network className="w-4 h-4" /> },
    { id: 'auditoria', label: 'Auditoria', icon: <History className="w-4 h-4" /> },
    { id: 'backup', label: 'Backup', icon: <Database className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-6 pb-12 font-sans animate-in fade-in duration-300">
      
      {/* Header com ações globais */}
      <AdminHeader
        currentUser={user}
        isAdminUser={isAdminUser}
        onExportBackup={handleExportBackup}
        onResetDefaults={handleResetDefaults}
        onOpenLoginModal={openLoginModal}
      />

      {/* Toast Feedback Visual */}
      {toastMessage && (
        <div className={`p-4 rounded-2xl border flex items-center space-x-3 text-xs font-semibold shadow-lg animate-in slide-in-from-top-2 duration-300 ${
          toastMessage.type === 'success'
            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
            : toastMessage.type === 'error'
            ? 'bg-rose-500/10 border-rose-500/20 text-rose-400'
            : 'bg-amber-500/10 border-amber-500/20 text-amber-400'
        }`}>
          {toastMessage.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* Banner de Aviso para Perfil Não-Admin */}
      {!isAdminUser && (
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Lock className="w-5 h-5 text-amber-400 shrink-0" />
            <div>
              <h4 className="text-xs font-bold text-amber-300 font-sans">Modo de Consulta Restrito (Não-Administrador)</h4>
              <p className="text-[11px] text-amber-200/80 mt-0.5">
                Você está conectado como <strong className="text-white">{user?.name || 'Operador'}</strong> ({user?.role || 'OPERACIONAL'}). As edições requerem privilégios do perfil <strong className="text-[#C9A227]">ADMIN</strong>.
              </p>
            </div>
          </div>
          <button
            onClick={openLoginModal}
            className="px-3.5 py-1.5 bg-[#C9A227] hover:bg-[#D4AC2B] text-[#0B0B0B] text-xs font-bold rounded-xl transition-all cursor-pointer shrink-0 ml-4"
          >
            Mudar Usuário
          </button>
        </div>
      )}

      {/* Navigation Tabs Bar */}
      <div className="flex items-center space-x-2 overflow-x-scroll nexus-scrollbar-x pb-3 border-b border-[#222222]">
        {tabs.map(tab => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-[#C9A227] text-[#0B0B0B] shadow-md shadow-[#C9A227]/20'
                  : 'text-[#A0A0A0] hover:text-white bg-[#171717] hover:bg-[#222222] border border-[#222222]'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab View Content */}
      <div className="transition-all duration-200">
        {activeTab === 'beta' && (
          <BetaChecklistTab />
        )}

        {activeTab === 'empresa' && (
          <CompanySettingsTab
            initialCompany={settings.company}
            onSave={handleSaveCompany}
            isAdminUser={isAdminUser}
            isSaving={isSaving}
          />
        )}

        {activeTab === 'usuarios' && (
          <UsersManagementTab
            users={users}
            isAdminUser={isAdminUser}
            onToggleBlockUser={handleToggleBlockUser}
            onUpdateUserRole={handleUpdateUserRole}
            onCreateUser={handleCreateUser}
          />
        )}

        {activeTab === 'perfis' && (
          <RbacPermissionsTab
            isAdminUser={isAdminUser}
          />
        )}

        {activeTab === 'comercial' && (
          <CommercialSettingsTab
            initialCommercial={settings.commercial}
            onSave={handleSaveCommercial}
            isAdminUser={isAdminUser}
            isSaving={isSaving}
          />
        )}

        {activeTab === 'financeiro' && (
          <FinancialSettingsTab
            initialFinancial={settings.financial}
            onSave={handleSaveFinancial}
            isAdminUser={isAdminUser}
            isSaving={isSaving}
          />
        )}

        {activeTab === 'operacional' && (
          <OperationalSettingsTab
            initialOperational={settings.operational}
            onSave={handleSaveOperational}
            isAdminUser={isAdminUser}
            isSaving={isSaving}
          />
        )}

        {activeTab === 'integracoes' && (
          <IntegrationsTab
            initialIntegrations={settings.integrations}
            onSave={handleSaveIntegrations}
            isAdminUser={isAdminUser}
            isSaving={isSaving}
          />
        )}

        {activeTab === 'auditoria' && (
          <AuditLogsTab
            logs={auditLogs}
          />
        )}

        {activeTab === 'backup' && (
          <BackupRestoreTab
            isAdminUser={isAdminUser}
            onExportBackup={handleExportBackup}
            onImportBackup={handleImportBackup}
          />
        )}
      </div>

    </div>
  );
}
