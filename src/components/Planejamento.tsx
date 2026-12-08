import React from 'react';
import { Reuniao, Comissao, Tarefa, PeriodoJustificativo, PreEvento } from '../types';
import { Calendar, ListTodo, CheckSquare, HelpCircle, PlusCircle, Edit, Trash2, X, AlertCircle } from 'lucide-react';
import AgendaVisitas from './AgendaVisitas';
import CentralTarefas from './CentralTarefas';
import GestaoPreEventos from './GestaoPreEventos';

interface PlanejamentoProps {
  reunioes: Reuniao[];
  comissoes: Comissao[];
  tarefas: Tarefa[];
  periodosJustificativos?: PeriodoJustificativo[];
  onAddPeriodoJustificativo: (p: Omit<PeriodoJustificativo, 'id'>) => void;
  onUpdatePeriodoJustificativo: (updated: PeriodoJustificativo) => void;
  onDeletePeriodoJustificativo: (id: string) => void;
  onAddReuniao: (reuniao: Reuniao) => void;
  onUpdateReuniaoStatus: (id: string, status: 'scheduled' | 'completed' | 'cancelled') => void;
  onUpdateReuniao?: (updated: Reuniao) => void;
  onDeleteReuniao?: (id: string) => void;
  onNavigateToTab?: (tabId: string, arg?: any) => void;
  onAddTask: (task: Tarefa) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onSaveTask?: (updatedTask: Tarefa) => void;
  onToggleChecklistItem: (comissaoId: string, checklistId: string, itemId: string) => void;
  preEventos?: PreEvento[];
  onAddPreEvento?: (p: Omit<PreEvento, 'id'>) => void;
  onUpdatePreEvento?: (updated: PreEvento) => void;
  onDeletePreEvento?: (id: string) => void;
  selectedPreEventoIdFromArg?: any;
  onClearNavArg?: () => void;
}

type SubTab = 'agenda' | 'checklist' | 'prioridades' | 'periodos';

export default function Planejamento({
  reunioes,
  comissoes,
  tarefas,
  periodosJustificativos = [],
  onAddPeriodoJustificativo,
  onUpdatePeriodoJustificativo,
  onDeletePeriodoJustificativo,
  onAddReuniao,
  onUpdateReuniaoStatus,
  onUpdateReuniao = () => {},
  onDeleteReuniao = () => {},
  onNavigateToTab = () => {},
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onSaveTask,
  onToggleChecklistItem,
  preEventos = [],
  onAddPreEvento = () => {},
  onUpdatePreEvento = () => {},
  onDeletePreEvento = () => {},
  selectedPreEventoIdFromArg,
  onClearNavArg = () => {}
}: PlanejamentoProps) {
  const [subTab, setSubTab] = React.useState<SubTab>(() => {
    if (selectedPreEventoIdFromArg && typeof selectedPreEventoIdFromArg === 'object' && selectedPreEventoIdFromArg.subTab) {
      return selectedPreEventoIdFromArg.subTab as SubTab;
    }
    return 'agenda';
  });

  React.useEffect(() => {
    if (selectedPreEventoIdFromArg) {
      if (typeof selectedPreEventoIdFromArg === 'object' && selectedPreEventoIdFromArg.subTab) {
        setSubTab(selectedPreEventoIdFromArg.subTab as SubTab);
      }
    }
  }, [selectedPreEventoIdFromArg]);

  // Períodos Justificativos Form States
  const [showForm, setShowForm] = React.useState(false);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [name, setName] = React.useState('');
  const [category, setCategory] = React.useState('férias');
  const [startDate, setStartDate] = React.useState('2026-07-15');
  const [endDate, setEndDate] = React.useState('2026-07-30');
  const [observation, setObservation] = React.useState('');
  const [active, setActive] = React.useState(true);

  const handleEditClick = (p: PeriodoJustificativo) => {
    setEditingId(p.id);
    setName(p.name);
    setCategory(p.category);
    setStartDate(p.startDate);
    setEndDate(p.endDate);
    setObservation(p.observation || '');
    setActive(p.active);
    setShowForm(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('Por favor, informe o nome do evento!');
      return;
    }
    if (!startDate) {
      alert('Por favor, informe a data de início!');
      return;
    }
    if (!endDate) {
      alert('Por favor, informe a data de término!');
      return;
    }
    if (startDate > endDate) {
      alert('A data de início não pode ser posterior à data de término!');
      return;
    }

    const payload = {
      name: name.trim(),
      category: category as any,
      startDate,
      endDate,
      observation: observation.trim() || undefined,
      active
    };

    if (editingId) {
      onUpdatePeriodoJustificativo({
        id: editingId,
        ...payload
      });
      setEditingId(null);
    } else {
      onAddPeriodoJustificativo(payload);
    }

    // Reset Form
    setName('');
    setCategory('férias');
    setStartDate('2026-07-15');
    setEndDate('2026-07-30');
    setObservation('');
    setActive(true);
    setShowForm(false);
  };

  const handleDeleteClick = (id: string) => {
    if (window.confirm('Tem certeza de que deseja excluir este período justificativo?')) {
      onDeletePeriodoJustificativo(id);
    }
  };

  return (
    <div className="space-y-6" id="planejamento-module">
      
      {/* SECTION TABS HEADER */}
      <div className="flex border-b border-[#2A2A2A] pb-1 space-x-6 overflow-x-auto nexus-scrollbar-x">
        {[
          { id: 'agenda', label: 'Agenda Integrada', icon: Calendar },
          { id: 'checklist', label: 'Gestão de Pré-Eventos', icon: CheckSquare },
          { id: 'prioridades', label: 'Prioridades & Tarefas', icon: ListTodo },
          { id: 'periodos', label: 'Períodos Justificativos', icon: HelpCircle },
        ].map((item) => {
          const Icon = item.icon;
          const isActive = subTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setSubTab(item.id as SubTab)}
              className={`flex items-center space-x-2 pb-3.5 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer relative shrink-0 ${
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
        
        {subTab === 'agenda' && (
          <AgendaVisitas
            reunioes={reunioes}
            comissoes={comissoes}
            onAddReuniao={onAddReuniao}
            onUpdateReuniaoStatus={onUpdateReuniaoStatus}
            onUpdateReuniao={onUpdateReuniao}
            onDeleteReuniao={onDeleteReuniao}
            onNavigateToTab={onNavigateToTab}
            selectedReuniaoIdFromArg={selectedPreEventoIdFromArg}
            onClearNavArg={onClearNavArg}
          />
        )}

        {subTab === 'checklist' && (
          <GestaoPreEventos
            preEventos={preEventos}
            comissoes={comissoes}
            onAddPreEvento={onAddPreEvento}
            onUpdatePreEvento={onUpdatePreEvento}
            onDeletePreEvento={onDeletePreEvento}
            selectedPreEventoIdFromArg={selectedPreEventoIdFromArg}
            onClearNavArg={onClearNavArg}
          />
        )}

        {subTab === 'prioridades' && (
          <CentralTarefas
            tarefas={tarefas}
            comissoes={comissoes}
            onAddTask={onAddTask}
            onToggleTask={onToggleTask}
            onDeleteTask={onDeleteTask}
            onSaveTask={onSaveTask}
            onToggleChecklistItem={onToggleChecklistItem}
            onNavigateToTab={onNavigateToTab}
            hideChecklists={true}
            navArg={selectedPreEventoIdFromArg}
          />
        )}

        {subTab === 'periodos' && (
          <div className="space-y-6">
            <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl p-5.5 shadow-lg">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
                <div>
                  <h3 className="text-sm font-bold text-white font-sans">Cadastro de Períodos Justificativos</h3>
                  <p className="text-xs text-[#7A7A7A]">Gerencie períodos extraordinários que possam explicar maior duração nas negociações comerciais.</p>
                </div>
                {!showForm && (
                  <button
                    onClick={() => {
                      setEditingId(null);
                      setName('');
                      setCategory('férias');
                      setStartDate('2026-07-15');
                      setEndDate('2026-07-30');
                      setObservation('');
                      setActive(true);
                      setShowForm(true);
                    }}
                    className="flex items-center justify-center space-x-2 bg-[#C9A227] hover:bg-[#A3811D] text-black text-xs font-bold py-2 px-4 rounded-xl cursor-pointer transition-colors shrink-0"
                  >
                    <PlusCircle className="w-4 h-4 shrink-0" />
                    <span>Novo Período</span>
                  </button>
                )}
              </div>

              {showForm && (
                <form onSubmit={handleFormSubmit} className="bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-5 mb-6 space-y-4 animate-in slide-in-from-top-4 duration-300">
                  <div className="flex justify-between items-center border-b border-[#2A2A2A] pb-3">
                    <h4 className="text-xs font-bold text-[#C9A227] uppercase tracking-wider">
                      {editingId ? 'Editar Período Justificativo' : 'Cadastrar Novo Período Justificativo'}
                    </h4>
                    <button
                      type="button"
                      onClick={() => setShowForm(false)}
                      className="text-[#7A7A7A] hover:text-white transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-bold text-[#B8B8B8] mb-1.5 uppercase font-mono tracking-wider">Nome do Evento / Motivo</label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Ex: Férias Coletivas, Recesso Escolar, Semana Acadêmica..."
                        className="w-full bg-[#171717] border border-[#2A2A2A] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#C9A227] transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#B8B8B8] mb-1.5 uppercase font-mono tracking-wider">Categoria</label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full bg-[#171717] border border-[#2A2A2A] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#C9A227] transition-colors"
                      >
                        <option value="férias">Férias</option>
                        <option value="semana acadêmica">Semana Acadêmica</option>
                        <option value="feriado">Feriado</option>
                        <option value="recesso">Recesso</option>
                        <option value="outros">Outros</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#B8B8B8] mb-1.5 uppercase font-mono tracking-wider">Data de Início</label>
                      <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full bg-[#171717] border border-[#2A2A2A] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#C9A227] transition-colors font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#B8B8B8] mb-1.5 uppercase font-mono tracking-wider">Data de Término</label>
                      <input
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="w-full bg-[#171717] border border-[#2A2A2A] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#C9A227] transition-colors font-mono"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-[11px] font-bold text-[#B8B8B8] mb-1.5 uppercase font-mono tracking-wider">Observações (Opcional)</label>
                      <textarea
                        value={observation}
                        onChange={(e) => setObservation(e.target.value)}
                        placeholder="Insira detalhes ou observações que justifiquem este período..."
                        rows={2}
                        className="w-full bg-[#171717] border border-[#2A2A2A] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#C9A227] transition-colors resize-none"
                      />
                    </div>

                    <div className="md:col-span-2 flex items-center space-x-3 bg-[#171717] border border-[#2A2A2A] rounded-xl p-3">
                      <input
                        type="checkbox"
                        id="period-active-checkbox"
                        checked={active}
                        onChange={(e) => setActive(e.target.checked)}
                        className="h-4 w-4 rounded border-[#2A2A2A] bg-transparent text-[#C9A227] focus:ring-[#C9A227] cursor-pointer"
                      />
                      <label htmlFor="period-active-checkbox" className="text-xs text-slate-200 cursor-pointer select-none">
                        <strong className="font-bold text-white block">Período Ativo</strong>
                        <span className="text-[#7A7A7A] block text-[10.5px]">Se desmarcado, este período não constará nas comparações das negociações.</span>
                      </label>
                    </div>
                  </div>

                  <div className="flex justify-end space-x-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowForm(false)}
                      className="bg-[#171717] border border-[#2A2A2A] hover:bg-[#222] text-white text-xs font-bold py-2 px-4 rounded-xl cursor-pointer transition-colors"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="bg-[#C9A227] hover:bg-[#A3811D] text-black text-xs font-bold py-2 px-4 rounded-xl cursor-pointer transition-colors"
                    >
                      {editingId ? 'Salvar Alterações' : 'Cadastrar Período'}
                    </button>
                  </div>
                </form>
              )}

              {/* LIST OF PERIODS */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {periodosJustificativos.map((p) => {
                  const formatToLocal = (dateStr: string) => {
                    const parts = dateStr.split('-');
                    if (parts.length !== 3) return dateStr;
                    return `${parts[2]}/${parts[1]}/${parts[0]}`;
                  };

                  return (
                    <div key={p.id} className={`bg-[#0B0B0B] border rounded-xl p-4.5 flex flex-col justify-between transition-all duration-300 hover:border-[#C9A227]/20 ${p.active ? 'border-[#2A2A2A]' : 'border-[#2A2A2A]/40 opacity-60'}`}>
                      <div>
                        <div className="flex justify-between items-start gap-2 mb-2">
                          <div className="min-w-0">
                            <h4 className="text-xs font-bold text-white truncate">{p.name}</h4>
                            <div className="flex items-center space-x-2 mt-1.5">
                              <span className="text-[9px] uppercase font-mono font-bold bg-[#171717] text-[#C9A227] border border-[#C9A227]/20 px-2 py-0.5 rounded-full">
                                {p.category}
                              </span>
                              <span className={`text-[9px] font-bold uppercase font-mono px-1.5 py-0.5 rounded ${p.active ? 'bg-emerald-500/10 text-emerald-400' : 'bg-stone-500/10 text-stone-400'}`}>
                                {p.active ? 'Ativo' : 'Inativo'}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="bg-[#171717] border border-[#2A2A2A]/40 rounded-lg p-2 mt-3 space-y-1">
                          <div className="flex justify-between text-[10.5px]">
                            <span className="text-[#7A7A7A]">Início:</span>
                            <span className="text-white font-mono">{formatToLocal(p.startDate)}</span>
                          </div>
                          <div className="flex justify-between text-[10.5px]">
                            <span className="text-[#7A7A7A]">Término:</span>
                            <span className="text-white font-mono">{formatToLocal(p.endDate)}</span>
                          </div>
                        </div>

                        {p.observation && (
                          <p className="text-[10.5px] text-[#7A7A7A] mt-3 line-clamp-2 bg-[#171717]/30 p-2 border border-[#2A2A2A]/20 rounded-lg italic leading-relaxed">
                            "{p.observation}"
                          </p>
                        )}
                      </div>

                      <div className="flex justify-end space-x-2 mt-4 pt-3 border-t border-[#2A2A2A]/60">
                        <button
                          onClick={() => handleEditClick(p)}
                          className="flex items-center space-x-1 text-[#B8B8B8] hover:text-white text-[10.5px] font-bold py-1 px-2.5 bg-[#171717] hover:bg-[#222] border border-[#2A2A2A] rounded-lg transition-colors cursor-pointer"
                        >
                          <Edit className="w-3.5 h-3.5" />
                          <span>Editar</span>
                        </button>
                        <button
                          onClick={() => handleDeleteClick(p.id)}
                          className="flex items-center space-x-1 text-rose-400 hover:text-rose-300 text-[10.5px] font-bold py-1 px-2.5 bg-[#171717] hover:bg-rose-500/5 border border-[#2A2A2A] rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Excluir</span>
                        </button>
                      </div>
                    </div>
                  );
                })}

                {periodosJustificativos.length === 0 && (
                  <div className="col-span-full py-12 text-center">
                    <AlertCircle className="w-8 h-8 text-stone-600 mx-auto mb-2.5" />
                    <p className="text-xs text-stone-600 italic font-medium">Nenhum período justificativo cadastrado.</p>
                    <p className="text-[10px] text-stone-700 mt-1">Clique em "Novo Período" acima para registrar férias, feriados ou recessos.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
