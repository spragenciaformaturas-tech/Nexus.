import React, { useState } from 'react';
import { useTimeline } from '../hooks/useTimeline';
import { TimelineCard } from './TimelineCard';
import { TimelineFilterBar } from './TimelineFilterBar';
import { TimelineEventDetailModal } from './Modals/TimelineEventDetailModal';
import { TimelineEvent } from '../types/timelineTypes';
import { Clock, ShieldAlert, Layers, Calendar, Plus } from 'lucide-react';

interface TimelineContainerProps {
  comissaoId?: string;
  title?: string;
  subtitle?: string;
}

export const TimelineContainer: React.FC<TimelineContainerProps> = ({
  comissaoId,
  title = "Timeline da Turma — Memória Operacional",
  subtitle = "Trilha cronológica e auditável de todos os marcos, atendimentos e transições de fase."
}) => {
  const {
    filteredEvents,
    groupedEvents,
    filters,
    summary,
    loading,
    updateFilter,
    clearFilters,
    addTimelineEvent
  } = useTimeline(comissaoId);

  const [selectedEvent, setSelectedEvent] = useState<TimelineEvent | null>(null);
  const [showAddQuickModal, setShowAddQuickModal] = useState(false);
  const [quickTitle, setQuickTitle] = useState('');
  const [quickDesc, setQuickDesc] = useState('');

  // Handler de inclusão rápida de nota de atendimento na Timeline
  const handleAddQuickNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;

    addTimelineEvent({
      comissaoId: comissaoId || 'com_med_uem_2028',
      titulo: quickTitle,
      descricao: quickDesc,
      origem: 'timeline_ui',
      usuario: 'Consultor Comercial',
      categoria: 'atendimento',
      criticidade: 'baixa',
      icone: 'PhoneCall'
    });

    setQuickTitle('');
    setQuickDesc('');
    setShowAddQuickModal(false);
  };

  return (
    <div className="w-full bg-zinc-950 text-zinc-100 p-4 md:p-6 rounded-2xl border border-zinc-800 shadow-xl">
      {/* Cabeçalho */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-5 border-b border-zinc-800">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono text-[#C9A227] uppercase tracking-wider bg-[#C9A227]/10 px-2 py-0.5 rounded border border-[#C9A227]/20">
              NEXUS v1.6.1
            </span>
            <span className="text-xs font-mono text-zinc-500">
              {comissaoId ? `Turma: ${comissaoId}` : 'Visão Geral Global'}
            </span>
          </div>
          <h2 className="text-xl font-bold text-zinc-100 tracking-tight">
            {title}
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            {subtitle}
          </p>
        </div>

        {/* Botão Ação Rápida */}
        <div>
          <button
            onClick={() => setShowAddQuickModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#C9A227] hover:bg-[#b08e22] text-zinc-950 font-semibold text-xs font-mono transition-all shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>Registrar Ocorrência</span>
          </button>
        </div>
      </div>

      {/* Cards de Métricas e Indicadores da Timeline */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <div className="bg-zinc-900/60 border border-zinc-800/80 p-3.5 rounded-xl">
          <div className="flex items-center gap-2 text-zinc-400 text-xs font-mono mb-1">
            <Layers className="w-3.5 h-3.5 text-zinc-400" />
            <span>Total de Registros</span>
          </div>
          <div className="text-xl font-bold font-mono text-zinc-100">
            {summary.totalEvents}
          </div>
        </div>

        <div className="bg-zinc-900/60 border border-zinc-800/80 p-3.5 rounded-xl">
          <div className="flex items-center gap-2 text-amber-400/90 text-xs font-mono mb-1">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
            <span>Eventos Críticos / Altos</span>
          </div>
          <div className="text-xl font-bold font-mono text-amber-400">
            {summary.criticalEventsCount}
          </div>
        </div>

        <div className="bg-zinc-900/60 border border-zinc-800/80 p-3.5 rounded-xl">
          <div className="flex items-center gap-2 text-emerald-400/90 text-xs font-mono mb-1">
            <Clock className="w-3.5 h-3.5 text-emerald-400" />
            <span>Status da Memória</span>
          </div>
          <div className="text-xs font-bold font-mono text-emerald-400 truncate mt-1">
            {summary.lastEventDate ? 'Ativa & Sincronizada' : 'Sem Registros'}
          </div>
        </div>

        <div className="bg-zinc-900/60 border border-zinc-800/80 p-3.5 rounded-xl">
          <div className="flex items-center gap-2 text-blue-400/90 text-xs font-mono mb-1">
            <Calendar className="w-3.5 h-3.5 text-blue-400" />
            <span>Períodos Mapeados</span>
          </div>
          <div className="text-xl font-bold font-mono text-blue-400">
            {groupedEvents.length}
          </div>
        </div>
      </div>

      {/* Barra de Filtros */}
      <TimelineFilterBar
        filters={filters}
        onUpdateFilter={updateFilter}
        onClearFilters={clearFilters}
        totalFilteredCount={filteredEvents.length}
      />

      {/* Corpo da Linha do Tempo */}
      {loading ? (
        <div className="py-12 text-center text-zinc-500 font-mono text-xs">
          Carregando histórico e eventos da comissão...
        </div>
      ) : groupedEvents.length === 0 ? (
        <div className="py-16 text-center border border-dashed border-zinc-800 rounded-xl bg-zinc-900/30">
          <p className="text-sm font-mono text-zinc-400 mb-1">
            Nenhum evento encontrado para os filtros aplicados.
          </p>
          <p className="text-xs text-zinc-500 font-mono">
            Tente ajustar os critérios de busca ou registrar um novo evento.
          </p>
        </div>
      ) : (
        <div className="space-y-8 mt-4">
          {groupedEvents.map((group) => (
            <div key={group.periodLabel} className="space-y-4">
              {/* Rótulo do Mês/Ano */}
              <div className="sticky top-0 z-10 bg-zinc-950/90 backdrop-blur py-1.5 flex items-center gap-2 border-b border-zinc-800/80">
                <Calendar className="w-3.5 h-3.5 text-[#C9A227]" />
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#C9A227]">
                  {group.periodLabel}
                </h3>
                <span className="text-[10px] font-mono text-zinc-500 bg-zinc-900 px-2 py-0.5 rounded-full">
                  {group.events.length} evento(s)
                </span>
              </div>

              {/* Lista de Cards daquele Período */}
              <div className="pt-2">
                {group.events.map((evt) => (
                  <TimelineCard
                    key={evt.id}
                    event={evt}
                    onSelectDetail={(e) => setSelectedEvent(e)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal de Detalhes do Evento */}
      <TimelineEventDetailModal
        event={selectedEvent}
        onClose={() => setSelectedEvent(null)}
      />

      {/* Modal Rápido de Registro de Evento Manual */}
      {showAddQuickModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="text-base font-semibold text-zinc-100 font-mono mb-4">
              Registrar Ocorrência na Timeline
            </h3>
            <form onSubmit={handleAddQuickNote} className="space-y-4 font-mono text-xs">
              <div>
                <label className="block text-zinc-400 mb-1">Título da Ocorrência</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Contato via WhatsApp com Presidente"
                  value={quickTitle}
                  onChange={(e) => setQuickTitle(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-zinc-200 focus:outline-none focus:border-[#C9A227]"
                />
              </div>

              <div>
                <label className="block text-zinc-400 mb-1">Descrição / Detalhes</label>
                <textarea
                  rows={3}
                  placeholder="Descreva o que foi acordado ou conversado..."
                  value={quickDesc}
                  onChange={(e) => setQuickDesc(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-zinc-200 focus:outline-none focus:border-[#C9A227]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddQuickModal(false)}
                  className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#C9A227] hover:bg-[#b08e22] text-zinc-950 font-bold transition-colors"
                >
                  Salvar Registro
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
