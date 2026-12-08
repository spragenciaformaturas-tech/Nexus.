import React from 'react';
import { Reuniao, Comissao } from '../types';
import { 
  X, Calendar, Clock, MapPin, Video, User, Check, Edit, Trash2, 
  ArrowUpRight, ExternalLink, FileText, CheckCircle2, AlertCircle, Building2
} from 'lucide-react';
import { getTodayStrSaoPaulo } from '../utils/dateUtils';

interface ReuniaoDetailModalProps {
  reuniao: Reuniao | null;
  comissoes: Comissao[];
  isOpen: boolean;
  onClose: () => void;
  onUpdateStatus: (id: string, status: 'scheduled' | 'completed' | 'cancelled') => void;
  onSaveReuniao: (updated: Reuniao) => void;
  onDeleteReuniao: (id: string) => void;
  onNavigateToTab: (tabId: string, arg?: any) => void;
}

export default function ReuniaoDetailModal({
  reuniao,
  comissoes,
  isOpen,
  onClose,
  onUpdateStatus,
  onSaveReuniao,
  onDeleteReuniao,
  onNavigateToTab
}: ReuniaoDetailModalProps) {
  const [isEditing, setIsEditing] = React.useState(false);

  // Edit form states
  const [editTitle, setEditTitle] = React.useState('');
  const [editDateTime, setEditDateTime] = React.useState('');
  const [editType, setEditType] = React.useState<'meet' | 'presencial' | 'pessoal'>('meet');
  const [editLocationOrLink, setEditLocationOrLink] = React.useState('');
  const [editTurmaOption, setEditTurmaOption] = React.useState<'cadastrada' | 'outro'>('cadastrada');
  const [editLinkedComissaoId, setEditLinkedComissaoId] = React.useState('');
  const [editCustomParticipant, setEditCustomParticipant] = React.useState('');
  const [editObservations, setEditObservations] = React.useState('');
  const [editStatus, setEditStatus] = React.useState<'scheduled' | 'completed' | 'cancelled'>('scheduled');

  React.useEffect(() => {
    if (reuniao) {
      setEditTitle(reuniao.title || '');
      setEditDateTime(reuniao.dateTime || `${getTodayStrSaoPaulo()}T14:00`);
      setEditType(reuniao.type || 'meet');
      setEditLocationOrLink(reuniao.locationOrLink || '');
      setEditTurmaOption(reuniao.linkedComissaoId ? 'cadastrada' : 'outro');
      setEditLinkedComissaoId(reuniao.linkedComissaoId || '');
      setEditCustomParticipant(reuniao.customParticipant || '');
      setEditObservations(reuniao.observations || '');
      setEditStatus(reuniao.status || 'scheduled');
      setIsEditing(false);
    }
  }, [reuniao, isOpen]);

  if (!isOpen || !reuniao) return null;

  const linkedComissao = reuniao.linkedComissaoId 
    ? comissoes.find(c => c.id === reuniao.linkedComissaoId) 
    : undefined;

  const formatFullDate = (dateTimeStr: string) => {
    const fallback = { weekday: 'Compromisso', fullDateStr: dateTimeStr || '', timeStr: '00:00', shortDate: dateTimeStr || '' };
    if (!dateTimeStr) return fallback;
    const [datePart, timePart] = dateTimeStr.split('T');
    if (!datePart) return fallback;
    const parts = datePart.split('-');
    if (parts.length !== 3) return fallback;
    const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    const weekdays = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
    const months = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
    
    const weekdayName = weekdays[date.getDay()];
    const dayNum = Number(parts[2]);
    const monthName = months[date.getMonth()];
    const yearNum = parts[0];
    const formattedTime = timePart ? timePart.slice(0, 5) : '00:00';

    return {
      weekday: weekdayName,
      fullDateStr: `${dayNum} de ${monthName} de ${yearNum}`,
      timeStr: formattedTime,
      shortDate: `${parts[2]}/${parts[1]}/${parts[0]}`
    };
  };

  const formattedDate = formatFullDate(reuniao.dateTime);

  const handleSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTitle.trim()) {
      alert('Por favor, informe o título do compromisso!');
      return;
    }

    const updated: Reuniao = {
      ...reuniao,
      title: editTitle.trim(),
      dateTime: editDateTime,
      type: editType,
      locationOrLink: editLocationOrLink.trim(),
      linkedComissaoId: editTurmaOption === 'cadastrada' ? editLinkedComissaoId : undefined,
      customParticipant: editTurmaOption === 'outro' ? editCustomParticipant.trim() : undefined,
      observations: editObservations.trim() || undefined,
      status: editStatus
    };

    onSaveReuniao(updated);
    setIsEditing(false);
  };

  const isMeetLink = reuniao.locationOrLink && (
    reuniao.locationOrLink.toLowerCase().includes('http') || 
    reuniao.locationOrLink.toLowerCase().includes('meet.google') ||
    reuniao.locationOrLink.toLowerCase().includes('zoom') ||
    reuniao.locationOrLink.toLowerCase().includes('teams')
  );

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200" id="reuniao-detail-modal">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/80 backdrop-blur-xs transition-opacity cursor-pointer"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="relative w-full max-w-2xl bg-[#141414] border border-[#2A2A2A] rounded-2xl shadow-2xl z-10 overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-5 border-b border-[#2A2A2A] bg-[#0B0B0B] flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-3">
            <div className={`p-2.5 rounded-xl border ${
              reuniao.type === 'pessoal'
                ? 'bg-purple-500/10 text-purple-400 border-purple-500/20'
                : reuniao.type === 'meet'
                ? 'bg-[#C9A227]/10 text-[#C9A227] border-[#C9A227]/20'
                : 'bg-[#2E8B57]/10 text-[#2E8B57] border-[#2E8B57]/20'
            }`}>
              {reuniao.type === 'pessoal' ? (
                <User className="w-5 h-5 stroke-[1.5]" />
              ) : reuniao.type === 'meet' ? (
                <Video className="w-5 h-5 stroke-[1.5]" />
              ) : (
                <MapPin className="w-5 h-5 stroke-[1.5]" />
              )}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded border uppercase ${
                  reuniao.type === 'pessoal' ? 'bg-purple-950/40 text-purple-400 border-purple-900/30' :
                  reuniao.type === 'meet' ? 'bg-[#C9A227]/10 text-[#C9A227] border-[#C9A227]/30' :
                  'bg-[#2E8B57]/10 text-[#2E8B57] border-[#2E8B57]/30'
                }`}>
                  {reuniao.type === 'pessoal' ? '🟣 PESSOAL' : reuniao.type === 'meet' ? '📹 MEET' : '🤝 PRESENCIAL'}
                </span>

                <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded border uppercase ${
                  reuniao.status === 'completed' 
                    ? 'bg-emerald-950/50 text-emerald-400 border-emerald-900/40' 
                    : reuniao.status === 'cancelled'
                    ? 'bg-rose-950/50 text-rose-400 border-rose-900/40'
                    : 'bg-[#C9A227]/10 text-[#C9A227] border-[#C9A227]/30'
                }`}>
                  {reuniao.status === 'completed' ? 'Concluído' : reuniao.status === 'cancelled' ? 'Cancelado' : 'Agendado'}
                </span>
              </div>

              <h3 className="text-base font-bold text-white font-sans mt-1">
                {isEditing ? 'Editar Compromisso' : 'Detalhes do Compromisso'}
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-[#7A7A7A] hover:text-white rounded-xl hover:bg-[#2A2A2A] transition-colors cursor-pointer"
            title="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          
          {!isEditing ? (
            /* VIEW MODE */
            <div className="space-y-6">
              
              {/* Title & Timing Banner */}
              <div className="bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-4 space-y-3">
                <h2 className="text-lg font-bold text-white font-sans leading-snug">
                  {reuniao.title}
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#2A2A2A]">
                  <div className="flex items-center space-x-2.5 text-xs text-[#B8B8B8]">
                    <Calendar className="w-4 h-4 text-[#C9A227] shrink-0" />
                    <div>
                      <p className="font-bold text-white">{formattedDate.weekday}, {formattedDate.fullDateStr}</p>
                      <p className="text-[10px] text-[#7A7A7A]">Data do compromisso</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2.5 text-xs text-[#B8B8B8]">
                    <Clock className="w-4 h-4 text-[#C9A227] shrink-0" />
                    <div>
                      <p className="font-bold text-[#C9A227] font-mono text-sm">{formattedDate.timeStr} hrs</p>
                      <p className="text-[10px] text-[#7A7A7A]">Horário agendado</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Related Turma / Participant */}
              <div className="bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-4 space-y-2">
                <span className="text-[10px] font-mono font-bold text-[#7A7A7A] uppercase tracking-wider block">
                  Vínculo / Turma Relacionada
                </span>

                {linkedComissao ? (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                    <div>
                      <p className="text-sm font-bold text-white flex items-center space-x-2">
                        <Building2 className="w-4 h-4 text-[#C9A227] shrink-0" />
                        <span>{linkedComissao.name}</span>
                      </p>
                      <p className="text-xs text-[#A0A0A0] mt-0.5">
                        {linkedComissao.course} • {linkedComissao.university} {linkedComissao.cidade ? `(${linkedComissao.cidade})` : ''}
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        onClose();
                        onNavigateToTab('turmas', linkedComissao.id);
                      }}
                      className="px-3 py-1.5 bg-[#C9A227]/10 hover:bg-[#C9A227]/20 text-[#C9A227] border border-[#C9A227]/30 rounded-lg text-xs font-mono font-bold uppercase tracking-wider flex items-center space-x-1.5 transition-all cursor-pointer shrink-0 self-start sm:self-auto"
                    >
                      <span>Ver Turma no Workspace</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <p className="text-xs font-semibold text-slate-200 pt-1">
                    {reuniao.customParticipant || 'Nenhuma turma vinculada (Atendimento Geral / Interno)'}
                  </p>
                )}
              </div>

              {/* Location or Link */}
              {reuniao.locationOrLink && (
                <div className="bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-4 space-y-2">
                  <span className="text-[10px] font-mono font-bold text-[#7A7A7A] uppercase tracking-wider block">
                    Local / Acesso do Compromisso
                  </span>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                    <p className="text-xs font-mono text-slate-200 truncate max-w-md">
                      {reuniao.locationOrLink}
                    </p>

                    {isMeetLink && (
                      <a
                        href={reuniao.locationOrLink.startsWith('http') ? reuniao.locationOrLink : `https://${reuniao.locationOrLink}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-mono font-bold uppercase tracking-wider flex items-center space-x-1.5 transition-all cursor-pointer shrink-0 self-start sm:self-auto shadow-md"
                      >
                        <Video className="w-3.5 h-3.5" />
                        <span>Acessar Google Meet</span>
                        <ExternalLink className="w-3.5 h-3.5 ml-0.5" />
                      </a>
                    )}
                  </div>
                </div>
              )}

              {/* Observations / Pauta */}
              <div className="bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-4 space-y-2">
                <span className="text-[10px] font-mono font-bold text-[#7A7A7A] uppercase tracking-wider block">
                  Observações e Pauta Técnica
                </span>

                {reuniao.observations ? (
                  <p className="text-xs text-slate-200 font-sans leading-relaxed whitespace-pre-wrap pt-1">
                    {reuniao.observations}
                  </p>
                ) : (
                  <p className="text-xs text-[#7A7A7A] italic pt-1">
                    Nenhuma observação informada para este compromisso.
                  </p>
                )}
              </div>

            </div>
          ) : (
            /* EDIT FORM MODE */
            <form id="form-edit-reuniao" onSubmit={handleSaveSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#B8B8B8] mb-1 font-mono uppercase">Título do Compromisso *</label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={e => setEditTitle(e.target.value)}
                  className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-xl p-3 focus:border-[#C9A227] outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#B8B8B8] mb-1 font-mono uppercase">Data e Horário *</label>
                  <input
                    type="datetime-local"
                    value={editDateTime}
                    onChange={e => setEditDateTime(e.target.value)}
                    className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-xl p-3 focus:border-[#C9A227] outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#B8B8B8] mb-1 font-mono uppercase">Tipo de Reunião</label>
                  <select
                    value={editType}
                    onChange={e => setEditType(e.target.value as any)}
                    className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-xl p-3 focus:border-[#C9A227] outline-none cursor-pointer"
                  >
                    <option value="meet">📹 Meet (On-line)</option>
                    <option value="presencial">🤝 Presencial</option>
                    <option value="pessoal">🟣 Pessoal</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#B8B8B8] mb-1 font-mono uppercase">Vincular a:</label>
                <div className="flex bg-[#0B0B0B] p-1 rounded-lg border border-[#2A2A2A] mb-2">
                  <button
                    type="button"
                    onClick={() => setEditTurmaOption('cadastrada')}
                    className={`flex-1 py-1.5 text-[10px] font-bold rounded-md font-mono uppercase transition-all ${
                      editTurmaOption === 'cadastrada' ? 'bg-[#C9A227] text-black' : 'text-[#7A7A7A]'
                    }`}
                  >
                    Turma Cadastrada
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditTurmaOption('outro')}
                    className={`flex-1 py-1.5 text-[10px] font-bold rounded-md font-mono uppercase transition-all ${
                      editTurmaOption === 'outro' ? 'bg-[#C9A227] text-black' : 'text-[#7A7A7A]'
                    }`}
                  >
                    Outro Integrante
                  </button>
                </div>

                {editTurmaOption === 'cadastrada' ? (
                  <select
                    value={editLinkedComissaoId}
                    onChange={e => setEditLinkedComissaoId(e.target.value)}
                    className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-xl p-3 focus:border-[#C9A227] outline-none cursor-pointer"
                  >
                    <option value="">Selecione a turma...</option>
                    {comissoes.map(c => (
                      <option key={c.id} value={c.id}>{c.name} ({c.university})</option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    value={editCustomParticipant}
                    onChange={e => setEditCustomParticipant(e.target.value)}
                    placeholder="Ex: Diretoria da Faculdade / Fornecedor"
                    className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-xl p-3 focus:border-[#C9A227] outline-none"
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-[#B8B8B8] mb-1 font-mono uppercase">Local ou Link do Meet</label>
                <input
                  type="text"
                  value={editLocationOrLink}
                  onChange={e => setEditLocationOrLink(e.target.value)}
                  placeholder="Ex: https://meet.google.com/... ou Endereço da Agência"
                  className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-xl p-3 focus:border-[#C9A227] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#B8B8B8] mb-1 font-mono uppercase">Observações & Pauta Técnica</label>
                <textarea
                  value={editObservations}
                  onChange={e => setEditObservations(e.target.value)}
                  rows={3}
                  placeholder="Anote a pauta, detalhes de alinhar ou direcionamentos importantes..."
                  className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-xl p-3 focus:border-[#C9A227] outline-none resize-none font-sans"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#B8B8B8] mb-1 font-mono uppercase">Status do Compromisso</label>
                <select
                  value={editStatus}
                  onChange={e => setEditStatus(e.target.value as any)}
                  className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-xl p-3 focus:border-[#C9A227] outline-none cursor-pointer"
                >
                  <option value="scheduled">Agendado</option>
                  <option value="completed">Concluído / Realizado</option>
                  <option value="cancelled">Cancelado</option>
                </select>
              </div>

              <div className="flex justify-end space-x-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2.5 border border-[#2A2A2A] hover:bg-[#2A2A2A] text-[#B8B8B8] rounded-xl text-xs font-mono uppercase font-bold transition-all cursor-pointer"
                >
                  Cancelar Edição
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#C9A227] hover:bg-[#B8860B] text-black rounded-xl text-xs font-mono uppercase font-bold transition-all shadow-md cursor-pointer"
                >
                  Salvar Alterações
                </button>
              </div>
            </form>
          )}

        </div>

        {/* Footer Actions (View Mode) */}
        {!isEditing && (
          <div className="p-4 border-t border-[#2A2A2A] bg-[#0B0B0B] flex flex-wrap items-center justify-between gap-3 shrink-0">
            <button
              onClick={() => {
                if (confirm('Tem certeza de que deseja excluir este compromisso?')) {
                  onDeleteReuniao(reuniao.id);
                  onClose();
                }
              }}
              className="px-3.5 py-2 bg-red-950/30 hover:bg-red-900/50 text-rose-400 border border-rose-500/20 rounded-xl text-xs font-mono uppercase font-bold flex items-center space-x-1.5 transition-all cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Excluir</span>
            </button>

            <div className="flex items-center space-x-2.5">
              <button
                onClick={() => setIsEditing(true)}
                className="px-4 py-2 bg-[#2A2A2A] hover:bg-[#333] text-white border border-[#3A3A3A] rounded-xl text-xs font-mono uppercase font-bold flex items-center space-x-1.5 transition-all cursor-pointer"
              >
                <Edit className="w-3.5 h-3.5 text-[#C9A227]" />
                <span>Editar</span>
              </button>

              {reuniao.status === 'scheduled' ? (
                <button
                  onClick={() => {
                    onUpdateStatus(reuniao.id, 'completed');
                    onClose();
                  }}
                  className="px-4 py-2 bg-[#C9A227] hover:bg-[#B8860B] text-black font-bold rounded-xl text-xs font-mono uppercase flex items-center space-x-1.5 transition-all cursor-pointer shadow-md"
                >
                  <Check className="w-4 h-4" />
                  <span>Concluir Compromisso</span>
                </button>
              ) : (
                <button
                  onClick={() => {
                    onUpdateStatus(reuniao.id, 'scheduled');
                    onClose();
                  }}
                  className="px-4 py-2 bg-[#2A2A2A] hover:bg-[#333] text-[#C9A227] border border-[#C9A227]/30 rounded-xl text-xs font-mono uppercase font-bold flex items-center space-x-1.5 transition-all cursor-pointer"
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>Reabrir Compromisso</span>
                </button>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
