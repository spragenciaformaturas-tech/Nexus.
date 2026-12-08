import { BaseEntity } from '../../types';

export type UserRole = 
  | 'ADMIN' 
  | 'CONSULTOR_COMERCIAL' 
  | 'OPERACIONAL' 
  | 'FINANCEIRO' 
  | 'DIRETOR';

export type UserStatus = 'active' | 'inactive' | 'pending' | 'blocked';

export interface User extends BaseEntity {
  id: string;                  // Identificador único UUID
  name: string;                // Nome completo do usuário
  email: string;               // E-mail de login e identificação
  phone?: string;              // Telefone / WhatsApp para notificações
  jobTitle?: string;           // Cargo formal (ex: "Consultor Sênior", "Coordenador Logístico")
  role: UserRole;              // Perfil RBAC de acesso
  avatarUrl?: string;          // Foto de perfil ou URL de avatar
  status: UserStatus;          // Estado do usuário na plataforma
  lastLogin?: string;          // Timestamp ISO do último acesso
  createdAt: string;           // Data de criação ISO
  updatedAt: string;           // Data de última atualização ISO
}

export interface LoginCredentials {
  email: string;
  password?: string;
}

export interface AuthSession {
  user: User;
  token: string;
  expiresAt: string;
}

export interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  session: AuthSession | null;
  login: (credentials: LoginCredentials) => Promise<boolean>;
  logout: () => void;
  switchRole: (role: UserRole) => void;
  switchUser: (userId: string) => void;
  updateProfile: (updatedData: Partial<User>) => void;
  availableUsers: User[];
  isLoginModalOpen: boolean;
  openLoginModal: () => void;
  closeLoginModal: () => void;
}
