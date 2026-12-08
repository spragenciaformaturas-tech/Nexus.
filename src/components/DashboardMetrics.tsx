import React from 'react';
import { Comissao, Tarefa, Reuniao } from '../types';
import { Layers } from 'lucide-react';

interface DashboardMetricsProps {
  comissoes: Comissao[];
  tarefas: Tarefa[];
  reunioes: Reuniao[];
}

export default function DashboardMetrics({ comissoes, tarefas, reunioes }: DashboardMetricsProps) {
  // Calculations
  const activeCommissions = comissoes.length;
  
  // Semaphore counts
  const greenCount = comissoes.filter(c => c.statusAlert === 'green').length;
  const yellowCount = comissoes.filter(c => c.statusAlert === 'yellow').length;
  const redCount = comissoes.filter(c => c.statusAlert === 'red').length;

  return (
    <div className="mb-8" id="global-status-banner">
      {/* Health Status Semaphores */}
      <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl p-5 shadow-sm flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center space-x-4">
          <div className="p-2 bg-[#C9A227]/10 text-[#C9A227] rounded-xl border border-[#C9A227]/20">
            <Layers className="w-5 h-5 stroke-[1.5]" />
          </div>
          <div>
            <span className="text-xs font-mono text-[#7A7A7A] font-semibold uppercase tracking-wider block">Status Operacional Geral</span>
            <h3 className="text-base font-bold mt-0.5 text-white">{activeCommissions} Comissões sob Gestão</h3>
          </div>
        </div>
        
        {/* Visual Semaphores - Elegant, non-saturated colors */}
        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          <div className="flex items-center space-x-2 bg-[#C0392B]/10 border border-[#C0392B]/25 px-4 py-2 rounded-xl justify-center flex-1 md:flex-none md:min-w-[120px]">
            <span className="w-2.5 h-2.5 rounded-full bg-[#C0392B] animate-pulse" />
            <span className="text-xs font-bold text-[#C0392B]">{redCount} Alerta</span>
          </div>
          <div className="flex items-center space-x-2 bg-[#D4A017]/10 border border-[#D4A017]/25 px-4 py-2 rounded-xl justify-center flex-1 md:flex-none md:min-w-[120px]">
            <span className="w-2.5 h-2.5 rounded-full bg-[#D4A017]" />
            <span className="text-xs font-bold text-[#D4A017]">{yellowCount} Atenção</span>
          </div>
          <div className="flex items-center space-x-2 bg-[#2E8B57]/10 border border-[#2E8B57]/25 px-4 py-2 rounded-xl justify-center flex-1 md:flex-none md:min-w-[120px]">
            <span className="w-2.5 h-2.5 rounded-full bg-[#2E8B57]" />
            <span className="text-xs font-bold text-[#2E8B57]">{greenCount} Seguro</span>
          </div>
        </div>
      </div>
    </div>
  );
}
