import React from 'react';
import { Comissao, Tarefa, Reuniao, Alerta, Documento, CalendarioEvento, PreEvento } from '../types';
import { 
  AlertTriangle, Clock, CheckSquare, FileText, Sparkles, 
  ChevronRight, Phone, ShieldAlert, CheckCircle2, ArrowUpRight,
  TrendingUp, Users, GraduationCap, AlertCircle, Building2
} from 'lucide-react';
import { calculateCommission, DEFAULT_BONUS_RULES } from '../utils/commissionCalcs';

interface DashboardPrioridadesAlertasProps {
  comissoes: Comissao[];
  tarefas: Tarefa[];
  reunioes: Reuniao[];
  alertas: Alerta[];
  eventosAcademicos?: CalendarioEvento[];
  preEventos?: PreEvento[];
  onCompleteTask: (id: string) => void;
  onRegisterContact: (comissaoId: string) => void;
  onResolveDocument: (comissaoId: string, docId: string) => void;
  onCompleteChecklistItem: (comissaoId: string, checklistId: string, itemId: string) => void;
  onNavigateToTab: (tabId: string, arg?: any) => void;
  TODAY_STR: string;
}

export default function DashboardPrioridadesAlertas({
  comissoes,
  tarefas,
  reunioes,
  alertas,
  eventosAcademicos = [],
  preEventos = [],
  onCompleteTask,
  onRegisterContact,
  onResolveDocument,
  onCompleteChecklistItem,
  onNavigateToTab,
  TODAY_STR
}: DashboardPrioridadesAlertasProps) {

  const [activeTab, setActiveTab] = React.useState<'pendencias' | 'negociacoes' | 'recomendacoes' | 'marcos'>('pendencias');

  const formatDisplayDate = (dStr: string) => {
    if (!dStr) return '';
    const parts = dStr.split('-');
    if (parts.length !== 3) return dStr;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  };

  const calculateDaysActive = (startDate: string) => {
    if (!startDate) return 0;
    const d1 = new Date(startDate + 'T12:00:00');
    const d2 = new Date(TODAY_STR + 'T12:00:00');
    const diffTime = d2.getTime() - d1.getTime();
    return Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
  };

  // 1. Tarefas atrasadas
  const tarefasAtrasadas = tarefas.filter(t => !t.done && t.dueDate < TODAY_STR);

  // 2. Turmas em risco crítico (red statusAlert)
  const comissoesRiscoCritico = comissoes.filter(c => c.statusAlert === 'red');

  // 3. Documentos pendentes de assinatura
  const documentosPendentes = React.useMemo(() => {
    const list: { comissao: Comissao; doc: Documento }[] = [];
    comissoes.forEach(c => {
      c.documents.forEach(doc => {
        if (doc.status === 'pending' || doc.status === 'sent') {
          list.push({ comissao: c, doc });
        }
      });
    });
    return list;
  }, [comissoes]);

  // 4. Negociações ativas com cálculo de dias
  const activeNegotiations = React.useMemo(() => {
    return comissoes
      .filter(c => (c.phase === 'negociacao' || c.andamentoStatus === 'negociacao') && c.negotiationStartDate)
      .map(c => ({
        ...c,
        daysActive: calculateDaysActive(c.negotiationStartDate!)
      }))
      .sort((a, b) => b.daysActive - a.daysActive);
  }, [comissoes, TODAY_STR]);

  const negotiationsAtencao = activeNegotiations.filter(c => c.daysActive >= 21 && c.daysActive <= 25);
  const negotiationsAtrasadas = activeNegotiations.filter(c => c.daysActive >= 26 && c.daysActive <= 30);
  const negotiationsCriticas = activeNegotiations.filter(c => c.daysActive > 30);

  // Total de alertas urgentes
  const totalPendenciasCriticas = tarefasAtrasadas.length + comissoesRiscoCritico.length + documentosPendentes.length + negotiationsCriticas.length;

  return (
    <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl p-6 shadow-2xl space-y-6" id="painel-prioridades-alertas">
      
      {/* Header com Abas de Controle */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#2A2A2A] pb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-[#C9A227]/10 text-[#C9A227] rounded-xl border border-[#C9A227]/20">
            <ShieldAlert className="w-5 h-5 text-[#C9A227]" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white font-sans tracking-tight">
              Central de Prioridades & Alertas da Operação
            </h3>
            <p className="text-xs text-[#A0A0A0] font-sans mt-0.5">
              Gestão objetiva de pendências, riscos operacionais e prazos críticos
            </p>
          </div>
        </div>

        {/* Abas de Navegação */}
        <div className="flex border border-[#2A2A2A] bg-[#0B0B0B] p-1 rounded-xl overflow-x-auto shrink-0 space-x-1">
          <button
            onClick={() => setActiveTab('pendencias')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all flex items-center space-x-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'pendencias'
                ? 'bg-[#171717] text-[#C9A227] border border-[#C9A227]/30 shadow-md'
                : 'text-[#7A7A7A] hover:text-white'
            }`}
          >
            <span>Pendências & Alertas</span>
            {totalPendenciasCriticas > 0 && (
              <span className="bg-red-500 text-white font-mono font-bold text-[9px] px-1.5 py-0.2 rounded-full">
                {totalPendenciasCriticas}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('negociacoes')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all flex items-center space-x-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'negociacoes'
                ? 'bg-[#171717] text-[#C9A227] border border-[#C9A227]/30 shadow-md'
                : 'text-[#7A7A7A] hover:text-white'
            }`}
          >
            <span>Prazos de Negociação</span>
            {activeNegotiations.length > 0 && (
              <span className="bg-[#C9A227]/20 text-[#C9A227] font-mono font-bold text-[9px] px-1.5 py-0.2 rounded-full border border-[#C9A227]/30">
                {activeNegotiations.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('recomendacoes')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all flex items-center space-x-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'recomendacoes'
                ? 'bg-[#171717] text-[#C9A227] border border-[#C9A227]/30 shadow-md'
                : 'text-[#7A7A7A] hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-[#C9A227]" />
            <span>Recomendações Táticas</span>
          </button>

          <button
            onClick={() => setActiveTab('marcos')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all flex items-center space-x-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'marcos'
                ? 'bg-[#171717] text-[#C9A227] border border-[#C9A227]/30 shadow-md'
                : 'text-[#7A7A7A] hover:text-white'
            }`}
          >
            <span>Pré-Eventos & Marcos</span>
          </button>
        </div>
      </div>

      {/* ABA 1: PENDÊNCIAS & ALERTAS CRÍTICOS */}
      {activeTab === 'pendencias' && (
        <div className="space-y-4 animate-in fade-in duration-150">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            
            {/* Bloco A: Tarefas Atrasadas & Riscos de Turma */}
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-[#2A2A2A] pb-2">
                <span className="text-xs font-mono font-bold text-red-400 uppercase tracking-wider flex items-center space-x-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
                  <span>Tarefas Atrasadas & Riscos ({tarefasAtrasadas.length + comissoesRiscoCritico.length})</span>
                </span>
              </div>

              {tarefasAtrasadas.length === 0 && comissoesRiscoCritico.length === 0 ? (
                <div className="p-4 bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl text-xs text-[#7A7A7A] italic text-center">
                  ✓ Nenhuma tarefa atrasada nem risco operacional registrado.
                </div>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {comissoesRiscoCritico.map(c => (
                    <div key={c.id} className="p-3 bg-red-950/20 border border-red-500/30 rounded-xl flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center space-x-2">
                          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                          <p className="text-xs font-bold text-white truncate">{c.name}</p>
                        </div>
                        <p className="text-[10px] text-red-300 font-sans mt-0.5 truncate pl-4">
                          Motivo: {c.alertReason || 'Semáforo em Alerta Crítico'}
                        </p>
                      </div>
                      <button
                        onClick={() => onRegisterContact(c.id)}
                        className="px-2.5 py-1 bg-red-900/40 hover:bg-red-800/60 text-red-200 border border-red-500/30 rounded-lg text-[10px] font-mono font-bold uppercase shrink-0 transition-all cursor-pointer"
                      >
                        Ação Imediata
                      </button>
                    </div>
                  ))}

                  {tarefasAtrasadas.map(t => (
                    <div key={t.id} className="p-3 bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl flex items-center justify-between gap-3 hover:border-red-500/30 transition-all">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-200 truncate">{t.text}</p>
                        <p className="text-[10px] text-red-400 font-mono mt-0.5">
                          Venceu em: {formatDisplayDate(t.dueDate)}
                        </p>
                      </div>
                      <button
                        onClick={() => onCompleteTask(t.id)}
                        className="px-2.5 py-1 bg-[#171717] hover:bg-emerald-500 hover:text-black border border-[#2A2A2A] text-emerald-400 rounded-lg text-[10px] font-mono font-bold uppercase shrink-0 transition-all cursor-pointer"
                      >
                        Concluir
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Bloco B: Documentos Pendentes de Assinatura */}
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-[#2A2A2A] pb-2">
                <span className="text-xs font-mono font-bold text-[#C9A227] uppercase tracking-wider flex items-center space-x-1.5">
                  <FileText className="w-3.5 h-3.5 text-[#C9A227]" />
                  <span>Documentos Aguardando Assinatura ({documentosPendentes.length})</span>
                </span>
              </div>

              {documentosPendentes.length === 0 ? (
                <div className="p-4 bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl text-xs text-[#7A7A7A] italic text-center">
                  ✓ Todos os documentos estão devidamente assinados.
                </div>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {documentosPendentes.map(({ comissao, doc }) => (
                    <div key={doc.id} className="p-3 bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl flex items-center justify-between gap-3 hover:border-[#C9A227]/30 transition-all">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate">{doc.name}</p>
                        <p className="text-[10px] text-[#A0A0A0] truncate">
                          Turma: {comissao.name} • Vencimento: {formatDisplayDate(doc.dueDate)}
                        </p>
                      </div>
                      <button
                        onClick={() => onResolveDocument(comissao.id, doc.id)}
                        className="px-2.5 py-1 bg-[#C9A227]/10 hover:bg-[#C9A227]/20 text-[#C9A227] border border-[#C9A227]/30 rounded-lg text-[10px] font-mono font-bold uppercase shrink-0 transition-all cursor-pointer"
                      >
                        Confirmar
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        </div>
      )}

      {/* ABA 2: PRAZOS DE NEGOCIAÇÃO */}
      {activeTab === 'negociacoes' && (
        <div className="space-y-4 animate-in fade-in duration-150">
          <div className="flex justify-between items-center bg-[#0B0B0B] p-3 rounded-xl border border-[#2A2A2A]">
            <p className="text-xs text-[#A0A0A0] font-sans">
              Acompanhamento de dias corridos em negociação. Meta operacional: fechamento em até 20 dias.
            </p>
            <span className="text-[10px] font-mono font-bold text-[#C9A227] bg-[#C9A227]/10 border border-[#C9A227]/20 px-2.5 py-1 rounded-full shrink-0">
              {activeNegotiations.length} ativas
            </span>
          </div>

          {activeNegotiations.length === 0 ? (
            <div className="p-6 bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl text-xs text-[#7A7A7A] italic text-center">
              ✓ Nenhuma comissão com negociação em andamento no momento.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              
              {/* Atenção (21-25 dias) */}
              <div className="bg-[#0B0B0B] border border-yellow-500/20 rounded-xl p-4 space-y-3">
                <div className="flex justify-between items-center border-b border-[#2A2A2A] pb-2">
                  <span className="text-xs font-bold text-yellow-400 font-mono uppercase flex items-center space-x-1.5">
                    <span className="w-2 h-2 rounded-full bg-yellow-400" />
                    <span>Atenção (21-25d)</span>
                  </span>
                  <span className="text-[10px] font-mono font-bold text-yellow-400 bg-yellow-500/10 px-2 py-0.5 rounded">
                    {negotiationsAtencao.length}
                  </span>
                </div>

                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {negotiationsAtencao.length === 0 ? (
                    <p className="text-[11px] text-[#7A7A7A] italic text-center py-4">Sem negociações nesta faixa.</p>
                  ) : (
                    negotiationsAtencao.map(c => (
                      <div
                        key={c.id}
                        onClick={() => onNavigateToTab('turmas', c.id)}
                        className="p-2.5 bg-[#171717] border border-[#2A2A2A] hover:border-yellow-500/40 rounded-lg cursor-pointer transition-all flex justify-between items-center"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-white truncate">{c.name}</p>
                          <p className="text-[10px] text-[#7A7A7A] truncate">{c.university}</p>
                        </div>
                        <span className="text-[10px] font-mono font-bold text-yellow-400 bg-yellow-500/10 px-2 py-0.5 rounded shrink-0">
                          {c.daysActive}d
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Atrasadas (26-30 dias) */}
              <div className="bg-[#0B0B0B] border border-orange-500/20 rounded-xl p-4 space-y-3">
                <div className="flex justify-between items-center border-b border-[#2A2A2A] pb-2">
                  <span className="text-xs font-bold text-orange-400 font-mono uppercase flex items-center space-x-1.5">
                    <span className="w-2 h-2 rounded-full bg-orange-400" />
                    <span>Atrasadas (26-30d)</span>
                  </span>
                  <span className="text-[10px] font-mono font-bold text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded">
                    {negotiationsAtrasadas.length}
                  </span>
                </div>

                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {negotiationsAtrasadas.length === 0 ? (
                    <p className="text-[11px] text-[#7A7A7A] italic text-center py-4">Sem negociações nesta faixa.</p>
                  ) : (
                    negotiationsAtrasadas.map(c => (
                      <div
                        key={c.id}
                        onClick={() => onNavigateToTab('turmas', c.id)}
                        className="p-2.5 bg-[#171717] border border-[#2A2A2A] hover:border-orange-500/40 rounded-lg cursor-pointer transition-all flex justify-between items-center"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-white truncate">{c.name}</p>
                          <p className="text-[10px] text-[#7A7A7A] truncate">{c.university}</p>
                        </div>
                        <span className="text-[10px] font-mono font-bold text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded shrink-0">
                          {c.daysActive}d
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Críticas (>30 dias) */}
              <div className="bg-[#0B0B0B] border border-red-500/20 rounded-xl p-4 space-y-3">
                <div className="flex justify-between items-center border-b border-[#2A2A2A] pb-2">
                  <span className="text-xs font-bold text-red-400 font-mono uppercase flex items-center space-x-1.5">
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                    <span>Críticas (&gt;30d)</span>
                  </span>
                  <span className="text-[10px] font-mono font-bold text-red-400 bg-red-500/10 px-2 py-0.5 rounded">
                    {negotiationsCriticas.length}
                  </span>
                </div>

                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {negotiationsCriticas.length === 0 ? (
                    <p className="text-[11px] text-[#7A7A7A] italic text-center py-4">Nenhuma negociação crítica.</p>
                  ) : (
                    negotiationsCriticas.map(c => (
                      <div
                        key={c.id}
                        onClick={() => onNavigateToTab('turmas', c.id)}
                        className="p-2.5 bg-[#171717] border border-[#2A2A2A] hover:border-red-500/40 rounded-lg cursor-pointer transition-all flex justify-between items-center"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-white truncate">{c.name}</p>
                          <p className="text-[10px] text-[#7A7A7A] truncate">{c.university}</p>
                        </div>
                        <span className="text-[10px] font-mono font-bold text-red-400 bg-red-500/10 px-2 py-0.5 rounded shrink-0">
                          {c.daysActive}d
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>
          )}
        </div>
      )}

      {/* ABA 3: RECOMENDAÇÕES TÁTICAS */}
      {activeTab === 'recomendacoes' && (
        <div className="space-y-3 animate-in fade-in duration-150">
          <div className="p-4 bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-[#C9A227]" />
              <p className="text-xs text-white font-sans font-semibold">
                Orientações Gerenciais Geradas Automaticamente pelo Sistema
              </p>
            </div>
            <span className="text-[10px] font-mono font-bold text-[#C9A227] uppercase">G.O.D. Insights</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {comissoesRiscoCritico.length > 0 && (
              <div className="p-4 bg-[#0B0B0B] border border-red-500/30 rounded-xl space-y-2">
                <span className="text-[10px] font-mono font-bold text-red-400 uppercase tracking-wider block">
                  Alerta Operacional Crítico
                </span>
                <p className="text-xs font-bold text-white">
                  Mitigação para {comissoesRiscoCritico[0].name}
                </p>
                <p className="text-xs text-[#A0A0A0]">
                  A turma apresenta o status "{comissoesRiscoCritico[0].alertReason || 'Risco Operacional'}". Recomenda-se agendar uma reunião presencial ou ligação de emergência.
                </p>
                <button
                  onClick={() => onRegisterContact(comissoesRiscoCritico[0].id)}
                  className="mt-2 px-3 py-1.5 bg-red-900/40 hover:bg-red-800/60 text-red-200 border border-red-500/30 rounded-lg text-xs font-mono font-bold uppercase cursor-pointer"
                >
                  Registrar Contato Corretivo
                </button>
              </div>
            )}

            <div className="p-4 bg-[#0B0B0B] border border-[#C9A227]/30 rounded-xl space-y-2">
              <span className="text-[10px] font-mono font-bold text-[#C9A227] uppercase tracking-wider block">
                Aceleração de Negociações
              </span>
              <p className="text-xs font-bold text-white">
                Propostas Comerciais Ativas
              </p>
              <p className="text-xs text-[#A0A0A0]">
                Existem {activeNegotiations.length} turmas em negociação. Mantenha acompanhamento constante do plano de investimento e cronograma de adesão.
              </p>
              <button
                onClick={() => onNavigateToTab('turmas')}
                className="mt-2 px-3 py-1.5 bg-[#C9A227]/10 hover:bg-[#C9A227]/20 text-[#C9A227] border border-[#C9A227]/30 rounded-lg text-xs font-mono font-bold uppercase cursor-pointer"
              >
                Gerenciar Oportunidades
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ABA 4: PRÉ-EVENTOS & MARCOS */}
      {activeTab === 'marcos' && (
        <div className="space-y-3 animate-in fade-in duration-150">
          <div className="flex items-center justify-between border-b border-[#2A2A2A] pb-2">
            <span className="text-xs font-mono font-bold text-[#C9A227] uppercase tracking-wider">
              Próximos Pré-Eventos & Marcos do Calendário
            </span>
          </div>

          {preEventos.length === 0 ? (
            <p className="text-xs text-[#7A7A7A] italic py-6 text-center bg-[#0B0B0B] rounded-xl border border-[#2A2A2A]">
              Nenhum pré-evento cadastrado.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {preEventos.slice(0, 6).map(pe => {
                const comName = comissoes.find(c => c.id === pe.comissaoId)?.name || 'Turma N/A';
                return (
                  <div key={pe.id} className="p-3.5 bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl space-y-1.5">
                    <div className="flex justify-between items-start">
                      <p className="text-xs font-bold text-white truncate">{pe.name}</p>
                      <span className="text-[9px] font-mono font-bold text-[#C9A227] bg-[#C9A227]/10 px-1.5 py-0.5 rounded border border-[#C9A227]/20">
                        {formatDisplayDate(pe.date)}
                      </span>
                    </div>
                    <p className="text-[10px] text-[#A0A0A0] truncate">{comName}</p>
                    <div className="flex justify-between items-center text-[9px] font-mono text-[#7A7A7A] pt-1 border-t border-[#2A2A2A]">
                      <span>Resp: {pe.responsavel}</span>
                      <span className="text-emerald-400 font-bold uppercase">{pe.status}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

    </div>
  );
}
