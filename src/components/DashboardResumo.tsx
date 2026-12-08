import React from 'react';
import { Comissao, CalendarioEvento, Tarefa } from '../types';
import { Users, GraduationCap, Calendar, AlertTriangle, FileText, TrendingUp } from 'lucide-react';

interface DashboardResumoProps {
  comissoes: Comissao[];
  eventosAcademicos: CalendarioEvento[];
  tarefas: Tarefa[];
}

export default function DashboardResumo({
  comissoes,
  eventosAcademicos = [],
  tarefas
}: DashboardResumoProps) {
  // Dynamic Calculations
  const activeCommissions = comissoes.length;
  
  const preEventsCount = eventosAcademicos.filter(e => e.eventType === 'pre_evento').length;
  
  const futureEventsCount = eventosAcademicos.filter(e => e.eventType !== 'pre_evento').length;
  
  const pendingTasksCount = tarefas.filter(t => !t.done).length;
  
  const activeContractsCount = comissoes.filter(c => c.phase !== 'prospeccao' && c.phase !== 'negociacao').length;
  
  const totalGoal = comissoes.reduce((sum, c) => sum + (c.fundraisingGoal || 0), 0);
  const totalRaised = comissoes.reduce((sum, c) => sum + (c.currentFundraised || 0), 0);
  const percentArrecadacao = totalGoal > 0 ? Math.round((totalRaised / totalGoal) * 100) : 0;

  return (
    <div className="pt-2">
      <div className="flex items-center space-x-2 mb-3.5">
        <div className="w-1.5 h-4 bg-[#C9A227] rounded-full" />
        <h3 className="text-xs font-mono font-bold tracking-[0.2em] text-[#C9A227] uppercase">Resumo Operacional • Central de Comando</h3>
      </div>
      
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        
        {/* Card 1: Turmas Ativas */}
        <div className="bg-[#121212] border border-[#222222] rounded-xl p-4 shadow-md flex items-center justify-between hover:border-[#C9A227]/40 transition-all">
          <div className="min-w-0">
            <span className="text-[10px] font-mono text-[#A0A0A0] uppercase font-bold block leading-none">Turmas Ativas</span>
            <h4 className="text-2xl font-bold mt-2 text-white font-sans">{activeCommissions}</h4>
            <span className="text-[9px] text-[#A0A0A0] font-bold mt-1 block">Fase operacional</span>
          </div>
          <div className="p-2 bg-[#C9A227]/10 text-[#C9A227] rounded-lg border border-[#C9A227]/20 shrink-0">
            <Users className="w-5 h-5 stroke-[1.5]" />
          </div>
        </div>

        {/* Card 2: Pré-Eventos */}
        <div className="bg-[#121212] border border-[#222222] rounded-xl p-4 shadow-md flex items-center justify-between hover:border-[#0F4C81]/60 transition-all">
          <div className="min-w-0">
            <span className="text-[10px] font-mono text-[#A0A0A0] uppercase font-bold block leading-none">Pré-Eventos</span>
            <h4 className="text-2xl font-bold mt-2 text-white font-sans">{preEventsCount}</h4>
            <span className="text-[9px] text-[#60A5FA] font-bold mt-1 block">Agendados</span>
          </div>
          <div className="p-2 bg-[#0F4C81]/20 text-[#60A5FA] rounded-lg border border-[#0F4C81]/40 shrink-0">
            <GraduationCap className="w-5 h-5 stroke-[1.5]" />
          </div>
        </div>

        {/* Card 3: Eventos Futuros */}
        <div className="bg-[#121212] border border-[#222222] rounded-xl p-4 shadow-md flex items-center justify-between hover:border-[#222222] transition-all">
          <div className="min-w-0">
            <span className="text-[10px] font-mono text-[#A0A0A0] uppercase font-bold block leading-none">Eventos Futuros</span>
            <h4 className="text-2xl font-bold mt-2 text-white font-sans">{futureEventsCount}</h4>
            <span className="text-[9px] text-purple-400 font-bold mt-1 block">Calendário acadêmico</span>
          </div>
          <div className="p-2 bg-purple-500/10 text-purple-400 rounded-lg border border-purple-500/20 shrink-0">
            <Calendar className="w-5 h-5 stroke-[1.5]" />
          </div>
        </div>

        {/* Card 4: Pendências */}
        <div className="bg-[#121212] border border-[#222222] rounded-xl p-4 shadow-md flex items-center justify-between hover:border-amber-500/30 transition-all">
          <div className="min-w-0">
            <span className="text-[10px] font-mono text-[#A0A0A0] uppercase font-bold block leading-none">Pendências</span>
            <h4 className="text-2xl font-bold mt-2 text-white font-sans">{pendingTasksCount}</h4>
            <span className="text-[9px] text-amber-500 font-bold mt-1 block">A realizar</span>
          </div>
          <div className="p-2 bg-amber-500/10 text-amber-400 rounded-lg border border-amber-500/20 shrink-0">
            <AlertTriangle className="w-5 h-5 stroke-[1.5]" />
          </div>
        </div>

        {/* Card 5: Contratos */}
        <div className="bg-[#121212] border border-[#222222] rounded-xl p-4 shadow-md flex items-center justify-between hover:border-emerald-500/30 transition-all">
          <div className="min-w-0">
            <span className="text-[10px] font-mono text-[#A0A0A0] uppercase font-bold block leading-none">Contratos</span>
            <h4 className="text-2xl font-bold mt-2 text-white font-sans">{activeContractsCount}</h4>
            <span className="text-[9px] text-emerald-400 font-bold mt-1 block font-sans">Em vigor</span>
          </div>
          <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg border border-emerald-500/20 shrink-0">
            <FileText className="w-5 h-5 stroke-[1.5]" />
          </div>
        </div>

        {/* Card 6: Arrecadação */}
        <div className="bg-[#121212] border border-[#222222] rounded-xl p-4 shadow-md flex items-center justify-between hover:border-[#C9A227]/40 transition-all">
          <div className="min-w-0">
            <span className="text-[10px] font-mono text-[#A0A0A0] uppercase font-bold block leading-none">Arrecadação</span>
            <h4 className="text-2xl font-bold mt-2 text-white font-sans">{percentArrecadacao}%</h4>
            <span className="text-[9px] text-[#C9A227] font-bold mt-1 block">Atingido global</span>
          </div>
          <div className="p-2 bg-[#C9A227]/10 text-[#C9A227] rounded-lg border border-[#C9A227]/20 shrink-0">
            <TrendingUp className="w-5 h-5 stroke-[1.5]" />
          </div>
        </div>

      </div>
    </div>
  );
}
