import React from 'react';
import { 
  Calendar, Plus, Trash2, Edit, Filter, AlertTriangle, 
  BookOpen, CalendarDays, CheckCircle2, Clock, Info, CheckSquare
} from 'lucide-react';
import { 
  CalendarioEvento, EventoAcademicoTipo, EventoAcademicoImpacto, 
  Comissao, Faculdade, PreEventoStatus, PreEventoChecklist 
} from '../types';
import { getTodayStrSaoPaulo } from '../utils/dateUtils';

interface CalendarioAcademicoProps {
  eventos: CalendarioEvento[];
  comissoes: Comissao[];
  faculdades: Faculdade[];
  onAddEvento: (evento: CalendarioEvento) => void;
  onUpdateEvento: (evento: CalendarioEvento) => void;
  onDeleteEvento: (id: string) => void;
}

export default function CalendarioAcademico({
  eventos,
  comissoes,
  faculdades,
  onAddEvento,
  onUpdateEvento,
  onDeleteEvento
}: CalendarioAcademicoProps) {
  const TODAY_STR = getTodayStrSaoPaulo();
  const TODAY = new Date(TODAY_STR);

  // Form states
  const [showAddForm, setShowAddForm] = React.useState(false);
  const [editingId, setEditingId] = React.useState<string | null>(null);

  // Form fields
  const [name, setName] = React.useState('');
  const [university, setUniversity] = React.useState('');
  const [startDate, setStartDate] = React.useState('');
  const [endDate, setEndDate] = React.useState('');
  const [eventType, setEventType] = React.useState<EventoAcademicoTipo>('vacation');
  const [impactLevel, setImpactLevel] = React.useState<EventoAcademicoImpacto>('medium');
  const [observations, setObservations] = React.useState('');

  // Pre-Evento specific fields
  const [comissaoId, setComissaoId] = React.useState('');
  const [preEventoStatus, setPreEventoStatus] = React.useState<PreEventoStatus>('not_started');
  const [preEventoChecklist, setPreEventoChecklist] = React.useState<PreEventoChecklist>({
    budgetRequested: false,
    proposalSent: false,
    budgetApproved: false,
    contractSigned: false
  });
  const [deadlineDate, setDeadlineDate] = React.useState('');
  const [location, setLocation] = React.useState('');

  // Filters
  const [uniFilter, setUniFilter] = React.useState('all');
  const [impactFilter, setImpactFilter] = React.useState('all');
  const [typeFilter, setTypeFilter] = React.useState('all');

  // Available unique universities for filter/display (including inactive ones that are registered, plus "Geral")
  const universities = React.useMemo(() => {
    const list = new Set<string>();
    faculdades.forEach(f => list.add(f.name));
    comissoes.forEach(c => {
      if (c.university) list.add(c.university);
    });
    eventos.forEach(e => {
      if (e.university) list.add(e.university);
    });
    const arr = Array.from(list);
    const hasGeral = arr.some(x => x.toLowerCase() === 'geral');
    const others = arr.filter(x => x.toLowerCase() !== 'geral');
    others.sort((a, b) => a.localeCompare(b, 'pt-BR'));
    return hasGeral ? ['Geral', ...others] : (arr.includes('Geral') ? ['Geral', ...others] : ['Geral', ...others]);
  }, [faculdades, comissoes, eventos]);

  const activeFaculdades = React.useMemo(() => {
    const arr = faculdades.filter(f => f.active).map(f => f.name);
    if (university && !arr.includes(university)) {
      arr.push(university);
    }
    const hasGeral = arr.some(x => x.toLowerCase() === 'geral');
    const others = arr.filter(x => x.toLowerCase() !== 'geral');
    others.sort((a, b) => a.localeCompare(b, 'pt-BR'));
    return hasGeral ? ['Geral', ...others] : ['Geral', ...others];
  }, [faculdades, university]);

  const handleOpenEdit = (evento: CalendarioEvento) => {
    setEditingId(evento.id);
    setName(evento.name);
    setUniversity(evento.university);
    setStartDate(evento.startDate);
    setEndDate(evento.endDate);
    setEventType(evento.eventType);
    setImpactLevel(evento.impactLevel);
    setObservations(evento.observations || '');

    // Pre-event specific fields
    setComissaoId(evento.comissaoId || '');
    setPreEventoStatus(evento.preEventoStatus || 'not_started');
    setPreEventoChecklist(evento.preEventoChecklist || {
      budgetRequested: false,
      proposalSent: false,
      budgetApproved: false,
      contractSigned: false
    });
    setDeadlineDate(evento.deadlineDate || '');
    setLocation(evento.location || '');

    setShowAddForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelForm = () => {
    setShowAddForm(false);
    setEditingId(null);
    setName('');
    setUniversity('');
    setStartDate('');
    setEndDate('');
    setEventType('vacation');
    setImpactLevel('medium');
    setObservations('');

    // Pre-event specific fields
    setComissaoId('');
    setPreEventoStatus('not_started');
    setPreEventoChecklist({
      budgetRequested: false,
      proposalSent: false,
      budgetApproved: false,
      contractSigned: false
    });
    setDeadlineDate('');
    setLocation('');
  };

  const handleComissaoChange = (id: string) => {
    setComissaoId(id);
    const comm = comissoes.find(c => c.id === id);
    if (comm) {
      setUniversity(comm.university);
      setName(`Pré-Evento: ${comm.name}`);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (eventType === 'pre_evento') {
      if (!comissaoId || !university || !startDate || !deadlineDate) {
        alert('Por favor, preencha todos os campos obrigatórios do Pré-Evento (Turma, Faculdade, Data prevista e Data limite para definição)!');
        return;
      }

      // Validation of conflicts when status is Confirmed
      if (preEventoStatus === 'confirmed') {
        const conflictingEvent = eventos.find(ev => 
          ev.eventType === 'pre_evento' &&
          ev.preEventoStatus === 'confirmed' &&
          ev.startDate === startDate &&
          ev.id !== editingId
        );

        if (conflictingEvent) {
          const conflictingComm = comissoes.find(c => c.id === conflictingEvent.comissaoId);
          const commName = conflictingComm ? conflictingComm.name : (conflictingEvent.comissaoId || conflictingEvent.name);
          const confirmChange = window.confirm(
            `Aviso de Conflito!\n\nA turma "${commName}" já possui um Pré-Evento confirmado para o dia ${formatDisplayDate(startDate)}.\n\nDeseja MANTER a data mesmo assim ou cancelar para alterar a data do evento?`
          );
          if (!confirmChange) {
            return; // chosen to alter date, stop execution
          }
        }
      }
    } else {
      if (!name || !university || !startDate || !endDate) {
        alert('Por favor, preencha todos os campos obrigatórios!');
        return;
      }

      if (new Date(startDate) > new Date(endDate)) {
        alert('A data de início não pode ser maior que a data de término!');
        return;
      }
    }

    const commSelected = comissoes.find(c => c.id === comissaoId);
    const finalName = eventType === 'pre_evento' 
      ? `🎉 Pré-Evento SPR - ${commSelected ? commSelected.name : comissaoId}` 
      : name;

    const payload: CalendarioEvento = {
      id: editingId || `ev_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      name: finalName,
      university,
      startDate,
      endDate: eventType === 'pre_evento' ? startDate : endDate,
      eventType,
      impactLevel: eventType === 'pre_evento' ? 'high' : impactLevel,
      observations: observations || undefined,
      
      // Pre-evento specific
      comissaoId: eventType === 'pre_evento' ? comissaoId : undefined,
      preEventoStatus: eventType === 'pre_evento' ? preEventoStatus : undefined,
      preEventoChecklist: eventType === 'pre_evento' ? preEventoChecklist : undefined,
      deadlineDate: eventType === 'pre_evento' ? deadlineDate : undefined,
      location: eventType === 'pre_evento' ? location : undefined
    };

    if (editingId) {
      onUpdateEvento(payload);
    } else {
      onAddEvento(payload);
    }

    handleCancelForm();
  };

  // Status computation for rendering
  const getEventStatus = (start: string, end: string) => {
    const sDate = new Date(start);
    const eDate = new Date(end);
    if (TODAY >= sDate && TODAY <= eDate) {
      return { label: 'ATIVO AGORA', color: 'text-red-400 bg-red-950/20 border-red-900/30 shadow-[0_0_8px_rgba(239,114,114,0.1)]' };
    } else if (TODAY < sDate) {
      return { label: 'FUTURO', color: 'text-amber-400 bg-amber-950/20 border-amber-900/30' };
    } else {
      return { label: 'CONCLUÍDO', color: 'text-slate-400 bg-slate-900/40 border-slate-800' };
    }
  };

  const getDaysDiff = (start: string, end: string) => {
    const s = new Date(start);
    const e = new Date(end);
    const diff = Math.ceil((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    return diff;
  };

  const formatDisplayDate = (dStr: string) => {
    if (!dStr) return '';
    const [year, month, day] = dStr.split('-');
    return `${day}/${month}/${year}`;
  };

  // Filtered Events list
  const filteredEventos = React.useMemo(() => {
    return eventos.filter(e => {
      const matchesUni = uniFilter === 'all' || e.university.toLowerCase() === uniFilter.toLowerCase();
      const matchesImpact = impactFilter === 'all' || e.impactLevel === impactFilter;
      const matchesType = typeFilter === 'all' || e.eventType === typeFilter;
      return matchesUni && matchesImpact && matchesType;
    }).sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());
  }, [eventos, uniFilter, impactFilter, typeFilter]);

  return (
    <div className="space-y-8">
      {/* --- HEADER TITLE & ACTION BUTTON --- */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[#171717] border border-[#2A2A2A] rounded-2xl p-5 shadow-lg">
        <div>
          <span className="text-[10px] font-mono font-bold text-[#C9A227] uppercase tracking-wider block">Inteligência Logística</span>
          <h2 className="text-lg font-bold text-white font-sans mt-0.5">Calendário Acadêmico e Operacional</h2>
          <p className="text-xs text-[#7A7A7A] mt-1.5 leading-relaxed font-sans max-w-xl">
            Monitore recessos, férias, exames e greves das faculdades. O Nexus utiliza essas datas para calibrar prazos de negociação e disparar alertas de relacionamento.
          </p>
        </div>
        {!showAddForm && (
          <button
            id="btn-open-add-event"
            onClick={() => setShowAddForm(true)}
            className="bg-[#C9A227] hover:bg-[#B8860B] text-black font-bold py-2.5 px-4 rounded-xl text-xs flex items-center shadow-lg cursor-pointer transition-all uppercase tracking-wider font-mono text-[10px]"
          >
            <Plus className="w-4 h-4 mr-1.5" /> Cadastrar Evento
          </button>
        )}
      </div>

      {/* --- EVENT CREATION / EDITING FORM PANEL --- */}
      {showAddForm && (
        <form onSubmit={handleSubmit} className="bg-[#171717] border border-[#C9A227]/40 rounded-2xl p-6 shadow-2xl space-y-5 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="flex justify-between items-center border-b border-[#2A2A2A] pb-3">
            <div>
              <span className="text-[9px] font-mono font-bold text-[#C9A227] uppercase tracking-wider block">Formulário de Cadastro</span>
              <h3 className="text-sm font-bold text-white font-sans">{editingId ? 'Editar Evento de Impacto' : 'Novo Período de Impacto'}</h3>
            </div>
            <button
              type="button"
              onClick={handleCancelForm}
              className="text-[#7A7A7A] hover:text-white transition-colors cursor-pointer text-xs uppercase tracking-widest font-mono font-bold"
            >
              Cancelar
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {/* Tipo de Evento */}
            <div>
              <label className="block text-xs font-bold text-[#B8B8B8] mb-2 font-mono uppercase tracking-wider">Tipo do Evento *</label>
              <select
                value={eventType}
                id="select-event-type"
                onChange={e => {
                  const newType = e.target.value as EventoAcademicoTipo;
                  setEventType(newType);
                  if (newType === 'pre_evento') {
                    setImpactLevel('high');
                  }
                }}
                className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-lg p-2.5 focus:ring-1 focus:ring-[#C9A227] outline-none cursor-pointer"
              >
                <option value="vacation">Férias</option>
                <option value="exams">Semana de Provas</option>
                <option value="academic_week">Semana Acadêmica</option>
                <option value="pre_evento">🎉 Pré-Evento SPR</option>
              </select>
            </div>

            {/* Nome do Evento ou Turma */}
            {eventType === 'pre_evento' ? (
              <div>
                <label className="block text-xs font-bold text-[#B8B8B8] mb-2 font-mono uppercase tracking-wider">Turma *</label>
                <input
                  type="text"
                  value={comissaoId}
                  id="input-pre-evento-comissao"
                  onChange={e => setComissaoId(e.target.value)}
                  placeholder="Digite o nome da Turma (Ex: Direito PUC 2024)"
                  className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-lg p-2.5 focus:ring-1 focus:ring-[#C9A227] outline-none"
                  required
                />
              </div>
            ) : (
              <div>
                <label className="block text-xs font-bold text-[#B8B8B8] mb-2 font-mono uppercase tracking-wider">Nome do Evento *</label>
                <input
                  type="text"
                  value={name}
                  id="input-event-name"
                  onChange={e => setName(e.target.value)}
                  placeholder="Ex: Férias de Meio de Ano, Provas Finais"
                  className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-lg p-2.5 focus:ring-1 focus:ring-[#C9A227] outline-none"
                  required
                />
              </div>
            )}

            {/* Faculdade Relacionada */}
            <div>
              <label className="block text-xs font-bold text-[#B8B8B8] mb-2 font-mono uppercase tracking-wider">Faculdade Relacionada *</label>
              <select
                value={university}
                id="select-event-university"
                onChange={e => setUniversity(e.target.value)}
                className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-lg p-2.5 focus:ring-1 focus:ring-[#C9A227] outline-none cursor-pointer"
                required
              >
                <option value="">Selecione uma Faculdade</option>
                {activeFaculdades.map(u => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </select>
            </div>

            {/* Data de Início / Data prevista */}
            <div>
              <label className="block text-xs font-bold text-[#B8B8B8] mb-2 font-mono uppercase tracking-wider">
                {eventType === 'pre_evento' ? 'Data prevista do Pré-Evento *' : 'Data de Início *'}
              </label>
              <input
                type="date"
                value={startDate}
                id="input-event-start-date"
                onChange={e => setStartDate(e.target.value)}
                className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-lg p-2.5 focus:ring-1 focus:ring-[#C9A227] outline-none"
                required
              />
            </div>

            {eventType === 'pre_evento' ? (
              <>
                {/* Data limite para definição */}
                <div>
                  <label className="block text-xs font-bold text-[#B8B8B8] mb-2 font-mono uppercase tracking-wider">Data limite para definição *</label>
                  <input
                    type="date"
                    value={deadlineDate}
                    id="input-pre-evento-deadline"
                    onChange={e => setDeadlineDate(e.target.value)}
                    className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-lg p-2.5 focus:ring-1 focus:ring-[#C9A227] outline-none"
                    required
                  />
                </div>

                {/* Local (opcional) */}
                <div>
                  <label className="block text-xs font-bold text-[#B8B8B8] mb-2 font-mono uppercase tracking-wider">Local (opcional)</label>
                  <input
                    type="text"
                    value={location}
                    id="input-pre-evento-location"
                    onChange={e => setLocation(e.target.value)}
                    placeholder="Ex: Salão de Festas, Chácara SPR"
                    className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-lg p-2.5 focus:ring-1 focus:ring-[#C9A227] outline-none"
                  />
                </div>

                {/* Status do Pré-Evento */}
                <div>
                  <label className="block text-xs font-bold text-[#B8B8B8] mb-2 font-mono uppercase tracking-wider">Status do Pré-Evento *</label>
                  <select
                    value={preEventoStatus}
                    id="select-pre-evento-status"
                    onChange={e => setPreEventoStatus(e.target.value as PreEventoStatus)}
                    className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-lg p-2.5 focus:ring-1 focus:ring-[#C9A227] outline-none cursor-pointer"
                    required
                  >
                    <option value="not_started">⚪ Não iniciado</option>
                    <option value="budgeting">🟡 Em orçamento</option>
                    <option value="pending_approval">🟠 Aguardando aprovação da turma</option>
                    <option value="confirmed">🟢 Confirmado</option>
                    <option value="completed">🔵 Realizado</option>
                    <option value="cancelled">🔴 Cancelado</option>
                  </select>
                </div>
              </>
            ) : (
              <>
                {/* Data de Término */}
                <div>
                  <label className="block text-xs font-bold text-[#B8B8B8] mb-2 font-mono uppercase tracking-wider">Data de Término *</label>
                  <input
                    type="date"
                    value={endDate}
                    id="input-event-end-date"
                    onChange={e => setEndDate(e.target.value)}
                    className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-lg p-2.5 focus:ring-1 focus:ring-[#C9A227] outline-none"
                    required
                  />
                </div>

                {/* Nível de Impacto */}
                <div>
                  <label className="block text-xs font-bold text-[#B8B8B8] mb-2 font-mono uppercase tracking-wider">Nível de Impacto Operacional *</label>
                  <div className="flex items-center space-x-4 h-10 mt-1">
                    <label className="inline-flex items-center cursor-pointer">
                      <input
                        type="radio"
                        name="impact-level"
                        value="low"
                        checked={impactLevel === 'low'}
                        onChange={() => setImpactLevel('low')}
                        className="form-radio text-emerald-500 focus:ring-emerald-500 bg-transparent border-[#2A2A2A]"
                      />
                      <span className="ml-1.5 text-xs font-mono font-bold text-emerald-400">BAIXO</span>
                    </label>
                    <label className="inline-flex items-center cursor-pointer">
                      <input
                        type="radio"
                        name="impact-level"
                        value="medium"
                        checked={impactLevel === 'medium'}
                        onChange={() => setImpactLevel('medium')}
                        className="form-radio text-amber-500 focus:ring-amber-500 bg-transparent border-[#2A2A2A]"
                      />
                      <span className="ml-1.5 text-xs font-mono font-bold text-amber-400">ATENÇÃO</span>
                    </label>
                    <label className="inline-flex items-center cursor-pointer">
                      <input
                        type="radio"
                        name="impact-level"
                        value="high"
                        checked={impactLevel === 'high'}
                        onChange={() => setImpactLevel('high')}
                        className="form-radio text-red-500 focus:ring-red-500 bg-transparent border-[#2A2A2A]"
                      />
                      <span className="ml-1.5 text-xs font-mono font-bold text-red-400">ALTO</span>
                    </label>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Checklist Operacional Simples do Pré-Evento */}
          {eventType === 'pre_evento' && (
            <div className="bg-[#0B0B0B] border border-[#2A2A2A] p-4 rounded-xl space-y-3">
              <span className="text-[10px] font-mono font-bold text-[#C9A227] uppercase tracking-wider block">Checklist Operacional de Acompanhamento Interno</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                <label className="flex items-center space-x-2.5 cursor-pointer text-xs font-sans text-slate-300 hover:text-white">
                  <input
                    type="checkbox"
                    checked={preEventoChecklist.budgetRequested}
                    onChange={e => setPreEventoChecklist(prev => ({ ...prev, budgetRequested: e.target.checked }))}
                    className="rounded border-[#2A2A2A] text-[#C9A227] focus:ring-[#C9A227] bg-[#0B0B0B] w-4 h-4 cursor-pointer"
                  />
                  <span>Orçamento solicitado</span>
                </label>
                <label className="flex items-center space-x-2.5 cursor-pointer text-xs font-sans text-slate-300 hover:text-white">
                  <input
                    type="checkbox"
                    checked={preEventoChecklist.proposalSent}
                    onChange={e => setPreEventoChecklist(prev => ({ ...prev, proposalSent: e.target.checked }))}
                    className="rounded border-[#2A2A2A] text-[#C9A227] focus:ring-[#C9A227] bg-[#0B0B0B] w-4 h-4 cursor-pointer"
                  />
                  <span>Proposta enviada</span>
                </label>
                <label className="flex items-center space-x-2.5 cursor-pointer text-xs font-sans text-slate-300 hover:text-white">
                  <input
                    type="checkbox"
                    checked={preEventoChecklist.budgetApproved}
                    onChange={e => setPreEventoChecklist(prev => ({ ...prev, budgetApproved: e.target.checked }))}
                    className="rounded border-[#2A2A2A] text-[#C9A227] focus:ring-[#C9A227] bg-[#0B0B0B] w-4 h-4 cursor-pointer"
                  />
                  <span>Orçamento aprovado</span>
                </label>
                <label className="flex items-center space-x-2.5 cursor-pointer text-xs font-sans text-slate-300 hover:text-white">
                  <input
                    type="checkbox"
                    checked={preEventoChecklist.contractSigned}
                    onChange={e => setPreEventoChecklist(prev => ({ ...prev, contractSigned: e.target.checked }))}
                    className="rounded border-[#2A2A2A] text-[#C9A227] focus:ring-[#C9A227] bg-[#0B0B0B] w-4 h-4 cursor-pointer"
                  />
                  <span>Contrato assinado</span>
                </label>
              </div>
            </div>
          )}

          {/* Observações */}
          <div>
            <label className="block text-xs font-bold text-[#B8B8B8] mb-2 font-mono uppercase tracking-wider">Observações / Plano de Contingência</label>
            <textarea
              rows={2}
              value={observations}
              id="textarea-event-obs"
              onChange={e => setObservations(e.target.value)}
              placeholder="Descreva o plano estratégico (Ex: Contato digital intensificado, alongar ciclo de negociações em 15 dias...)"
              className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-lg p-3 focus:ring-1 focus:ring-[#C9A227] outline-none resize-none font-sans"
            />
          </div>

          {/* Save / Cancel buttons */}
          <div className="flex space-x-3 pt-2 border-t border-[#2A2A2A]">
            <button
              type="submit"
              id="btn-save-event"
              className="bg-[#C9A227] hover:bg-[#B8860B] text-black font-extrabold py-2.5 px-6 rounded-xl text-xs uppercase font-mono tracking-wider cursor-pointer"
            >
              {editingId ? 'Salvar Alterações' : 'Confirmar Cadastro'}
            </button>
            <button
              type="button"
              id="btn-cancel-event"
              onClick={handleCancelForm}
              className="bg-[#2A2A2A] hover:bg-[#3A3A3A] text-[#B8B8B8] font-bold py-2.5 px-6 rounded-xl text-xs uppercase font-mono tracking-wider cursor-pointer"
            >
              Descartar
            </button>
          </div>
        </form>
      )}

      {/* --- INTEL FILTERS RIBBON --- */}
      <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center space-x-2 text-xs text-[#B8B8B8] font-mono">
          <Filter className="w-4 h-4 text-[#C9A227]" />
          <span className="uppercase font-bold">Filtros Avançados:</span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Filter by university */}
          <div>
            <select
              value={uniFilter}
              id="filter-uni"
              onChange={e => setUniFilter(e.target.value)}
              className="bg-[#0B0B0B] border border-[#2A2A2A] text-[#B8B8B8] text-xs rounded-lg p-2 focus:ring-1 focus:ring-[#C9A227] outline-none cursor-pointer font-sans"
            >
              <option value="all">Todas as Faculdades</option>
              {universities.map(u => (
                <option key={u} value={u}>{u}</option>
              ))}
            </select>
          </div>

          {/* Filter by impact */}
          <div>
            <select
              value={impactFilter}
              id="filter-impact"
              onChange={e => setImpactFilter(e.target.value)}
              className="bg-[#0B0B0B] border border-[#2A2A2A] text-[#B8B8B8] text-xs rounded-lg p-2 focus:ring-1 focus:ring-[#C9A227] outline-none cursor-pointer font-sans"
            >
              <option value="all">Todos os Impactos</option>
              <option value="high">Alto Impacto</option>
              <option value="medium">Médio / Atenção</option>
              <option value="low">Baixo Impacto</option>
            </select>
          </div>

          {/* Filter by Event Type */}
          <div>
            <select
              value={typeFilter}
              id="filter-type"
              onChange={e => setTypeFilter(e.target.value)}
              className="bg-[#0B0B0B] border border-[#2A2A2A] text-[#B8B8B8] text-xs rounded-lg p-2 focus:ring-1 focus:ring-[#C9A227] outline-none cursor-pointer font-sans"
            >
              <option value="all">Todos os Tipos</option>
              <option value="vacation">Férias</option>
              <option value="exams">Semana de Provas</option>
              <option value="academic_week">Semana Acadêmica</option>
              <option value="pre_evento">🎉 Pré-Evento SPR</option>
            </select>
          </div>
        </div>

        <span className="text-[10px] font-mono bg-[#0B0B0B] border border-[#2A2A2A] text-slate-400 px-3 py-1 rounded-lg">
          Exibindo <strong className="text-white font-bold">{filteredEventos.length}</strong> eventos cadastrados
        </span>
      </div>

      {/* --- GRID OF EVENTS --- */}
      {filteredEventos.length === 0 ? (
        <div className="bg-[#171717] border border-dashed border-[#2A2A2A] rounded-2xl p-12 text-center">
          <CalendarDays className="w-10 h-10 text-[#7A7A7A] mx-auto stroke-[1.5]" />
          <h4 className="text-sm font-bold text-white mt-4 font-sans">Nenhum evento acadêmico encontrado</h4>
          <p className="text-xs text-[#7A7A7A] mt-1.5 max-w-sm mx-auto leading-relaxed">
            Ajuste os filtros selecionados ou clique em "Cadastrar Evento" para adicionar novos períodos de impacto operacional.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEventos.map((e) => {
            const status = getEventStatus(e.startDate, e.endDate);
            const duration = getDaysDiff(e.startDate, e.endDate);

            // Pre-Evento statuses mapping
            const PRE_EVENTO_STATUS_MAP: Record<PreEventoStatus, { label: string, badgeStyle: string }> = {
              not_started: { label: '⚪ Não iniciado', badgeStyle: 'text-slate-300 bg-slate-900 border-slate-700' },
              budgeting: { label: '🟡 Em orçamento', badgeStyle: 'text-yellow-400 bg-yellow-950/20 border-yellow-900/30' },
              pending_approval: { label: '🟠 Aguardando aprovação', badgeStyle: 'text-orange-400 bg-orange-950/20 border-orange-900/30' },
              confirmed: { label: '🟢 Confirmado', badgeStyle: 'text-emerald-400 bg-emerald-950/20 border-emerald-900/30 font-bold shadow-[0_0_8px_rgba(16,185,129,0.15)]' },
              completed: { label: '🔵 Realizado', badgeStyle: 'text-blue-400 bg-blue-950/20 border-blue-900/30' },
              cancelled: { label: '🔴 Cancelado', badgeStyle: 'text-red-400 bg-red-950/20 border-red-900/30' },
            };

            const preEvStatus = e.preEventoStatus || 'not_started';
            const statusInfo = PRE_EVENTO_STATUS_MAP[preEvStatus];
            const isConfirmedPreEvento = e.eventType === 'pre_evento' && e.preEventoStatus === 'confirmed';

            // Icon select
            let iconElement = <BookOpen className="w-4 h-4 text-sky-400 shrink-0" />;
            if (e.eventType === 'vacation') iconElement = <BookOpen className="w-4 h-4 text-sky-400 shrink-0" />;
            else if (e.eventType === 'exams') iconElement = <Info className="w-4 h-4 text-amber-400 shrink-0" />;
            else if (e.eventType === 'academic_week') iconElement = <CalendarDays className="w-4 h-4 text-indigo-400 shrink-0" />;
            else if (e.eventType === 'pre_evento') iconElement = <Calendar className="w-4 h-4 text-[#C9A227] shrink-0" />;

            // Impact badge
            const impactBadges = {
              low: 'text-emerald-400 bg-emerald-950/10 border-emerald-900/20',
              medium: 'text-amber-400 bg-amber-950/10 border-amber-900/20',
              high: 'text-rose-400 bg-rose-950/10 border-rose-900/20 shadow-[0_0_8px_rgba(239,68,68,0.1)]'
            };

            const impactLabels = {
              low: 'Impacto Baixo',
              medium: 'Impacto Médio',
              high: 'Alto Impacto'
            };

            return (
              <div 
                key={e.id}
                className={`bg-[#171717] border rounded-2xl p-5 flex flex-col justify-between hover:border-[#C9A227]/40 transition-all shadow-lg group relative overflow-hidden ${
                  isConfirmedPreEvento 
                    ? 'border-[#C9A227] shadow-[0_0_15px_rgba(201,162,39,0.15)] bg-[#1c1912]' 
                    : 'border-[#2A2A2A]'
                }`}
              >
                {/* Visual marker of impact */}
                <div className={`absolute top-0 left-0 w-1.5 h-full ${
                  isConfirmedPreEvento
                    ? 'bg-[#C9A227]'
                    : e.eventType === 'pre_evento'
                    ? 'bg-purple-500'
                    : e.impactLevel === 'high'
                    ? 'bg-red-500'
                    : e.impactLevel === 'medium'
                    ? 'bg-amber-500'
                    : 'bg-emerald-500'
                }`} />

                <div>
                  <div className="flex justify-between items-start mb-3.5">
                    {e.eventType === 'pre_evento' ? (
                      <span className={`text-[9px] font-mono font-bold border px-2 py-0.5 rounded-full uppercase tracking-wider ${statusInfo.badgeStyle}`}>
                        {statusInfo.label}
                      </span>
                    ) : (
                      <span className={`text-[9px] font-mono font-bold border px-2 py-0.5 rounded-full uppercase tracking-wider ${status.color}`}>
                        {status.label}
                      </span>
                    )}

                    <span className={`text-[9px] font-mono font-bold border px-2 py-0.5 rounded-full uppercase tracking-wider ${
                      e.eventType === 'pre_evento'
                        ? 'text-purple-400 bg-purple-950/10 border-purple-900/20'
                        : impactBadges[e.impactLevel]
                    }`}>
                      {e.eventType === 'pre_evento' ? '🎉 PRÉ-EVENTO SPR' : impactLabels[e.impactLevel]}
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-white font-sans leading-snug group-hover:text-[#C9A227] transition-colors flex items-center gap-2">
                    {iconElement}
                    <span>{e.name}</span>
                  </h4>

                  <div className="flex items-center space-x-2 mt-2">
                    <span className="text-[11px] font-bold text-slate-300 bg-[#0B0B0B] border border-[#2A2A2A] px-2.5 py-0.5 rounded-md font-sans">
                      {e.university}
                    </span>
                    {e.eventType !== 'pre_evento' && (
                      <span className="text-[10px] text-[#7A7A7A] font-mono">• {duration} {duration === 1 ? 'dia' : 'dias'} de duração</span>
                    )}
                  </div>

                  {e.eventType === 'pre_evento' ? (
                    <div className="mt-4 bg-[#0B0B0B] border border-[#2A2A2A] p-3 rounded-xl space-y-2.5">
                      <div className="flex justify-between items-center text-[10px] font-mono">
                        <span className="text-[#7A7A7A] uppercase">Data Prevista:</span>
                        <span className="text-white font-bold">{formatDisplayDate(e.startDate)}</span>
                      </div>
                      {e.deadlineDate && (
                        <div className="flex justify-between items-center text-[10px] font-mono pt-2 border-t border-[#2A2A2A]/40">
                          <span className="text-[#7A7A7A] uppercase">Data Limite Definição:</span>
                          <span className="text-amber-400 font-bold">{formatDisplayDate(e.deadlineDate)}</span>
                        </div>
                      )}
                      {e.location && (
                        <div className="flex justify-between items-center text-[10px] font-mono pt-2 border-t border-[#2A2A2A]/40">
                          <span className="text-[#7A7A7A] uppercase">Local:</span>
                          <span className="text-slate-300 font-bold">{e.location}</span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="mt-4 bg-[#0B0B0B] border border-[#2A2A2A] p-3 rounded-xl space-y-2.5">
                      <div className="flex justify-between items-center text-[10px] font-mono">
                        <span className="text-[#7A7A7A] uppercase">Data Início:</span>
                        <span className="text-white font-bold">{formatDisplayDate(e.startDate)}</span>
                      </div>
                      <div className="flex justify-between items-center text-[10px] font-mono pt-2 border-t border-[#2A2A2A]/40">
                        <span className="text-[#7A7A7A] uppercase">Data Término:</span>
                        <span className="text-white font-bold">{formatDisplayDate(e.endDate)}</span>
                      </div>
                    </div>
                  )}

                  {e.eventType === 'pre_evento' && e.preEventoChecklist && (
                    <div className="mt-4 p-3 bg-[#0B0B0B]/40 rounded-xl border border-[#2A2A2A]/40 space-y-2">
                      <p className="font-mono text-[9px] text-[#7A7A7A] font-bold uppercase tracking-widest">Acompanhamento Interno:</p>
                      <div className="grid grid-cols-2 gap-x-2 gap-y-1.5 text-[10px] font-sans text-slate-300">
                        <div className="flex items-center space-x-1.5">
                          <span className={e.preEventoChecklist.budgetRequested ? 'text-emerald-400 font-bold' : 'text-slate-600'}>
                            {e.preEventoChecklist.budgetRequested ? '✓' : '✗'}
                          </span>
                          <span className={e.preEventoChecklist.budgetRequested ? 'text-slate-200' : 'text-slate-500 line-through'}>
                            Orçamento sol.
                          </span>
                        </div>
                        <div className="flex items-center space-x-1.5">
                          <span className={e.preEventoChecklist.proposalSent ? 'text-emerald-400 font-bold' : 'text-slate-600'}>
                            {e.preEventoChecklist.proposalSent ? '✓' : '✗'}
                          </span>
                          <span className={e.preEventoChecklist.proposalSent ? 'text-slate-200' : 'text-slate-500 line-through'}>
                            Prop. enviada
                          </span>
                        </div>
                        <div className="flex items-center space-x-1.5">
                          <span className={e.preEventoChecklist.budgetApproved ? 'text-emerald-400 font-bold' : 'text-slate-600'}>
                            {e.preEventoChecklist.budgetApproved ? '✓' : '✗'}
                          </span>
                          <span className={e.preEventoChecklist.budgetApproved ? 'text-slate-200' : 'text-slate-500 line-through'}>
                            Orçamento apr.
                          </span>
                        </div>
                        <div className="flex items-center space-x-1.5">
                          <span className={e.preEventoChecklist.contractSigned ? 'text-emerald-400 font-bold' : 'text-slate-600'}>
                            {e.preEventoChecklist.contractSigned ? '✓' : '✗'}
                          </span>
                          <span className={e.preEventoChecklist.contractSigned ? 'text-slate-200' : 'text-slate-500 line-through'}>
                            Contr. assinado
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {e.observations && (
                    <div className="mt-4 p-3 bg-[#0B0B0B]/40 rounded-xl border border-[#2A2A2A]/40 text-[10.5px] text-[#B8B8B8] leading-relaxed font-sans">
                      <p className="font-mono text-[9px] text-[#7A7A7A] font-bold uppercase tracking-widest mb-1">
                        {e.eventType === 'pre_evento' ? 'Observações:' : 'Estratégia:'}
                      </p>
                      {e.observations}
                    </div>
                  )}
                </div>

                <div className="flex justify-end gap-2.5 border-t border-[#2A2A2A] mt-5 pt-3.5 shrink-0">
                  <button
                    onClick={() => handleOpenEdit(e)}
                    className="p-1.5 hover:bg-[#2A2A2A] text-[#C9A227] hover:text-[#B8860B] rounded transition-all cursor-pointer"
                    title="Editar evento"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm('Tem certeza de que deseja excluir este item do calendário?')) {
                        onDeleteEvento(e.id);
                      }
                    }}
                    className="p-1.5 hover:bg-[#2A2A2A] text-[#C0392B] hover:text-red-400 rounded transition-all cursor-pointer"
                    title="Excluir evento"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
