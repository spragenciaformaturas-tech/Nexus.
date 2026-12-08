import React from 'react';
import { History, Shield, Calendar, DollarSign, CheckSquare, FolderPlus, MapPin, User, Tag } from 'lucide-react';
import { TimelineEvent } from '../../Timeline/types/timelineTypes';

interface Central360TimelineSectionProps {
  events: TimelineEvent[];
}

export const Central360TimelineSection: React.FC<Central360TimelineSectionProps> = ({ events }) => {
  const getCategoryBadge = (categoria?: string) => {
    switch (categoria) {
      case 'atendimento':
        return <span className="bg-purple-500/10 text-purple-400 border border-purple-500/20 px-2 py-0.5 rounded text-[9px] font-mono uppercase font-bold">Atendimento</span>;
      case 'operacional':
        return <span className="bg-sky-500/10 text-sky-400 border border-sky-500/20 px-2 py-0.5 rounded text-[9px] font-mono uppercase font-bold">Operacional</span>;
      case 'financeiro':
        return <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded text-[9px] font-mono uppercase font-bold">Financeiro</span>;
      case 'logistica':
        return <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded text-[9px] font-mono uppercase font-bold">Logística</span>;
      default:
        return <span className="bg-[#0B0B0B] text-[#A0A0A0] border border-[#222222] px-2 py-0.5 rounded text-[9px] font-mono uppercase font-bold">Geral</span>;
    }
  };

  return (
    <div className="bg-[#171717] border border-[#222222] rounded-xl p-5 shadow-lg text-white">
      <div className="flex items-center justify-between pb-3 border-b border-[#222222] mb-4">
        <div className="flex items-center space-x-2">
          <History className="w-4 h-4 text-[#C9A227]" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider font-sans">
            Timeline Integrada (Auditoria Imutável)
          </h3>
        </div>
        <span className="text-[10px] font-mono text-[#A0A0A0] bg-[#0B0B0B] px-2 py-0.5 rounded border border-[#222222]">
          {events.length} Ocorrências
        </span>
      </div>

      {events.length === 0 ? (
        <div className="py-8 text-center text-[#A0A0A0] text-xs font-mono">
          Nenhum evento registrado no histórico desta turma.
        </div>
      ) : (
        <div className="relative pl-4 space-y-4 before:absolute before:left-1.5 before:top-2 before:bottom-2 before:w-[1.5px] before:bg-[#222222]">
          {events.slice(0, 8).map((evt) => (
            <div key={evt.id} className="relative group">
              {/* Timeline Bullet */}
              <div className="absolute -left-4 top-1 w-3 h-3 rounded-full bg-[#0B0B0B] border-2 border-[#C9A227] group-hover:scale-110 transition-transform" />

              <div className="bg-[#0B0B0B] border border-[#222222] rounded-lg p-3 text-xs space-y-1.5 hover:border-[#C9A227]/30 transition-all">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-white tracking-wide">{evt.titulo}</span>
                  <div className="flex items-center space-x-2 shrink-0">
                    {getCategoryBadge(evt.categoria)}
                    <span className="text-[10px] font-mono text-[#A0A0A0]">
                      {new Date(evt.timestamp).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}
                    </span>
                  </div>
                </div>

                <p className="text-[#A0A0A0] leading-relaxed text-[11px]">
                  {evt.descricao}
                </p>

                {evt.responsavel && (
                  <div className="pt-1 flex items-center space-x-1.5 text-[10px] text-[#A0A0A0] font-mono">
                    <User className="w-3 h-3 text-[#C9A227]" />
                    <span>Registrado por: <strong className="text-white">{evt.responsavel}</strong></span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
