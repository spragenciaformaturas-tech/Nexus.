import React from 'react';
import { Reuniao, Comissao } from '../types';
import { 
  Calendar, MapPin, Video, XCircle, Clock, 
  PlusCircle, Check, User, Eye, Edit, FileText
} from 'lucide-react';
import ReuniaoDetailModal from './ReuniaoDetailModal';
import { getTodayStrSaoPaulo } from '../utils/dateUtils';

interface AgendaVisitasProps {
  reunioes: Reuniao[];
  comissoes: Comissao[];
  onAddReuniao: (reuniao: Reuniao) => void;
  onUpdateReuniaoStatus: (id: string, status: 'scheduled' | 'completed' | 'cancelled') => void;
  onUpdateReuniao?: (updated: Reuniao) => void;
  onDeleteReuniao?: (id: string) => void;
  onNavigateToTab?: (tabId: string, arg?: any) => void;
  selectedReuniaoIdFromArg?: any;
  onClearNavArg?: () => void;
}

export default function AgendaVisitas({
  reunioes,
  comissoes,
  onAddReuniao,
  onUpdateReuniaoStatus,
  onUpdateReuniao = () => {},
  onDeleteReuniao = () => {},
  onNavigateToTab = () => {},
  selectedReuniaoIdFromArg,
  onClearNavArg = () => {}
}: AgendaVisitasProps) {
  const TODAY_STR = getTodayStrSaoPaulo();
  const [title, setTitle] = React.useState('');
  const [dateTime, setDateTime] = React.useState(() => `${TODAY_STR}T14:00`);
  const [type, setType] = React.useState<'meet' | 'presencial' | 'pessoal'>('meet');
  const [locationOrLink, setLocationOrLink] = React.useState('');
  const [observations, setObservations] = React.useState('');
  
  const [turmaOption, setTurmaOption] = React.useState<'cadastrada' | 'outro'>('cadastrada');
  const [linkedComissaoId, setLinkedComissaoId] = React.useState('');
  const [customParticipant, setCustomParticipant] = React.useState('');
  
  const [showAddForm, setShowAddForm] = React.useState(false);
  const [filterStatus, setFilterStatus] = React.useState<'pending' | 'completed' | 'all'>('pending');

  const [selectedReuniaoForModal, setSelectedReuniaoForModal] = React.useState<Reuniao | null>(null);

  // Auto-open modal if navigated with specific appointment ID or arg object
  React.useEffect(() => {
    if (selectedReuniaoIdFromArg) {
      const targetId = typeof selectedReuniaoIdFromArg === 'object' 
        ? (selectedReuniaoIdFromArg.reuniaoId || selectedReuniaoIdFromArg.id || selectedReuniaoIdFromArg.selectedReuniaoId)
        : selectedReuniaoIdFromArg;
      
      if (targetId) {
        const found = reunioes.find(r => r.id === targetId);
        if (found) {
          setSelectedReuniaoForModal(found);
          onClearNavArg();
        }
      }
    }
  }, [selectedReuniaoIdFromArg, reunioes, onClearNavArg]);

  const filteredReunioes = React.useMemo(() => {
    return reunioes.filter(r => {
      if (filterStatus === 'pending') return r.status === 'scheduled';
      if (filterStatus === 'completed') return r.status === 'completed';
      return true; // show all
    });
  }, [reunioes, filterStatus]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) {
      alert('Por favor, preencha o título do compromisso!');
      return;
    }

    if (turmaOption === 'cadastrada' && !linkedComissaoId) {
      alert('Por favor, selecione uma turma!');
      return;
    }

    if (turmaOption === 'outro' && !customParticipant.trim()) {
      alert('Por favor, informe com quem será a reunião!');
      return;
    }

    if (type === 'presencial' && !locationOrLink.trim()) {
      alert('Por favor, informe o local da reunião!');
      return;
    }

    const newReuniao: Reuniao = {
      id: `meet_${Date.now()}`,
      title,
      dateTime,
      type,
      locationOrLink: type === 'meet' ? (locationOrLink || 'https://meet.google.com/') : locationOrLink,
      linkedComissaoId: turmaOption === 'cadastrada' ? linkedComissaoId : undefined,
      customParticipant: turmaOption === 'outro' ? customParticipant : undefined,
      observations: observations.trim() || undefined,
      status: 'scheduled'
    };

    onAddReuniao(newReuniao);
    
    // Reset Form
    setTitle('');
    setDateTime(`${TODAY_STR}T14:00`);
    setType('meet');
    setLocationOrLink('');
    setObservations('');
    setLinkedComissaoId('');
    setCustomParticipant('');
    setTurmaOption('cadastrada');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-lg font-bold text-white font-sans tracking-tight">Agenda de Reuniões & Compromissos</h2>
          <p className="text-xs text-[#7A7A7A]">Organize e acompanhe todos os compromissos on-line e presenciais da operação com integração total às turmas.</p>
        </div>
        
        <button
          id="btn-add-meeting-toggle"
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-[#C9A227] hover:bg-[#B8860B] text-black font-bold py-2.5 px-4 rounded-xl text-xs flex items-center shadow-lg cursor-pointer transition-all uppercase tracking-wider font-mono text-[10px]"
        >
          <PlusCircle className="w-4 h-4 mr-2" />
          Agendar Compromisso
        </button>
      </div>

      {/* --- ADD APPOINTMENT FORM (EXPANDABLE) --- */}
      {showAddForm && (
        <form 
          id="add-reuniao-form"
          onSubmit={handleSubmit} 
          className="bg-[#171717] border border-[#2A2A2A] rounded-2xl p-6 shadow-2xl space-y-5"
        >
          <h3 className="text-[10px] font-bold text-[#C9A227] uppercase font-mono tracking-widest border-b border-[#2A2A2A] pb-3 mb-4">
            Ficha de Agendamento de Compromisso
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* TÍTULO DO COMPROMISSO */}
            <div>
              <label className="block text-xs font-bold text-[#B8B8B8] mb-2 font-mono uppercase tracking-wider">Título do Compromisso *</label>
              <input
                type="text"
                value={title}
                id="input-meet-title"
                onChange={e => setTitle(e.target.value)}
                placeholder="Ex: Alinhamento Financeiro Lote 3"
                className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-lg p-2.5 focus:ring-1 focus:ring-[#C9A227] outline-none placeholder-stone-600"
                required
              />
            </div>

            {/* FLEXIBILIZAÇÃO TURMA / OUTRO */}
            <div>
              <label className="block text-xs font-bold text-[#B8B8B8] mb-2 font-mono uppercase tracking-wider">Vincular a:</label>
              <div className="flex bg-[#0B0B0B] p-1 rounded-lg border border-[#2A2A2A] mb-3">
                <button
                  type="button"
                  onClick={() => { setTurmaOption('cadastrada'); }}
                  className={`flex-1 py-1.5 text-[10px] font-bold rounded-md transition-all cursor-pointer font-mono uppercase ${
                    turmaOption === 'cadastrada' 
                      ? 'bg-[#C9A227] text-black shadow-sm' 
                      : 'text-[#7A7A7A] hover:text-[#B8B8B8]'
                  }`}
                >
                  Turma Cadastrada
                </button>
                <button
                  type="button"
                  onClick={() => { setTurmaOption('outro'); }}
                  className={`flex-1 py-1.5 text-[10px] font-bold rounded-md transition-all cursor-pointer font-mono uppercase ${
                    turmaOption === 'outro' 
                      ? 'bg-[#C9A227] text-black shadow-sm' 
                      : 'text-[#7A7A7A] hover:text-[#B8B8B8]'
                  }`}
                >
                  Outro
                </button>
              </div>

              {turmaOption === 'cadastrada' ? (
                <div>
                  <select
                    value={linkedComissaoId}
                    id="input-meet-comissao"
                    onChange={e => setLinkedComissaoId(e.target.value)}
                    className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-lg p-2.5 focus:ring-1 focus:ring-[#C9A227] outline-none cursor-pointer"
                    required={turmaOption === 'cadastrada'}
                  >
                    <option value="" className="bg-[#171717] text-slate-400">Selecione a turma...</option>
                    {comissoes.map(c => (
                      <option key={c.id} value={c.id} className="bg-[#171717] text-white">{c.name} ({c.university})</option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <input
                    type="text"
                    value={customParticipant}
                    id="input-meet-custom-participant"
                    onChange={e => setCustomParticipant(e.target.value)}
                    placeholder="Com quem será a reunião? Ex: Coordenação da Faculdade"
                    className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-lg p-2.5 focus:ring-1 focus:ring-[#C9A227] outline-none placeholder-stone-600"
                    required={turmaOption === 'outro'}
                  />
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* TIPO DE COMPROMISSO */}
            <div>
              <label className="block text-xs font-bold text-[#B8B8B8] mb-2 font-mono uppercase tracking-wider">Tipo de Compromisso</label>
              <div className="flex bg-[#0B0B0B] p-1 rounded-lg border border-[#2A2A2A]">
                <button
                  type="button"
                  onClick={() => { setType('meet'); setLocationOrLink('https://meet.google.com/'); }}
                  className={`flex-1 py-2 text-xs font-bold rounded-md transition-all cursor-pointer font-mono uppercase text-[10px] ${
                    type === 'meet' 
                      ? 'bg-[#C9A227] text-black shadow-sm' 
                      : 'text-[#7A7A7A] hover:text-[#B8B8B8]'
                  }`}
                >
                  📹 Meet
                </button>
                <button
                  type="button"
                  onClick={() => { setType('presencial'); setLocationOrLink(''); }}
                  className={`flex-1 py-2 text-xs font-bold rounded-md transition-all cursor-pointer font-mono uppercase text-[10px] ${
                    type === 'presencial' 
                      ? 'bg-[#C9A227] text-black shadow-sm' 
                      : 'text-[#7A7A7A] hover:text-[#B8B8B8]'
                  }`}
                >
                  🤝 Presencial
                </button>
                <button
                  type="button"
                  onClick={() => { setType('pessoal'); setLocationOrLink(''); }}
                  className={`flex-1 py-2 text-xs font-bold rounded-md transition-all cursor-pointer font-mono uppercase text-[10px] ${
                    type === 'pessoal' 
                      ? 'bg-[#C9A227] text-black shadow-sm' 
                      : 'text-[#7A7A7A] hover:text-[#B8B8B8]'
                  }`}
                >
                  🟣 Pessoal
                </button>
              </div>
            </div>

            {/* DATA E HORA */}
            <div>
              <label className="block text-xs font-bold text-[#B8B8B8] mb-2 font-mono uppercase tracking-wider">Data e Hora *</label>
              <input
                type="datetime-local"
                value={dateTime}
                id="input-meet-time"
                onChange={e => setDateTime(e.target.value)}
                className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-lg p-2.5 outline-none focus:ring-1 focus:ring-[#C9A227]"
                required
              />
            </div>

            {/* LOCAL OU LINK */}
            <div>
              {type === 'presencial' ? (
                <>
                  <label className="block text-xs font-bold text-[#B8B8B8] mb-2 font-mono uppercase tracking-wider">Local da Reunião *</label>
                  <input
                    type="text"
                    value={locationOrLink}
                    id="input-meet-location"
                    onChange={e => setLocationOrLink(e.target.value)}
                    placeholder="Ex: Agência, Faculdade, Hospital, Escritório do cliente..."
                    className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-lg p-2.5 focus:ring-1 focus:ring-[#C9A227] outline-none placeholder-stone-600"
                    required
                  />
                </>
              ) : type === 'pessoal' ? (
                <>
                  <label className="block text-xs font-bold text-[#B8B8B8] mb-2 font-mono uppercase tracking-wider">Local ou Detalhes (Opcional)</label>
                  <input
                    type="text"
                    value={locationOrLink}
                    id="input-meet-location"
                    onChange={e => setLocationOrLink(e.target.value)}
                    placeholder="Ex: Consultório, Academia, Casa, etc."
                    className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-lg p-2.5 focus:ring-1 focus:ring-[#C9A227] outline-none placeholder-stone-600"
                  />
                </>
              ) : (
                <>
                  <label className="block text-xs font-bold text-[#B8B8B8] mb-2 font-mono uppercase tracking-wider">Link do Meet (Opcional)</label>
                  <input
                    type="text"
                    value={locationOrLink}
                    id="input-meet-location"
                    onChange={e => setLocationOrLink(e.target.value)}
                    placeholder="https://meet.google.com/abc-defg-hij"
                    className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-lg p-2.5 focus:ring-1 focus:ring-[#C9A227] outline-none placeholder-stone-600"
                  />
                </>
              )}
            </div>
          </div>

          {/* OBSERVAÇÕES E PAUTA */}
          <div>
            <label className="block text-xs font-bold text-[#B8B8B8] mb-2 font-mono uppercase tracking-wider">Observações & Pauta Técnica (Opcional)</label>
            <textarea
              value={observations}
              onChange={e => setObservations(e.target.value)}
              placeholder="Descreva tópicos da pauta, links de documentos ou observações para o atendimento..."
              rows={2}
              className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-lg p-2.5 focus:ring-1 focus:ring-[#C9A227] outline-none placeholder-stone-600 resize-none font-sans"
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t border-[#2A2A2A]">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2.5 bg-transparent hover:bg-[#2A2A2A] text-[#B8B8B8] hover:text-white border border-[#2A2A2A] rounded-lg text-xs font-bold transition-all cursor-pointer font-mono uppercase"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-[#C9A227] hover:bg-[#B8860B] text-black rounded-lg text-xs font-bold transition-all shadow-md cursor-pointer font-mono uppercase tracking-wider"
            >
              Confirmar Agendamento
            </button>
          </div>
        </form>
      )}

      {/* --- AGENDA COMPROMISSOS LISTING --- */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-2">
          <h3 className="text-[10px] font-bold text-[#C9A227] uppercase font-mono tracking-widest flex items-center">
            <Clock className="w-4 h-4 mr-2 text-[#C9A227]" />
            Cronograma Operacional Detalhado
          </h3>

          {/* Filter Tabs */}
          <div className="flex bg-[#0B0B0B] p-1 rounded-lg border border-[#2A2A2A]">
            {[
              { id: 'pending', label: 'Compromissos Pendentes' },
              { id: 'completed', label: 'Histórico / Concluídos' },
              { id: 'all', label: 'Todos' }
            ].map(opt => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFilterStatus(opt.id as any)}
                className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all cursor-pointer font-mono uppercase text-[10px] ${
                  filterStatus === opt.id 
                    ? 'bg-[#C9A227] text-black shadow-sm' 
                    : 'text-[#7A7A7A] hover:text-[#B8B8B8]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4 max-h-[620px] overflow-y-auto nexus-scrollbar pr-1">
          {filteredReunioes.length === 0 ? (
            <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl p-8 text-center">
              <Calendar className="w-8 h-8 text-[#7A7A7A] mx-auto mb-3" />
              <p className="text-sm font-sans text-[#7A7A7A]">Nenhum compromisso encontrado.</p>
            </div>
          ) : (
            filteredReunioes.map(r => {
              const comissao = r.linkedComissaoId ? comissoes.find(c => c.id === r.linkedComissaoId) : undefined;
              const isToday = r.dateTime.startsWith(TODAY_STR);
              const [date, time] = r.dateTime.split('T');

              return (
                <div 
                  key={r.id}
                  id={`reuniao-item-${r.id}`}
                  onClick={() => setSelectedReuniaoForModal(r)}
                  className={`bg-[#171717] border p-5 rounded-2xl shadow-lg transition-all hover:border-[#C9A227]/60 flex flex-col md:flex-row justify-between md:items-center gap-4 cursor-pointer group ${
                    isToday ? 'border-[#C9A227] bg-[#171717]' : 'border-[#2A2A2A]'
                  }`}
                >
                  <div className="flex items-start space-x-4">
                    <div className={`p-3 rounded-xl border ${
                      r.type === 'pessoal'
                        ? 'bg-purple-500/5 text-purple-400 border-purple-500/20'
                        : r.type === 'meet' 
                        ? 'bg-[#C9A227]/5 text-[#C9A227] border-[#C9A227]/20' 
                        : 'bg-[#2E8B57]/5 text-[#2E8B57] border-[#2E8B57]/20'
                    }`}>
                      {r.type === 'pessoal' ? (
                        <User className="w-5 h-5 stroke-[1.5]" />
                      ) : r.type === 'meet' ? (
                        <Video className="w-5 h-5 stroke-[1.5]" />
                      ) : (
                        <MapPin className="w-5 h-5 stroke-[1.5]" />
                      )}
                    </div>

                    <div>
                      <div className="flex items-center space-x-2">
                        <span className={`text-[9px] font-bold font-mono px-2 py-0.5 rounded border uppercase ${
                          r.type === 'pessoal'
                            ? 'bg-purple-500/5 text-purple-400 border-purple-500/15'
                            : r.type === 'meet' 
                            ? 'bg-[#C9A227]/5 text-[#C9A227] border-[#C9A227]/15' 
                            : 'bg-[#2E8B57]/5 text-[#2E8B57] border-[#2E8B57]/15'
                        }`}>
                          {r.type === 'pessoal' ? '🟣 PESSOAL' : r.type === 'meet' ? '📹 MEET' : '🤝 PRESENCIAL'}
                        </span>
                        {isToday && (
                          <span className="text-[9px] font-bold font-mono bg-[#2E8B57] text-black px-2 py-0.5 rounded-full animate-pulse">
                            HOJE
                          </span>
                        )}
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border uppercase ${
                          r.status === 'scheduled' 
                            ? 'bg-[#D4A017]/5 text-[#D4A017] border-[#D4A017]/15' 
                            : r.status === 'completed' 
                            ? 'bg-[#2E8B57]/5 text-[#2E8B57] border-[#2E8B57]/15' 
                            : 'bg-[#2A2A2A] text-[#7A7A7A] border-[#2A2A2A]'
                        }`}>
                          {r.status === 'scheduled' ? 'Agendado' : r.status === 'completed' ? 'Realizado' : 'Cancelado'}
                        </span>
                      </div>

                      <h4 className="text-sm font-bold text-white mt-2 font-sans leading-tight group-hover:text-[#C9A227] transition-colors">{r.title}</h4>
                      <p className="text-xs text-[#7A7A7A] font-sans mt-1">
                        Comissão / Integrantes: <span className="font-bold text-[#B8B8B8]">{comissao ? comissao.name : (r.customParticipant || 'Geral')}</span>
                      </p>

                      <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3 text-xs text-[#7A7A7A] font-sans">
                        <span className="flex items-center">
                          <Clock className="w-3.5 h-3.5 mr-1.5 text-[#7A7A7A]" />
                          {date.split('-').reverse().join('/')} às {time}
                        </span>
                        {r.locationOrLink && (
                          <span className="flex items-center truncate max-w-[280px]">
                            {r.type === 'pessoal' ? (
                              <User className="w-3.5 h-3.5 mr-1.5 text-[#7A7A7A]" />
                            ) : r.type === 'meet' ? (
                              <Video className="w-3.5 h-3.5 mr-1.5 text-[#7A7A7A]" />
                            ) : (
                              <MapPin className="w-3.5 h-3.5 mr-1.5 text-[#7A7A7A]" />
                            )}
                            {r.locationOrLink}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Interactive actions */}
                  <div className="flex items-center space-x-2 md:self-center" onClick={e => e.stopPropagation()}>
                    <button
                      onClick={() => setSelectedReuniaoForModal(r)}
                      className="text-xs font-mono font-bold bg-[#2A2A2A] hover:bg-[#333] text-slate-200 py-2 px-3 rounded-lg flex items-center shadow-sm cursor-pointer border border-[#3A3A3A] transition-all uppercase text-[10px]"
                    >
                      <Eye className="w-3.5 h-3.5 mr-1 text-[#C9A227]" /> Detalhes
                    </button>

                    {r.status === 'scheduled' && (
                      <button
                        id={`btn-complete-meet-${r.id}`}
                        onClick={() => onUpdateReuniaoStatus(r.id, 'completed')}
                        className="text-xs font-bold bg-[#C9A227] hover:bg-[#B8860B] text-black py-2 px-3.5 rounded-lg flex items-center shadow-sm cursor-pointer transition-all uppercase tracking-wider font-mono text-[10px]"
                      >
                        <Check className="w-3.5 h-3.5 mr-1" /> Concluir/OK
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Appointment Detail Modal */}
      <ReuniaoDetailModal
        reuniao={selectedReuniaoForModal}
        comissoes={comissoes}
        isOpen={!!selectedReuniaoForModal}
        onClose={() => setSelectedReuniaoForModal(null)}
        onUpdateStatus={(id, status) => {
          onUpdateReuniaoStatus(id, status);
          if (selectedReuniaoForModal && selectedReuniaoForModal.id === id) {
            setSelectedReuniaoForModal(prev => prev ? { ...prev, status } : null);
          }
        }}
        onSaveReuniao={(updated) => {
          onUpdateReuniao(updated);
          setSelectedReuniaoForModal(updated);
        }}
        onDeleteReuniao={(id) => {
          onDeleteReuniao(id);
          setSelectedReuniaoForModal(null);
        }}
        onNavigateToTab={onNavigateToTab}
      />

    </div>
  );
}
