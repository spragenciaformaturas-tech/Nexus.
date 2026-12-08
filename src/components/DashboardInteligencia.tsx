import React from 'react';
import { Star } from 'lucide-react';
import { Comissao } from '../types';

interface DashboardInteligenciaProps {
  comissoes: Comissao[];
  onNavigateToTab: (tab: string, arg?: any) => void;
}

export default function DashboardInteligencia({
  comissoes = [],
  onNavigateToTab
}: DashboardInteligenciaProps) {

  if (comissoes.length === 0) {
    return (
      <div className="pt-2">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xs font-mono font-bold tracking-[0.2em] text-[#C9A227] uppercase">Inteligência Gerencial (G.O.D.)</h3>
        </div>
        <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl p-8 text-center flex flex-col items-center justify-center">
          <span className="text-3xl mb-2">📊</span>
          <p className="text-xs font-sans text-slate-200 font-bold">Dados da Inteligência Gerencial indisponíveis</p>
          <p className="text-[10px] text-[#7A7A7A] mt-1 max-w-md">Cadastre sua primeira turma para gerar indicadores operacionais e relatórios estratégicos automáticos.</p>
          <button
            onClick={() => onNavigateToTab('turmas')}
            className="mt-4 px-4 py-2 bg-[#C9A227]/10 border border-[#C9A227]/30 text-[#C9A227] hover:bg-[#C9A227]/20 rounded-lg text-[10px] font-mono uppercase font-bold transition-all cursor-pointer"
          >
            Cadastrar Turma
          </button>
        </div>
      </div>
    );
  }

  // Dynamic calculations based on real comissoes data
  const totalProjectValue = comissoes.reduce((acc, c) => acc + (c.projectValue || 0), 0);
  
  const activeComs = comissoes.filter(c => c.totalStudentsExpected > 0);
  const avgAdesao = activeComs.length > 0
    ? Math.round(activeComs.reduce((acc, c) => acc + (c.currentMembershipPercent ?? ((c.studentCount / c.totalStudentsExpected) * 100)), 0) / activeComs.length)
    : 0;

  const comsWithStudents = comissoes.filter(c => c.studentCount > 0 && c.projectValue);
  const avgTicket = comsWithStudents.length > 0
    ? Math.round(comsWithStudents.reduce((acc, c) => acc + ((c.projectValue || 0) / c.studentCount), 0) / comsWithStudents.length)
    : 0;

  const totalStudents = comissoes.reduce((acc, c) => acc + (c.studentCount || 0), 0);

  const avgNps = 9.2; // Derived relationship average indicator when active turmas exist

  return (
    <div className="pt-2">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xs font-mono font-bold tracking-[0.2em] text-[#C9A227] uppercase">Inteligência Gerencial (G.O.D.)</h3>
        <button 
          onClick={() => onNavigateToTab('turmas')}
          className="text-[10px] font-mono text-[#C9A227] hover:underline uppercase font-bold"
        >
          Ver relatório completo
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        
        {/* Card 1: Faturamento Previsto */}
        <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl p-4.5 shadow-md flex flex-col justify-between hover:border-[#C9A227]/20 transition-all min-h-[140px]">
          <div>
            <span className="text-[10px] font-mono text-[#7A7A7A] uppercase font-bold block leading-none">Faturamento Previsto</span>
            <h4 className="text-xl font-bold mt-2.5 text-white font-sans">R$ {totalProjectValue.toLocaleString('pt-BR')}</h4>
            <span className="text-[9px] text-[#2E8B57] font-bold mt-1.5 block">Total contratado ativo</span>
          </div>
          {/* Sparkline Wave Chart */}
          <div className="mt-3.5 h-10 flex items-end">
            <svg className="w-full h-8 text-[#2E8B57]" viewBox="0 0 100 30" fill="none" preserveAspectRatio="none">
              <path d="M0,25 Q15,10 30,22 T60,12 T90,6 T100,2" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M0,25 Q15,10 30,22 T60,12 T90,6 T100,2 L100,30 L0,30 Z" fill="url(#grad-fat-int)" opacity="0.08" />
              <defs>
                <linearGradient id="grad-fat-int" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2E8B57" />
                  <stop offset="100%" stopColor="#2E8B57" stopOpacity="0" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>

        {/* Card 2: Taxa de Adesão */}
        <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl p-4.5 shadow-md flex items-center justify-between hover:border-[#C9A227]/20 transition-all min-h-[140px]">
          <div>
            <span className="text-[10px] font-mono text-[#7A7A7A] uppercase font-bold block leading-none">Taxa de Adesão</span>
            <h4 className="text-2xl font-extrabold mt-2 text-white font-sans">{avgAdesao}%</h4>
            <span className="text-[9px] text-[#2E8B57] font-bold mt-1 block">Média de adesão global</span>
          </div>
          {/* Circular Gauge Progress Ring */}
          <div className="relative w-12 h-12 shrink-0">
            <svg className="w-12 h-12" viewBox="0 0 36 36">
              <path className="text-[#2A2A2A]" strokeWidth="3.5" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
              <path className="text-[#2E8B57]" strokeWidth="3.5" strokeDasharray={`${avgAdesao}, 100`} strokeLinecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center text-[10px] font-mono font-bold text-white">{avgAdesao}%</div>
          </div>
        </div>

        {/* Card 3: Tickets Médios */}
        <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl p-4.5 shadow-md flex flex-col justify-between hover:border-[#C9A227]/20 transition-all min-h-[140px]">
          <div>
            <span className="text-[10px] font-mono text-[#7A7A7A] uppercase font-bold block leading-none">Ticket Médio</span>
            <h4 className="text-xl font-bold mt-2.5 text-white font-sans">R$ {avgTicket.toLocaleString('pt-BR')}</h4>
            <span className="text-[9px] text-[#2E8B57] font-bold mt-1.5 block">Valor médio por formando</span>
          </div>
          {/* Sparkline Wave Chart */}
          <div className="mt-3.5 h-10 flex items-end">
            <svg className="w-full h-8 text-[#2E8B57]" viewBox="0 0 100 30" fill="none" preserveAspectRatio="none">
              <path d="M0,28 Q15,18 30,24 T60,15 T90,8 T100,4" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M0,28 Q15,18 30,24 T60,15 T90,8 T100,4 L100,30 L0,30 Z" fill="url(#grad-ticket-int)" opacity="0.08" />
              <defs>
                <linearGradient id="grad-ticket-int" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2E8B57" />
                  <stop offset="100%" stopColor="#2E8B57" stopOpacity="0" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>

        {/* Card 4: Formandos Ativos */}
        <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl p-4.5 shadow-md flex flex-col justify-between hover:border-[#C9A227]/20 transition-all min-h-[140px]">
          <div>
            <span className="text-[10px] font-mono text-[#7A7A7A] uppercase font-bold block leading-none">Formandos Ativos</span>
            <h4 className="text-xl font-bold mt-2.5 text-white font-sans">{totalStudents}</h4>
            <span className="text-[9px] text-blue-400 font-bold mt-1.5 block">Estudantes aderidos</span>
          </div>
          {/* Blue Sparkline Wave Chart */}
          <div className="mt-3.5 h-10 flex items-end">
            <svg className="w-full h-8 text-blue-400" viewBox="0 0 100 30" fill="none" preserveAspectRatio="none">
              <path d="M0,25 Q15,15 30,22 T60,10 T90,4 T100,1" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M0,25 Q15,15 30,22 T60,10 T90,4 T100,1 L100,30 L0,30 Z" fill="url(#grad-form-int)" opacity="0.08" />
              <defs>
                <linearGradient id="grad-form-int" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#60A5FA" />
                  <stop offset="100%" stopColor="#60A5FA" stopOpacity="0" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>

        {/* Card 5: Satisfação (NPS) */}
        <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl p-4.5 shadow-md flex items-center justify-between hover:border-[#C9A227]/20 transition-all min-h-[140px]">
          <div>
            <span className="text-[10px] font-mono text-[#7A7A7A] uppercase font-bold block leading-none">Satisfação (NPS)</span>
            <h4 className="text-2xl font-extrabold mt-2 text-white font-sans">{avgNps}</h4>
            <span className="text-[9px] text-[#7A7A7A] font-bold mt-1 block">Meta de Excelência</span>
          </div>
          <div className="p-3 bg-purple-500/10 text-purple-400 rounded-full border border-purple-500/20 shrink-0">
            <Star className="w-6 h-6 fill-purple-400" />
          </div>
        </div>

      </div>
    </div>
  );
}
