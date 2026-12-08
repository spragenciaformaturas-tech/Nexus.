import React from 'react';
import { ListChecks, CheckCircle2, Circle } from 'lucide-react';
import { Checklist } from '../../../types';

interface Central360ChecklistSectionProps {
  checklists?: Checklist[];
  totalChecklistItems: number;
  completedChecklistItems: number;
  checklistPercent: number;
}

export const Central360ChecklistSection: React.FC<Central360ChecklistSectionProps> = ({
  checklists = [],
  totalChecklistItems,
  completedChecklistItems,
  checklistPercent
}) => {
  return (
    <div className="bg-[#171717] border border-[#222222] rounded-xl p-5 shadow-lg text-white">
      <div className="flex items-center justify-between pb-3 border-b border-[#222222] mb-4">
        <div className="flex items-center space-x-2">
          <ListChecks className="w-4 h-4 text-emerald-400" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider font-sans">
            Checklist Resumido de Atividades
          </h3>
        </div>
        <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
          {checklistPercent}% Concluído ({completedChecklistItems}/{totalChecklistItems})
        </span>
      </div>

      {/* Global Progress Bar */}
      <div className="w-full bg-[#0B0B0B] h-2 rounded-full mb-4 overflow-hidden border border-[#222222]">
        <div 
          className="bg-emerald-400 h-full rounded-full transition-all duration-500"
          style={{ width: `${checklistPercent}%` }}
        />
      </div>

      {checklists.length === 0 ? (
        <div className="py-6 text-center text-[#A0A0A0] text-xs font-mono">
          Nenhum checklist registrado nesta turma.
        </div>
      ) : (
        <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
          {checklists.map((chk) => (
            <div key={chk.id} className="bg-[#0B0B0B] border border-[#222222] rounded-lg p-3 text-xs space-y-2">
              <span className="font-bold text-white uppercase tracking-wide block border-b border-[#222222] pb-1">
                {chk.title}
              </span>
              <div className="space-y-1.5 pt-1">
                {chk.items && chk.items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between text-[11px]">
                    <div className="flex items-center space-x-2">
                      {item.done ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      ) : (
                        <Circle className="w-3.5 h-3.5 text-[#A0A0A0] shrink-0" />
                      )}
                      <span className={item.done ? 'line-through text-[#A0A0A0]' : 'text-white'}>
                        {item.text}
                      </span>
                    </div>
                    {item.dueDate && (
                      <span className="text-[10px] font-mono text-[#A0A0A0]">{item.dueDate}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
