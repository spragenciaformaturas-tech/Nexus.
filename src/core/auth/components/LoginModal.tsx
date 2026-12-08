import React, { useState } from 'react';
import { useAuth } from '../useAuth';
import { UserRole } from '../types';
import { getRoleBadgeInfo } from '../permissions';
import { useCloudSync } from '../../supabase/useCloudSync';
import { Shield, User as UserIcon, X, Check, LogOut, Key, Sparkles, Building2, CloudCheck, Database } from 'lucide-react';

export const LoginModal: React.FC = () => {
  const { 
    user, 
    session, 
    login, 
    logout, 
    switchRole, 
    switchUser, 
    availableUsers, 
    isLoginModalOpen, 
    closeLoginModal 
  } = useAuth();

  const [emailInput, setEmailInput] = useState('');
  const [activeTab, setActiveTab] = useState<'switch' | 'roles' | 'login'>('switch');
  const [loginMessage, setLoginMessage] = useState('');

  if (!isLoginModalOpen) return null;

  const handleCustomLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim()) return;
    const success = await login({ email: emailInput });
    if (success) {
      setLoginMessage('Login realizado com sucesso!');
      setTimeout(() => {
        setLoginMessage('');
        closeLoginModal();
      }, 800);
    }
  };

  const handleSelectPredefinedUser = (userId: string) => {
    switchUser(userId);
    closeLoginModal();
  };

  const handleSelectRole = (role: UserRole) => {
    switchRole(role);
    closeLoginModal();
  };

  const currentRoleInfo = user ? getRoleBadgeInfo(user.role) : null;
  const cloudSync = useCloudSync();
  const isCloudVerified = cloudSync.status === 'saved';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-[#121212] border border-[#262626] rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header do Modal */}
        <div className="p-5 border-b border-[#262626] flex items-center justify-between bg-[#171717]">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-[#C9A227]/10 border border-[#C9A227]/30 flex items-center justify-center text-[#C9A227]">
              <Shield className="w-5 h-5 stroke-[2]" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-wide flex items-center gap-2">
                NEXUS v2.3.6 <span className="text-xs font-mono font-normal text-[#C9A227] bg-[#C9A227]/10 px-2 py-0.5 rounded border border-[#C9A227]/20 flex items-center gap-1">
                  {isCloudVerified ? <CloudCheck className="w-3 h-3 text-emerald-400" /> : <Database className="w-3 h-3 text-[#C9A227]" />}
                  {cloudSync.status === 'error'
                    ? 'Erro na Nuvem'
                    : isCloudVerified
                    ? 'Supabase Conectado'
                    : 'Modo Local'}
                </span>
              </h3>
              <p className="text-xs text-[#8A8A8A]">Autenticação Multiusuário Piloto, Permissões RLS e Sessões RBAC</p>
            </div>
          </div>
          <button
            onClick={closeLoginModal}
            className="p-2 text-[#8A8A8A] hover:text-white hover:bg-[#262626] rounded-lg transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Informação do Usuário Atual */}
        {user && (
          <div className="px-6 py-3.5 bg-[#1A1A1A] border-b border-[#262626] flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {user.avatarUrl ? (
                <img src={user.avatarUrl} alt={user.name} className="w-9 h-9 rounded-full object-cover border border-[#C9A227]/40" />
              ) : (
                <div className="w-9 h-9 rounded-full bg-[#C9A227]/20 border border-[#C9A227]/40 flex items-center justify-center text-[#C9A227] font-bold text-sm">
                  {user.name.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div>
                <div className="text-xs font-bold text-white flex items-center gap-2">
                  <span>{user.name}</span>
                  {currentRoleInfo && (
                    <span className={`text-[9px] font-mono px-2 py-0.5 rounded border uppercase font-bold tracking-wider ${currentRoleInfo.colorClass}`}>
                      {currentRoleInfo.label}
                    </span>
                  )}
                </div>
                <div className="text-[10px] text-[#8A8A8A] font-mono mt-0.5">
                  {user.email} • {user.jobTitle || 'Membro NEXUS'}
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                logout();
                closeLoginModal();
              }}
              className="px-3 py-1.5 text-xs text-rose-400 hover:text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 rounded-lg flex items-center gap-1.5 transition-all font-mono cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Resetar Sessão</span>
            </button>
          </div>
        )}

        {/* Abas de Navegação */}
        <div className="flex border-b border-[#262626] bg-[#141414] px-6">
          <button
            onClick={() => setActiveTab('switch')}
            className={`py-3 px-4 text-xs font-mono font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'switch'
                ? 'border-[#C9A227] text-[#C9A227]'
                : 'border-transparent text-[#8A8A8A] hover:text-white'
            }`}
          >
            <UserIcon className="w-4 h-4" />
            <span>Alternar Usuário ({availableUsers.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('roles')}
            className={`py-3 px-4 text-xs font-mono font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'roles'
                ? 'border-[#C9A227] text-[#C9A227]'
                : 'border-transparent text-[#8A8A8A] hover:text-white'
            }`}
          >
            <Shield className="w-4 h-4" />
            <span>Matriz RBAC (Perfis)</span>
          </button>

          <button
            onClick={() => setActiveTab('login')}
            className={`py-3 px-4 text-xs font-mono font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'login'
                ? 'border-[#C9A227] text-[#C9A227]'
                : 'border-transparent text-[#8A8A8A] hover:text-white'
            }`}
          >
            <Key className="w-4 h-4" />
            <span>Login com Credencial</span>
          </button>
        </div>

        {/* Conteúdo do Modal */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          
          {activeTab === 'switch' && (
            <div className="space-y-3">
              <p className="text-xs text-[#A0A0A0]">
                Selecione um usuário piloto para testar a experiência e as permissões exclusivas do ambiente Cloud Beta:
              </p>

              <div className="grid grid-cols-1 gap-2.5">
                {availableUsers.length === 0 ? (
                  <div className="p-6 rounded-xl border border-dashed border-[#2A2A2A] bg-[#161616] text-center space-y-1.5">
                    <p className="text-xs font-semibold text-white">Nenhum usuário cadastrado ainda</p>
                    <p className="text-[11px] text-[#8A8A8A]">
                      Cadastre os colaboradores reais em Configurações → Administração da Plataforma → Usuários.
                    </p>
                  </div>
                ) : (
                  availableUsers.map((u) => {
                  const roleBadge = getRoleBadgeInfo(u.role);
                  const isCurrent = user?.id === u.id;

                  return (
                    <div
                      key={u.id}
                      onClick={() => handleSelectPredefinedUser(u.id)}
                      className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                        isCurrent
                          ? 'bg-[#C9A227]/10 border-[#C9A227] shadow-[0_0_12px_rgba(201,162,39,0.15)]'
                          : 'bg-[#181818] border-[#262626] hover:border-[#383838] hover:bg-[#202020]'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        {u.avatarUrl ? (
                          <img src={u.avatarUrl} alt={u.name} className="w-10 h-10 rounded-full object-cover border border-[#333]" />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-[#262626] border border-[#333] flex items-center justify-center text-white font-bold text-xs">
                            {u.name.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <div className="text-xs font-bold text-white flex items-center gap-2">
                            <span>{u.name}</span>
                            <span className={`text-[9px] font-mono px-2 py-0.5 rounded border uppercase font-bold tracking-wider ${roleBadge.colorClass}`}>
                              {roleBadge.label}
                            </span>
                          </div>
                          <div className="text-[11px] text-[#8A8A8A] mt-0.5 font-mono">
                            {u.jobTitle} • {u.email}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        {isCurrent ? (
                          <span className="text-xs text-[#C9A227] font-mono font-bold flex items-center gap-1 bg-[#C9A227]/10 px-2.5 py-1 rounded-lg border border-[#C9A227]/30">
                            <Check className="w-3.5 h-3.5" /> Ativo
                          </span>
                        ) : (
                          <span className="text-xs text-[#8A8A8A] hover:text-white font-mono bg-[#222222] px-2.5 py-1 rounded-lg border border-[#333333]">
                            Selecionar
                          </span>
                        )}
                      </div>
                    </div>
                  );
                }))}
              </div>
            </div>
          )}

          {activeTab === 'roles' && (
            <div className="space-y-3">
              <p className="text-xs text-[#A0A0A0]">
                Alterne instantaneamente o perfil de acesso do usuário ativo para testar a reatividade das telas e restrições RBAC:
              </p>

              <div className="grid grid-cols-1 gap-2.5">
                {(['ADMIN', 'CONSULTOR_COMERCIAL', 'OPERACIONAL', 'FINANCEIRO', 'DIRETOR'] as UserRole[]).map((r) => {
                  const badge = getRoleBadgeInfo(r);
                  const isCurrentRole = user?.role === r;

                  return (
                    <div
                      key={r}
                      onClick={() => handleSelectRole(r)}
                      className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                        isCurrentRole
                          ? 'bg-[#C9A227]/10 border-[#C9A227]'
                          : 'bg-[#181818] border-[#262626] hover:border-[#383838] hover:bg-[#202020]'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] font-mono px-2 py-0.5 rounded border uppercase font-bold tracking-wider ${badge.colorClass}`}>
                            {badge.label}
                          </span>
                        </div>
                        <p className="text-xs text-[#A0A0A0] leading-relaxed">
                          {badge.description}
                        </p>
                      </div>

                      {isCurrentRole && (
                        <span className="text-xs text-[#C9A227] font-mono font-bold flex items-center gap-1 shrink-0 ml-4">
                          <Check className="w-4 h-4" /> Perfil Atual
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'login' && (
            <form onSubmit={handleCustomLogin} className="space-y-4">
              <p className="text-xs text-[#A0A0A0]">
                Digite seu e-mail corporativo para autenticação rápida no Supabase Cloud ou no ambiente híbrido local:
              </p>

              <div>
                <label className="block text-xs font-mono text-[#8A8A8A] mb-1.5 uppercase font-bold tracking-wider">
                  E-mail Corporativo NEXUS
                </label>
                <input
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="exemplo@nexus.com.br"
                  className="w-full bg-[#181818] border border-[#262626] focus:border-[#C9A227] rounded-xl px-4 py-2.5 text-xs text-white outline-none font-mono transition-all"
                  required
                />
              </div>

              {loginMessage && (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-xl text-xs font-mono flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  <span>{loginMessage}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-[#C9A227] hover:bg-[#b89220] text-[#0B0B0B] font-bold text-xs py-3 rounded-xl transition-all cursor-pointer font-mono uppercase tracking-wider flex items-center justify-center gap-2"
              >
                <Building2 className="w-4 h-4" />
                <span>Entrar na Plataforma</span>
              </button>
            </form>
          )}

        </div>

        {/* Rodapé do Modal */}
        <div className="p-4 border-t border-[#262626] bg-[#141414] text-[10px] font-mono text-[#8A8A8A] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full ${
                cloudSync.status === 'error'
                  ? 'bg-rose-400'
                  : isCloudVerified
                  ? 'bg-emerald-400 animate-pulse'
                  : 'bg-amber-400'
              }`}
            />
            <span>
              {cloudSync.status === 'error'
                ? `Falha na nuvem: ${cloudSync.lastError || 'Verifique a conexão'}`
                : isCloudVerified
                ? 'Sincronizado com Supabase (public.nexus_kv)'
                : 'Sessão Local Persistida (localStorage)'}
            </span>
          </div>
          <span>NEXUS Cloud (Netlify + Supabase)</span>
        </div>

      </div>
    </div>
  );
};

