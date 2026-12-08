import React from 'react';
import { Reuniao, Tarefa, Comissao } from '../types';
import { 
  Calendar, Clock, CheckSquare, Phone, Plus, Video, MapPin, 
  User, CheckCircle2, AlertCircle, ArrowUpRight, Check, Eye
} from 'lucide-react';
import ReuniaoDetailModal from './ReuniaoDetailModal';

interface DashboardAgendaResumidaProps {
  selectedDate: string; // YYYY-MM-DD
  TODAY_STR: string;
  reunioes: Reuniao[];
  tarefas: Tarefa[];
  comissoes: Comissao[];
  onCompleteTask: (id: string) => void;
  onRegisterContact: (comissaoId: string) => void;
  onNavigateToTab: (tabId: string, arg?: any) => void;
  onSelectToday: () => void;
  onUpdateReuniaoStatus?: (id: string, status: 'scheduled' | 'completed' | 'cancelled') => void;
  onSaveReuniao?: (updated: Reuniao) => void;
  onDeleteReuniao?: (id: string) => void;
  title?: string;
  showCommercialContacts?: boolean;
}

export default function DashboardAgendaResumida({
  selectedDate,
  TODAY_STR,
  reunioes,
  tarefas,
  comissoes,
  onCompleteTask,
  onRegisterContact,
  onNavigateToTab,
  onSelectToday,
  onUpdateReuniaoStatus = () => {},
  onSaveReuniao = () => {},
  onDeleteReuniao = () => {},
  title = 'AGENDA DO DIA',
  showCommercialContacts = true
}: DashboardAgendaResumidaProps) {

  const [selectedReuniaoForModal, setSelectedReuniaoForModal] = React.useState<Reuniao | null>(null);

  const isToday = selectedDate === TODAY_STR;

  const formatLongDate = (dStr: string) => {
    if (!dStr) return '';
    const parts = dStr.split('-');
    if (parts.length !== 3) return dStr;
    const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    const weekdays = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
    const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    return `${weekdays[date.getDay()]}, ${Number(parts[2])} ${months[date.getMonth()]}`;
  };

  // 1. Reuniões do dia selecionado
  const reunioesDia = reunioes
    .filter(r => r.dateTime.startsWith(selectedDate))
    .sort((a, b) => a.dateTime.localeCompare(b.dateTime));

  // 2. Tarefas do dia selecionado ou atrasadas se for 'Hoje'
  const tarefasDia = tarefas.filter(t => {
    if (t.done) return false;
    if (t.dueDate === selectedDate) return true;
    if (isToday && t.dueDate < TODAY_STR) return true; // Tarefas atrasadas inclusas na agenda do dia
    return false;
  });

  // 3. Contatos necessários
  const comissoesContatoHoje = showCommercialContacts
    ? comissoes.filter(c => {
        const overdueNextContact = c.nextContactDate <= selectedDate;
        return overdueNextContact;
      }).slice(0, 3)
    : [];

  const totalCompromissos = reunioesDia.length + tarefasDia.length + (isToday && showCommercialContacts ? comissoesContatoHoje.length : 0);

  const handleOpenAppointmentDetail = (r: Reuniao) => {
    setSelectedReuniaoForModal(r);
  };

  return (
    <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl p-5 shadow-2xl flex flex-col justify-between h-full relative overflow-hidden" id="card-agenda-resumida-dia">
      
      {/* Header */}
      <div>
        <div className="flex items-center justify-between border-b border-[#2A2A2A] pb-3 mb-4">
          <div className="flex items-center space-x-2.5">
            <div className="p-1.5 bg-[#C9A227]/10 text-[#C9A227] rounded-lg border border-[#C9A227]/20">
              <Clock className="w-4 h-4 text-[#C9A227]" />
            </div>
            <div>
              <h3 className="text-xs font-mono font-bold tracking-[0.15em] text-[#C9A227] uppercase">
                {title}
              </h3>
              <p className="text-[11px] text-[#A0A0A0] font-medium font-sans">
                {formatLongDate(selectedDate)} {isToday && <span className="text-emerald-400 font-bold ml-1">(Hoje)</span>}
              </p>
            </div>
          </div>

          {!isToday && (
            <button
              onClick={onSelectToday}
              className="px-2.5 py-1 text-[10px] font-mono font-bold text-[#C9A227] hover:bg-[#C9A227]/10 bg-[#C9A227]/5 border border-[#C9A227]/30 rounded-lg transition-all cursor-pointer"
            >
              Voltar p/ Hoje
            </button>
          )}
        </div>

        {/* Counter Badge & Quick Actions */}
        <div className="flex items-center justify-between bg-[#0B0B0B] p-2.5 rounded-xl border border-[#2A2A2A] mb-4">
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-mono font-bold text-white">
              {totalCompromissos} {totalCompromissos === 1 ? 'item agendado' : 'itens agendados'}
            </span>
          </div>

          <button
            onClick={() => onNavigateToTab('agenda')}
            className="text-[10px] font-mono font-bold text-[#C9A227] hover:underline flex items-center space-x-1 cursor-pointer"
          >
            <span>Ver Agenda Completa</span>
            <ArrowUpRight className="w-3 h-3" />
          </button>
        </div>

        {/* Content List */}
        <div className="space-y-4 max-h-[460px] overflow-y-auto pr-1">
          
          {/* SEÇÃO 1: REUNIÕES & MEETS */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-mono font-bold text-[#7A7A7A] uppercase tracking-wider">
                Reuniões & Meets ({reunioesDia.length})
              </span>
              <span className="text-[9px] text-[#C9A227] font-mono">Clique para ver detalhes</span>
            </div>

            {reunioesDia.length === 0 ? (
              <p className="text-xs text-[#7A7A7A] italic bg-[#0B0B0B]/60 p-3 rounded-xl border border-[#2A2A2A]/40 text-center">
                Nenhuma reunião agendada para este dia.
              </p>
            ) : (
              <div className="space-y-2">
                {reunioesDia.map(r => {
                  const time = r.dateTime.split('T')[1]?.slice(0, 5) || '00:00';
                  const isDone = r.status === 'completed';
                  const isMeet = r.type === 'meet';
                  const isPresencial = r.type === 'presencial';
                  const linkedComissao = comissoes.find(c => c.id === r.linkedComissaoId);

                  return (
                    <div
                      key={r.id}
                      onClick={() => handleOpenAppointmentDetail(r)}
                      className={`p-3 rounded-xl border transition-all flex items-start justify-between gap-2 cursor-pointer group ${
                        isDone 
                          ? 'bg-[#0B0B0B]/40 border-[#2A2A2A]/40 text-stone-500 hover:border-[#2A2A2A]' 
                          : 'bg-[#0B0B0B] border-[#2A2A2A] text-white hover:border-[#C9A227]/60 hover:bg-[#121212]'
                      }`}
                      title="Clique para abrir detalhe completo do compromisso"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center space-x-2">
                          <span className="font-mono font-bold text-xs text-[#C9A227] bg-[#C9A227]/10 px-1.5 py-0.5 rounded border border-[#C9A227]/20 shrink-0">
                            {time}
                          </span>
                          <span className={`text-xs font-bold font-sans truncate group-hover:text-[#C9A227] transition-colors ${
                            isDone ? 'line-through text-stone-500' : 'text-slate-100'
                          }`}>
                            {r.title}
                          </span>
                        </div>

                        {linkedComissao ? (
                          <p className="text-[10px] text-[#A0A0A0] font-sans truncate pl-1">
                            {linkedComissao.name} • {linkedComissao.university}
                          </p>
                        ) : r.customParticipant ? (
                          <p className="text-[10px] text-[#A0A0A0] font-sans truncate pl-1">
                            Com: {r.customParticipant}
                          </p>
                        ) : null}
                      </div>

                      <div className="flex items-center space-x-1.5 shrink-0">
                        <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded border uppercase ${
                          isMeet ? 'bg-blue-950/40 text-blue-400 border-blue-900/30' :
                          isPresencial ? 'bg-yellow-950/40 text-yellow-400 border-yellow-900/30' :
                          'bg-purple-950/40 text-purple-400 border-purple-900/30'
                        }`}>
                          {isMeet ? 'Meet' : isPresencial ? 'Presencial' : 'Pessoal'}
                        </span>
                        
                        <div className="p-1 rounded text-[#7A7A7A] group-hover:text-[#C9A227] transition-colors">
                          <Eye className="w-3.5 h-3.5" />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* SEÇÃO 2: TAREFAS A REALIZAR */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-mono font-bold text-[#7A7A7A] uppercase tracking-wider">
                Tarefas do Dia ({tarefasDia.length})
              </span>
            </div>

            {tarefasDia.length === 0 ? (
              <p className="text-xs text-[#7A7A7A] italic bg-[#0B0B0B]/60 p-3 rounded-xl border border-[#2A2A2A]/40 text-center">
                Nenhuma tarefa pendente para esta data.
              </p>
            ) : (
              <div className="space-y-2">
                {tarefasDia.map(t => {
                  const isOverdue = t.dueDate < TODAY_STR;
                  return (
                    <div
                      key={t.id}
                      className={`p-3 rounded-xl border transition-all flex items-center justify-between gap-2 ${
                        isOverdue 
                          ? 'bg-red-950/20 border-red-500/30 text-white' 
                          : 'bg-[#0B0B0B] border-[#2A2A2A] text-white hover:border-[#C9A227]/30'
                      }`}
                    >
                      <div className="flex items-center space-x-2.5 min-w-0">
                        <button
                          onClick={() => onCompleteTask(t.id)}
                          className="p-1 rounded-md bg-[#171717] border border-[#2A2A2A] hover:bg-emerald-500 hover:border-emerald-400 hover:text-black text-stone-400 transition-colors shrink-0 cursor-pointer"
                          title="Marcar como concluída"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-200 truncate">{t.text}</p>
                          {isOverdue && (
                            <span className="text-[9px] font-mono font-bold text-red-400 block mt-0.5 uppercase">
                              Atrasada ({t.dueDate.split('-').reverse().join('/')})
                            </span>
                          )}
                        </div>
                      </div>

                      <span className={`text-[8px] font-mono font-bold px-2 py-0.5 rounded border uppercase shrink-0 ${
                        t.priority === 'high' ? 'bg-red-950/40 text-red-400 border-red-900/30' :
                        t.priority === 'medium' ? 'bg-amber-950/40 text-amber-400 border-amber-900/30' :
                        'bg-stone-800 text-stone-400 border-stone-700'
                      }`}>
                        {t.priority === 'high' ? 'Alta' : t.priority === 'medium' ? 'Média' : 'Baixa'}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* SEÇÃO 3: CONTATOS RECOMENDADOS (Se for 'Hoje' e habilitado) */}
          {showCommercialContacts && isToday && comissoesContatoHoje.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono font-bold text-[#C9A227] uppercase tracking-wider">
                  Contatos Prioritários Hoje ({comissoesContatoHoje.length})
                </span>
              </div>

              <div className="space-y-2">
                {comissoesContatoHoje.map(c => (
                  <div
                    key={c.id}
                    className="p-3 bg-[#0B0B0B] border border-[#C9A227]/30 rounded-xl flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">{c.name}</p>
                      <p className="text-[10px] text-[#A0A0A0] truncate">{c.university}</p>
                    </div>

                    <button
                      onClick={() => onRegisterContact(c.id)}
                      className="px-2.5 py-1 bg-[#C9A227]/10 hover:bg-[#C9A227]/20 text-[#C9A227] border border-[#C9A227]/30 rounded-lg text-[10px] font-mono font-bold uppercase shrink-0 transition-all flex items-center space-x-1 cursor-pointer"
                    >
                      <Phone className="w-3 h-3" />
                      <span>Contatar</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Footer Quick Add Action */}
      <div className="pt-4 border-t border-[#2A2A2A] mt-4 flex items-center justify-between">
        <button
          onClick={() => onNavigateToTab('agenda')}
          className="w-full py-2 bg-[#0B0B0B] hover:bg-[#2A2A2A] border border-[#2A2A2A] text-slate-300 rounded-xl text-xs font-mono font-bold uppercase tracking-wider transition-all flex items-center justify-center space-x-2 cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[#C9A227]" />
          <span>Agendar Novo Compromisso</span>
        </button>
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
          onSaveReuniao(updated);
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
