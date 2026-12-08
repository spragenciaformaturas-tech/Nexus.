import React from 'react';
import { Layers, FileText, CheckSquare, Sparkles, MapPin, ArrowUpRight } from 'lucide-react';
import { OperationalSummary } from '../types/executiveDashboardTypes';
import { ViagemDeslocamento } from '../../GestaoDeslocamentos/types';

interface OperationalOverviewSectionProps {
  operational: OperationalSummary;
  proximasViagens: ViagemDeslocamento[];
  onNavigateToTab?: (tab: string, arg?: any) => void;
}

export const OperationalOverviewSection: React.FC<OperationalOverviewSectionProps> = ({
  operational,
  proximasViagens,
  onNavigateToTab
}) => {
  return (
    <div className="bg-[#171717] border border-[#222222] rounded-2xl p-5 md:p-6 shadow-xl mb-6">
      <div className="flex items-center justify-between pb-4 border-b border-[#222222] mb-5">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-lg bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">Resumo Operacional, Documentos & Pré-Eventos</h2>
            <p className="text-xs text-[#7A7A7A] font-mono">Governança documental, progresso de checklists e viagens agendadas</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        
        {/* Documentos & Minutas Pendentes */}
        <div className="bg-[#0B0B0B] border border-[#222222] rounded-xl p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#222222]">
              <div className="flex items-center space-x-2 text-xs font-bold font-mono text-purple-400">
                <FileText className="w-4 h-4" />
                <span>Minutas & Documentos</span>
              </div>
              <span className="text-[10px] font-mono text-[#7A7A7A]">
                {operational.documentosAssinados} / {operational.documentosTotais} Assinados
              </span>
            </div>

            <div className="space-y-2 mb-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#A0A0A0]">Pendentes de Assinatura:</span>
                <span className="font-mono font-bold text-amber-400">{operational.documentosPendentes.length} doc(s)</span>
              </div>

              {operational.documentosPendentes.length > 0 ? (
                <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                  {operational.documentosPendentes.slice(0, 4).map(doc => (
                    <div key={doc.id} className="bg-[#171717] border border-[#222222] p-2 rounded text-[10px] font-mono flex items-center justify-between">
                      <span className="text-white font-bold truncate max-w-[150px]">{doc.title}</span>
                      <span className="text-amber-400 bg-amber-400/10 px-1.5 py-0.5 rounded border border-amber-400/30">
                        {doc.status || 'pendente'}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#7A7A7A] font-mono italic py-2">Todos os documentos estão assinados e validados.</p>
              )}
            </div>
          </div>

          <button
            onClick={() => onNavigateToTab?.('turmas')}
            className="w-full py-2 bg-[#171717] hover:bg-[#222222] border border-[#222222] text-xs font-mono font-bold text-white rounded-lg transition-all flex items-center justify-center space-x-1 cursor-pointer"
          >
            <span>Gerenciar no Workspace</span>
          </button>
        </div>

        {/* Checklists & Progresso Executivo */}
        <div className="bg-[#0B0B0B] border border-[#222222] rounded-xl p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#222222]">
              <div className="flex items-center space-x-2 text-xs font-bold font-mono text-emerald-400">
                <CheckSquare className="w-4 h-4" />
                <span>Checklists Operacionais</span>
              </div>
              <span className="text-[10px] font-mono text-emerald-400 font-bold">
                {operational.checklistsConcluidosPercent}% Concluído
              </span>
            </div>

            <div className="space-y-3 mb-3">
              <div className="w-full bg-[#171717] h-2 rounded-full overflow-hidden border border-[#222222]">
                <div 
                  className="bg-emerald-400 h-full transition-all duration-500" 
                  style={{ width: `${operational.checklistsConcluidosPercent}%` }} 
                />
              </div>

              <div className="grid grid-cols-2 gap-2 text-center">
                <div className="bg-[#171717] p-2 rounded-lg border border-[#222222]">
                  <span className="text-[10px] font-mono text-[#7A7A7A] block">Tarefas Atrasadas</span>
                  <span className="text-sm font-bold text-rose-400 font-mono">{operational.tarefasAtrasadas}</span>
                </div>
                <div className="bg-[#171717] p-2 rounded-lg border border-[#222222]">
                  <span className="text-[10px] font-mono text-[#7A7A7A] block">Tarefas Concluídas</span>
                  <span className="text-sm font-bold text-emerald-400 font-mono">{operational.tarefasConcluidas}</span>
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigateToTab?.('tarefas')}
            className="w-full py-2 bg-[#171717] hover:bg-[#222222] border border-[#222222] text-xs font-mono font-bold text-white rounded-lg transition-all flex items-center justify-center space-x-1 cursor-pointer"
          >
            <span>Central de Tarefas</span>
          </button>
        </div>

        {/* Próximas Viagens & Rotas */}
        <div className="bg-[#0B0B0B] border border-[#222222] rounded-xl p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#222222]">
              <div className="flex items-center space-x-2 text-xs font-bold font-mono text-[#C9A227]">
                <MapPin className="w-4 h-4" />
                <span>Próximas Viagens Logísticas</span>
              </div>
              <span className="text-[10px] font-mono text-[#7A7A7A]">{proximasViagens.length} Agendadas</span>
            </div>

            <div className="space-y-2 mb-3">
              {proximasViagens.length === 0 ? (
                <p className="text-xs text-[#7A7A7A] font-mono italic py-2">Nenhuma viagem agendada para os próximos dias.</p>
              ) : (
                <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                  {proximasViagens.slice(0, 3).map(v => (
                    <div key={v.id} className="bg-[#171717] border border-[#222222] p-2 rounded text-[10px] font-mono flex items-center justify-between">
                      <div>
                        <span className="text-white font-bold block">{v.cidade} {v.instituicao ? `(${v.instituicao})` : ''}</span>
                        <span className="text-[#7A7A7A] block">{v.data}</span>
                      </div>
                      <span className="text-purple-400 bg-purple-400/10 px-1.5 py-0.5 rounded border border-purple-400/30">
                        {v.motivo || 'Visita'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <button
            onClick={() => onNavigateToTab?.('deslocamentos')}
            className="w-full py-2 bg-[#171717] hover:bg-[#222222] border border-[#222222] text-xs font-mono font-bold text-white rounded-lg transition-all flex items-center justify-center space-x-1 cursor-pointer"
          >
            <span>Painel de Deslocamentos</span>
          </button>
        </div>

      </div>
    </div>
  );
};
