import React from 'react';
import { Faculdade, CalendarioEvento, Comissao } from '../types';
import { Settings, School, Calendar, ShieldCheck } from 'lucide-react';
import CadastroFaculdades from './CadastroFaculdades';
import CalendarioAcademico from './CalendarioAcademico';
import AdminModule from './Admin';

interface ConfiguracoesProps {
  faculdades: Faculdade[];
  onAddFaculdade: (name: string) => void;
  onUpdateFaculdade: (id: string, name: string, active: boolean) => void;
  eventosAcademicos: CalendarioEvento[];
  comissoes: Comissao[];
  onAddEvento: (evento: CalendarioEvento) => void;
  onUpdateEvento: (evento: CalendarioEvento) => void;
  onDeleteEvento: (id: string) => void;
}

type ConfigTab = 'admin' | 'faculdades' | 'calendario';

export default function Configuracoes({
  faculdades,
  onAddFaculdade,
  onUpdateFaculdade,
  eventosAcademicos,
  comissoes,
  onAddEvento,
  onUpdateEvento,
  onDeleteEvento
}: ConfiguracoesProps) {
  const [activeTab, setActiveTab] = React.useState<ConfigTab>('admin');

  return (
    <div className="space-y-6" id="configuracoes-module">
      
      {/* SECTION TABS HEADER */}
      <div className="flex border-b border-[#2A2A2A] pb-1 space-x-6 overflow-x-auto nexus-scrollbar-x">
        {[
          { id: 'admin', label: 'Administração da Plataforma', icon: ShieldCheck },
          { id: 'faculdades', label: 'Cadastro de Instituições', icon: School },
          { id: 'calendario', label: 'Calendário Acadêmico & Pré-Eventos', icon: Calendar },
        ].map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as ConfigTab)}
              className={`flex items-center space-x-2 pb-3 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer relative whitespace-nowrap shrink-0 ${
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

      {/* CONTENT SWITCHER */}
      <div className="pt-2 animate-in fade-in duration-200">
        {activeTab === 'admin' && (
          <AdminModule />
        )}

        {activeTab === 'faculdades' && (
          <CadastroFaculdades
            faculdades={faculdades}
            onAddFaculdade={onAddFaculdade}
            onUpdateFaculdade={onUpdateFaculdade}
          />
        )}

        {activeTab === 'calendario' && (
          <CalendarioAcademico
            eventos={eventosAcademicos}
            comissoes={comissoes}
            faculdades={faculdades}
            onAddEvento={onAddEvento}
            onUpdateEvento={onUpdateEvento}
            onDeleteEvento={onDeleteEvento}
          />
        )}
      </div>

    </div>
  );
}
