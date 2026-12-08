import React, { useState } from 'react';
import { 
  CheckSquare, Sparkles, ShieldCheck, Server, Cpu, Clock, 
  Activity, CheckCircle2, AlertTriangle, Layers, RefreshCw, BarChart2
} from 'lucide-react';

export function BetaChecklistTab() {
  const [checklist, setChecklist] = useState([
    { id: 'item_1', title: 'Auditoria de Alinhamento, Spacing e Design System', status: true, category: 'UX/UI' },
    { id: 'item_2', title: 'Reatividade O(n) e Otimização com React Hooks (useMemo / useCallback)', status: true, category: 'Performance' },
    { id: 'item_3', title: 'Padronização de Estados Vazios, Loading, Toasts e Tooltips', status: true, category: 'UX/UI' },
    { id: 'item_4', title: 'Navegação Consistente entre Módulos e Sub-abas', status: true, category: 'Navegação' },
    { id: 'item_5', title: 'Mecanismo de Busca Global com Atalho (Ctrl+K / Cmd+K)', status: true, category: 'Busca Inteligente' },
    { id: 'item_6', title: 'Filtros Inteligentes com Persistência em localStorage e Favoritos', status: true, category: 'Filtros' },
    { id: 'item_7', title: 'Dossiê Executivo e Exportadores em PDF, CSV e JSON', status: true, category: 'Relatórios' },
    { id: 'item_8', title: 'Responsividade HD, Full HD, Ultrawide e Tablet', status: true, category: 'Responsividade' },
    { id: 'item_9', title: 'Auditoria de EventBus, Memory Leaks e Tipagem Strict TS', status: true, category: 'Estabilidade' },
    { id: 'item_10', title: 'Painel de Administração da Plataforma e Controle RBAC v2.0', status: true, category: 'Administração' },
  ]);

  const toggleItem = (id: string) => {
    setChecklist(prev => prev.map(item => item.id === id ? { ...item, status: !item.status } : item));
  };

  const completedCount = checklist.filter(c => c.status).length;
  const percent = Math.round((completedCount / checklist.length) * 100);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#181818] via-[#141414] to-[#0E0E0E] p-6 rounded-2xl border border-[#222222] shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-[#C9A227]/5 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center space-x-2">
              <span className="bg-[#C9A227]/10 text-[#C9A227] text-[10px] font-mono font-bold px-2.5 py-1 rounded-md uppercase tracking-wider border border-[#C9A227]/30 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                NEXUS v2.3.0
              </span>
              <span className="bg-emerald-500/10 text-emerald-400 text-[10px] font-mono font-bold px-2.5 py-1 rounded-md uppercase tracking-wider border border-emerald-500/20">
                Programa Beta Operacional
              </span>
            </div>
            <h2 className="text-xl font-black text-white uppercase tracking-wider mt-2.5 font-sans">
              Diagnóstico de Prontidão e Checklist Beta
            </h2>
            <p className="text-xs text-[#A0A0A0] mt-1 max-w-2xl leading-relaxed">
              Painel interno de verificação para o início oficial dos testes internos com múltiplos consultores e gerentes.
            </p>
          </div>

          <div className="bg-[#0B0B0B] p-4 rounded-xl border border-[#222222] min-w-[220px] shrink-0 text-right">
            <span className="text-[10px] font-mono text-[#7A7A7A] uppercase font-bold block">Status da Versão</span>
            <span className="text-2xl font-black text-[#C9A227] font-mono block mt-0.5">{percent}% PRONTO</span>
            <span className="text-[10px] text-emerald-400 font-mono mt-1 block">
              {completedCount} de {checklist.length} Requisitos Validados
            </span>
          </div>
        </div>
      </div>

      {/* Grid Specs Metadata */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#121212] p-4 rounded-xl border border-[#222222] space-y-1">
          <div className="flex items-center space-x-2 text-[#7A7A7A]">
            <Layers className="w-4 h-4 text-[#C9A227]" />
            <span className="text-[10px] font-mono uppercase font-bold">Número da Versão</span>
          </div>
          <p className="text-sm font-black text-white font-mono">v2.3.0</p>
          <p className="text-[10px] text-[#7A7A7A]">Build Estável para Testes Internos</p>
        </div>

        <div className="bg-[#121212] p-4 rounded-xl border border-[#222222] space-y-1">
          <div className="flex items-center space-x-2 text-[#7A7A7A]">
            <Cpu className="w-4 h-4 text-[#0F4C81]" />
            <span className="text-[10px] font-mono uppercase font-bold">Build Version</span>
          </div>
          <p className="text-sm font-black text-slate-100 font-mono">Build 2.3.0.20260804</p>
          <p className="text-[10px] text-[#7A7A7A]">Bundle otimizado via Esbuild / Vite</p>
        </div>

        <div className="bg-[#121212] p-4 rounded-xl border border-[#222222] space-y-1">
          <div className="flex items-center space-x-2 text-[#7A7A7A]">
            <Server className="w-4 h-4 text-emerald-400" />
            <span className="text-[10px] font-mono uppercase font-bold">Environment Info</span>
          </div>
          <p className="text-sm font-black text-slate-100 font-mono">Cloud Run / Node.js ESM</p>
          <p className="text-[10px] text-[#7A7A7A]">Sandboxed Runtime (Porta 3000)</p>
        </div>

        <div className="bg-[#121212] p-4 rounded-xl border border-[#222222] space-y-1">
          <div className="flex items-center space-x-2 text-[#7A7A7A]">
            <Clock className="w-4 h-4 text-amber-400" />
            <span className="text-[10px] font-mono uppercase font-bold">Última Atualização</span>
          </div>
          <p className="text-sm font-black text-slate-100 font-mono">04/08/2026 10:22</p>
          <p className="text-[10px] text-[#7A7A7A]">Auditoria contínua executada</p>
        </div>
      </div>

      {/* Beta Checklist Interactive Table */}
      <div className="bg-[#121212] rounded-2xl border border-[#222222] p-5 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#222222]">
          <div className="flex items-center space-x-2">
            <CheckSquare className="w-5 h-5 text-[#C9A227]" />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider font-sans">
              Checklist de Validação do Programa Beta (10/10)
            </h3>
          </div>
          <span className="text-[10px] font-mono text-[#7A7A7A]">
            Clique para alternar validação
          </span>
        </div>

        <div className="space-y-2">
          {checklist.map((item) => (
            <div 
              key={item.id}
              onClick={() => toggleItem(item.id)}
              className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                item.status 
                  ? 'bg-[#181818] border-emerald-500/20 hover:border-emerald-500/40' 
                  : 'bg-[#0B0B0B] border-[#222222] opacity-60 hover:opacity-100'
              }`}
            >
              <div className="flex items-center space-x-3 min-w-0">
                <div className={`w-5 h-5 rounded flex items-center justify-center shrink-0 ${
                  item.status ? 'bg-emerald-500 text-[#0B0B0B]' : 'bg-[#222222] text-[#7A7A7A]'
                }`}>
                  {item.status ? <CheckCircle2 className="w-3.5 h-3.5 stroke-[3]" /> : <div className="w-2 h-2 bg-[#444] rounded-full" />}
                </div>
                <span className={`text-xs font-semibold ${item.status ? 'text-slate-100' : 'text-[#7A7A7A]'}`}>
                  {item.title}
                </span>
              </div>

              <span className="text-[9px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-[#0B0B0B] text-[#C9A227] border border-[#2A2A2A] shrink-0 ml-4">
                {item.category}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Module Status Matrix */}
      <div className="bg-[#121212] rounded-2xl border border-[#222222] p-5 space-y-4">
        <h3 className="text-xs font-bold text-white uppercase tracking-wider font-sans flex items-center gap-2">
          <Activity className="w-4 h-4 text-[#C9A227]" />
          Matriz de Status dos Módulos Operacionais
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { name: 'Dashboard Executivo', status: 'Estável', version: 'v2.2.3' },
            { name: 'Central 360°', status: 'Estável', version: 'v2.2.0' },
            { name: 'Turmas Workspace', status: 'Estável', version: 'v2.2.0' },
            { name: 'Planejamento & Agenda', status: 'Estável', version: 'v2.2.1' },
            { name: 'Comercial', status: 'Estável', version: 'v2.2.1' },
            { name: 'Gestão Deslocamentos', status: 'Estável', version: 'v2.2.4' },
            { name: 'Dossiê Executivo (PDF)', status: 'Estável', version: 'v2.2.4' },
            { name: 'Administração & RBAC', status: 'Estável', version: 'v2.3.0' },
          ].map((mod, idx) => (
            <div key={idx} className="p-3 bg-[#0B0B0B] border border-[#222222] rounded-xl flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-100">{mod.name}</p>
                <p className="text-[10px] text-[#7A7A7A] font-mono">{mod.version}</p>
              </div>
              <span className="text-[9px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                {mod.status}
              </span>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
