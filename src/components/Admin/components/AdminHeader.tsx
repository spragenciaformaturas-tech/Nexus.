import React from 'react';
import { Shield, Settings, Download, RotateCcw, AlertTriangle } from 'lucide-react';
import { User } from '../../../core/auth/types';

interface AdminHeaderProps {
  currentUser: User | null;
  isAdminUser: boolean;
  onExportBackup: () => void;
  onResetDefaults: () => void;
  onOpenLoginModal: () => void;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({
  currentUser,
  isAdminUser,
  onExportBackup,
  onResetDefaults,
  onOpenLoginModal
}) => {
  return (
    <div className="bg-[#171717] border border-[#222222] rounded-2xl p-6 shadow-xl mb-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Title & Status */}
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-[#C9A227]/10 border border-[#C9A227]/30 flex items-center justify-center text-[#C9A227] shadow-lg shadow-[#C9A227]/5">
            <Settings className="w-6 h-6 animate-spin-slow" />
          </div>
          <div>
            <div className="flex items-center space-x-3">
              <h1 className="text-xl font-bold text-white tracking-wide font-sans">
                Administração da Plataforma
              </h1>
              <span className="text-[10px] font-mono font-bold bg-[#C9A227]/10 text-[#C9A227] border border-[#C9A227]/30 px-2 py-0.5 rounded-full uppercase tracking-wider">
                NEXUS v2.1
              </span>
            </div>
            <p className="text-xs text-[#A0A0A0] mt-1 font-sans">
              Central de gestão de dados corporativos, parâmetros operacionais, regras comerciais, perfis RBAC e integrações.
            </p>
          </div>
        </div>

        {/* Global Action Controls */}
        <div className="flex flex-wrap items-center gap-3">
          {isAdminUser ? (
            <>
              <button
                onClick={onResetDefaults}
                className="flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#A0A0A0] hover:text-white bg-[#222222] hover:bg-[#2A2A2A] border border-[#333333] transition-all cursor-pointer"
                title="Restaurar todas as configurações para o padrão de fábrica"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#A0A0A0]" />
                <span>Restaurar Padrões</span>
              </button>

              <button
                onClick={onExportBackup}
                className="flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold text-[#0B0B0B] bg-[#C9A227] hover:bg-[#D4AC2B] border border-[#C9A227] shadow-md shadow-[#C9A227]/20 transition-all cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Exportar Backup JSON</span>
              </button>
            </>
          ) : (
            <button
              onClick={onOpenLoginModal}
              className="flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-400 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 transition-all cursor-pointer"
            >
              <AlertTriangle className="w-4 h-4" />
              <span>Modo Somente Leitura (Trocar para ADMIN)</span>
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
