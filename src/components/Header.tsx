import React from 'react';
import { Shield, Bell, Eye, EyeOff, Search } from 'lucide-react';
import { Comissao, Tarefa, Reuniao } from '../types';
import { useAuth, getRoleBadgeInfo, canAccessModule } from '../core/auth';
import { useFinancialPrivacy } from '../core/privacy/useFinancialPrivacy';
import { getTodayStrSaoPaulo } from '../utils/dateUtils';
import { CloudSyncIndicator } from './CloudSyncIndicator';

interface HeaderProps {
  comissoes: Comissao[];
  tarefas: Tarefa[];
  reunioes: Reuniao[];
  activeAlertsCount: number;
  completedTasksCount: number;
  totalTasksCount: number;
  onNavigate: (tab: string) => void;
  currentTab: string;
  isAdmin: boolean;
  onToggleAdmin: (val: boolean) => void;
  onOpenSearch?: () => void;
}

export default function Header({
  comissoes,
  tarefas,
  reunioes,
  activeAlertsCount,
  completedTasksCount,
  totalTasksCount,
  onNavigate,
  currentTab,
  isAdmin,
  onToggleAdmin,
  onOpenSearch
}: HeaderProps) {
  const { user, openLoginModal } = useAuth();
  const [showNotifications, setShowNotifications] = React.useState(false);

  const roleInfo = user ? getRoleBadgeInfo(user.role) : null;

  // --- PRIVACY MODE STATE (GLOBAL VIA USEFINANCIALPRIVACY) ---
  const { hideFinancialValues, toggleHideFinancialValues } = useFinancialPrivacy();

  // Dynamic status evaluation
  const percent = totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0;
  let statusLabel = 'Excelente';
  let statusColor = 'text-emerald-500';

  if (activeAlertsCount >= 3 || percent < 50) {
    statusLabel = 'Crítico';
    statusColor = 'text-[#C0392B]';
  } else if (activeAlertsCount > 0 || percent < 80) {
    statusLabel = 'Atenção';
    statusColor = 'text-[#D4A017]';
  } else {
    statusLabel = 'Excelente';
    statusColor = 'text-emerald-500';
  }

  // Dynamic Mural Operacional Alertas
  const dynamicAlerts = React.useMemo(() => {
    const list: { id: string; text: string; type: 'contact' | 'meeting' | 'document' | 'task' }[] = [];
    const TODAY_STR = getTodayStrSaoPaulo();
    const TODAY = new Date(TODAY_STR);

    // 1. Sem contato (overdue contact)
    comissoes.forEach(c => {
      const last = new Date(c.lastContactDate || TODAY_STR);
      const diffTime = Math.abs(TODAY.getTime() - last.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays >= c.contactFrequencyDays) {
        list.push({
          id: `alert-contact-${c.id}`,
          text: `Turma de ${c.name} sem contato há ${diffDays} dias.`,
          type: 'contact'
        });
      }
    });

    // 2. Reunião / Compromissos hoje
    reunioes.forEach(r => {
      if (r.dateTime.startsWith(TODAY_STR) && r.status === 'scheduled') {
        const comissao = comissoes.find(c => c.id === r.linkedComissaoId);
        const name = comissao ? comissao.name : 'Geral';
        const [_, time] = r.dateTime.split('T');
        list.push({
          id: `alert-meeting-${r.id}`,
          text: `${name} possui compromisso (${r.type === 'meet' ? 'Meet' : 'Presencial'}) hoje às ${time}.`,
          type: 'meeting'
        });
      }
    });

    // 3. Aguarda assinatura de contrato
    comissoes.forEach(c => {
      c.documents.forEach(doc => {
        if (doc.status === 'pending' || doc.status === 'sent') {
          list.push({
            id: `alert-doc-${doc.id}`,
            text: `${c.name} aguarda assinatura do documento: ${doc.name}.`,
            type: 'document'
          });
        }
      });
    });

    // 4. Tarefas atrasadas
    comissoes.forEach(c => {
      const hasOverdueTasks = tarefas.some(t => !t.done && t.linkedComissaoId === c.id && new Date(t.dueDate) < TODAY);
      if (hasOverdueTasks) {
        list.push({
          id: `alert-task-${c.id}`,
          text: `Comissão de Formatura de ${c.name} possui tarefas atrasadas.`,
          type: 'task'
        });
      }
    });

    return list;
  }, [comissoes, tarefas, reunioes]);

  return (
    <header className="bg-[#0E0E0E]/95 backdrop-blur-md border-b border-[#1A1A1A] sticky top-0 z-50 text-white shadow-xl">
      {/* Row 1: Logo + All Primary Modules (full visibility, priority) + Account Access (far right) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap lg:flex-nowrap items-center justify-between gap-x-4 gap-y-2 py-2.5">
          
          {/* Logo and App Title */}
          <div className="flex items-center space-x-2.5 shrink-0 order-1">
            <div className="bg-[#0B0B0B] text-[#C9A227] p-1.5 rounded-lg border border-[#0F4C81]/30 flex items-center justify-center shadow-md shadow-[#0F4C81]/10">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" id="logo-icon">
                <path d="M6 18V6l12 12V6" />
                <circle cx="6" cy="6" r="1.5" fill="currentColor" />
                <circle cx="6" cy="18" r="1.5" fill="currentColor" />
                <circle cx="18" cy="6" r="1.5" fill="currentColor" />
                <circle cx="18" cy="18" r="1.5" fill="currentColor" />
              </svg>
            </div>
            <div className="flex flex-col justify-center">
              <h1 className="text-xs font-black tracking-widest text-[#C9A227] font-sans leading-none uppercase">NEXUS</h1>
              <span className="block text-[9px] text-[#A0A0A0] font-sans mt-0.5 leading-none">Central de Operações</span>
            </div>
          </div>

          {/* Primary Modules Navigation - Always 100% visible, no scroll or hidden tabs */}
          <nav
            className="w-full lg:w-auto lg:flex-1 flex flex-wrap items-center justify-center gap-x-4 xl:gap-x-6 gap-y-1.5 order-3 lg:order-2 pt-1.5 lg:pt-0 border-t border-[#181818] lg:border-t-0"
            id="main-navigation"
          >
            {[
              { id: 'dashboard', label: 'Dashboard' },
              { id: 'central360', label: 'Central 360°' },
              { id: 'turmas', label: 'Turmas' },
              { id: 'planejamento', label: 'Planejamento' },
              { id: 'comercial', label: 'Comercial' },
              { id: 'deslocamentos', label: 'Deslocamentos' },
              { id: 'configuracoes', label: 'Configurações' },
            ].filter((tab) => canAccessModule(user, tab.id)).map((tab) => {
              const isActive = currentTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`tab-${tab.id}`}
                  onClick={() => onNavigate(tab.id)}
                  className={`relative py-1.5 flex items-center whitespace-nowrap text-[11px] xl:text-xs font-semibold tracking-wider uppercase transition-all duration-200 cursor-pointer border-b-2 ${
                    isActive
                      ? 'text-[#C9A227] border-[#C9A227]'
                      : 'text-[#A0A0A0] hover:text-white border-transparent'
                  }`}
                >
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Account Access & Identification - Far Right */}
          <div className="flex items-center space-x-2.5 shrink-0 order-2 lg:order-3 lg:border-l lg:border-[#1A1A1A] lg:pl-4">
            <button
              onClick={openLoginModal}
              className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-[10px] transition-all border cursor-pointer overflow-hidden shrink-0 ${
                user?.role === 'ADMIN'
                  ? 'bg-[#C9A227] text-[#0B0B0B] border-[#C9A227] shadow-[0_0_8px_rgba(201,162,39,0.3)]'
                  : 'bg-[#C9A227]/10 text-[#C9A227] border-[#C9A227]/20 hover:bg-[#C9A227]/20'
              }`}
              title="Abrir Central de Autenticação e Perfis RBAC"
            >
              {user?.avatarUrl ? (
                <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
              ) : user ? (
                user.name.slice(0, 2).toUpperCase()
              ) : (
                <Shield className="w-3.5 h-3.5" />
              )}
            </button>
            <div className="hidden sm:block text-left">
              <div className="text-[11px] font-bold text-white leading-none flex items-center gap-1.5">
                <span className="max-w-[135px] truncate">{user?.name || 'Administrador NEXUS'}</span>
                {roleInfo && (
                  <span className={`text-[8px] font-mono px-1 rounded uppercase font-bold tracking-wider border ${roleInfo.colorClass}`}>
                    {roleInfo.label}
                  </span>
                )}
              </div>
              <button
                onClick={openLoginModal}
                className="text-[8.5px] text-[#7A7A7A] hover:text-[#C9A227] uppercase tracking-wider leading-none mt-1 font-mono transition-all text-left block bg-transparent border-0 p-0 cursor-pointer outline-none"
              >
                {user?.jobTitle ? `🛡️ ${user.jobTitle}` : '🛡️ Central RBAC v2.0'}
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Row 2: Complementary Compact Bar below the menu */}
      <div className="border-t border-[#181818] bg-[#0B0B0B]/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex flex-wrap items-center justify-end gap-2 sm:gap-3">
          {/* Cloud Sync Status Indicator (public.nexus_kv) */}
          <CloudSyncIndicator />

          {/* Global Search Button Trigger */}
          <button
            onClick={onOpenSearch}
            className="px-2 py-1 rounded-md border border-[#262626] bg-[#141414] hover:bg-[#222222] hover:border-[#333333] transition-all cursor-pointer flex items-center space-x-1.5 text-[10px] text-[#A0A0A0] hover:text-white"
            title="Pesquisar em toda a plataforma (Ctrl+K)"
          >
            <Search className="w-3 h-3 text-[#C9A227]" />
            <span className="font-sans font-semibold">Buscar</span>
            <kbd className="hidden sm:inline-block text-[8.5px] font-mono text-[#7A7A7A] bg-[#0B0B0B] border border-[#2A2A2A] rounded px-1">Ctrl+K</kbd>
          </button>

          {/* Hide/Reveal Financial Values Toggle Button */}
          <button
            onClick={toggleHideFinancialValues}
            className={`px-2 py-1 rounded-md border transition-all cursor-pointer flex items-center space-x-1 text-[9.5px] font-mono font-bold ${
              hideFinancialValues
                ? 'bg-[#C9A227]/15 border-[#C9A227]/40 text-[#C9A227]'
                : 'bg-[#141414] text-[#A0A0A0] hover:text-white border-[#262626] hover:bg-[#222222]'
            }`}
            title={hideFinancialValues ? "Exibir valores financeiros" : "Ocultar valores financeiros"}
          >
            {hideFinancialValues ? (
              <>
                <EyeOff className="w-3 h-3 text-[#C9A227]" />
                <span className="uppercase tracking-wider">Oculto</span>
              </>
            ) : (
              <>
                <Eye className="w-3 h-3 text-[#A0A0A0]" />
                <span className="uppercase tracking-wider">Visível</span>
              </>
            )}
          </button>

          {/* Notifications Trigger */}
          <div className="relative flex items-center">
            <button
              id="notification-bell"
              onClick={() => setShowNotifications(!showNotifications)}
              className="px-2 py-1 text-[#A0A0A0] hover:text-white bg-[#141414] hover:bg-[#222222] border border-[#262626] rounded-md relative transition-all cursor-pointer flex items-center space-x-1.5 text-[10px] font-mono"
              title="Mural Operacional e Alertas"
            >
              <Bell className="w-3.5 h-3.5 stroke-[1.75]" />
              {dynamicAlerts.length > 0 && (
                <span className="inline-flex items-center justify-center min-w-[16px] h-4 px-1 rounded-full bg-[#C0392B] text-white text-[9px] font-bold">
                  {dynamicAlerts.length}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 top-full mt-2 w-88 max-w-[calc(100vw-2rem)] bg-[#171717] border border-[#222222] rounded-xl shadow-2xl p-4 z-50 text-white">
                <div className="flex justify-between items-center pb-2.5 border-b border-[#222222] mb-3">
                  <span className="text-[10px] font-mono text-[#7A7A7A] font-bold uppercase tracking-wider">Mural Operacional</span>
                  <span className="bg-[#C9A227]/10 text-[#C9A227] text-[9px] px-2 py-0.5 rounded font-mono font-bold uppercase tracking-wider">
                    {dynamicAlerts.length} Ativos
                  </span>
                </div>
                {dynamicAlerts.length === 0 ? (
                  <div className="py-6 text-center text-[#7A7A7A] text-xs font-mono">
                    Todas as operações estão em dia.
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                    {dynamicAlerts.map((alert, idx) => (
                      <div key={idx} className="p-2.5 bg-[#0B0B0B] border border-[#222222] rounded-lg text-[11px] font-sans flex items-start space-x-2">
                        <span className="text-[#C9A227] mt-0.5 shrink-0 font-bold">•</span>
                        <span className="text-[#A0A0A0] leading-relaxed">{alert.text}</span>
                      </div>
                    ))}
                  </div>
                )}
                <button
                  onClick={() => {
                    onNavigate('dashboard');
                    setShowNotifications(false);
                  }}
                  className="w-full mt-3 text-center text-xs text-[#C9A227] hover:text-[#B8860B] font-bold transition-all border-t border-[#222222] pt-2.5 uppercase tracking-widest font-mono cursor-pointer"
                >
                  Ver Central de Controle
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
