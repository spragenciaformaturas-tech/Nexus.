import React from 'react';
import { TimelineEvent } from '../../types/timelineTypes';
import { formatTimelineDateTime, getCategoryBadgeStyle, getCriticalityBadgeStyle } from '../../utils/timelineFormatters';
import { X, Clock, User, ShieldCheck, Database, FileCode2 } from 'lucide-react';

interface TimelineEventDetailModalProps {
  event: TimelineEvent | null;
  onClose: () => void;
}

export const TimelineEventDetailModal: React.FC<TimelineEventDetailModalProps> = ({ event, onClose }) => {
  if (!event) return null;

  const categoryBadge = getCategoryBadgeStyle(event.categoria);
  const criticalityBadge = getCriticalityBadgeStyle(event.criticidade);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col">
        {/* Cabeçalho */}
        <div className="flex items-center justify-between p-5 border-b border-zinc-800">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#C9A227]" />
            <h3 className="text-base font-semibold text-zinc-100 font-mono">
              Auditoria de Evento da Timeline
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Corpo do Modal */}
        <div className="p-6 space-y-6">
          {/* Título e Tags */}
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className={`text-[11px] font-mono tracking-wider uppercase px-2.5 py-0.5 rounded border ${categoryBadge}`}>
                {event.categoria}
              </span>
              <span className={`text-[11px] font-mono tracking-wider uppercase px-2.5 py-0.5 rounded border ${criticalityBadge}`}>
                {event.criticidade}
              </span>
              <span className="text-xs font-mono text-zinc-400 bg-zinc-800 px-2 py-0.5 rounded">
                Módulo: {event.origem}
              </span>
            </div>

            <h2 className="text-lg font-bold text-zinc-100">
              {event.titulo}
            </h2>
            <p className="text-sm text-zinc-300 mt-1">
              {event.descricao}
            </p>
          </div>

          {/* Grid de Metadados Principais */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-zinc-950 p-4 rounded-xl border border-zinc-800/80 font-mono text-xs">
            <div className="flex items-center gap-2 text-zinc-300">
              <Clock className="w-4 h-4 text-zinc-500" />
              <span>Ocorrência: <strong className="text-zinc-100">{formatTimelineDateTime(event.dataHora)}</strong></span>
            </div>
            <div className="flex items-center gap-2 text-zinc-300">
              <User className="w-4 h-4 text-zinc-500" />
              <span>Autor: <strong className="text-zinc-100">{event.usuario}</strong></span>
            </div>
            <div className="flex items-center gap-2 text-zinc-300">
              <Database className="w-4 h-4 text-zinc-500" />
              <span>ID Comissão: <strong className="text-zinc-100">{event.comissaoId}</strong></span>
            </div>
            <div className="flex items-center gap-2 text-zinc-300">
              <FileCode2 className="w-4 h-4 text-zinc-500" />
              <span>Tipo Evento: <strong className="text-zinc-100">{event.tipoEvento}</strong></span>
            </div>
          </div>

          {/* Dados de Auditoria BaseEntity */}
          <div className="border-t border-zinc-800/80 pt-4">
            <h4 className="text-xs font-mono uppercase text-zinc-400 mb-2 font-semibold">
              Atributos de Auditoria (BaseEntity)
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono bg-zinc-950/60 p-3 rounded-lg border border-zinc-800/60 text-zinc-400">
              <div>
                <span className="text-zinc-500 block">UUID Evento</span>
                <span className="text-zinc-300 truncate block">{event.id}</span>
              </div>
              <div>
                <span className="text-zinc-500 block">Criado em</span>
                <span className="text-zinc-300">{formatTimelineDateTime(event.createdAt)}</span>
              </div>
              <div>
                <span className="text-zinc-500 block">Responsável</span>
                <span className="text-zinc-300">{event.responsavel || event.usuario}</span>
              </div>
              <div>
                <span className="text-zinc-500 block">Status Registro</span>
                <span className="text-emerald-400 font-semibold">{event.registroStatus || 'ativo'}</span>
              </div>
            </div>
          </div>

          {/* Visualizador do Payload JSON Completo */}
          <div className="border-t border-zinc-800/80 pt-4">
            <h4 className="text-xs font-mono uppercase text-zinc-400 mb-2 font-semibold flex items-center justify-between">
              <span>Carga Útil do Evento (Payload JSON)</span>
              <span className="text-[10px] text-zinc-500 font-normal">Imutável</span>
            </h4>
            <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800/80 font-mono text-xs overflow-x-auto">
              <pre className="text-emerald-400 text-xs whitespace-pre-wrap">
                {JSON.stringify(event.payload || {}, null, 2)}
              </pre>
            </div>
          </div>
        </div>

        {/* Rodapé */}
        <div className="p-4 border-t border-zinc-800 flex justify-end bg-zinc-900/50 rounded-b-2xl">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-mono font-medium transition-colors"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
