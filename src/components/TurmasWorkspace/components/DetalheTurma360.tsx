import React, { useState } from 'react';
import { Comissao, Documento, Checklist, PeriodoJustificativo, Turma360Metrics } from '../types/types';
import { 
  Building2, GraduationCap, MapPin, Calendar, CheckSquare, FileText, 
  DollarSign, Clock, Users, Phone, Edit, CheckCircle2, AlertTriangle, 
  ChevronRight, ArrowLeftRight, UserCheck, Plus, History, AlertOctagon
} from 'lucide-react';
import { renderMoney, checkAcademicOverlaps } from '../utils/turmasWorkspaceCalcs';
import { useFinancialPrivacy } from '../../../core/privacy/useFinancialPrivacy';
import { podeRegistrarCancelamento } from '../../Comercial/utils/cancelamentoUtils';

interface DetalheTurma360Props {
  comissao: Comissao | null;
  metrics: Turma360Metrics | null;
  periodosJustificativos?: PeriodoJustificativo[];
  onRegisterContact: (id: string) => void;
  onToggleChecklistItem: (comissaoId: string, checklistId: string, itemId: string) => void;
  onUpdateDocumentStatus: (comissaoId: string, docId: string, newStatus: 'pending' | 'sent' | 'signed') => void;
  onEditComissao: (comissao: Comissao) => void;
  onRegistrarCancelamento?: (comissao: Comissao) => void;
}

export const DetalheTurma360: React.FC<DetalheTurma360Props> = ({
  comissao,
  metrics,
  periodosJustificativos = [],
  onRegisterContact,
  onToggleChecklistItem,
  onUpdateDocumentStatus,
  onEditComissao,
  onRegistrarCancelamento
}) => {
  const { hideFinancialValues } = useFinancialPrivacy();
  const [activeSubTab, setActiveSubTab] = useState<'geral' | 'checklists' | 'documentos' | 'financeiro' | 'historico' | 'cancelamento'>('geral');

  if (!comissao || !metrics) {
    return (
      <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl p-8 text-center space-y-2">
        <p className="text-sm font-bold text-white">Nenhuma turma selecionada para visualização 360°.</p>
        <p className="text-xs text-[#7A7A7A]">Clique em uma turma no Kanban ou no Portfólio para abrir o painel detalhado.</p>
      </div>
    );
  }

  const overlaps = checkAcademicOverlaps(comissao, periodosJustificativos);
  const elegivelCancelamento = podeRegistrarCancelamento(comissao);
  const isCancelada = comissao.phase === 'cancelado';

  return (
    <div className="bg-[#171717] border border-[#C9A227]/40 rounded-2xl p-6 shadow-2xl space-y-6">
      {/* 1. TOP HEADER 360° */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center pb-4 border-b border-[#2A2A2A] gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 bg-[#C9A227]/10 text-[#C9A227] border border-[#C9A227]/30 rounded uppercase">
              Visão 360° da Turma
            </span>
            {isCancelada ? (
              <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 bg-rose-500/20 text-rose-400 border border-rose-500/40 rounded uppercase flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></span>
                🔴 Cancelada
              </span>
            ) : (
              <span className="text-[10px] font-mono px-2 py-0.5 bg-zinc-800 text-zinc-300 rounded uppercase">
                {comissao.phase}
              </span>
            )}
            <span className="text-[10px] font-mono text-[#7A7A7A]">ID: {comissao.id}</span>
          </div>
          <h2 className="text-lg font-black text-white mt-1 font-sans">{comissao.name}</h2>
          <p className="text-xs text-[#7A7A7A] mt-0.5">
            {comissao.university} • {comissao.course} • {comissao.cidade || 'Cidade N/I'} • Formatura {comissao.graduationYear}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Botão Registrar Cancelamento (item 2 e 12) */}
          {elegivelCancelamento && onRegistrarCancelamento && (
            <button
              onClick={() => onRegistrarCancelamento(comissao)}
              className="px-3.5 py-2 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/40 text-rose-400 hover:text-rose-300 font-bold text-xs font-mono rounded-xl uppercase transition-all flex items-center cursor-pointer shadow-sm"
              title="Registrar cancelamento formal desta turma"
            >
              <AlertOctagon className="w-3.5 h-3.5 mr-1.5" /> 🔴 Cancelar
            </button>
          )}

          <button
            onClick={() => onRegisterContact(comissao.id)}
            className="px-3.5 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 font-bold text-xs font-mono rounded-xl uppercase transition-all flex items-center cursor-pointer"
          >
            <UserCheck className="w-3.5 h-3.5 mr-1.5" /> Registrar Contato
          </button>

          <button
            onClick={() => onEditComissao(comissao)}
            className="px-3.5 py-2 bg-[#0B0B0B] hover:bg-[#2A2A2A] border border-[#2A2A2A] text-white font-bold text-xs font-mono rounded-xl uppercase transition-all flex items-center cursor-pointer"
          >
            <Edit className="w-3.5 h-3.5 mr-1.5 text-[#C9A227]" /> Editar
          </button>
        </div>
      </div>

      {/* BANNER DE TURMA CANCELADA (ITEM 6) */}
      {isCancelada && (
        <div className="bg-rose-950/30 border border-rose-500/40 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-start space-x-3">
            <div className="p-2 bg-rose-500/20 text-rose-400 rounded-lg shrink-0 mt-0.5">
              <AlertOctagon className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase text-rose-400 font-mono block">
                🔴 Registro de Cancelamento Formalizado
              </span>
              <p className="text-xs text-zinc-300 mt-0.5">
                Esta turma foi formalmente registrada como cancelada. O histórico comercial original e todas as negociações foram preservados.
              </p>
            </div>
          </div>
          {comissao.cancelamentoInfo && (
            <button
              onClick={() => setActiveSubTab('cancelamento')}
              className="px-3 py-1.5 bg-rose-600/30 hover:bg-rose-600/50 border border-rose-500/50 text-rose-200 text-xs font-mono font-bold rounded-lg whitespace-nowrap transition-all"
            >
              Ver Detalhes do Cancelamento
            </button>
          )}
        </div>
      )}

      {/* OVERLAP WARNING */}
      {overlaps.length > 0 && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3 flex items-center space-x-3 text-amber-400 text-xs">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>
            <strong>Atenção ao Período Letivo:</strong> A janela de negociação desta turma coincide com {overlaps.length} período(s) de provas/férias acadêmicas.
          </span>
        </div>
      )}

      {/* 2. QUICK KPI BAR */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-3">
          <span className="text-[9px] font-mono text-[#7A7A7A] uppercase block">Valor do Projeto</span>
          <span className={`text-base font-black block mt-0.5 ${isCancelada ? 'text-rose-400 line-through' : 'text-white'}`}>
            {renderMoney(metrics.projectValue)}
          </span>
          {isCancelada && (
            <span className="text-[9px] text-rose-400 font-mono block">Cancelado</span>
          )}
        </div>

        <div className="bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-3">
          <span className="text-[9px] font-mono text-[#7A7A7A] uppercase block">Comissão Estimada</span>
          <span className="text-base font-black text-[#C9A227] block mt-0.5">{renderMoney(metrics.estimatedCommission, 2)}</span>
        </div>

        <div className="bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-3">
          <span className="text-[9px] font-mono text-[#7A7A7A] uppercase block">Adesão Atual</span>
          <span className="text-base font-black text-white block mt-0.5">
            {metrics.membershipPercent}% ({metrics.totalStudents}/{metrics.expectedStudents})
          </span>
        </div>

        <div className="bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-3">
          <span className="text-[9px] font-mono text-[#7A7A7A] uppercase block">Inatividade</span>
          <span className={`text-base font-black block mt-0.5 ${metrics.daysInactive >= 15 ? 'text-rose-400' : 'text-emerald-400'}`}>
            {metrics.daysInactive} dias sem contato
          </span>
        </div>
      </div>

      {/* 3. SUB TABS */}
      <div className="flex border-b border-[#2A2A2A] space-x-4 overflow-x-auto nexus-scrollbar-x pb-1">
        {[
          { id: 'geral', label: 'Resumo Geral & Transição' },
          { id: 'checklists', label: `Checklists (${metrics.checklistProgressPercent}%)` },
          { id: 'documentos', label: `Documentos (${metrics.signedDocumentsCount}/${metrics.totalDocumentsCount})` },
          { id: 'financeiro', label: 'Financeiro & Bônus' },
          { id: 'historico', label: 'Histórico & Timeline' },
          ...(isCancelada || comissao.cancelamentoInfo ? [{ id: 'cancelamento', label: '🔴 Histórico de Cancelamento' }] : [])
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveSubTab(tab.id as any)}
            className={`pb-2.5 text-xs font-bold font-mono uppercase tracking-wider transition-colors border-b-2 whitespace-nowrap cursor-pointer ${
              activeSubTab === tab.id
                ? tab.id === 'cancelamento' ? 'border-rose-500 text-rose-400' : 'border-[#C9A227] text-[#C9A227]'
                : 'border-transparent text-[#7A7A7A] hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 4. SUB TAB CONTENT */}
      {activeSubTab === 'geral' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-4 space-y-3">
            <span className="text-[10px] font-mono font-bold text-[#C9A227] uppercase block border-b border-[#2A2A2A] pb-1.5">
              Datas & Contato Comercial
            </span>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#7A7A7A]">Último Contato:</span>
                <span className="text-white font-mono font-bold">{comissao.lastContactDate || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#7A7A7A]">Próximo Contato:</span>
                <span className="text-[#C9A227] font-mono font-bold">{comissao.nextContactDate || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#7A7A7A]">Frequência:</span>
                <span className="text-white font-mono">{comissao.contactFrequencyDays || 7} em 7 dias</span>
              </div>
            </div>
          </div>

          <div className="bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-4 space-y-3">
            <span className="text-[10px] font-mono font-bold text-[#C9A227] uppercase block border-b border-[#2A2A2A] pb-1.5">
              Pós-Assinatura & Passagem de Bastão (Handoff)
            </span>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#7A7A7A]">Resp. Atendimento:</span>
                <span className="text-white font-bold">{comissao.atendimentoResponsavel || 'Não definido'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#7A7A7A]">Resp. Financeiro:</span>
                <span className="text-white font-bold">{comissao.financeiroResponsavel || 'Não definido'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#7A7A7A]">Data Handoff:</span>
                <span className="text-white font-mono">{comissao.handoffDate || 'N/A'}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeSubTab === 'checklists' && (
        <div className="space-y-4">
          {(comissao.checklists || []).map(chk => (
            <div key={chk.id} className="bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-4 space-y-3">
              <span className="text-xs font-bold text-white uppercase block border-b border-[#2A2A2A] pb-2">
                {chk.title}
              </span>
              <div className="space-y-2">
                {(chk.items || []).map(item => (
                  <label
                    key={item.id}
                    className="flex items-center space-x-3 p-2 hover:bg-[#171717] rounded-lg transition-colors cursor-pointer text-xs"
                  >
                    <input
                      type="checkbox"
                      checked={item.done}
                      onChange={() => onToggleChecklistItem(comissao.id, chk.id, item.id)}
                      className="accent-[#C9A227] w-4 h-4"
                    />
                    <span className={item.done ? 'line-through text-[#7A7A7A]' : 'text-white'}>
                      {item.text}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {activeSubTab === 'documentos' && (
        <div className="bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-4 space-y-3">
          <span className="text-xs font-bold text-white uppercase block border-b border-[#2A2A2A] pb-2">
            Documentação & Minutas
          </span>
          <div className="divide-y divide-[#2A2A2A]">
            {(comissao.documents || []).map(doc => (
              <div key={doc.id} className="py-2.5 flex justify-between items-center text-xs">
                <div>
                  <span className="font-bold text-white block">{doc.name}</span>
                  <span className="text-[10px] text-[#7A7A7A]">Vencimento: {doc.dueDate || 'N/A'}</span>
                </div>
                <select
                  value={doc.status}
                  onChange={(e) => onUpdateDocumentStatus(comissao.id, doc.id, e.target.value as any)}
                  className="bg-[#171717] border border-[#2A2A2A] rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-[#C9A227]"
                >
                  <option value="pending">Pendente</option>
                  <option value="sent">Enviado</option>
                  <option value="signed">Assinado</option>
                </select>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeSubTab === 'financeiro' && (
        <div className="bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-4 space-y-3 text-xs">
          <span className="text-xs font-bold text-[#C9A227] uppercase block border-b border-[#2A2A2A] pb-2">
            Regras de Remuneração e Escalonamento de Bônus
          </span>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="text-[#7A7A7A] block">Percentual Base:</span>
              <span className="font-bold font-mono text-white text-sm">{comissao.commissionPercent || 10}%</span>
            </div>
            <div>
              <span className="text-[#7A7A7A] block">Bônus Conquistado:</span>
              <span className="font-bold font-mono text-[#C9A227] text-sm">+{metrics.bonusPercent}%</span>
            </div>
          </div>
        </div>
      )}

      {/* 6. HISTÓRICO DE CANCELAMENTO DEDICADO (ITEM 6) */}
      {activeSubTab === 'cancelamento' && comissao.cancelamentoInfo && (
        <div className="bg-[#191113] border border-rose-500/40 rounded-xl p-5 space-y-4">
          <div className="flex items-center space-x-2 border-b border-rose-500/20 pb-3">
            <AlertOctagon className="w-5 h-5 text-rose-400" />
            <h4 className="text-sm font-bold text-white uppercase font-mono">
              Histórico de Cancelamento Formalizado
            </h4>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            <div className="bg-[#0D0D0D] border border-rose-500/20 rounded-lg p-3">
              <span className="text-[10px] font-mono text-[#7A7A7A] uppercase block">Status Atual</span>
              <span className="text-rose-400 font-bold font-mono text-sm block mt-1">🔴 Cancelado</span>
            </div>
            <div className="bg-[#0D0D0D] border border-rose-500/20 rounded-lg p-3">
              <span className="text-[10px] font-mono text-[#7A7A7A] uppercase block">Data do Cancelamento</span>
              <span className="text-white font-bold font-mono text-sm block mt-1">
                {comissao.cancelamentoInfo.dataCancelamento 
                  ? new Date(comissao.cancelamentoInfo.dataCancelamento + 'T00:00:00').toLocaleDateString('pt-BR') 
                  : 'N/A'}
              </span>
            </div>
            <div className="bg-[#0D0D0D] border border-rose-500/20 rounded-lg p-3">
              <span className="text-[10px] font-mono text-[#7A7A7A] uppercase block">Responsável pelo Registro</span>
              <span className="text-white font-bold text-sm block mt-1">
                {comissao.cancelamentoInfo.responsavelCancelamento || 'Não informado'}
              </span>
            </div>
            <div className="bg-[#0D0D0D] border border-rose-500/20 rounded-lg p-3">
              <span className="text-[10px] font-mono text-[#7A7A7A] uppercase block">Valor do Contrato Cancelado</span>
              <span className="text-rose-400 font-bold font-mono text-sm block mt-1">
                {renderMoney(comissao.cancelamentoInfo.valorContratoCancelado || comissao.projectValue || 0)}
              </span>
            </div>
            <div className="bg-[#0D0D0D] border border-rose-500/20 rounded-lg p-3">
              <span className="text-[10px] font-mono text-[#7A7A7A] uppercase block">Adesão no Cancelamento</span>
              <span className="text-white font-bold font-mono text-sm block mt-1">
                {comissao.cancelamentoInfo.percentualAdesaoCancelamento ?? 0}%
              </span>
            </div>
            <div className="bg-[#0D0D0D] border border-rose-500/20 rounded-lg p-3">
              <span className="text-[10px] font-mono text-[#7A7A7A] uppercase block">Etapa Comercial Anterior</span>
              <span className="text-zinc-300 font-bold font-mono text-sm capitalize block mt-1">
                {comissao.cancelamentoInfo.etapaAnterior || 'Contrato'}
              </span>
            </div>
          </div>

          <div className="bg-[#0D0D0D] border border-rose-500/30 rounded-lg p-4">
            <span className="text-[10px] font-mono uppercase font-bold text-rose-400 block mb-1">
              Motivo do Cancelamento
            </span>
            <p className="text-sm font-bold text-white font-sans">
              {comissao.cancelamentoInfo.motivoCancelamento}
            </p>
          </div>

          {comissao.cancelamentoInfo.observacoes && (
            <div className="bg-[#0D0D0D] border border-zinc-800 rounded-lg p-4">
              <span className="text-[10px] font-mono uppercase font-bold text-zinc-400 block mb-1">
                Observações Registradas
              </span>
              <p className="text-xs text-zinc-300 whitespace-pre-wrap leading-relaxed">
                {comissao.cancelamentoInfo.observacoes}
              </p>
            </div>
          )}
        </div>
      )}

      {activeSubTab === 'historico' && (
        <div className="bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-4 space-y-3 max-h-72 overflow-y-auto nexus-scrollbar">
          <span className="text-xs font-bold text-white uppercase block border-b border-[#2A2A2A] pb-2">
            Linha do Tempo Auditável (Histórico)
          </span>
          <div className="space-y-2">
            {(comissao.commissionHistory || []).map(entry => (
              <div key={entry.id} className="p-2 bg-[#171717] rounded-lg border border-[#2A2A2A]/60 text-xs space-y-0.5">
                <span className="text-[10px] font-mono text-[#C9A227] font-bold block">{entry.date}</span>
                <p className="text-white">{entry.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

