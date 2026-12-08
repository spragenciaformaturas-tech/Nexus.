import React from 'react';
import { Tarefa, Comissao } from '../types';
import { 
  X, CheckSquare, Calendar, AlertTriangle, Clock, Briefcase, 
  Trash2, Building2, Check, Edit, ExternalLink, Tag
} from 'lucide-react';

interface TarefaDetailModalProps {
  task: Tarefa | null;
  comissoes: Comissao[];
  isOpen: boolean;
  onClose: () => void;
  onToggleTask?: (id: string) => void;
  onSaveTask?: (updatedTask: Tarefa) => void;
  onDeleteTask?: (id: string) => void;
  onNavigateToTab?: (tab: string, arg?: any) => void;
}

export default function TarefaDetailModal({
  task,
  comissoes,
  isOpen,
  onClose,
  onToggleTask,
  onSaveTask,
  onDeleteTask,
  onNavigateToTab
}: TarefaDetailModalProps) {
  if (!isOpen || !task) return null;

  const [isEditing, setIsEditing] = React.useState(false);
  const [editText, setEditText] = React.useState('');
  const [editDueDate, setEditDueDate] = React.useState('');
  const [editPriority, setEditPriority] = React.useState<'high' | 'medium' | 'low'>('medium');
  const [editCategory, setEditCategory] = React.useState<'operacao' | 'relacionamento' | 'evento' | 'financeiro' | 'documento' | 'comercial'>('operacao');
  const [editLinkedComissaoId, setEditLinkedComissaoId] = React.useState<string>('');

  React.useEffect(() => {
    if (task) {
      setEditText(task.text || '');
      setEditDueDate(task.dueDate || '');
      setEditPriority(task.priority || 'medium');
      setEditCategory(task.category || 'operacao');
      setEditLinkedComissaoId(task.linkedComissaoId || '');
      setIsEditing(false);
    }
  }, [task]);

  const linkedComissao = task.linkedComissaoId ? comissoes.find(c => c.id === task.linkedComissaoId) : null;
  const isOverdue = !task.done && new Date(task.dueDate) < new Date();

  const handleSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editText.trim()) return;

    const updated: Tarefa = {
      ...task,
      text: editText,
      dueDate: editDueDate,
      priority: editPriority,
      category: editCategory,
      linkedComissaoId: editLinkedComissaoId || undefined
    };

    if (onSaveTask) {
      onSaveTask(updated);
    }
    setIsEditing(false);
  };

  const handleToggle = () => {
    if (onToggleTask) {
      onToggleTask(task.id);
    }
  };

  const handleDelete = () => {
    if (window.confirm('Tem certeza que deseja excluir esta tarefa?')) {
      if (onDeleteTask) {
        onDeleteTask(task.id);
      }
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="bg-[#171717] border border-[#2A2A2A] rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={e => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b border-[#2A2A2A] bg-[#0B0B0B]">
          <div className="flex items-center space-x-3">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
              task.done 
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' 
                : isOverdue 
                ? 'bg-rose-500/10 text-rose-400 border border-rose-500/30' 
                : 'bg-[#C9A227]/10 text-[#C9A227] border border-[#C9A227]/30'
            }`}>
              <CheckSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white uppercase font-mono tracking-wider">
                Detalhes da Tarefa Operacional
              </h3>
              <p className="text-[11px] text-[#A0A0A0] font-mono">
                {task.done ? 'Status: Concluída' : isOverdue ? 'Status: Atrasada' : 'Status: Em Andamento'}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="p-2 text-[#A0A0A0] hover:text-white hover:bg-[#2A2A2A] rounded-lg transition-colors cursor-pointer"
                title="Editar Tarefa"
              >
                <Edit className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 text-[#A0A0A0] hover:text-white hover:bg-[#2A2A2A] rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {isEditing ? (
            <form onSubmit={handleSaveSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#B8B8B8] mb-1.5 font-mono uppercase">
                  Ação / Título *
                </label>
                <textarea
                  value={editText}
                  onChange={e => setEditText(e.target.value)}
                  className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-xl p-3 focus:ring-1 focus:ring-[#C9A227] outline-none h-24 resize-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#B8B8B8] mb-1.5 font-mono uppercase">
                  Data Limite *
                </label>
                <input
                  type="date"
                  value={editDueDate}
                  onChange={e => setEditDueDate(e.target.value)}
                  className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-xl p-2.5 focus:ring-1 focus:ring-[#C9A227] outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#B8B8B8] mb-1.5 font-mono uppercase">
                    Prioridade
                  </label>
                  <select
                    value={editPriority}
                    onChange={e => setEditPriority(e.target.value as any)}
                    className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-xl p-2.5 outline-none cursor-pointer"
                  >
                    <option value="high" className="bg-[#171717] text-white">🔴 Alta</option>
                    <option value="medium" className="bg-[#171717] text-white">🟡 Média</option>
                    <option value="low" className="bg-[#171717] text-white">🟢 Baixa</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#B8B8B8] mb-1.5 font-mono uppercase">
                    Categoria
                  </label>
                  <select
                    value={editCategory}
                    onChange={e => setEditCategory(e.target.value as any)}
                    className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-xl p-2.5 outline-none cursor-pointer"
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
                <label className="block text-xs font-bold text-[#B8B8B8] mb-1.5 font-mono uppercase">
                  Vincular a uma Turma
                </label>
                <select
                  value={editLinkedComissaoId}
                  onChange={e => setEditLinkedComissaoId(e.target.value)}
                  className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-xl p-2.5 outline-none cursor-pointer"
                >
                  <option value="" className="bg-[#171717] text-slate-400">Nenhuma (Geral)</option>
                  {comissoes.map(c => (
                    <option key={c.id} value={c.id} className="bg-[#171717] text-white">{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t border-[#2A2A2A]">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 bg-[#2A2A2A] hover:bg-[#333333] text-white rounded-xl text-xs font-mono cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#C9A227] hover:bg-[#B8860B] text-black font-bold rounded-xl text-xs font-mono uppercase cursor-pointer"
                >
                  Salvar Alterações
                </button>
              </div>
            </form>
          ) : (
            <>
              {/* Task Title & Action */}
              <div className="bg-[#0B0B0B] border border-[#2A2A2A] p-4 rounded-xl space-y-2">
                <span className="text-[10px] font-mono text-[#7A7A7A] uppercase tracking-wider block">
                  Descrição da Ação
                </span>
                <p className={`text-sm leading-relaxed ${task.done ? 'line-through text-[#7A7A7A]' : 'text-white font-medium'}`}>
                  {task.text}
                </p>
              </div>

              {/* Status & Priority Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="bg-[#0B0B0B] border border-[#2A2A2A] p-3 rounded-xl">
                  <span className="text-[10px] font-mono text-[#7A7A7A] uppercase block mb-1">Vencimento</span>
                  <div className="flex items-center space-x-1.5 text-xs font-bold font-mono">
                    <Calendar className="w-3.5 h-3.5 text-[#C9A227]" />
                    <span className={isOverdue ? 'text-rose-400' : 'text-white'}>
                      {task.dueDate ? task.dueDate.split('-').reverse().join('/') : 'Não definido'}
                    </span>
                  </div>
                </div>

                <div className="bg-[#0B0B0B] border border-[#2A2A2A] p-3 rounded-xl">
                  <span className="text-[10px] font-mono text-[#7A7A7A] uppercase block mb-1">Prioridade</span>
                  <div className="flex items-center space-x-1 text-xs font-bold font-mono">
                    <Tag className="w-3.5 h-3.5 text-[#C9A227]" />
                    <span className={
                      task.priority === 'high' ? 'text-rose-400' : task.priority === 'medium' ? 'text-amber-400' : 'text-emerald-400'
                    }>
                      {task.priority === 'high' ? '🔴 Alta' : task.priority === 'medium' ? '🟡 Média' : '🟢 Baixa'}
                    </span>
                  </div>
                </div>

                <div className="bg-[#0B0B0B] border border-[#2A2A2A] p-3 rounded-xl col-span-2 sm:col-span-1">
                  <span className="text-[10px] font-mono text-[#7A7A7A] uppercase block mb-1">Categoria</span>
                  <div className="flex items-center space-x-1 text-xs font-bold font-mono text-stone-300 capitalize">
                    <Briefcase className="w-3.5 h-3.5 text-[#C9A227]" />
                    <span>{task.category || 'Geral'}</span>
                  </div>
                </div>
              </div>

              {/* Linked Turma / Comissão */}
              {linkedComissao ? (
                <div className="bg-[#0B0B0B] border border-[#2A2A2A] p-4 rounded-xl flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-mono text-[#7A7A7A] uppercase block">Turma Vinculada</span>
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-[#C9A227]" />
                      {linkedComissao.name}
                    </span>
                  </div>
                  {onNavigateToTab && (
                    <button
                      onClick={() => {
                        onClose();
                        onNavigateToTab('turmas', { comissaoId: linkedComissao.id });
                      }}
                      className="px-3 py-1.5 bg-[#171717] hover:bg-[#2A2A2A] border border-[#2A2A2A] text-xs font-mono text-[#C9A227] rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <span>Acessar Turma</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  )}
                </div>
              ) : (
                <div className="bg-[#0B0B0B] border border-[#2A2A2A] p-3 rounded-xl">
                  <span className="text-[10px] font-mono text-[#7A7A7A] uppercase block">Vínculo</span>
                  <span className="text-xs text-[#A0A0A0] italic">Tarefa Geral (Sem turma vinculada)</span>
                </div>
              )}
            </>
          )}
        </div>

        {/* Modal Footer Actions */}
        {!isEditing && (
          <div className="p-4 border-t border-[#2A2A2A] bg-[#0B0B0B] flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={handleDelete}
              className="px-3.5 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 rounded-xl text-xs font-mono transition-colors flex items-center space-x-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Excluir Tarefa</span>
            </button>

            <div className="flex items-center space-x-3">
              <button
                onClick={handleToggle}
                className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all flex items-center space-x-1.5 cursor-pointer ${
                  task.done
                    ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30 hover:bg-amber-500/20'
                    : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 hover:bg-emerald-500/30'
                }`}
              >
                <Check className="w-4 h-4" />
                <span>{task.done ? 'Reabrir Tarefa' : 'Marcar como Concluída'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
