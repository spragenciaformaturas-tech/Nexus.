import React from 'react';
import { LayoutGrid, Kanban, PlusCircle, Calculator, Search, X } from 'lucide-react';
import { WorkspaceTab } from '../types/types';

interface HeaderWorkspaceProps {
  activeTab: WorkspaceTab;
  setActiveTab: (tab: WorkspaceTab) => void;
  onOpenAddModal: () => void;
  onOpenSimulator: () => void;
  searchTerm: string;
  onSearchChange: (val: string) => void;
  totalTurmasCount: number;
}

export const HeaderWorkspace: React.FC<HeaderWorkspaceProps> = ({
  activeTab,
  setActiveTab,
  onOpenAddModal,
  onOpenSimulator,
  searchTerm,
  onSearchChange,
  totalTurmasCount
}) => {
  return (
    <div className="space-y-4">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[#171717] border border-[#2A2A2A] rounded-2xl p-5 shadow-xl">
        <div>
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-[#C9A227]/10 border border-[#C9A227]/30 rounded-xl text-[#C9A227]">
              <LayoutGrid className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-black text-white uppercase tracking-wide font-sans">
                Workspace Central das Turmas
              </h1>
              <p className="text-xs text-[#7A7A7A]">
                Gestão 360° do portfólio de turmas, jornada de formatura, negociações e checklists operacionais.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-3 w-full sm:w-auto">
          <button
            onClick={onOpenSimulator}
            className="px-3.5 py-2.5 bg-[#0B0B0B] hover:bg-[#2A2A2A] border border-[#2A2A2A] text-[#B8B8B8] hover:text-white rounded-xl text-xs font-mono font-bold flex items-center transition-all cursor-pointer shadow-md"
            title="Simular Cenários e Bônus"
          >
            <Calculator className="w-4 h-4 mr-2 text-[#C9A227]" />
            Simulador
          </button>

          <button
            onClick={onOpenAddModal}
            className="px-4 py-2.5 bg-[#C9A227] hover:bg-[#B8860B] text-black font-bold text-xs font-mono rounded-xl uppercase transition-all shadow-lg flex items-center cursor-pointer shrink-0"
          >
            <PlusCircle className="w-4 h-4 mr-2" />
            Nova Turma
          </button>
        </div>
      </div>

      {/* Navigation Tabs Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-[#2A2A2A] pb-0.5 gap-4">
        <div className="flex space-x-6">
          {[
            { id: 'portfolio', label: `Portfólio de Turmas (${totalTurmasCount})`, icon: LayoutGrid },
            { id: 'jornada', label: 'Jornada de Formatura (Kanban)', icon: Kanban },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as WorkspaceTab)}
                className={`flex items-center space-x-2 pb-3 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer relative ${
                  isActive ? 'text-[#C9A227]' : 'text-[#7A7A7A] hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 stroke-[1.5]" />
                <span>{item.label}</span>
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#C9A227]" />
                )}
              </button>
            );
          })}
        </div>

        {/* Quick Search */}
        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#7A7A7A]" />
          <input
            type="text"
            placeholder="Buscar por turma, curso, universidade..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl pl-9 pr-8 py-1.5 text-xs text-white placeholder-[#7A7A7A] focus:outline-none focus:border-[#C9A227]"
          />
          {searchTerm && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7A7A7A] hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
