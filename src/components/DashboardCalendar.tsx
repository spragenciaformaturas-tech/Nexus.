import React from 'react';
import { Reuniao, CalendarioEvento, Tarefa } from '../types';
import { Calendar as CalendarIcon } from 'lucide-react';

interface DashboardCalendarProps {
  reunioes: Reuniao[];
  eventosAcademicos: CalendarioEvento[];
  tarefas: Tarefa[];
  TODAY_STR: string;
  selectedDate?: string;
  onSelectDate?: (dStr: string) => void;
  title?: string;
  subtitle?: string;
}

export default function DashboardCalendar({
  reunioes,
  eventosAcademicos = [],
  tarefas,
  TODAY_STR,
  selectedDate,
  onSelectDate,
  title = 'CALENDÁRIO',
  subtitle = 'Visão unificada das turmas e prazos'
}: DashboardCalendarProps) {

  const [internalDate, setInternalDate] = React.useState<string>(TODAY_STR);
  const activeDate = selectedDate || internalDate;

  const handleDateClick = (dStr: string) => {
    setInternalDate(dStr);
    if (onSelectDate) onSelectDate(dStr);
  };
  const [currentMonth, setCurrentMonth] = React.useState<Date>(() => {
    if (TODAY_STR) {
      const parts = TODAY_STR.split('-');
      if (parts.length === 3) {
        return new Date(Number(parts[0]), Number(parts[1]) - 1, 1);
      }
    }
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  const getCalendarDays = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth(); // 0-indexed
    
    const firstDay = new Date(year, month, 1);
    const totalDays = new Date(year, month + 1, 0).getDate();
    const startDayOfWeek = firstDay.getDay(); // 0 = Sunday

    const days = [];
    for (let i = 0; i < startDayOfWeek; i++) {
      days.push(null);
    }
    for (let d = 1; d <= totalDays; d++) {
      const dayStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      days.push({ dayNum: d, dateStr: dayStr });
    }
    return days;
  };

  const getCommitmentsForDate = (dStr: string) => {
    const dayReunioes = reunioes.filter(r => r.dateTime.startsWith(dStr) && (r.status === 'scheduled' || r.status === 'completed'));
    const dayEventos = eventosAcademicos.filter(e => dStr >= e.startDate && dStr <= e.endDate);
    const dayTarefas = tarefas.filter(t => t.dueDate === dStr && !t.done);
    return {
      reunioes: dayReunioes,
      eventos: dayEventos,
      tarefas: dayTarefas,
      total: dayReunioes.length + dayEventos.length + dayTarefas.length
    };
  };

  const calendarDays = getCalendarDays(currentMonth);

  const formatMonthYear = (date: Date) => {
    const months = [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];
    return `${months[date.getMonth()]} ${date.getFullYear()}`;
  };

  const handlePrevMonth = () => {
    setCurrentMonth(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };
  const handleNextMonth = () => {
    setCurrentMonth(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const getLongDateString = (dateStr: string) => {
    if (!dateStr) return '';
    const [year, month, day] = dateStr.split('-');
    const date = new Date(Number(year), Number(month) - 1, Number(day));
    const weekdays = [
      'Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira',
      'Quinta-feira', 'Sexta-feira', 'Sábado'
    ];
    const months = [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];
    return `${weekdays[date.getDay()]}, ${Number(day)} de ${months[date.getMonth()]}`;
  };

  return (
    <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl p-6 shadow-2xl relative overflow-hidden h-full flex flex-col justify-between" id="card-dashboard-calendario">
      <div>
        {/* Header row */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#2A2A2A]/60 pb-4 mb-4">
          <div className="flex items-center space-x-2.5">
            <div className="p-1.5 bg-[#C9A227]/10 text-[#C9A227] rounded-lg border border-[#C9A227]/20">
              <CalendarIcon className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-mono font-bold tracking-[0.2em] text-[#C9A227] uppercase">{title}</h3>
              <p className="text-[11px] text-[#7A7A7A] mt-0.5">{subtitle}</p>
            </div>
          </div>

          {/* Navigation and Month selection */}
          <div className="flex items-center space-x-2 self-end sm:self-auto">
            <button
              onClick={() => {
                if (TODAY_STR) {
                  const parts = TODAY_STR.split('-');
                  if (parts.length === 3) {
                    setCurrentMonth(new Date(Number(parts[0]), Number(parts[1]) - 1, 1));
                  }
                }
                handleDateClick(TODAY_STR);
              }}
              className="px-2.5 py-1 text-[10px] font-mono font-bold text-[#C9A227] hover:bg-[#C9A227]/5 border border-[#C9A227]/20 rounded transition-colors"
            >
              Hoje
            </button>
            <button
              onClick={handlePrevMonth}
              className="p-1 bg-[#0B0B0B] border border-[#2A2A2A] rounded text-[#B8B8B8] hover:text-white transition-colors"
            >
              &lt;
            </button>
            <button
              onClick={handleNextMonth}
              className="p-1 bg-[#0B0B0B] border border-[#2A2A2A] rounded text-[#B8B8B8] hover:text-white transition-colors"
            >
              &gt;
            </button>
            <span className="text-xs font-mono font-bold bg-[#0B0B0B] px-3 py-1 border border-[#2A2A2A] rounded text-white min-w-[100px] text-center">
              {formatMonthYear(currentMonth)}
            </span>
          </div>
        </div>

        {/* Week headers */}
        <div className="grid grid-cols-7 gap-1 md:gap-2 mb-2 text-center">
          {['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'].map((dayName, idx) => (
            <div key={idx} className="text-[9px] font-mono font-bold text-[#7A7A7A] py-1">
              {dayName}
            </div>
          ))}
        </div>

        {/* Monthly Day cells */}
        <div className="grid grid-cols-7 gap-1 md:gap-2">
          {calendarDays.map((day, idx) => {
            if (!day) {
              return (
                <div key={`empty-${idx}`} className="aspect-square bg-[#0B0B0B]/20 border border-[#2A2A2A]/20 rounded-lg" />
              );
            }

            const isSelected = day.dateStr === activeDate;
            const commitments = getCommitmentsForDate(day.dateStr);
            const isToday = day.dateStr === TODAY_STR;

            return (
              <button
                key={day.dateStr}
                onClick={() => handleDateClick(day.dateStr)}
                className={`aspect-square flex flex-col justify-between items-center p-1 md:p-2 border rounded-xl relative transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#0B0B0B] border-[#C9A227] shadow-[0_0_12px_rgba(201,162,39,0.15)] ring-1 ring-[#C9A227]'
                    : isToday
                    ? 'bg-[#C9A227]/5 border-[#C9A227]/30 hover:border-[#C9A227]/60'
                    : 'bg-[#0B0B0B]/85 border-[#2A2A2A]/70 hover:border-[#2A2A2A]'
                }`}
              >
                {/* Day number */}
                <span className={`text-xs font-bold ${
                  isSelected 
                    ? 'text-[#C9A227] bg-[#C9A227]/10 w-6 h-6 flex items-center justify-center rounded-full' 
                    : isToday 
                    ? 'text-white' 
                    : 'text-[#B8B8B8]'
                }`}>
                  {day.dayNum}
                </span>

                {/* Commitment Dots */}
                <div className="flex justify-center items-center gap-0.5 mt-1 h-1 w-full overflow-hidden">
                  {commitments.reunioes.length > 0 && (() => {
                    const hasMeet = commitments.reunioes.some(r => r.type === 'meet');
                    const hasPresencial = commitments.reunioes.some(r => r.type === 'presencial');
                    const hasPessoal = commitments.reunioes.some(r => r.type === 'pessoal');
                    return (
                      <>
                        {hasPessoal && (
                          <span className="w-1 h-1 rounded-full bg-purple-500" title="Pessoal" />
                        )}
                        {hasMeet && (
                          <span className="w-1 h-1 rounded-full bg-blue-400" title="Meet" />
                        )}
                        {hasPresencial && (
                          <span className="w-1 h-1 rounded-full bg-yellow-400" title="Presencial" />
                        )}
                      </>
                    );
                  })()}
                  {commitments.tarefas.length > 0 && (
                    <span className="w-1 h-1 rounded-full bg-emerald-400" title="Tarefa" />
                  )}
                  {commitments.eventos.length > 0 && (
                    <span className="w-1 h-1 rounded-full bg-amber-400" title="Evento" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Date Details Area */}
      {activeDate && (
        <div className="mt-5 pt-4 border-t border-[#2A2A2A] flex flex-col gap-3">
          <div className="flex justify-between items-center">
            <span className="text-xs font-mono font-bold text-slate-300">
              {getLongDateString(activeDate)}
            </span>
            <span className="text-xs font-mono text-[#C9A227] font-bold">
              {getCommitmentsForDate(activeDate).total} compromissos
            </span>
          </div>

          <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
            {(() => {
              const comps = getCommitmentsForDate(activeDate);
              if (comps.total === 0) {
                return (
                  <p className="text-xs text-[#7A7A7A] py-2 italic font-sans text-center">Nenhum compromisso agendado para esta data.</p>
                );
              }

              return (
                <>
                  {comps.reunioes.map(r => {
                    const isCompleted = r.status === 'completed';
                    let dotColor = 'bg-blue-400';
                    let badgeClass = 'bg-blue-950/30 text-blue-400 border-blue-900/20';
                    let textType = 'MEET';
                    let itemBorder = 'border-[#2A2A2A]/60';

                    if (isCompleted) {
                      dotColor = 'bg-emerald-400';
                      badgeClass = 'bg-emerald-950/40 text-emerald-400 border-emerald-900/30 font-bold';
                      textType = 'CONCLUÍDO';
                      itemBorder = 'border-emerald-500/30 bg-[#17251F]';
                    } else if (r.type === 'pessoal') {
                      dotColor = 'bg-purple-500';
                      badgeClass = 'bg-purple-950/30 text-purple-400 border-purple-900/20';
                      textType = 'PESSOAL';
                      itemBorder = 'border-purple-500/20 bg-[#140F1F]';
                    } else if (r.type === 'presencial') {
                      dotColor = 'bg-yellow-400';
                      badgeClass = 'bg-yellow-950/30 text-yellow-400 border-yellow-900/20';
                      textType = 'PRESENCIAL';
                      itemBorder = 'border-yellow-500/20 bg-[#1F1C10]';
                    } else { // meet
                      dotColor = 'bg-blue-400';
                      badgeClass = 'bg-blue-950/30 text-blue-400 border-blue-900/20';
                      textType = 'MEET';
                      itemBorder = 'border-blue-500/20 bg-[#0F141F]';
                    }

                    return (
                      <div 
                        key={r.id} 
                        className={`flex justify-between items-center p-2.5 border rounded-lg text-xs gap-3 ${itemBorder}`}
                      >
                        <div className="flex items-center space-x-2 min-w-0">
                          <span className={`w-1.5 h-1.5 ${dotColor} rounded-full shrink-0`} />
                          <span className="font-mono text-slate-400 font-bold shrink-0">{r.dateTime.split('T')[1]?.slice(0,5) || 'Geral'}</span>
                          <span className={`truncate ${isCompleted ? 'text-slate-500 line-through' : 'text-[#B8B8B8]'}`}>{r.title}</span>
                        </div>
                        <span className={`text-[8px] font-mono px-1.5 py-0.5 rounded uppercase shrink-0 border ${badgeClass}`}>
                          {textType}
                        </span>
                      </div>
                    );
                  })}
                  {comps.tarefas.map(t => (
                    <div key={t.id} className="flex justify-between items-center p-2.5 bg-[#0B0B0B] border border-[#2A2A2A]/60 rounded-lg text-xs gap-3">
                      <div className="flex items-center space-x-2 min-w-0">
                        <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full shrink-0" />
                        <span className="font-mono text-slate-400 font-bold shrink-0">Prazo</span>
                        <span className="text-[#B8B8B8] truncate">{t.text}</span>
                      </div>
                      <span className="text-[8px] font-mono bg-emerald-950/30 text-emerald-400 border border-emerald-900/20 px-1.5 py-0.5 rounded uppercase shrink-0">TAREFA</span>
                    </div>
                  ))}
                  {comps.eventos.map(e => (
                    <div key={e.id} className="flex justify-between items-center p-2.5 bg-[#0B0B0B] border border-[#2A2A2A]/60 rounded-lg text-xs gap-3">
                      <div className="flex items-center space-x-2 min-w-0">
                        <span className="w-1.5 h-1.5 bg-amber-400 rounded-full shrink-0" />
                        <span className="font-mono text-slate-400 font-bold shrink-0">Festa</span>
                        <span className="text-[#B8B8B8] truncate">{e.name} ({e.university})</span>
                      </div>
                      <span className="text-[8px] font-mono bg-amber-950/30 text-amber-400 border border-amber-900/20 px-1.5 py-0.5 rounded uppercase shrink-0">EVENTO</span>
                    </div>
                  ))}
                </>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}
