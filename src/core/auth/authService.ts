import { User, UserRole, AuthSession, LoginCredentials } from './types';
import { supabase, isSupabaseConfigured } from '../supabase/supabaseClient';

const SESSION_STORAGE_KEY = 'nexus_user_session_v2';
const USERS_STORAGE_KEY = 'nexus_users_list_v2';

const LEGACY_DEMO_USER_IDS = new Set([
  'usr-admin-01',
  'usr-comercial-02',
  'usr-operacional-03',
  'usr-financeiro-04',
  'usr-diretor-05',
]);

// Nenhum usuário fictício pré-cadastrado: área de usuários inicia limpa para cadastros reais
export const PREDEFINED_USERS: User[] = [];

// Sessão inicial padrão da administração principal até que usuários individuais sejam autenticados
export const GUEST_ADMIN_USER: User = {
  id: 'usr-primary-admin',
  name: 'Administrador NEXUS',
  email: 'spr.agenciaformaturas@gmail.com',
  phone: '',
  jobTitle: 'Administração Principal',
  role: 'ADMIN',
  avatarUrl: '',
  status: 'active',
  lastLogin: new Date().toISOString(),
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
};

class AuthService {
  private memorySession: AuthSession | null = null;

  constructor() {
    this.initUsersStore();
  }

  private sanitizeUsersList(list: User[]): User[] {
    return list.filter((u) => !LEGACY_DEMO_USER_IDS.has(u.id));
  }

  private initUsersStore(): void {
    try {
      const stored = localStorage.getItem(USERS_STORAGE_KEY);
      if (!stored) {
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify([]));
        return;
      }
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) {
        const cleaned = this.sanitizeUsersList(parsed);
        if (cleaned.length !== parsed.length) {
          localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(cleaned));
        }
      }
    } catch {
      // Ignora erro de localStorage
    }
  }

  public getUsers(): User[] {
    try {
      const stored = localStorage.getItem(USERS_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          return this.sanitizeUsersList(parsed);
        }
      }
    } catch {
      // Fallback
    }
    return [];
  }

  public getStoredSession(): AuthSession | null {
    if (this.memorySession) return this.memorySession;

    try {
      const raw = localStorage.getItem(SESSION_STORAGE_KEY);
      if (raw) {
        const session: AuthSession = JSON.parse(raw);
        if (session?.user && LEGACY_DEMO_USER_IDS.has(session.user.id)) {
          localStorage.removeItem(SESSION_STORAGE_KEY);
          return this.createGuestAdminSession();
        }
        // Validar expiração
        if (new Date(session.expiresAt) > new Date()) {
          this.memorySession = session;
          return session;
        }
      }
    } catch (err) {
      console.warn('[authService] Erro ao carregar sessão armazenada:', err);
    }

    // Fallback gracioso: sessão inicial da administração principal
    return this.createGuestAdminSession();
  }

  public createGuestAdminSession(): AuthSession {
    const session: AuthSession = {
      user: {
        ...GUEST_ADMIN_USER,
        lastLogin: new Date().toISOString()
      },
      token: 'jwt-primary-admin-session',
      expiresAt: new Date(Date.now() + 86400000 * 30).toISOString() // 30 dias
    };
    this.saveSession(session);
    return session;
  }

  public saveSession(session: AuthSession): void {
    this.memorySession = session;
    try {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    } catch (err) {
      console.warn('[authService] Erro ao salvar sessão no localStorage:', err);
    }
  }

  public clearSession(): void {
    this.memorySession = null;
    try {
      localStorage.removeItem(SESSION_STORAGE_KEY);
      if (isSupabaseConfigured() && supabase) {
        supabase.auth.signOut().catch(err => console.warn('[Supabase Auth] Signout error:', err));
      }
    } catch {
      // Ignora erro
    }
  }

  public async login(credentials: LoginCredentials): Promise<AuthSession | null> {
    // 1. Tentar Autenticação em Nuvem com Supabase se configurado
    if (isSupabaseConfigured() && supabase && credentials.password) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: credentials.email,
          password: credentials.password
        });
        if (!error && data.session && data.user) {
          // Buscar perfil do usuário na tabela 'users' do PostgreSQL
          const { data: profile } = await supabase
            .from('users')
            .select('*')
            .eq('email', credentials.email)
            .single();

          const dbUser: User = {
            id: profile?.id || data.user.id,
            name: profile?.name || data.user.user_metadata?.name || credentials.email.split('@')[0],
            email: credentials.email,
            phone: profile?.phone || '',
            jobTitle: profile?.job_title || 'Usuário Cloud Beta',
            role: (profile?.role as UserRole) || 'CONSULTOR_COMERCIAL',
            avatarUrl: profile?.avatar_url || '',
            status: 'active',
            lastLogin: new Date().toISOString(),
            createdAt: profile?.created_at || new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };

          const session: AuthSession = {
            user: dbUser,
            token: data.session.access_token,
            expiresAt: new Date(data.session.expires_at! * 1000).toISOString()
          };
          this.saveSession(session);
          this.logAuditEvent('LOGIN_CLOUD_SUPABASE', 'Auth', `Login real efetuado no Supabase Cloud por ${dbUser.email}`);
          return session;
        }
      } catch (err) {
        console.warn('[authService] Falha na autenticação via Supabase Cloud, recorrendo ao banco local:', err);
      }
    }

    // 2. Fallback / Autenticação Local Híbrida
    const users = this.getUsers();
    const foundUser = users.find(u => u.email.toLowerCase() === credentials.email.toLowerCase());

    if (!foundUser) {
      // Se e-mail não foi encontrado, fallback para usuário temporário
      const newUser: User = {
        id: `usr-custom-${Date.now()}`,
        name: credentials.email.split('@')[0] || 'Usuário Autenticado',
        email: credentials.email,
        jobTitle: 'Membro da Equipe',
        role: credentials.email.includes('comercial') ? 'CONSULTOR_COMERCIAL' : 'OPERACIONAL',
        status: 'active',
        lastLogin: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      const session: AuthSession = {
        user: newUser,
        token: `jwt-token-${Date.now()}`,
        expiresAt: new Date(Date.now() + 86400000 * 7).toISOString()
      };
      this.saveSession(session);
      this.logAuditEvent('LOGIN_LOCAL_HYBRID', 'Auth', `Login híbrido gerado para ${newUser.email}`);
      return session;
    }

    const updatedUser: User = {
      ...foundUser,
      lastLogin: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const session: AuthSession = {
      user: updatedUser,
      token: `jwt-token-${updatedUser.id}-${Date.now()}`,
      expiresAt: new Date(Date.now() + 86400000 * 7).toISOString()
    };

    this.saveSession(session);
    this.logAuditEvent('LOGIN_LOCAL_HYBRID', 'Auth', `Login de usuário predefinido efetuado para ${updatedUser.email}`);
    return session;
  }

  public switchRole(role: UserRole): AuthSession | null {
    const currentSession = this.getStoredSession();
    if (!currentSession) return null;

    const updatedUser: User = {
      ...currentSession.user,
      role,
      updatedAt: new Date().toISOString()
    };

    const updatedSession: AuthSession = {
      ...currentSession,
      user: updatedUser
    };

    this.saveSession(updatedSession);
    this.logAuditEvent('TROCA_PERFIL_RBAC', 'Auth', `Perfil de acesso alterado temporariamente para ${role}`);
    return updatedSession;
  }

  public switchUser(userId: string): AuthSession | null {
    const users = this.getUsers();
    const target = users.find(u => u.id === userId);
    if (!target) return null;

    const updatedUser: User = {
      ...target,
      lastLogin: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const session: AuthSession = {
      user: updatedUser,
      token: `jwt-token-${updatedUser.id}-${Date.now()}`,
      expiresAt: new Date(Date.now() + 86400000 * 7).toISOString()
    };

    this.saveSession(session);
    this.logAuditEvent('TROCA_USUARIO', 'Auth', `Sessão alterada para ${updatedUser.name} (${updatedUser.role})`);
    return session;
  }

  public updateProfile(updatedData: Partial<User>): AuthSession | null {
    const currentSession = this.getStoredSession();
    if (!currentSession) return null;

    const updatedUser: User = {
      ...currentSession.user,
      ...updatedData,
      updatedAt: new Date().toISOString()
    };

    const updatedSession: AuthSession = {
      ...currentSession,
      user: updatedUser
    };

    this.saveSession(updatedSession);

    // Se Supabase estiver ativo, atualizar no PostgreSQL
    if (isSupabaseConfigured() && supabase) {
      (async () => {
        try {
          await supabase.from('users').update({
            name: updatedUser.name,
            phone: updatedUser.phone,
            job_title: updatedUser.jobTitle,
            updated_at: updatedUser.updatedAt
          }).eq('id', updatedUser.id);
          console.info('[Supabase] Perfil sincronizado no PostgreSQL.');
        } catch (err) {
          console.warn('[Supabase] Erro ao sincronizar perfil:', err);
        }
      })();
    }

    return updatedSession;
  }

  public registerUser(newUser: Partial<User>): User {
    const users = this.getUsers();
    const createdUser: User = {
      id: `usr-created-${Date.now()}`,
      name: newUser.name || 'Novo Usuário',
      email: newUser.email || `usuario-${Date.now()}@nexus.com.br`,
      jobTitle: newUser.jobTitle || 'Membro da Equipe',
      role: newUser.role || 'OPERACIONAL',
      status: newUser.status || 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const updatedUsers = [createdUser, ...users];
    try {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(updatedUsers));
    } catch (err) {
      console.warn('[authService] Erro ao cadastrar novo usuário:', err);
    }

    // Tentar persistir no Supabase se configurado
    if (isSupabaseConfigured() && supabase) {
      (async () => {
        try {
          await supabase.from('users').insert({
            name: createdUser.name,
            email: createdUser.email,
            job_title: createdUser.jobTitle,
            role: createdUser.role,
            status: createdUser.status
          });
          console.info('[Supabase] Novo usuário inserido no banco PostgreSQL.');
        } catch (err) {
          console.warn('[Supabase] Erro ao cadastrar usuário na nuvem:', err);
        }
      })();
    }

    this.logAuditEvent('CADASTRAR_USUARIO', 'Admin', `Novo usuário cadastrado: ${createdUser.name} (${createdUser.email})`);
    return createdUser;
  }

  public logAuditEvent(action: string, module: string, details: string) {
    const session = this.getStoredSession();
    const user = session?.user || GUEST_ADMIN_USER;

    if (isSupabaseConfigured() && supabase) {
      (async () => {
        try {
          await supabase.from('audit_logs').insert({
            user_id: user.id.startsWith('usr-') ? null : user.id,
            user_email: user.email,
            action,
            module,
            details
          });
          console.info('[Supabase] Log de auditoria persistido no PostgreSQL.');
        } catch (err) {
          console.warn('[Supabase] Erro ao enviar log de auditoria:', err);
        }
      })();
    }
  }

  /**
   * Helper de Auditoria: gera metadados de criador/atualizador
   */
  public getAuditMeta() {
    const session = this.getStoredSession();
    const user = session?.user || GUEST_ADMIN_USER;
    return {
      userId: user.id,
      createdBy: `${user.name} (${user.email})`,
      updatedBy: `${user.name} (${user.email})`,
      updatedAt: new Date().toISOString()
    };
  }
}

export const authService = new AuthService();

