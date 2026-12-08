import { SystemSettings, CompanySettings, CommercialSettings, FinancialSettings, OperationalSettings, IntegrationSettings, AuditLogEntry, NexusBackupPackage } from '../types/adminTypes';
import { DEFAULT_SYSTEM_SETTINGS } from '../utils/adminDefaults';
import { validateBackupPackage } from '../utils/adminValidators';
import { eventBus } from '../../../core/events/EventBus';
import { DOMAIN_EVENT_TYPES } from '../../../core/events/EventTypes';
import { nexusCloudSync } from '../../../core/supabase/nexusCloudSync';

const SYSTEM_SETTINGS_STORAGE_KEY = 'nexus_system_settings_v2';
const AUDIT_LOGS_STORAGE_KEY = 'nexus_audit_logs_v2';

export class AdminService {
  /**
   * Obtém todas as configurações do sistema
   */
  static getSettings(): SystemSettings {
    if (typeof window === 'undefined') return DEFAULT_SYSTEM_SETTINGS;
    try {
      const saved = localStorage.getItem(SYSTEM_SETTINGS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        const isLegacyDemoCompany =
          parsed?.company?.cnpj === '12.345.678/0001-90' &&
          parsed?.company?.emailContato === 'diretoria@nexuseventos.com.br';
        const company = isLegacyDemoCompany
          ? DEFAULT_SYSTEM_SETTINGS.company
          : { ...DEFAULT_SYSTEM_SETTINGS.company, ...(parsed.company || {}) };
        return {
          ...DEFAULT_SYSTEM_SETTINGS,
          ...parsed,
          company,
          commercial: { ...DEFAULT_SYSTEM_SETTINGS.commercial, ...(parsed.commercial || {}) },
          financial: { ...DEFAULT_SYSTEM_SETTINGS.financial, ...(parsed.financial || {}) },
          operational: { ...DEFAULT_SYSTEM_SETTINGS.operational, ...(parsed.operational || {}) },
          integrations: { ...DEFAULT_SYSTEM_SETTINGS.integrations, ...(parsed.integrations || {}) }
        };
      }
    } catch (err) {
      console.error('[AdminService] Erro ao carregar configurações salvas:', err);
    }

    // Inicialização padrão
    localStorage.setItem(SYSTEM_SETTINGS_STORAGE_KEY, JSON.stringify(DEFAULT_SYSTEM_SETTINGS));
    return DEFAULT_SYSTEM_SETTINGS;
  }

  /**
   * Salva as configurações completas e emite evento no EventBus
   */
  static saveSettings(settings: SystemSettings, updatedBy: string = 'Administrador'): boolean {
    try {
      const updated: SystemSettings = {
        ...settings,
        updatedAt: new Date().toISOString(),
        updatedBy
      };

      localStorage.setItem(SYSTEM_SETTINGS_STORAGE_KEY, JSON.stringify(updated));
      nexusCloudSync.queueSaveKey(SYSTEM_SETTINGS_STORAGE_KEY, updated);

      // Publica evento de atualização no EventBus
      eventBus.publish({
        id: `config-event-${Date.now()}`,
        type: DOMAIN_EVENT_TYPES.CONFIGURACAO_ATUALIZADA,
        timestamp: new Date().toISOString(),
        originModule: 'admin',
        payload: {
          settings: updated,
          updatedBy
        }
      });

      // Registra log de auditoria
      this.logAuditAction(
        'ATUALIZACAO_CONFIGURACAO_GLOBAL',
        'Administração',
        updatedBy,
        'Configurações Globais Modificadas',
        `Versão: ${updated.versaoPlataforma}`
      );

      return true;
    } catch (err) {
      console.error('[AdminService] Erro ao salvar configurações:', err);
      return false;
    }
  }

  /**
   * Atualiza módulo de dados da empresa
   */
  static saveCompanySettings(company: CompanySettings, updatedBy: string = 'Administrador'): boolean {
    const current = this.getSettings();
    return this.saveSettings({
      ...current,
      company: {
        ...company,
        updatedAt: new Date().toISOString(),
        updatedBy
      }
    }, updatedBy);
  }

  /**
   * Atualiza módulo comercial
   */
  static saveCommercialSettings(commercial: CommercialSettings, updatedBy: string = 'Administrador'): boolean {
    const current = this.getSettings();
    // Atualiza também chave de metas comercial legada se aplicável
    try {
      localStorage.setItem('comercial_metas', JSON.stringify({
        metaAnual: commercial.metaAnualVendas,
        metaMensal: commercial.metaMensalVendasDefault,
        diasAlertaAmarelo: commercial.diasAlertaAmarelo,
        diasAlertaVermelho: commercial.diasAlertaVermelho
      }));
    } catch (e) {
      console.warn('Falha ao sincronizar chave legada de metas comerciais', e);
    }

    return this.saveSettings({
      ...current,
      commercial: {
        ...commercial,
        updatedAt: new Date().toISOString(),
        updatedBy
      }
    }, updatedBy);
  }

  /**
   * Atualiza módulo financeiro
   */
  static saveFinancialSettings(financial: FinancialSettings, updatedBy: string = 'Administrador'): boolean {
    const current = this.getSettings();
    // Atualiza chave global de privacidade financeira se foi modificada
    try {
      localStorage.setItem('ops_v3_hide_financial_values', String(financial.ocultacaoPadraoValores));
    } catch (e) {
      console.warn('Falha ao sincronizar preferência de privacidade financeira', e);
    }

    return this.saveSettings({
      ...current,
      financial: {
        ...financial,
        updatedAt: new Date().toISOString(),
        updatedBy
      }
    }, updatedBy);
  }

  /**
   * Atualiza módulo operacional
   */
  static saveOperationalSettings(operational: OperationalSettings, updatedBy: string = 'Administrador'): boolean {
    const current = this.getSettings();
    return this.saveSettings({
      ...current,
      operational: {
        ...operational,
        updatedAt: new Date().toISOString(),
        updatedBy
      }
    }, updatedBy);
  }

  /**
   * Atualiza módulo de integrações
   */
  static saveIntegrationSettings(integrations: IntegrationSettings, updatedBy: string = 'Administrador'): boolean {
    const current = this.getSettings();
    return this.saveSettings({
      ...current,
      integrations: {
        ...integrations,
        updatedAt: new Date().toISOString(),
        updatedBy
      }
    }, updatedBy);
  }

  /**
   * Restaura todas as configurações para os padrões de fábrica
   */
  static resetToDefaults(updatedBy: string = 'Administrador'): SystemSettings {
    const defaultSettings: SystemSettings = {
      ...DEFAULT_SYSTEM_SETTINGS,
      updatedAt: new Date().toISOString(),
      updatedBy
    };

    localStorage.setItem(SYSTEM_SETTINGS_STORAGE_KEY, JSON.stringify(defaultSettings));
    nexusCloudSync.queueSaveKey(SYSTEM_SETTINGS_STORAGE_KEY, defaultSettings);

    eventBus.publish({
      id: `config-event-reset-${Date.now()}`,
      type: DOMAIN_EVENT_TYPES.CONFIGURACAO_ATUALIZADA,
      timestamp: new Date().toISOString(),
      originModule: 'admin',
      payload: {
        settings: defaultSettings,
        updatedBy,
        isReset: true
      }
    });

    this.logAuditAction(
      'RESTAURACAO_PADROES_FABRICA',
      'Administração',
      updatedBy,
      'Configurações Personalizadas',
      'Configurações Padrão de Fábrica Restauradas'
    );

    return defaultSettings;
  }

  /**
   * Exporta um pacote completo de Backup em JSON
   */
  static exportBackup(exportedBy: string = 'Administrador'): string {
    const settings = this.getSettings();
    
    // Coleta dados operacionais para incluir no pacote de backup
    let comissoes = [];
    let tarefas = [];
    let reunioes = [];
    let alertas = [];
    let users = [];

    try {
      const c = localStorage.getItem('ops_v3_comissoes');
      if (c) comissoes = JSON.parse(c);

      const t = localStorage.getItem('ops_v3_tarefas');
      if (t) tarefas = JSON.parse(t);

      const r = localStorage.getItem('ops_v3_reunioes');
      if (r) reunioes = JSON.parse(r);

      const a = localStorage.getItem('ops_v3_alertas');
      if (a) alertas = JSON.parse(a);

      const u = localStorage.getItem('nexus_users_list_v2');
      if (u) users = JSON.parse(u);
    } catch (err) {
      console.warn('Aviso ao ler dados adicionais para backup:', err);
    }

    const backupPackage: NexusBackupPackage = {
      version: 'NEXUS-2.1',
      exportedAt: new Date().toISOString(),
      exportedBy,
      systemSettings: settings,
      comissoes,
      tarefas,
      reunioes,
      alertas,
      users
    };

    this.logAuditAction(
      'EXPORTACAO_BACKUP',
      'Administração',
      exportedBy,
      '-',
      `Backup gerado contendo ${comissoes.length} turmas e ${users.length} usuários.`
    );

    return JSON.stringify(backupPackage, null, 2);
  }

  /**
   * Importa e restaura backup a partir de string JSON
   */
  static importBackup(jsonString: string, importedBy: string = 'Administrador'): { success: boolean; message: string } {
    const validation = validateBackupPackage(jsonString);

    if (!validation.valid || !validation.data) {
      return {
        success: false,
        message: validation.error || 'O arquivo de backup é inválido ou incompatível.'
      };
    }

    try {
      const pkg = validation.data;

      if (pkg.systemSettings) {
        this.saveSettings(pkg.systemSettings, importedBy);
      }

      if (Array.isArray(pkg.comissoes) && pkg.comissoes.length > 0) {
        localStorage.setItem('ops_v3_comissoes', JSON.stringify(pkg.comissoes));
      }

      if (Array.isArray(pkg.tarefas) && pkg.tarefas.length > 0) {
        localStorage.setItem('ops_v3_tarefas', JSON.stringify(pkg.tarefas));
      }

      if (Array.isArray(pkg.reunioes) && pkg.reunioes.length > 0) {
        localStorage.setItem('ops_v3_reunioes', JSON.stringify(pkg.reunioes));
      }

      if (Array.isArray(pkg.alertas) && pkg.alertas.length > 0) {
        localStorage.setItem('ops_v3_alertas', JSON.stringify(pkg.alertas));
      }

      if (Array.isArray(pkg.users) && pkg.users.length > 0) {
        localStorage.setItem('nexus_users_list_v2', JSON.stringify(pkg.users));
      }

      this.logAuditAction(
        'IMPORTACAO_BACKUP',
        'Administração',
        importedBy,
        'Dados Anteriores',
        `Backup restaurado com sucesso. Versão: ${pkg.version}`
      );

      return {
        success: true,
        message: `Backup ${pkg.version} restaurado com sucesso! Recarregue a página caso necessário.`
      };
    } catch (err: any) {
      return {
        success: false,
        message: `Erro ao aplicar dados de backup: ${err.message}`
      };
    }
  }

  /**
   * Carrega logs de auditoria
   */
  static getAuditLogs(): AuditLogEntry[] {
    if (typeof window === 'undefined') return [];
    try {
      const saved = localStorage.getItem(AUDIT_LOGS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const cleaned = parsed.filter(
            (l: AuditLogEntry) => !(l.id === 'audit-1' && l.usuario === 'Amanda Souza (ADMIN)')
          );
          if (cleaned.length !== parsed.length) {
            localStorage.setItem(AUDIT_LOGS_STORAGE_KEY, JSON.stringify(cleaned));
          }
          return cleaned;
        }
      }
    } catch (err) {
      console.error('[AdminService] Erro ao ler logs de auditoria:', err);
    }

    localStorage.setItem(AUDIT_LOGS_STORAGE_KEY, JSON.stringify([]));
    return [];
  }

  /**
   * Registra ação na auditoria imutável
   */
  static logAuditAction(
    acao: string, 
    modulo: string, 
    usuario: string, 
    valorAntigo?: string, 
    valorNovo?: string,
    detalhes?: string
  ): void {
    try {
      const logs = this.getAuditLogs();
      const newEntry: AuditLogEntry = {
        id: `audit-${Date.now()}`,
        usuario,
        data: new Date().toISOString(),
        acao,
        modulo,
        valorAntigo,
        valorNovo,
        detalhes,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdBy: usuario,
        updatedBy: usuario
      };

      const updated = [newEntry, ...logs].slice(0, 500); // Mantém os últimos 500 registros
      localStorage.setItem(AUDIT_LOGS_STORAGE_KEY, JSON.stringify(updated));
      nexusCloudSync.queueSaveKey(AUDIT_LOGS_STORAGE_KEY, updated);
    } catch (err) {
      console.error('[AdminService] Erro ao registrar log de auditoria:', err);
    }
  }
}
