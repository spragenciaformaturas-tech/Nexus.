import React from 'react';
import { AlertTriangle, ShieldAlert, ArrowRight, Activity, Eye, CheckCircle2 } from 'lucide-react';
import { CriticalClassItem } from '../types/executiveDashboardTypes';

interface CriticalClassesSectionProps {
  criticalClasses: CriticalClassItem[];
  onNavigateToTab?: (tab: string, arg?: any) => void;
}

export const CriticalClassesSection: React.FC<CriticalClassesSectionProps> = ({
  criticalClasses,
  onNavigateToTab
}) => {
  return (
    <div className="bg-[#171717] border border-[#222222] rounded-2xl p-5 md:p-6 shadow-xl mb-6">
      <div className="flex items-center justify-between pb-4 border-b border-[#222222] mb-5">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-lg bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400">
            <ShieldAlert className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">Turmas em Atenção Crítica & Risco Operacional</h2>
            <p className="text-xs text-[#7A7A7A] font-mono">Saúde operacional degradada ou alertas manuais de divergência</p>
          </div>
        </div>
        <span className="text-xs font-mono font-bold text-rose-400 bg-rose-500/10 px-3 py-1 rounded-md border border-rose-500/30">
          {criticalClasses.length} Turmas no Radar
        </span>
      </div>

      {criticalClasses.length === 0 ? (
        <div className="bg-[#0B0B0B] border border-[#222222] rounded-xl p-8 text-center">
          <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto mb-2 opacity-80" />
          <h3 className="text-sm font-bold text-white mb-1">Nenhuma turma em estado crítico</h3>
          <p className="text-xs text-[#7A7A7A] font-mono">
            Todas as comissões estão operando com Health Score saudável e sem divergências reportadas.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {criticalClasses.map(item => {
            const levelColor = item.health.level === 'critico'
              ? 'text-rose-400 bg-rose-500/10 border-rose-500/30'
              : 'text-amber-400 bg-amber-500/10 border-amber-500/30';

            return (
              <div 
                key={item.comissao.id}
                className="bg-[#0B0B0B] border border-[#222222] hover:border-[#C9A227]/40 rounded-xl p-4 transition-all flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  
                  {/* Top Bar: Name & Health Score */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-white leading-tight">{item.comissao.name}</h3>
                      <p className="text-[10px] font-mono text-[#7A7A7A]">{item.comissao.university} • {item.comissao.course}</p>
                    </div>
                    <div className="text-right">
                      <span className={`text-xs font-black font-mono px-2 py-0.5 rounded border block ${levelColor}`}>
                        {item.health.score} pts
                      </span>
                      <span className="text-[9px] font-mono text-[#7A7A7A] uppercase">{item.health.level}</span>
                    </div>
                  </div>

                  {/* Reasons list */}
                  <div className="bg-[#171717] p-2.5 rounded-lg border border-[#222222] space-y-1">
                    <span className="text-[10px] font-bold font-mono text-[#A0A0A0] uppercase block">Fatores de Atenção:</span>
                    {item.reasons.length > 0 ? (
                      <ul className="space-y-1">
                        {item.reasons.map((r, idx) => (
                          <li key={idx} className="text-[10px] font-mono text-rose-300 flex items-start space-x-1.5">
                            <span className="text-rose-400">•</span>
                            <span>{r}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-[10px] font-mono text-amber-300">
                        {item.alertReason || 'Alerta manual acionado pelo consultor responsável.'}
                      </p>
                    )}
                  </div>

                </div>

                {/* Card Footer: Action Button */}
                <div className="pt-2 border-t border-[#222222] flex items-center justify-between">
                  <span className="text-[10px] font-mono text-[#7A7A7A]">
                    {item.tarefasAtrasadasCount > 0 ? `${item.tarefasAtrasadasCount} tarefa(s) atrasada(s)` : 'Sem pendências graves'}
                  </span>

                  <button
                    onClick={() => onNavigateToTab?.('central360', { comissaoId: item.comissao.id })}
                    className="px-2.5 py-1 bg-[#C9A227]/10 hover:bg-[#C9A227]/20 border border-[#C9A227]/30 text-[#C9A227] text-[10px] font-bold rounded-lg transition-all flex items-center space-x-1 cursor-pointer"
                  >
                    <Eye className="w-3 h-3" />
                    <span>Inspecionar 360°</span>
                  </button>
                </div>

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
