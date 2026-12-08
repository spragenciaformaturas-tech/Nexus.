import React from 'react';
import { CheckSquare, Clock, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Tarefa } from '../../../types';
import { getTodayStrSaoPaulo } from '../../../utils/dateUtils';

interface Central360TasksSectionProps {
  tasks: Tarefa[];
  totalTarefas: number;
  tarefasConcluidas: number;
  tarefasAtrasadas: number;
}

export const Central360TasksSection: React.FC<Central360TasksSectionProps> = ({
  tasks,
  totalTarefas,
  tarefasConcluidas,
  tarefasAtrasadas
}) => {
  const TODAY = new Date(getTodayStrSaoPaulo());

  const priorityBadges: Record<string, string> = {
    high: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
    medium: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    low: 'bg-blue-500/10 text-blue-400 border-blue-500/20'
  };

  const priorityLabels: Record<string, string> = {
    high: 'Alta',
    medium: 'Média',
    low: 'Baixa'
  };

  return (
    <div className="bg-[#171717] border border-[#222222] rounded-xl p-5 shadow-lg text-white">
      <div className="flex items-center justify-between pb-3 border-b border-[#222222] mb-4">
        <div className="flex items-center space-x-2">
          <CheckSquare className="w-4 h-4 text-sky-400" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider font-sans">
            Próximas Tarefas Operacionais
          </h3>
        </div>
        <div className="flex items-center space-x-2 text-[10px] font-mono">
          <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded">
            {tarefasConcluidas}/{totalTarefas} Feitas
          </span>
          {tarefasAtrasadas > 0 && (
            <span className="bg-rose-500/10 text-rose-400 border border-rose-500/20 px-2 py-0.5 rounded flex items-center space-x-1">
              <AlertTriangle className="w-3 h-3" />
              <span>{tarefasAtrasadas} Atrasadas</span>
            </span>
          )}
        </div>
      </div>

      {tasks.length === 0 ? (
        <div className="py-6 text-center text-[#A0A0A0] text-xs font-mono">
          Nenhuma tarefa cadastrada para esta comissão.
        </div>
      ) : (
        <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
          {tasks.slice(0, 6).map((task) => {
            const isOverdue = !task.done && new Date(task.dueDate) < TODAY;
            return (
              <div 
                key={task.id} 
                className={`p-3 rounded-lg border text-xs flex items-start justify-between gap-3 ${
                  task.done 
                    ? 'bg-[#0B0B0B]/50 border-[#222222] opacity-65' 
                    : isOverdue 
                    ? 'bg-rose-950/20 border-rose-500/30' 
                    : 'bg-[#0B0B0B] border-[#222222]'
                }`}
              >
                <div className="flex items-start space-x-2.5">
                  <div className="mt-0.5 shrink-0">
                    {task.done ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Clock className={`w-4 h-4 ${isOverdue ? 'text-rose-400' : 'text-[#A0A0A0]'}`} />
                    )}
                  </div>
                  <div>
                    <span className={`block font-medium ${task.done ? 'line-through text-[#A0A0A0]' : 'text-white'}`}>
                      {task.text}
                    </span>
                    <span className="text-[10px] font-mono text-[#A0A0A0] mt-0.5 block">
                      Vencimento: <strong className={isOverdue ? 'text-rose-400' : 'text-white'}>{task.dueDate}</strong>
                    </span>
                  </div>
                </div>

                <span className={`px-2 py-0.5 rounded text-[9px] font-mono uppercase font-bold border shrink-0 ${priorityBadges[task.priority] || priorityBadges.low}`}>
                  {priorityLabels[task.priority] || task.priority}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
