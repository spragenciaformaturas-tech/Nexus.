import React from 'react';
import { Tarefa, Comissao, Checklist } from '../types';
import { 
  PlusCircle, CheckSquare, Clock, AlertTriangle, Filter, 
  Trash2, Layers, CheckCircle2, ListTodo, Calendar, Briefcase, Edit, AlertCircle
} from 'lucide-react';
import TarefaDetailModal from './TarefaDetailModal';
import { getTodayStrSaoPaulo } from '../utils/dateUtils';

interface CentralTarefasProps {
  tarefas: Tarefa[];
  comissoes: Comissao[];
  onAddTask: (task: Tarefa) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onSaveTask?: (updatedTask: Tarefa) => void;
  onToggleChecklistItem: (comissaoId: string, checklistId: string, itemId: string) => void;
  onNavigateToTab?: (tab: string, arg?: any) => void;
  hideChecklists?: boolean;
  navArg?: any;
}

export default function CentralTarefas({
  tarefas,
  comissoes,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onSaveTask,
  onToggleChecklistItem,
  onNavigateToTab,
  hideChecklists = false,
  navArg
}: CentralTarefasProps) {
  const todayStr = getTodayStrSaoPaulo();
  const [selectedTask, setSelectedTask] = React.useState<Tarefa | null>(null);
  const [filterCategory, setFilterCategory] = React.useState<string>('all');
  const [filterPriority, setFilterPriority] = React.useState<string>('all');
  const [filterDone, setFilterDone] = React.useState<string>('pending'); // default show pending
  const [filterTimeline, setFilterTimeline] = React.useState<'all' | 'overdue' | 'today' | 'upcoming'>(() => {
    if (navArg?.filterTimeline === 'overdue') return 'overdue';
    if (navArg?.filterTimeline === 'today') return 'today';
    return 'all';
  });

  React.useEffect(() => {
    if (navArg?.filterTimeline) {
      if (navArg.filterTimeline === 'overdue') {
        setFilterTimeline('overdue');
        setFilterDone('pending');
      } else if (navArg.filterTimeline === 'today') {
        setFilterTimeline('today');
        setFilterDone('pending');
      }
    }
  }, [navArg]);

  // Task Creation states
  const [text, setText] = React.useState('');
  const [dueDate, setDueDate] = React.useState(todayStr);
  const [priority, setPriority] = React.useState<'high' | 'medium' | 'low'>('medium');
  const [category, setCategory] = React.useState<'operacao' | 'relacionamento' | 'evento' | 'financeiro' | 'documento' | 'comercial'>('operacao');
  const [linkedComissaoId, setLinkedComissaoId] = React.useState<string>('');

  // Counts for pills
  const countOverdue = tarefas.filter(t => !t.done && t.dueDate && t.dueDate < todayStr).length;
  const countToday = tarefas.filter(t => !t.done && t.dueDate === todayStr).length;
  const countPending = tarefas.filter(t => !t.done).length;
  const countCompleted = tarefas.filter(t => t.done).length;

  const handleAddTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;

    const newTask: Tarefa = {
      id: `task_${Date.now()}`,
      text,
      dueDate,
      done: false,
      priority,
      category,
      linkedComissaoId: linkedComissaoId || undefined,
      createdAt: new Date().toISOString()
    };

    onAddTask(newTask);
    setText('');
    setDueDate(todayStr);
    setPriority('medium');
    setCategory('operacao');
    setLinkedComissaoId('');
  };

  // Filter & automatic ordering calculations
  const sortedAndFilteredTasks = React.useMemo(() => {
    const filtered = tarefas.filter(t => {
      const matchCat = filterCategory === 'all' || t.category === filterCategory;
      const matchPri = filterPriority === 'all' || t.priority === filterPriority;
      
      let matchDone = true;
      if (filterDone === 'pending') matchDone = !t.done;
      else if (filterDone === 'completed') matchDone = t.done;

      let matchTimeline = true;
      if (filterTimeline === 'overdue') {
        matchTimeline = !t.done && !!t.dueDate && t.dueDate < todayStr;
      } else if (filterTimeline === 'today') {
        matchTimeline = !t.done && t.dueDate === todayStr;
      } else if (filterTimeline === 'upcoming') {
        matchTimeline = !t.done && !!t.dueDate && t.dueDate > todayStr;
      }

      return matchCat && matchPri && matchDone && matchTimeline;
    });

    return [...filtered].sort((a, b) => {
      // 1. Priority sorting: High (🔴) > Medium (🟡) > Low (🟢)
      const aWeight = a.priority === 'high' ? 3 : a.priority === 'medium' ? 2 : 1;
      const bWeight = b.priority === 'high' ? 3 : b.priority === 'medium' ? 2 : 1;
      if (bWeight !== aWeight) {
        return bWeight - aWeight;
      }

      // 2. Due date sorting: earlier dates first
      const aDate = a.dueDate ? new Date(a.dueDate).getTime() : Infinity;
      const bDate = b.dueDate ? new Date(b.dueDate).getTime() : Infinity;
      if (aDate !== bDate) {
        return aDate - bDate;
      }

      // 3. Creation date sorting: chronological ascending
      const getCreationTime = (task: Tarefa): number => {
        if (task.createdAt) {
          const t = new Date(task.createdAt).getTime();
          if (!isNaN(t)) return t;
        }
        // Fallback: parse from ID timestamp
        const parts = task.id.split('_');
        const lastPart = parts[parts.length - 1];
        const num = Number(lastPart);
        if (!isNaN(num) && num > 1000000) {
          return num;
        }
        return 0;
      };

      return getCreationTime(a) - getCreationTime(b);
    });
  }, [tarefas, filterCategory, filterPriority, filterDone, filterTimeline, todayStr]);

  return (
    <div className="space-y-8">
      
      {/* --- TASK LISTING & CREATE LAYOUT --- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Form: Add Task */}
        <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl p-5.5 shadow-2xl h-fit">
          <h3 className="text-[10px] font-bold text-[#C9A227] uppercase font-mono tracking-widest border-b border-[#2A2A2A] pb-3 mb-4.5 flex items-center">
            <PlusCircle className="w-4 h-4 mr-2 text-[#C9A227]" />
            Nova Iniciativa Operacional
          </h3>

          <form onSubmit={handleAddTaskSubmit} className="space-y-4" id="add-task-form">
            <div>
              <label className="block text-xs font-bold text-[#B8B8B8] mb-2 font-mono uppercase tracking-wider">Ação / O que precisa fazer? *</label>
              <textarea
                value={text}
                id="input-task-text"
                onChange={e => setText(e.target.value)}
                placeholder="Ex: Ligar para verificar alvará dos bombeiros..."
                className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-lg p-2.5 focus:ring-1 focus:ring-[#C9A227] focus:border-[#C9A227] h-20 resize-none outline-none placeholder-stone-600"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#B8B8B8] mb-2 font-mono uppercase tracking-wider">Data Limite de Resolução *</label>
              <input
                type="date"
                value={dueDate}
                id="input-task-date"
                onChange={e => setDueDate(e.target.value)}
                className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-lg p-2.5 focus:ring-1 focus:ring-[#C9A227] outline-none"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-[#B8B8B8] mb-2 font-mono uppercase tracking-wider">Prioridade</label>
                <select
                  value={priority}
                  id="input-task-priority"
                  onChange={e => setPriority(e.target.value as any)}
                  className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-lg p-2.5 focus:ring-1 focus:ring-[#C9A227] outline-none cursor-pointer"
                >
                  <option value="high" className="bg-[#171717] text-white">🔴 Alta</option>
                  <option value="medium" className="bg-[#171717] text-white">🟡 Média</option>
                  <option value="low" className="bg-[#171717] text-white">🟢 Baixa</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#B8B8B8] mb-2 font-mono uppercase tracking-wider">Categoria</label>
                <select
                  value={category}
                  id="input-task-category"
                  onChange={e => setCategory(e.target.value as any)}
                  className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-lg p-2.5 focus:ring-1 focus:ring-[#C9A227] outline-none cursor-pointer"
                >
                  <option value="operacao" className="bg-[#171717] text-white">Operação</option>
                  <option value="relacionamento" className="bg-[#171717] text-white">Relacionamento</option>
                  <option value="evento" className="bg-[#171717] text-white">Evento</option>
                  <option value="financeiro" className="bg-[#171717] text-white">Financeiro</option>
                  <option value="documento" className="bg-[#171717] text-white">Documento</option>
                  <option value="comercial" className="bg-[#171717] text-white">Comercial</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#B8B8B8] mb-2 font-mono uppercase tracking-wider">Vincular a uma Turma / Comissão</label>
              <select
                value={linkedComissaoId}
                id="input-task-comissao"
                onChange={e => setLinkedComissaoId(e.target.value)}
                className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-lg p-2.5 focus:ring-1 focus:ring-[#C9A227] outline-none cursor-pointer"
              >
                <option value="" className="bg-[#171717] text-slate-400">Nenhuma (Geral)</option>
                {comissoes.map(c => (
                  <option key={c.id} value={c.id} className="bg-[#171717] text-white">{c.name}</option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="w-full mt-3 bg-[#C9A227] hover:bg-[#B8860B] text-black font-bold py-2.5 rounded-lg text-xs transition-all shadow-md cursor-pointer uppercase tracking-wider font-mono text-[10px]"
            >
              Criar Atividade de Controle
            </button>
          </form>
        </div>

        {/* Right Section: Interactive Filters and Tasks Board */}
        <div className="lg:col-span-2 space-y-5">
          
          {/* Quick Filters Panel */}
          <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl p-4 shadow-lg space-y-3">
            {/* Timeline quick pills */}
            <div className="flex flex-wrap gap-2 items-center pb-2 border-b border-[#2A2A2A]">
              <span className="text-[10px] font-mono text-[#7A7A7A] uppercase font-bold mr-1">Prazo:</span>
              <button
                type="button"
                onClick={() => { setFilterTimeline('all'); }}
                className={`px-2.5 py-1 text-xs rounded-lg font-mono font-bold transition-all cursor-pointer flex items-center space-x-1.5 ${
                  filterTimeline === 'all'
                    ? 'bg-[#C9A227] text-black shadow-sm'
                    : 'bg-[#0B0B0B] text-[#A0A0A0] hover:text-white border border-[#2A2A2A]'
                }`}
              >
                <span>Todas</span>
                <span className={`text-[10px] px-1 rounded ${filterTimeline === 'all' ? 'bg-black/20 text-black' : 'bg-[#1F1F1F] text-[#7A7A7A]'}`}>
                  {countPending}
                </span>
              </button>

              <button
                type="button"
                onClick={() => { setFilterTimeline('overdue'); setFilterDone('pending'); }}
                className={`px-2.5 py-1 text-xs rounded-lg font-mono font-bold transition-all cursor-pointer flex items-center space-x-1.5 ${
                  filterTimeline === 'overdue'
                    ? 'bg-red-500 text-white shadow-sm'
                    : 'bg-[#0B0B0B] text-red-400 hover:bg-red-500/10 border border-red-500/30'
                }`}
              >
                <AlertCircle className="w-3 h-3" />
                <span>Atrasadas</span>
                {countOverdue > 0 && (
                  <span className={`text-[10px] px-1 rounded ${filterTimeline === 'overdue' ? 'bg-white/20 text-white' : 'bg-red-500/20 text-red-400'}`}>
                    {countOverdue}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => { setFilterTimeline('today'); setFilterDone('pending'); }}
                className={`px-2.5 py-1 text-xs rounded-lg font-mono font-bold transition-all cursor-pointer flex items-center space-x-1.5 ${
                  filterTimeline === 'today'
                    ? 'bg-amber-400 text-black shadow-sm'
                    : 'bg-[#0B0B0B] text-amber-400 hover:bg-amber-400/10 border border-amber-400/30'
                }`}
              >
                <Clock className="w-3 h-3" />
                <span>Hoje</span>
                {countToday > 0 && (
                  <span className={`text-[10px] px-1 rounded ${filterTimeline === 'today' ? 'bg-black/20 text-black' : 'bg-amber-400/20 text-amber-400'}`}>
                    {countToday}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => { setFilterTimeline('upcoming'); setFilterDone('pending'); }}
                className={`px-2.5 py-1 text-xs rounded-lg font-mono font-bold transition-all cursor-pointer flex items-center space-x-1.5 ${
                  filterTimeline === 'upcoming'
                    ? 'bg-sky-400 text-black shadow-sm'
                    : 'bg-[#0B0B0B] text-sky-400 hover:bg-sky-400/10 border border-sky-400/30'
                }`}
              >
                <Calendar className="w-3 h-3" />
                <span>Próximas</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-3.5 items-center justify-between">
              <div className="flex flex-wrap gap-2.5">
                {/* Category Filter */}
                <select
                  value={filterCategory}
                  onChange={e => setFilterCategory(e.target.value)}
                  className="bg-[#0B0B0B] border border-[#2A2A2A] text-[#B8B8B8] text-xs rounded-lg p-2 cursor-pointer outline-none"
                >
                  <option value="all" className="bg-[#171717] text-white">Todas as Categorias</option>
                  <option value="operacao" className="bg-[#171717] text-white">Operação</option>
                  <option value="relacionamento" className="bg-[#171717] text-white">Relacionamento</option>
                  <option value="evento" className="bg-[#171717] text-white">Evento</option>
                  <option value="financeiro" className="bg-[#171717] text-white">Financeiro</option>
                  <option value="documento" className="bg-[#171717] text-white">Documento</option>
                  <option value="comercial" className="bg-[#171717] text-white">Comercial</option>
                </select>

                {/* Priority Filter */}
                <select
                  value={filterPriority}
                  onChange={e => setFilterPriority(e.target.value)}
                  className="bg-[#0B0B0B] border border-[#2A2A2A] text-[#B8B8B8] text-xs rounded-lg p-2 cursor-pointer outline-none"
                >
                  <option value="all" className="bg-[#171717] text-white">Todas as Prioridades</option>
                  <option value="high" className="bg-[#171717] text-white">🔴 Alta</option>
                  <option value="medium" className="bg-[#171717] text-white">🟡 Média</option>
                  <option value="low" className="bg-[#171717] text-white">🟢 Baixa</option>
                </select>
              </div>

              {/* Done toggles */}
              <div className="flex bg-[#0B0B0B] p-1 rounded-lg border border-[#2A2A2A]">
                {[
                  { id: 'pending', label: 'Próximas Ações' },
                  { id: 'completed', label: 'Histórico' },
                  { id: 'all', label: 'Todas' }
                ].map(opt => (
                  <button
                    key={opt.id}
                    onClick={() => { setFilterDone(opt.id); if (opt.id === 'completed') setFilterTimeline('all'); }}
                    className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all cursor-pointer font-mono uppercase text-[10px] ${
                      filterDone === opt.id 
                        ? 'bg-[#C9A227] text-black shadow-sm' 
                        : 'text-[#7A7A7A] hover:text-[#B8B8B8]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Active Tasks list */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#2A2A2A] pb-3 mb-1">
              <div className="flex items-center space-x-2">
                <ListTodo className="w-4 h-4 text-[#C9A227]" />
                <h3 className="text-sm font-bold text-white font-sans uppercase tracking-wider">Próximas Ações</h3>
              </div>
              <span className="text-[10px] font-mono text-[#7A7A7A] uppercase font-bold">Fila de Trabalho</span>
            </div>

            {sortedAndFilteredTasks.length === 0 ? (
              <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl p-8 text-center">
                <ListTodo className="w-8 h-8 text-[#7A7A7A] mx-auto mb-3" />
                <p className="text-sm font-sans text-[#7A7A7A]">Nenhuma tarefa operacional encontrada.</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[620px] overflow-y-auto nexus-scrollbar pr-1">
                {sortedAndFilteredTasks.map(t => {
                const comissao = comissoes.find(c => c.id === t.linkedComissaoId);
                const isOverdue = !t.done && new Date(t.dueDate) < new Date(getTodayStrSaoPaulo());
                
                return (
                  <div 
                    key={t.id}
                    id={`task-item-${t.id}`}
                    onClick={() => setSelectedTask(t)}
                    className={`bg-[#171717] border p-4.5 rounded-2xl shadow-lg transition-all hover:border-[#C9A227]/60 cursor-pointer group flex items-start justify-between ${
                      isOverdue ? 'border-[#C0392B]/30 bg-[#C0392B]/5 shadow shadow-[#C0392B]/10' : 'border-[#2A2A2A]'
                    }`}
                    title="Clique para ver detalhes ou editar esta tarefa"
                  >
                    <div className="flex items-start space-x-3.5 flex-1 min-w-0 pr-2">
                      <input
                        type="checkbox"
                        checked={t.done}
                        id={`check-task-${t.id}`}
                        onClick={e => e.stopPropagation()}
                        onChange={() => onToggleTask(t.id)}
                        className="mt-1 h-4 w-4 rounded border-[#2A2A2A] bg-transparent text-[#C9A227] focus:ring-[#C9A227] cursor-pointer shrink-0"
                      />
                      
                      <div className="flex-1 min-w-0">
                        <span className={`text-xs ${t.done ? 'line-through text-[#7A7A7A] font-normal' : 'text-white font-semibold group-hover:text-[#C9A227] transition-colors'} leading-relaxed font-sans block`}>
                          {t.text}
                        </span>

                        <div className="flex flex-wrap gap-2.5 items-center mt-3">
                          {comissao && (
                            <span className="text-[10px] font-bold bg-[#0B0B0B] text-[#B8B8B8] border border-[#2A2A2A] px-2.5 py-0.5 rounded-full font-sans">
                              {comissao.name}
                            </span>
                          )}
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#7A7A7A] font-mono flex items-center">
                            <Briefcase className="w-3.5 h-3.5 mr-1.5 text-[#7A7A7A]" />
                            {t.category}
                          </span>
                          <span className={`inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                            t.priority === 'high' 
                              ? 'bg-[#C0392B]/10 text-rose-400 border-[#C0392B]/20' 
                              : t.priority === 'medium' 
                              ? 'bg-[#D4A017]/10 text-amber-400 border-[#D4A017]/20' 
                              : 'bg-emerald-950/40 text-emerald-400 border border-emerald-900/40'
                          }`}>
                            {t.priority === 'high' ? '🔴 Alta' : t.priority === 'medium' ? '🟡 Média' : '🟢 Baixa'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end space-y-2.5 ml-4 shrink-0 font-mono">
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                        isOverdue ? 'bg-[#C0392B]/10 text-[#C0392B] border-[#C0392B]/20 animate-pulse' : 'bg-[#0B0B0B] text-[#7A7A7A] border-[#2A2A2A]'
                      }`}>
                        {t.dueDate ? t.dueDate.split('-').reverse().join('/') : t.dueDate}
                      </span>
                      <div className="flex items-center space-x-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedTask(t);
                          }}
                          className="text-[#7A7A7A] hover:text-[#C9A227] p-1 rounded-md transition-colors cursor-pointer"
                          title="Editar detalhes"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteTask(t.id);
                          }}
                          className="text-[#7A7A7A] hover:text-[#C0392B] p-1 rounded-md transition-colors cursor-pointer"
                          title="Deletar tarefa"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
              </div>
            )}
          </div>

        </div>
      </div>

      {/* --- ALL ACTIVE CHECKLISTS EXPANSION (HIGHLY VISUAL PANEL) --- */}
      {!hideChecklists && (
        <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl p-5.5 shadow-lg mt-8">
          <div className="mb-5">
            <h3 className="text-lg font-bold text-white font-sans tracking-tight">Checklist Pré-Eventos</h3>
            <p className="text-xs text-[#7A7A7A]">Acompanhamento e baixa em tempo real de todas as obrigações e entregáveis técnicos das turmas.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {comissoes.map(c => (
              c.checklists.map(chk => {
                const doneItems = chk.items.filter(i => i.done).length;
                const total = chk.items.length;
                const percent = total > 0 ? (doneItems / total) * 100 : 0;

                return (
                  <div key={chk.id} className="bg-[#0B0B0B] border border-[#2A2A2A] rounded-2xl p-4.5 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h4 className="text-xs font-bold text-white font-sans">{chk.title}</h4>
                          <p className="text-[10px] text-[#7A7A7A] mt-1">{c.name}</p>
                        </div>
                        <span className="text-[10px] font-mono font-bold bg-[#171717] text-[#B8B8B8] border border-[#2A2A2A] px-2 py-0.5 rounded-full">
                          {doneItems}/{total}
                        </span>
                      </div>

                      <div className="w-full bg-[#2A2A2A] h-1 rounded-full mt-3 overflow-hidden">
                        <div className="bg-[#C9A227] h-full transition-all duration-300" style={{ width: `${percent}%` }} />
                      </div>

                      <div className="space-y-2 mt-4 max-h-40 overflow-y-auto pr-1">
                        {chk.items.map(item => (
                          <div key={item.id} className="flex items-start space-x-2.5">
                            <input
                              type="checkbox"
                              checked={item.done}
                              id={`check-chkitem-${item.id}`}
                              onChange={() => onToggleChecklistItem(c.id, chk.id, item.id)}
                              className="mt-0.5 h-3.5 w-3.5 rounded border-[#2A2A2A] bg-transparent text-[#C9A227] focus:ring-[#C9A227] cursor-pointer"
                            />
                            <span className={`text-[11px] leading-relaxed ${item.done ? 'line-through text-[#7A7A7A]' : 'text-[#B8B8B8] font-medium'}`}>
                              {item.text}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })
            ))}
          </div>
        </div>
      )}

      {/* MODAL DE DETALHES / EDIÇÃO DE TAREFA */}
      <TarefaDetailModal
        task={selectedTask}
        comissoes={comissoes}
        isOpen={!!selectedTask}
        onClose={() => setSelectedTask(null)}
        onToggleTask={(id) => {
          onToggleTask(id);
          setSelectedTask(prev => prev ? { ...prev, done: !prev.done } : null);
        }}
        onSaveTask={(updatedTask) => {
          if (onSaveTask) onSaveTask(updatedTask);
          setSelectedTask(null);
        }}
        onDeleteTask={(id) => {
          onDeleteTask(id);
          setSelectedTask(null);
        }}
        onNavigateToTab={(tab, arg) => {
          setSelectedTask(null);
          if (onNavigateToTab) onNavigateToTab(tab, arg);
        }}
      />

    </div>
  );
}
