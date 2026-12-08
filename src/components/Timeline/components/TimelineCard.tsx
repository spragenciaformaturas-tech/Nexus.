import React, { useState } from 'react';
import { TimelineEvent } from '../types/timelineTypes';
import { 
  formatTimelineDateTime, 
  getCategoryBadgeStyle, 
  getCriticalityBadgeStyle 
} from '../utils/timelineFormatters';
import { 
  FolderPlus, 
  GitCommit, 
  PhoneCall, 
  CheckSquare, 
  FileText, 
  Truck, 
  DollarSign, 
  Activity, 
  Clock, 
  User, 
  ChevronDown, 
  ChevronUp, 
  Maximize2 
} from 'lucide-react';

interface TimelineCardProps {
  event: TimelineEvent;
  onSelectDetail?: (event: TimelineEvent) => void;
}

export const TimelineCard: React.FC<TimelineCardProps> = ({ event, onSelectDetail }) => {
  const [expanded, setExpanded] = useState(false);

  // Seleciona ícone apropriado de acordo com a propriedade ou fallback
  const renderIcon = () => {
    const iconProps = { className: "w-4 h-4" };
    switch (event.icone || event.categoria) {
      case 'FolderPlus':
      case 'cadastro':
        return <FolderPlus {...iconProps} />;
      case 'GitCommit':
      case 'jornada':
        return <GitCommit {...iconProps} />;
      case 'PhoneCall':
      case 'atendimento':
        return <PhoneCall {...iconProps} />;
      case 'CheckSquare':
      case 'operacional':
        return <CheckSquare {...iconProps} />;
      case 'FileText':
      case 'juridico':
        return <FileText {...iconProps} />;
      case 'Truck':
      case 'logistica':
        return <Truck {...iconProps} />;
      case 'DollarSign':
      case 'financeiro':
        return <DollarSign {...iconProps} />;
      default:
        return <Activity {...iconProps} />;
    }
  };

  const categoryBadgeClass = getCategoryBadgeStyle(event.categoria);
  const criticalityBadgeClass = getCriticalityBadgeStyle(event.criticidade);

  return (
    <div className="relative group pl-6 pb-6 border-l border-zinc-800 last:border-l-transparent">
      {/* Indicador do Nó na Linha do Tempo */}
      <div className={`absolute -left-3 top-0 w-6 h-6 rounded-full border flex items-center justify-center transition-all shadow-md ${
        event.criticidade === 'critica'
          ? 'bg-red-950 border-red-500 text-red-400 shadow-red-500/20'
          : event.criticidade === 'alta'
          ? 'bg-amber-950 border-amber-500 text-amber-400'
          : 'bg-zinc-900 border-zinc-700 text-zinc-300 group-hover:border-[#C9A227] group-hover:text-[#C9A227]'
      }`}>
        {renderIcon()}
      </div>

      {/* Conteúdo do Card */}
      <div className="bg-zinc-900/80 border border-zinc-800/80 hover:border-zinc-700 rounded-xl p-4 transition-all duration-200 shadow-sm hover:shadow-md">
        {/* Cabeçalho do Card */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-[10px] font-mono tracking-wider uppercase px-2 py-0.5 rounded-md border ${categoryBadgeClass}`}>
              {event.categoria}
            </span>
            <span className={`text-[10px] font-mono tracking-wider uppercase px-2 py-0.5 rounded-md border ${criticalityBadgeClass}`}>
              {event.criticidade}
            </span>
            <span className="text-xs text-zinc-500 font-mono flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {formatTimelineDateTime(event.dataHora || event.createdAt)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-400 font-mono bg-zinc-800/60 px-2 py-0.5 rounded text-[11px]">
              {event.origem}
            </span>
            {onSelectDetail && (
              <button
                onClick={() => onSelectDetail(event)}
                className="text-zinc-500 hover:text-zinc-300 p-1 rounded hover:bg-zinc-800 transition-colors"
                title="Ver Auditoria Completa"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Título e Descrição */}
        <h4 className="text-sm font-semibold text-zinc-100 mb-1 flex items-center justify-between">
          <span>{event.titulo}</span>
        </h4>
        <p className="text-xs text-zinc-400 leading-relaxed mb-3">
          {event.descricao}
        </p>

        {/* Rodapé e Autor */}
        <div className="flex items-center justify-between text-xs text-zinc-500 pt-2 border-t border-zinc-800/50">
          <div className="flex items-center gap-1.5 font-mono text-[11px]">
            <User className="w-3 h-3 text-zinc-400" />
            <span>Resp: <strong className="text-zinc-300 font-normal">{event.usuario}</strong></span>
          </div>

          {event.payload && Object.keys(event.payload).length > 0 && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="flex items-center gap-1 text-[11px] font-mono text-zinc-400 hover:text-[#C9A227] transition-colors"
            >
              <span>{expanded ? 'Ocultar Detalhes' : 'Ver Metadados'}</span>
              {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
          )}
        </div>

        {/* Metadados Expandidos */}
        {expanded && event.payload && (
          <div className="mt-3 pt-2 border-t border-zinc-800/60 font-mono text-xs text-zinc-400 bg-zinc-950/60 rounded p-2.5 overflow-x-auto">
            <div className="text-[10px] uppercase text-zinc-500 mb-1">Payload Audit (JSON)</div>
            <pre className="text-[11px] text-emerald-400/90 whitespace-pre-wrap font-mono">
              {JSON.stringify(event.payload, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};
