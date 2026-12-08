import React from 'react';
import { Comissao, PreEvento, PreEventoStatusNovo } from '../types';
import { Calendar as CalendarIcon, PlusCircle, Clock, User, CheckSquare, Edit, Trash2, X, AlertCircle, AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { addDaysToDate, getTodayStrSaoPaulo } from '../utils/dateUtils';

interface GestaoPreEventosProps {
  preEventos: PreEvento[];
  comissoes: Comissao[];
  onAddPreEvento: (p: Omit<PreEvento, 'id'>) => void;
  onUpdatePreEvento: (updated: PreEvento) => void;
  onDeletePreEvento: (id: string) => void;
  selectedPreEventoIdFromArg?: any;
  onClearNavArg: () => void;
}

export default function GestaoPreEventos({
  preEventos = [],
  comissoes = [],
  onAddPreEvento,
  onUpdatePreEvento,
  onDeletePreEvento,
  selectedPreEventoIdFromArg,
  onClearNavArg
}: GestaoPreEventosProps) {
  const TODAY_STR = getTodayStrSaoPaulo();
  const DEFAULT_EVENT_DATE = addDaysToDate(TODAY_STR, 30);

  // Form states
  const [showForm, setShowForm] = React.useState(false);
  const [editingId, setEditingId] = React.useState<string | null>(null);

  // Form fields
  const [name, setName] = React.useState('');
  const [comissaoId, setComissaoId] = React.useState('');
  const [date, setDate] = React.useState(DEFAULT_EVENT_DATE);
  const [responsavel, setResponsavel] = React.useState('');
  const [deadlineDate, setDeadlineDate] = React.useState(TODAY_STR);
  const [description, setDescription] = React.useState('');
  const [status, setStatus] = React.useState<PreEventoStatusNovo>('planejado');

  // Informações Financeiras e de Público
  const [formandosAderidos, setFormandosAderidos] = React.useState<string>('');
  const [valorPorFormando, setValorPorFormando] = React.useState<string>('');
  const [pessoasOrcamento, setPessoasOrcamento] = React.useState<string>('');
  const [valorConvite, setValorConvite] = React.useState<string>('');
  const [verbaChacara, setVerbaChacara] = React.useState<string>('');
  const [valorTotalEstimado, setValorTotalEstimado] = React.useState<string>('');
  const [isManualTotal, setIsManualTotal] = React.useState(false);

  // Auto-calculate valorTotalEstimado based on formandosAderidos and valorPorFormando
  React.useEffect(() => {
    if (!isManualTotal) {
      const formandos = parseFloat(formandosAderidos) || 0;
      const valor = parseFloat(valorPorFormando) || 0;
      if (formandos > 0 && valor > 0) {
        setValorTotalEstimado((formandos * valor).toString());
      } else if (formandos === 0 || valor === 0) {
        setValorTotalEstimado('');
      }
    }
  }, [formandosAderidos, valorPorFormando, isManualTotal]);

  // Calendar Year & Month (Defaults to current year/month)
  const [currentYear, setCurrentYear] = React.useState(() => Number(TODAY_STR.split('-')[0]));
  const [currentMonth, setCurrentMonth] = React.useState(() => Number(TODAY_STR.split('-')[1]) - 1);

  const getDaysRemaining = (deadlineDateStr: string, todayStr: string = TODAY_STR) => {
    const d1 = new Date(todayStr + 'T12:00:00');
    const d2 = new Date(deadlineDateStr + 'T12:00:00');
    const diffTime = d2.getTime() - d1.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  // Process deep links from Dashboard or advices
  React.useEffect(() => {
    if (selectedPreEventoIdFromArg) {
      const arg = selectedPreEventoIdFromArg;
      if (arg.action === 'cadastrar_pre_evento') {
        setEditingId(null);
        setName('');
        setComissaoId('');
        setDate(DEFAULT_EVENT_DATE);
        setResponsavel('');
        setDeadlineDate(TODAY_STR);
        setDescription('');
        setStatus('planejado');
        setFormandosAderidos('');
        setValorPorFormando('');
        setPessoasOrcamento('');
        setValorConvite('');
        setVerbaChacara('');
        setValorTotalEstimado('');
        setIsManualTotal(false);
        setShowForm(true);
        // Scroll to form
        setTimeout(() => {
          document.getElementById('pre-evento-form-anchor')?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      } else if (arg.action === 'editar_pre_evento' && arg.id) {
        const pe = preEventos.find(x => x.id === arg.id);
        if (pe) {
          setEditingId(pe.id);
          setName(pe.name);
          const comName = comissoes.find(c => c.id === pe.comissaoId)?.name || pe.comissaoId;
          setComissaoId(comName);
          setDate(pe.date);
          setResponsavel(pe.responsavel);
          setDeadlineDate(pe.deadlineDate);
          setDescription(pe.description || '');
          setStatus(pe.status);
          setFormandosAderidos(pe.formandosAderidos !== undefined ? pe.formandosAderidos.toString() : '');
          setValorPorFormando(pe.valorPorFormando !== undefined ? pe.valorPorFormando.toString() : '');
          setPessoasOrcamento(pe.pessoasOrcamento !== undefined ? pe.pessoasOrcamento.toString() : '');
          setValorConvite(pe.valorConvite !== undefined ? pe.valorConvite.toString() : '');
          setVerbaChacara(pe.verbaChacara !== undefined ? pe.verbaChacara.toString() : '');
          setValorTotalEstimado(pe.valorTotalEstimado !== undefined ? pe.valorTotalEstimado.toString() : '');
          setIsManualTotal(true);
          setShowForm(true);

          // Focus the calendar on the event's month
          if (pe.date) {
            const parts = pe.date.split('-');
            if (parts.length === 3) {
              setCurrentYear(Number(parts[0]));
              setCurrentMonth(Number(parts[1]) - 1);
            }
          }

          setTimeout(() => {
            document.getElementById('pre-evento-form-anchor')?.scrollIntoView({ behavior: 'smooth' });
          }, 100);
        }
      } else if (arg.action === 'ver_pre_eventos') {
        setShowForm(false);
      }
      onClearNavArg();
    }
  }, [selectedPreEventoIdFromArg, preEventos, comissoes, onClearNavArg]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('Por favor, informe o nome do pré-evento!');
      return;
    }
    if (!comissaoId.trim()) {
      alert('Por favor, informe o nome da turma!');
      return;
    }
    if (!date) {
      alert('Por favor, defina a data do pré-evento!');
      return;
    }
    if (!deadlineDate) {
      alert('Por favor, informe o prazo limite para as respostas!');
      return;
    }

    // Match typed text to an existing commission ID, or keep the typed string
    const trimmedInput = comissaoId.trim();
    const matchedCom = comissoes.find(c => c.name.toLowerCase() === trimmedInput.toLowerCase());
    const finalComissaoId = matchedCom ? matchedCom.id : trimmedInput;

    const payload = {
      name: name.trim(),
      comissaoId: finalComissaoId,
      date,
      responsavel: responsavel.trim(),
      deadlineDate,
      description: description.trim() || undefined,
      status,
      // Informações Financeiras e de Público
      formandosAderidos: formandosAderidos !== '' ? parseInt(formandosAderidos, 10) : undefined,
      valorPorFormando: valorPorFormando !== '' ? parseFloat(valorPorFormando) : undefined,
      pessoasOrcamento: pessoasOrcamento !== '' ? parseInt(pessoasOrcamento, 10) : undefined,
      valorConvite: valorConvite !== '' ? parseFloat(valorConvite) : undefined,
      verbaChacara: verbaChacara !== '' ? parseFloat(verbaChacara) : undefined,
      valorTotalEstimado: valorTotalEstimado !== '' ? parseFloat(valorTotalEstimado) : undefined,
    };

    if (editingId) {
      onUpdatePreEvento({
        id: editingId,
        ...payload
      });
      setEditingId(null);
    } else {
      onAddPreEvento(payload);
    }

    // Reset fields
    setName('');
    setComissaoId('');
    setDate(DEFAULT_EVENT_DATE);
    setResponsavel('');
    setDeadlineDate(TODAY_STR);
    setDescription('');
    setStatus('planejado');
    setFormandosAderidos('');
    setValorPorFormando('');
    setPessoasOrcamento('');
    setValorConvite('');
    setVerbaChacara('');
    setValorTotalEstimado('');
    setIsManualTotal(false);
    setShowForm(false);
  };

  const handleEditClick = (pe: PreEvento) => {
    setEditingId(pe.id);
    setName(pe.name);
    const comName = comissoes.find(c => c.id === pe.comissaoId)?.name || pe.comissaoId;
    setComissaoId(comName);
    setDate(pe.date);
    setResponsavel(pe.responsavel);
    setDeadlineDate(pe.deadlineDate);
    setDescription(pe.description || '');
    setStatus(pe.status);
    setFormandosAderidos(pe.formandosAderidos !== undefined ? pe.formandosAderidos.toString() : '');
    setValorPorFormando(pe.valorPorFormando !== undefined ? pe.valorPorFormando.toString() : '');
    setPessoasOrcamento(pe.pessoasOrcamento !== undefined ? pe.pessoasOrcamento.toString() : '');
    setValorConvite(pe.valorConvite !== undefined ? pe.valorConvite.toString() : '');
    setVerbaChacara(pe.verbaChacara !== undefined ? pe.verbaChacara.toString() : '');
    setValorTotalEstimado(pe.valorTotalEstimado !== undefined ? pe.valorTotalEstimado.toString() : '');
    setIsManualTotal(true);
    setShowForm(true);

    // Sync calendar month with the pre-event date
    const parts = pe.date.split('-');
    if (parts.length === 3) {
      setCurrentYear(Number(parts[0]));
      setCurrentMonth(Number(parts[1]) - 1);
    }

    document.getElementById('pre-evento-form-anchor')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDeleteClick = (id: string) => {
    if (window.confirm('Tem certeza de que deseja remover este pré-evento?')) {
      onDeletePreEvento(id);
      if (editingId === id) {
        setEditingId(null);
        setShowForm(false);
      }
    }
  };

  // Calculate dynamic Alerts/Lembretes to display
  const reminders = React.useMemo(() => {
    const list: { pe: PreEvento; type: 'next_7' | 'next_3' | 'today' | 'overdue'; label: string; style: string; text: string }[] = [];
    preEventos.forEach(pe => {
      const isPending = pe.status !== 'confirmado' && pe.status !== 'concluido';
      if (!isPending) return;

      const days = getDaysRemaining(pe.deadlineDate);
      const comName = comissoes.find(c => c.id === pe.comissaoId)?.name || pe.comissaoId || 'Turma';

      if (days === 7) {
        list.push({
          pe,
          type: 'next_7',
          label: 'Próximo do prazo',
          style: 'bg-amber-500/10 text-amber-400 border border-amber-500/30',
          text: `A turma de ${comName} tem até ${pe.deadlineDate} (7 dias) para responder ao pré-evento "${pe.name}".`
        });
      } else if (days === 3) {
        list.push({
          pe,
          type: 'next_3',
          label: 'Prazo se aproxima',
          style: 'bg-orange-500/10 text-orange-400 border border-orange-500/30',
          text: `Faltam apenas 3 dias (${pe.deadlineDate}) para a turma de ${comName} confirmar as respostas.`
        });
      } else if (days === 0) {
        list.push({
          pe,
          type: 'today',
          label: 'Prazo vence hoje',
          style: 'bg-orange-600/20 text-orange-400 border border-orange-600/40 font-bold animate-pulse',
          text: `Hoje é o prazo limite para a turma de ${comName} enviar as respostas para o pré-evento "${pe.name}".`
        });
      } else if (days < 0) {
        list.push({
          pe,
          type: 'overdue',
          label: 'Prazo vencido',
          style: 'bg-rose-500/10 text-rose-400 border border-rose-500/30',
          text: `O prazo para a turma de ${comName} responder ao pré-evento "${pe.name}" venceu em ${pe.deadlineDate}.`
        });
      }
    });
    return list;
  }, [preEventos, comissoes]);

  // Calendar Grid builder
  const calendarDays = React.useMemo(() => {
    const startOfMonth = new Date(currentYear, currentMonth, 1);
    const endOfMonth = new Date(currentYear, currentMonth + 1, 0);
    
    const numDays = endOfMonth.getDate();
    const startDayOfWeek = startOfMonth.getDay(); // 0 is Sunday, etc.

    const days: { dayNum: number | null; dateStr: string | null }[] = [];

    // Empty spots for preceding days
    for (let i = 0; i < startDayOfWeek; i++) {
      days.push({ dayNum: null, dateStr: null });
    }

    // Days of month
    for (let d = 1; d <= numDays; d++) {
      const mm = String(currentMonth + 1).padStart(2, '0');
      const dd = String(d).padStart(2, '0');
      days.push({
        dayNum: d,
        dateStr: `${currentYear}-${mm}-${dd}`
      });
    }

    return days;
  }, [currentYear, currentMonth]);

  const monthNames = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(prev => prev - 1);
    } else {
      setCurrentMonth(prev => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(prev => prev + 1);
    } else {
      setCurrentMonth(prev => prev + 1);
    }
  };

  const formatDisplayDate = (dStr: string) => {
    if (!dStr) return '';
    const parts = dStr.split('-');
    if (parts.length !== 3) return dStr;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      planejado: 'Planejado',
      aguardando_resposta: 'Aguardando Resposta',
      confirmado: 'Confirmado',
      concluido: 'Concluído',
      cancelado: 'Cancelado'
    };
    return labels[status] || status;
  };

  return (
    <div className="space-y-6" id="pre-eventos-management-module">
      
      {/* ALERTS / LEMBRETES CENTRAL (Forma Visível) */}
      <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl p-5 shadow-lg">
        <h3 className="text-sm font-bold text-white font-sans flex items-center space-x-2 mb-4">
          <Clock className="w-4 h-4 text-[#C9A227]" />
          <span>Central de Lembretes & Cobranças</span>
        </h3>

        {reminders.length === 0 ? (
          <p className="text-xs text-[#7A7A7A] italic">Nenhum lembrete crítico de cobrança no momento. Todos os prazos estão em dia ou os eventos já foram confirmados/concluídos.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {reminders.map((rem, idx) => (
              <div 
                key={`${rem.pe.id}-${idx}`}
                onClick={() => handleEditClick(rem.pe)}
                className={`p-3 rounded-xl border flex items-start space-x-3 hover:border-[#C9A227]/30 cursor-pointer transition-all ${rem.style}`}
              >
                <AlertCircle className="w-4.5 h-4.5 shrink-0 mt-0.5" />
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between items-center gap-2 mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider font-mono">{rem.label}</span>
                    <span className="text-[9px] font-mono opacity-80">{formatDisplayDate(rem.pe.deadlineDate)}</span>
                  </div>
                  <p className="text-xs leading-relaxed font-sans font-medium line-clamp-2">{rem.text}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEFT COLUMN: MONTHLY CALENDAR GRID & RESUMO LIST */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* MONTHLY CALENDAR CARD */}
          <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl p-5 shadow-lg">
            
            {/* MONTH SELECTOR HEADER */}
            <div className="flex justify-between items-center mb-5">
              <div>
                <h4 className="text-sm font-bold text-white font-sans">Calendário de Pré-Eventos & Respostas</h4>
                <p className="text-[11px] text-[#7A7A7A]">Acompanhe as datas dos eventos (🎉) e os prazos de resposta das turmas (⏰).</p>
              </div>
              
              <div className="flex items-center space-x-2 bg-[#0B0B0B] border border-[#2A2A2A] p-1 rounded-xl">
                <button 
                  onClick={handlePrevMonth}
                  className="px-2.5 py-1 text-xs text-[#B8B8B8] hover:text-white transition-colors cursor-pointer"
                >
                  &larr;
                </button>
                <span className="text-xs font-mono font-bold px-2 text-white shrink-0 min-w-[110px] text-center">
                  {monthNames[currentMonth]} {currentYear}
                </span>
                <button 
                  onClick={handleNextMonth}
                  className="px-2.5 py-1 text-xs text-[#B8B8B8] hover:text-white transition-colors cursor-pointer"
                >
                  &rarr;
                </button>
              </div>
            </div>

            {/* CALENDAR WEEKDAYS */}
            <div className="grid grid-cols-7 gap-1 text-center mb-1.5 text-[9px] font-bold font-mono text-[#7A7A7A] uppercase tracking-wider">
              <span>DOM</span>
              <span>SEG</span>
              <span>TER</span>
              <span>QUA</span>
              <span>QUI</span>
              <span>SEX</span>
              <span>SAB</span>
            </div>

            {/* CALENDAR DAYS GRID */}
            <div className="grid grid-cols-7 gap-1.5">
              {calendarDays.map((day, idx) => {
                if (!day.dayNum || !day.dateStr) {
                  return <div key={`empty-${idx}`} className="bg-transparent aspect-square rounded-lg" />;
                }

                // Check for pre-events on this date
                const evs = preEventos.filter(p => p.date === day.dateStr);
                // Check for deadlines on this date
                const deadlines = preEventos.filter(p => p.deadlineDate === day.dateStr && p.status !== 'confirmado' && p.status !== 'concluido');

                const isToday = day.dateStr === TODAY_STR;

                return (
                  <div 
                    key={`day-${day.dayNum}`} 
                    className={`bg-[#0B0B0B] border aspect-square p-1 rounded-xl flex flex-col justify-between overflow-hidden relative group transition-colors min-h-[64px] ${
                      isToday ? 'border-[#C9A227] bg-[#C9A227]/5 shadow shadow-[#C9A227]/15' : 'border-[#2A2A2A]/60'
                    }`}
                  >
                    {/* Day number */}
                    <span className={`text-[10px] font-mono font-bold leading-none block ${isToday ? 'text-[#C9A227]' : 'text-[#7A7A7A]'}`}>
                      {day.dayNum}
                    </span>

                    {/* Day badget/indicators */}
                    <div className="space-y-0.5 mt-1 overflow-y-auto max-h-[42px] scrollbar-none">
                      {evs.map(ev => {
                        const styleMap: Record<string, string> = {
                          confirmado: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
                          concluido: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
                          cancelado: 'bg-stone-500/20 text-stone-300 border-stone-500/40'
                        };
                        const classStyle = styleMap[ev.status] || 'bg-blue-500/20 text-blue-300 border-blue-500/40';
                        return (
                          <div 
                            key={`ev-${ev.id}`}
                            onClick={(e) => { e.stopPropagation(); handleEditClick(ev); }}
                            className={`text-[8.5px] px-1 py-0.5 rounded border leading-none font-sans font-bold truncate cursor-pointer hover:scale-105 transition-transform ${classStyle}`}
                            title={`🎉 Pré-Evento: ${ev.name} (${ev.status})`}
                          >
                            🎉 {ev.name}
                          </div>
                        );
                      })}

                      {deadlines.map(dl => {
                        const days = getDaysRemaining(dl.deadlineDate);
                        let badgeStyle = 'bg-rose-500/20 text-rose-300 border-rose-500/40'; // Overdue
                        if (days === 7) badgeStyle = 'bg-amber-500/20 text-amber-300 border-amber-500/40';
                        else if (days === 3 || days === 0) badgeStyle = 'bg-orange-500/20 text-orange-300 border-orange-500/40';

                        return (
                          <div 
                            key={`dl-${dl.id}`}
                            onClick={(e) => { e.stopPropagation(); handleEditClick(dl); }}
                            className={`text-[8.5px] px-1 py-0.5 rounded border leading-none font-sans font-bold truncate cursor-pointer hover:scale-105 transition-transform ${badgeStyle}`}
                            title={`⏰ Limite de resposta: ${dl.name}`}
                          >
                            ⏰ Limite
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* TABLE OF UPCOMING PRE-EVENTS */}
          <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl p-5 shadow-lg">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h4 className="text-sm font-bold text-white font-sans">Próximos Pré-Eventos</h4>
                <p className="text-[11px] text-[#7A7A7A]">Visualização resumida e ordenada por data do evento.</p>
              </div>
              {!showForm && (
                <button
                  onClick={() => {
                    setEditingId(null);
                    setName('');
                    setComissaoId(comissoes[0]?.id || '');
                    setDate(DEFAULT_EVENT_DATE);
                    setResponsavel('');
                    setDeadlineDate(TODAY_STR);
                    setDescription('');
                    setStatus('planejado');
                    setFormandosAderidos('');
                    setValorPorFormando('');
                    setPessoasOrcamento('');
                    setValorConvite('');
                    setVerbaChacara('');
                    setValorTotalEstimado('');
                    setIsManualTotal(false);
                    setShowForm(true);
                  }}
                  className="flex items-center space-x-1 bg-[#C9A227]/10 hover:bg-[#C9A227]/20 border border-[#C9A227]/30 text-[#C9A227] text-xs font-bold py-1.5 px-3 rounded-lg transition-colors cursor-pointer"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Cadastrar Pré-Evento</span>
                </button>
              )}
            </div>

            {preEventos.length === 0 ? (
              <div className="py-10 text-center text-[#7A7A7A] italic text-xs">
                Nenhum pré-evento cadastrado.
              </div>
            ) : (
              <div className="overflow-x-auto overflow-y-auto max-h-[520px] nexus-scrollbar">
                <table className="w-full min-w-[720px] text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[#2A2A2A] text-[#7A7A7A] font-bold font-mono uppercase tracking-wider text-[10px]">
                      <th className="py-3 px-3">Pré-Evento</th>
                      <th className="py-3 px-3">Turma</th>
                      <th className="py-3 px-3">Data Evento</th>
                      <th className="py-3 px-3">Prazo Resposta</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-3 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...preEventos]
                      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
                      .map(pe => {
                        const comName = comissoes.find(c => c.id === pe.comissaoId)?.name || pe.comissaoId || 'Turma';
                        const days = getDaysRemaining(pe.deadlineDate);
                        
                        let deadlineColor = 'text-[#B8B8B8]';
                        if (pe.status !== 'confirmado' && pe.status !== 'concluido') {
                          if (days === 7) deadlineColor = 'text-amber-400 font-semibold';
                          else if (days === 3 || days === 0) deadlineColor = 'text-orange-400 font-semibold';
                          else if (days < 0) deadlineColor = 'text-rose-400 font-semibold';
                        }

                        const statusStyles: Record<string, string> = {
                          planejado: 'bg-blue-500/10 text-blue-400 border border-blue-500/20',
                          aguardando_resposta: 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20',
                          confirmado: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
                          concluido: 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20',
                          cancelado: 'bg-stone-500/10 text-stone-400 border border-stone-500/20',
                        };

                        return (
                          <tr key={pe.id} className="border-b border-[#2A2A2A]/40 hover:bg-[#0B0B0B]/40 transition-colors">
                            <td className="py-3 px-3">
                              <div className="font-semibold text-white">{pe.name}</div>
                              {pe.responsavel && (
                                <div className="text-[10px] text-[#7A7A7A]">{pe.responsavel}</div>
                              )}
                              {(pe.formandosAderidos !== undefined || pe.valorTotalEstimado !== undefined || pe.verbaChacara !== undefined || pe.pessoasOrcamento !== undefined) && (
                                <div className="mt-1.5 flex flex-wrap gap-x-2.5 gap-y-1 text-[9px] font-mono bg-[#0B0B0B]/50 p-2 rounded-xl border border-[#2A2A2A]/40 w-fit">
                                  {pe.formandosAderidos !== undefined && (
                                    <span className="text-[#B8B8B8]" title="Formandos aderidos / Valor por formando">
                                      👥 <strong className="text-white">{pe.formandosAderidos}</strong> form. 
                                      {pe.valorPorFormando !== undefined && <> x <strong className="text-white">R$ {pe.valorPorFormando.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong></>}
                                    </span>
                                  )}
                                  {pe.pessoasOrcamento !== undefined && (
                                    <span className="text-[#B8B8B8]" title="Público do orçamento / Valor do convite">
                                      🎟️ <strong className="text-white">{pe.pessoasOrcamento}</strong> pess. 
                                      {pe.valorConvite !== undefined && <> (R$ {pe.valorConvite.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}/conv)</>}
                                    </span>
                                  )}
                                  {pe.verbaChacara !== undefined && (
                                    <span className="text-[#B8B8B8]" title="Verba de Chácara">
                                      🏡 Verba: <strong className="text-white">R$ {pe.verbaChacara.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong>
                                    </span>
                                  )}
                                  {pe.valorTotalEstimado !== undefined && (
                                    <span className="text-emerald-400 font-bold" title="Valor total estimado do pré-evento">
                                      💰 Est: R$ {pe.valorTotalEstimado.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                    </span>
                                  )}
                                </div>
                              )}
                            </td>
                            <td className="py-3 px-3 text-[#B8B8B8]">{comName}</td>
                            <td className="py-3 px-3 text-white font-mono">{formatDisplayDate(pe.date)}</td>
                            <td className="py-3 px-3 font-mono">
                              <span className={deadlineColor}>{formatDisplayDate(pe.deadlineDate)}</span>
                              {pe.status !== 'confirmado' && pe.status !== 'concluido' && days < 0 && (
                                <span className="text-[9px] font-mono text-rose-400 ml-1 block">(Atrasado)</span>
                              )}
                            </td>
                            <td className="py-3 px-3">
                              <span className={`text-[9px] font-bold uppercase font-mono px-2 py-0.5 rounded-full ${statusStyles[pe.status]}`}>
                                {getStatusLabel(pe.status)}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-right space-x-1">
                              <button 
                                onClick={() => handleEditClick(pe)}
                                className="text-[#C9A227] hover:text-[#B8860B] bg-[#171717] hover:bg-[#222] p-1.5 rounded-lg border border-[#2A2A2A] transition-colors cursor-pointer inline-flex items-center"
                                title="Editar"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              <button 
                                onClick={() => handleDeleteClick(pe.id)}
                                className="text-rose-400 hover:text-rose-300 bg-[#171717] hover:bg-rose-500/5 p-1.5 rounded-lg border border-[#2A2A2A] transition-colors cursor-pointer inline-flex items-center"
                                title="Excluir"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: REGISTER / EDIT FORM */}
        <div className="space-y-6" id="pre-evento-form-anchor">
          
          <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl p-5.5 shadow-2xl h-fit">
            <div className="flex justify-between items-center border-b border-[#2A2A2A] pb-3 mb-4.5">
              <h3 className="text-xs font-bold text-[#C9A227] uppercase font-mono tracking-wider flex items-center">
                <PlusCircle className="w-4 h-4 mr-2" />
                <span>{editingId ? 'Editar Pré-Evento' : 'Novo Pré-Evento'}</span>
              </h3>
              {showForm && (
                <button 
                  onClick={() => {
                    setShowForm(false);
                    setEditingId(null);
                  }}
                  className="text-[#7A7A7A] hover:text-white cursor-pointer transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {!showForm && !editingId ? (
              <div className="text-center py-8">
                <p className="text-xs text-[#7A7A7A] mb-4 leading-relaxed">Você pode planejar um pré-evento para qualquer turma ou negociação para gerenciar a coleta de respostas técnicas.</p>
                <button
                  onClick={() => {
                    setEditingId(null);
                    setName('');
                    setComissaoId('');
                    setDate(DEFAULT_EVENT_DATE);
                    setResponsavel('');
                    setDeadlineDate(TODAY_STR);
                    setDescription('');
                    setStatus('planejado');
                    setFormandosAderidos('');
                    setValorPorFormando('');
                    setPessoasOrcamento('');
                    setValorConvite('');
                    setVerbaChacara('');
                    setValorTotalEstimado('');
                    setIsManualTotal(false);
                    setShowForm(true);
                  }}
                  className="w-full bg-[#C9A227] hover:bg-[#A3811D] text-black text-xs font-bold py-2.5 rounded-xl cursor-pointer transition-all uppercase tracking-wider font-mono text-[10px]"
                >
                  Cadastrar Pré-Evento
                </button>
              </div>
            ) : (
              <form onSubmit={handleFormSubmit} className="space-y-4">
                
                {/* Nome do pré-evento */}
                <div>
                  <label className="block text-[11px] font-bold text-[#B8B8B8] mb-1.5 uppercase font-mono tracking-wider">Nome do Pré-Evento *</label>
                  <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Ex: Festa dos 500 Dias, Churrasco de Meio de Curso"
                    className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#C9A227] transition-colors"
                    required
                  />
                </div>

                {/* Turma / Comissão vinculada */}
                <div>
                  <label className="block text-[11px] font-bold text-[#B8B8B8] mb-1.5 uppercase font-mono tracking-wider">Turma / Comissão *</label>
                  <input
                    type="text"
                    list="comissoes-suggestions"
                    value={comissaoId}
                    onChange={e => setComissaoId(e.target.value)}
                    placeholder="Digite o nome da turma ou selecione uma..."
                    className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#C9A227] transition-colors"
                    required
                  />
                  <datalist id="comissoes-suggestions">
                    {comissoes.map(c => (
                      <option key={c.id} value={c.name} />
                    ))}
                  </datalist>
                  <span className="text-[10px] text-[#7A7A7A] mt-1 block">
                    Permite digitação livre para registrar turmas novas, negociações ou turmas ausentes na central.
                  </span>
                </div>

                {/* Data do pré-evento */}
                <div>
                  <label className="block text-[11px] font-bold text-[#B8B8B8] mb-1.5 uppercase font-mono tracking-wider">Data do Pré-Evento *</label>
                  <input
                    type="date"
                    value={date}
                    onChange={e => setDate(e.target.value)}
                    className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#C9A227] transition-colors font-mono"
                    required
                  />
                </div>

                {/* Responsável */}
                <div>
                  <label className="block text-[11px] font-bold text-[#B8B8B8] mb-1.5 uppercase font-mono tracking-wider">Responsável *</label>
                  <input
                    type="text"
                    value={responsavel}
                    onChange={e => setResponsavel(e.target.value)}
                    placeholder="Nome do responsável pelo pré-evento"
                    className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#C9A227] transition-colors"
                    required
                  />
                </div>

                {/* Prazo limite para respostas */}
                <div>
                  <label className="block text-[11px] font-bold text-[#B8B8B8] mb-1.5 uppercase font-mono tracking-wider">Data Limite de Respostas *</label>
                  <input
                    type="date"
                    value={deadlineDate}
                    onChange={e => setDeadlineDate(e.target.value)}
                    className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#C9A227] transition-colors font-mono"
                    required
                  />
                  <span className="text-[10px] text-[#7A7A7A] mt-1 block">Data em que se encerra o preenchimento de adesão/formulários pela turma.</span>
                </div>

                {/* Status */}
                <div>
                  <label className="block text-[11px] font-bold text-[#B8B8B8] mb-1.5 uppercase font-mono tracking-wider">Status do Pré-Evento *</label>
                  <select
                    value={status}
                    onChange={e => setStatus(e.target.value as PreEventoStatusNovo)}
                    className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#C9A227] transition-colors cursor-pointer font-medium"
                    required
                  >
                    <option value="planejado" className="bg-[#171717]">Planejado</option>
                    <option value="aguardando_resposta" className="bg-[#171717]">Aguardando Resposta</option>
                    <option value="confirmado" className="bg-[#171717]">Confirmado</option>
                    <option value="concluido" className="bg-[#171717]">Concluído</option>
                    <option value="cancelado" className="bg-[#171717]">Cancelado</option>
                  </select>
                </div>

                {/* Seção de Informações Financeiras e de Público */}
                <div className="bg-[#171717]/80 border border-[#2A2A2A]/80 rounded-xl p-3.5 space-y-3.5 shadow-inner">
                  <h4 className="text-[10px] font-bold text-[#C9A227] uppercase font-mono tracking-wider border-b border-[#2A2A2A] pb-1.5 flex items-center justify-between">
                    <span>Informações Financeiras e de Público</span>
                  </h4>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] text-[#7A7A7A] font-mono uppercase mb-1 font-semibold">Formandos Aderidos</label>
                      <input
                        type="number"
                        min="0"
                        value={formandosAderidos}
                        onChange={e => setFormandosAderidos(e.target.value)}
                        placeholder="Ex: 45"
                        className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-xl px-3.5 py-2 focus:outline-none focus:border-[#C9A227] transition-colors font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-[#7A7A7A] font-mono uppercase mb-1 font-semibold">Valor por Formando (R$)</label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={valorPorFormando}
                        onChange={e => setValorPorFormando(e.target.value)}
                        placeholder="Ex: 1500.00"
                        className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-xl px-3.5 py-2 focus:outline-none focus:border-[#C9A227] transition-colors font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] text-[#7A7A7A] font-mono uppercase mb-1 font-semibold">Qtd Pessoas (Orçamento)</label>
                      <input
                        type="number"
                        min="0"
                        value={pessoasOrcamento}
                        onChange={e => setPessoasOrcamento(e.target.value)}
                        placeholder="Ex: 350"
                        className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-xl px-3.5 py-2 focus:outline-none focus:border-[#C9A227] transition-colors font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-[#7A7A7A] font-mono uppercase mb-1 font-semibold">Valor do Convite (R$)</label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={valorConvite}
                        onChange={e => setValorConvite(e.target.value)}
                        placeholder="Ex: 120.00"
                        className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-xl px-3.5 py-2 focus:outline-none focus:border-[#C9A227] transition-colors font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] text-[#7A7A7A] font-mono uppercase mb-1 font-semibold">Verba de Chácara (R$)</label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={verbaChacara}
                        onChange={e => setVerbaChacara(e.target.value)}
                        placeholder="Ex: 5000.00"
                        className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-xl px-3.5 py-2 focus:outline-none focus:border-[#C9A227] transition-colors font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-[#7A7A7A] font-mono uppercase mb-1 font-semibold flex justify-between items-center">
                        <span>Total Estimado (R$)</span>
                        {isManualTotal && (
                          <button
                            type="button"
                            onClick={() => setIsManualTotal(false)}
                            className="text-[9px] text-[#C9A227] hover:underline normal-case font-sans font-normal cursor-pointer"
                            title="Recalcular automaticamente"
                          >
                            Auto
                          </button>
                        )}
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={valorTotalEstimado}
                        onChange={e => {
                          setIsManualTotal(true);
                          setValorTotalEstimado(e.target.value);
                        }}
                        placeholder="Ex: 67500.00"
                        className={`w-full bg-[#0B0B0B] border text-xs rounded-xl px-3.5 py-2 focus:outline-none focus:border-[#C9A227] transition-colors font-mono ${
                          isManualTotal ? 'border-amber-500/40 text-amber-200' : 'border-emerald-500/20 text-emerald-400 font-bold'
                        }`}
                      />
                    </div>
                  </div>
                </div>

                {/* Descrição / observação opcional */}
                <div>
                  <label className="block text-[11px] font-bold text-[#B8B8B8] mb-1.5 uppercase font-mono tracking-wider">Descrição / Observações (Opcional)</label>
                  <textarea
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    placeholder="Espaço para notas adicionais sobre cardápio, chácara, contratos..."
                    rows={3}
                    className="w-full bg-[#0B0B0B] border border-[#2A2A2A] text-white text-xs rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#C9A227] transition-colors resize-none"
                  />
                </div>

                {/* Action buttons */}
                <div className="flex space-x-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowForm(false);
                      setEditingId(null);
                    }}
                    className="flex-1 bg-[#171717] border border-[#2A2A2A] hover:bg-[#222] text-white text-xs font-bold py-2 px-4 rounded-xl cursor-pointer transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-[#C9A227] hover:bg-[#A3811D] text-black text-xs font-bold py-2 px-4 rounded-xl cursor-pointer transition-colors"
                  >
                    {editingId ? 'Salvar' : 'Cadastrar'}
                  </button>
                </div>

              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
