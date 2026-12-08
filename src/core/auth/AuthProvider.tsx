import React, { useState, useEffect, useCallback, ReactNode } from 'react';
import { AuthContext } from './AuthContext';
import { User, UserRole, AuthSession, LoginCredentials } from './types';
import { authService, PREDEFINED_USERS } from './authService';
import { LoginModal } from './components/LoginModal';
import { eventBus } from '../events/EventBus';
import { DOMAIN_EVENT_TYPES } from '../events/EventTypes';

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState<boolean>(false);
  const [availableUsers, setAvailableUsers] = useState<User[]>(PREDEFINED_USERS);

  // Inicialização síncrona da sessão inicial
  useEffect(() => {
    try {
      const activeSession = authService.getStoredSession();
      setSession(activeSession);
      setAvailableUsers(authService.getUsers());
    } catch (err) {
      console.warn('[AuthProvider] Erro na inicialização da sessão:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const emitAuthEvent = useCallback((action: string, updatedSession: AuthSession | null) => {
    eventBus.publish({
      id: `auth-event-${Date.now()}`,
      type: DOMAIN_EVENT_TYPES.AUTH_SESSION_CHANGED,
      timestamp: new Date().toISOString(),
      originModule: 'auth',
      payload: {
        id: `auth-payload-${Date.now()}`,
        action,
        user: updatedSession?.user || null,
        session: updatedSession || null,
        role: updatedSession?.user.role || null,
        usuario: updatedSession?.user.name || 'Sistema',
        detalhes: `Sessão alterada via '${action}' para o usuário ${updatedSession?.user.name || 'N/A'} (${updatedSession?.user.role || 'N/A'}).`
      }
    });
  }, []);

  const handleLogin = async (credentials: LoginCredentials): Promise<boolean> => {
    setIsLoading(true);
    try {
      const newSession = await authService.login(credentials);
      if (newSession) {
        setSession(newSession);
        setAvailableUsers(authService.getUsers());
        emitAuthEvent('LOGIN', newSession);
        return true;
      }
      return false;
    } catch (err) {
      console.error('[AuthProvider] Erro ao efetuar login:', err);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    authService.clearSession();
    // Restaura sessão inicial de administração principal
    const guestSession = authService.createGuestAdminSession();
    setSession(guestSession);
    setAvailableUsers(authService.getUsers());
    emitAuthEvent('LOGOUT', guestSession);
  };

  const handleSwitchRole = (role: UserRole) => {
    const updated = authService.switchRole(role);
    if (updated) {
      setSession(updated);
      emitAuthEvent('TROCA_PERFIL_RBAC', updated);
    }
  };

  const handleSwitchUser = (userId: string) => {
    const updated = authService.switchUser(userId);
    if (updated) {
      setSession(updated);
      emitAuthEvent('TROCA_USUARIO', updated);
    }
  };

  const handleUpdateProfile = (updatedData: Partial<User>) => {
    const updated = authService.updateProfile(updatedData);
    if (updated) {
      setSession(updated);
      emitAuthEvent('ATUALIZACAO_PERFIL', updated);
    }
  };

  const openLoginModal = () => setIsLoginModalOpen(true);
  const closeLoginModal = () => setIsLoginModalOpen(false);

  const contextValue = {
    user: session?.user || null,
    isAuthenticated: !!session?.user,
    isLoading,
    session,
    login: handleLogin,
    logout: handleLogout,
    switchRole: handleSwitchRole,
    switchUser: handleSwitchUser,
    updateProfile: handleUpdateProfile,
    availableUsers,
    isLoginModalOpen,
    openLoginModal,
    closeLoginModal
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
      <LoginModal />
    </AuthContext.Provider>
  );
};
