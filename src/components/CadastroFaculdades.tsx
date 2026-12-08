import React from 'react';
import { Plus, Edit2, Check, X, ShieldAlert, CheckCircle, HelpCircle } from 'lucide-react';
import { Faculdade } from '../types';

interface CadastroFaculdadesProps {
  faculdades: Faculdade[];
  onAddFaculdade: (name: string) => void;
  onUpdateFaculdade: (id: string, name: string, active: boolean) => void;
}

export default function CadastroFaculdades({
  faculdades,
  onAddFaculdade,
  onUpdateFaculdade,
}: CadastroFaculdadesProps) {
  const [showAddForm, setShowAddForm] = React.useState(false);
  const [newName, setNewName] = React.useState('');
  const [error, setError] = React.useState('');

  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [editName, setEditName] = React.useState('');

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) {
      setError('O nome da faculdade é obrigatório.');
      return;
    }
    // Check if name already exists (case-insensitive)
    const exists = faculdades.some(f => f.name.toLowerCase() === newName.trim().toLowerCase());
    if (exists) {
      setError('Esta faculdade já está cadastrada.');
      return;
    }

    onAddFaculdade(newName.trim());
    setNewName('');
    setError('');
    setShowAddForm(false);
  };

  const handleStartEdit = (faculdade: Faculdade) => {
    setEditingId(faculdade.id);
    setEditName(faculdade.name);
  };

  const handleSaveEdit = (id: string, currentActive: boolean) => {
    if (!editName.trim()) {
      return;
    }
    onUpdateFaculdade(id, editName.trim(), currentActive);
    setEditingId(null);
    setEditName('');
  };

  const handleToggleActive = (faculdade: Faculdade) => {
    onUpdateFaculdade(faculdade.id, faculdade.name, !faculdade.active);
  };

  const sortedFaculdades = React.useMemo(() => {
    const list = [...faculdades];
    const geralItem = list.find(f => f.name.toLowerCase() === 'geral');
    const others = list.filter(f => f.name.toLowerCase() !== 'geral');
    others.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
    return geralItem ? [geralItem, ...others] : others;
  }, [faculdades]);

  return (
    <div className="space-y-6 animate-in fade-in duration-300" id="cadastro-faculdades-module">
      {/* Header and Add Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#171717] border border-[#2A2A2A] rounded-2xl p-6 shadow-lg">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight font-display">Cadastro de Faculdades</h2>
          <p className="text-xs text-[#7A7A7A] font-sans mt-1.5">
            Gerencie as instituições de ensino superior parceiras da empresa de forma dinâmica.
          </p>
        </div>
        <button
          id="btn-toggle-add-faculdade"
          onClick={() => {
            setShowAddForm(!showAddForm);
            setError('');
          }}
          className="flex items-center justify-center gap-2 bg-[#C9A227] hover:bg-[#B8860B] text-[#0B0B0B] font-bold text-xs px-4 py-2.5 rounded-lg transition-all shadow-md uppercase tracking-wider font-mono self-start sm:self-auto cursor-pointer"
        >
          {showAddForm ? (
            <>
              <X className="w-4 h-4" /> Fechar Cadastro
            </>
          ) : (
            <>
              <Plus className="w-4 h-4" /> Nova Faculdade
            </>
          )}
        </button>
      </div>

      {/* Add New Faculty Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddSubmit}
          className="bg-[#171717] border border-[#2A2A2A] rounded-2xl p-6 shadow-lg space-y-4 animate-in slide-in-from-top-2 duration-200"
          id="add-faculdade-form"
        >
          <h3 className="text-sm font-bold font-mono text-[#C9A227] uppercase tracking-wider">Cadastrar Nova Faculdade</h3>
          
          <div className="space-y-1.5">
            <label className="block text-[10px] font-mono font-bold text-[#7A7A7A] uppercase tracking-wider">
              Nome da Faculdade / Campus
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                id="input-faculdade-name"
                value={newName}
                onChange={(e) => {
                  setNewName(e.target.value);
                  setError('');
                }}
                placeholder="Ex: USP - Ribeirão Preto"
                className="flex-1 bg-[#0B0B0B] border border-[#2A2A2A] focus:border-[#C9A227] rounded-lg px-4 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none transition-all font-sans"
              />
              <button
                type="submit"
                id="btn-submit-faculdade"
                className="bg-[#C9A227] hover:bg-[#B8860B] text-[#0B0B0B] font-bold text-xs px-5 py-2.5 rounded-lg transition-all uppercase tracking-wider font-mono cursor-pointer"
              >
                Cadastrar
              </button>
            </div>
            {error && (
              <p className="text-[11px] text-[#C0392B] font-semibold flex items-center gap-1 mt-1 font-mono">
                <ShieldAlert className="w-3.5 h-3.5" /> {error}
              </p>
            )}
          </div>
        </form>
      )}

      {/* Grid of Registered Faculties */}
      <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#2A2A2A] flex justify-between items-center">
          <span className="text-[10px] font-mono font-bold text-[#7A7A7A] uppercase tracking-wider">Instituições Cadastradas</span>
          <span className="bg-[#C9A227]/10 text-[#C9A227] text-[10px] px-2.5 py-1 rounded-full font-mono font-bold uppercase tracking-wider">
            {faculdades.length} {faculdades.length === 1 ? 'instituição' : 'instituições'}
          </span>
        </div>

        {faculdades.length === 0 ? (
          <div className="py-12 text-center text-[#7A7A7A] text-xs font-mono space-y-2">
            <HelpCircle className="w-10 h-10 mx-auto text-[#2A2A2A]" />
            <p className="font-bold text-[#7A7A7A]">Nenhuma faculdade cadastrada até o momento.</p>
            <p className="text-[11px] text-[#555]">Clique em "Nova Faculdade" para iniciar o registro real de sua operação.</p>
          </div>
        ) : (
          <div className="divide-y divide-[#2A2A2A] max-h-[560px] overflow-y-auto nexus-scrollbar">
            {sortedFaculdades.map((f) => {
              const isEditing = editingId === f.id;
              return (
                <div key={f.id} className="p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-[#1A1A1A]/40 transition-colors">
                  {/* Left info: Status icon and name */}
                  <div className="flex-1 flex items-center gap-3">
                    <button
                      onClick={() => handleToggleActive(f)}
                      title={f.active ? "Clique para inativar" : "Clique para ativar"}
                      className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                        f.active
                          ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20 hover:bg-emerald-500/20'
                          : 'bg-red-500/10 text-red-500 border-red-500/20 hover:bg-red-500/20'
                      }`}
                    >
                      {f.active ? (
                        <CheckCircle className="w-4 h-4" />
                      ) : (
                        <X className="w-4 h-4" />
                      )}
                    </button>

                    {isEditing ? (
                      <div className="flex-1 flex gap-2">
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="bg-[#0B0B0B] border border-[#2A2A2A] focus:border-[#C9A227] rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none transition-all font-sans w-full max-w-md"
                        />
                        <button
                          onClick={() => handleSaveEdit(f.id, f.active)}
                          className="bg-emerald-500 hover:bg-emerald-600 text-white rounded px-2.5 py-1.5 transition-all text-xs font-bold"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="bg-[#2A2A2A] hover:bg-[#3A3A3A] text-[#B8B8B8] rounded px-2.5 py-1.5 transition-all text-xs font-bold"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div>
                        <p className={`text-sm font-sans font-medium ${f.active ? 'text-white' : 'text-[#7A7A7A] line-through'}`}>
                          {f.name}
                        </p>
                        <span className={`inline-block text-[9px] font-mono font-bold mt-1 uppercase px-1.5 py-0.5 rounded ${
                          f.active
                            ? 'bg-emerald-500/10 text-emerald-500'
                            : 'bg-red-500/10 text-red-500'
                        }`}>
                          {f.active ? 'Ativa / Disponível' : 'Inativa'}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Right actions */}
                  {!isEditing && (
                    <div className="flex items-center gap-2 self-end sm:self-auto">
                      <button
                        onClick={() => handleStartEdit(f)}
                        className="flex items-center gap-1 px-3 py-1.5 rounded bg-[#2A2A2A]/40 hover:bg-[#2A2A2A] border border-[#2A2A2A] text-[#B8B8B8] hover:text-white text-xs font-mono font-semibold transition-all cursor-pointer"
                      >
                        <Edit2 className="w-3 h-3" /> Editar
                      </button>

                      <button
                        onClick={() => handleToggleActive(f)}
                        className={`flex items-center gap-1 px-3 py-1.5 rounded text-xs font-mono font-semibold transition-all cursor-pointer border ${
                          f.active
                            ? 'bg-red-500/10 hover:bg-red-500/25 border-red-500/20 text-red-500'
                            : 'bg-emerald-500/10 hover:bg-emerald-500/25 border-emerald-500/20 text-emerald-500'
                        }`}
                      >
                        {f.active ? 'Inativar' : 'Reativar'}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
