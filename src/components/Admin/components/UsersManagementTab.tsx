import React, { useState } from 'react';
import { Users, UserPlus, Lock, Unlock, Shield, Mail, KeyRound, CheckCircle2, AlertCircle } from 'lucide-react';
import { User, UserRole } from '../../../core/auth/types';
import { getRoleBadgeInfo } from '../../../core/auth';
import { validateUserForm } from '../utils/adminValidators';

interface UsersManagementTabProps {
  users: User[];
  isAdminUser: boolean;
  onToggleBlockUser: (userId: string) => void;
  onUpdateUserRole: (userId: string, newRole: UserRole) => void;
  onCreateUser: (newUser: Partial<User>) => boolean;
}

export const UsersManagementTab: React.FC<UsersManagementTabProps> = ({
  users,
  isAdminUser,
  onToggleBlockUser,
  onUpdateUserRole,
  onCreateUser
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formRole, setFormRole] = useState<UserRole>('OPERACIONAL');
  const [formJobTitle, setFormJobTitle] = useState('');
  const [formErrors, setFormErrors] = useState<string[]>([]);

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateUserForm({ name: formName, email: formEmail, role: formRole });
    if (!validation.valid) {
      setFormErrors(validation.errors);
      return;
    }

    const success = onCreateUser({
      name: formName,
      email: formEmail,
      role: formRole,
      jobTitle: formJobTitle || undefined,
      status: 'active'
    });

    if (success) {
      setIsModalOpen(false);
      setFormName('');
      setFormEmail('');
      setFormRole('OPERACIONAL');
      setFormJobTitle('');
      setFormErrors([]);
    }
  };

  return (
    <div className="bg-[#171717] border border-[#222222] rounded-2xl p-6 shadow-xl space-y-6">
      
      {/* Tab Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#222222]">
        <div className="flex items-center space-x-3">
          <Users className="w-5 h-5 text-[#C9A227]" />
          <div>
            <h2 className="text-base font-bold text-white">Gestão de Usuários e Acessos</h2>
            <p className="text-xs text-[#A0A0A0]">Listagem de contas ativas, atribuição de cargos, redefinição de senhas e bloqueio.</p>
          </div>
        </div>

        {isAdminUser && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold text-[#0B0B0B] bg-[#C9A227] hover:bg-[#D4AC2B] transition-all cursor-pointer shadow-md shadow-[#C9A227]/10"
          >
            <UserPlus className="w-4 h-4" />
            <span>Cadastrar Usuário</span>
          </button>
        )}
      </div>

      {/* Users Table */}
      <div className="overflow-x-auto overflow-y-auto max-h-[520px] nexus-scrollbar">
        <table className="w-full min-w-[760px] text-left text-xs text-[#A0A0A0]">
          <thead className="bg-[#0B0B0B] text-[#7A7A7A] uppercase font-mono text-[10px] border-b border-[#222222]">
            <tr>
              <th className="py-3 px-4">Usuário</th>
              <th className="py-3 px-4">Cargo / Função</th>
              <th className="py-3 px-4">Perfil RBAC</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">Último Acesso</th>
              <th className="py-3 px-4 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#222222]">
            {users.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 px-4 text-center text-xs text-[#7A7A7A] font-mono">
                  Nenhum usuário cadastrado no momento. Clique em <strong className="text-[#C9A227]">Cadastrar Usuário</strong> para incluir os acessos reais da equipe.
                </td>
              </tr>
            ) : users.map(u => {
              const roleInfo = getRoleBadgeInfo(u.role);
              const isBlocked = u.status === 'blocked';

              return (
                <tr key={u.id} className="hover:bg-[#1C1C1C] transition-colors">
                  <td className="py-3.5 px-4 font-medium text-white">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-full bg-[#C9A227]/10 border border-[#C9A227]/20 flex items-center justify-center font-bold text-xs text-[#C9A227] overflow-hidden">
                        {u.avatarUrl ? (
                          <img src={u.avatarUrl} alt={u.name} className="w-full h-full object-cover" />
                        ) : (
                          u.name.slice(0, 2).toUpperCase()
                        )}
                      </div>
                      <div>
                        <div className="font-bold text-white leading-none">{u.name}</div>
                        <div className="text-[10px] font-mono text-[#7A7A7A] mt-1">{u.email}</div>
                      </div>
                    </div>
                  </td>

                  <td className="py-3.5 px-4 font-mono text-white">
                    {u.jobTitle || 'Especialista'}
                  </td>

                  <td className="py-3.5 px-4">
                    {isAdminUser ? (
                      <select
                        value={u.role}
                        onChange={e => onUpdateUserRole(u.id, e.target.value as UserRole)}
                        className="bg-[#0B0B0B] border border-[#333333] text-white text-[11px] rounded px-2 py-1 font-mono focus:outline-none focus:border-[#C9A227]"
                      >
                        <option value="ADMIN">ADMIN</option>
                        <option value="DIRETOR">DIRETOR</option>
                        <option value="CONSULTOR_COMERCIAL">CONSULTOR_COMERCIAL</option>
                        <option value="OPERACIONAL">OPERACIONAL</option>
                        <option value="FINANCEIRO">FINANCEIRO</option>
                      </select>
                    ) : (
                      <span className={`text-[9px] font-mono px-2 py-0.5 rounded border ${roleInfo.colorClass}`}>
                        {roleInfo.label}
                      </span>
                    )}
                  </td>

                  <td className="py-3.5 px-4">
                    <span className={`inline-flex items-center space-x-1.5 text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                      isBlocked ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${isBlocked ? 'bg-rose-400' : 'bg-emerald-400'}`} />
                      <span>{isBlocked ? 'BLOQUEADO' : 'ATIVO'}</span>
                    </span>
                  </td>

                  <td className="py-3.5 px-4 font-mono text-[10px] text-[#7A7A7A]">
                    {u.lastLogin ? new Date(u.lastLogin).toLocaleString('pt-BR') : 'Nunca'}
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    {isAdminUser && (
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => onToggleBlockUser(u.id)}
                          className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                            isBlocked 
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20'
                              : 'bg-rose-500/10 text-rose-400 border-rose-500/20 hover:bg-rose-500/20'
                          }`}
                          title={isBlocked ? "Desbloquear Usuário" : "Bloquear Usuário"}
                        >
                          {isBlocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Modal de Cadastro de Usuário */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#171717] border border-[#222222] rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-[#222222]">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <UserPlus className="w-4 h-4 text-[#C9A227]" />
                <span>Cadastrar Novo Usuário</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-[#7A7A7A] hover:text-white font-mono text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            {formErrors.length > 0 && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-xl space-y-1">
                {formErrors.map((err, i) => (
                  <p key={i}>• {err}</p>
                ))}
              </div>
            )}

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-[#A0A0A0] mb-1">Nome Completo *</label>
                <input
                  type="text"
                  value={formName}
                  onChange={e => setFormName(e.target.value)}
                  placeholder="Nome completo do colaborador"
                  className="w-full px-3.5 py-2 bg-[#0B0B0B] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#C9A227]"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-[#A0A0A0] mb-1">E-mail Corporativo *</label>
                <input
                  type="email"
                  value={formEmail}
                  onChange={e => setFormEmail(e.target.value)}
                  placeholder="colaborador@empresa.com.br"
                  className="w-full px-3.5 py-2 bg-[#0B0B0B] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#C9A227]"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-[#A0A0A0] mb-1">Cargo / Título Oficial</label>
                <input
                  type="text"
                  value={formJobTitle}
                  onChange={e => setFormJobTitle(e.target.value)}
                  placeholder="ex: Coordenador de Logística"
                  className="w-full px-3.5 py-2 bg-[#0B0B0B] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#C9A227]"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-[#A0A0A0] mb-1">Perfil RBAC *</label>
                <select
                  value={formRole}
                  onChange={e => setFormRole(e.target.value as UserRole)}
                  className="w-full px-3.5 py-2 bg-[#0B0B0B] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#C9A227]"
                >
                  <option value="ADMIN">ADMIN (Administrador Completo)</option>
                  <option value="DIRETOR">DIRETOR (Visão Geral e BI Executivo)</option>
                  <option value="CONSULTOR_COMERCIAL">CONSULTOR_COMERCIAL (Funil de Vendas)</option>
                  <option value="OPERACIONAL">OPERACIONAL (Logística, Turmas e Agenda)</option>
                  <option value="FINANCEIRO">FINANCEIRO (Contas e Comissões)</option>
                </select>
              </div>

              <div className="pt-3 flex items-center justify-end space-x-3 border-t border-[#222222]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-[#7A7A7A] hover:text-white cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#C9A227] hover:bg-[#D4AC2B] text-[#0B0B0B] text-xs font-bold rounded-xl transition-all cursor-pointer"
                >
                  Salvar Usuário
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
