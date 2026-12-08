import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  AlertOctagon, 
  CheckCircle, 
  Calendar, 
  Users, 
  DollarSign, 
  ChevronRight, 
  FileText, 
  Building2, 
  MapPin, 
  Info,
  Clock,
  X
} from 'lucide-react';
import { Comissao, Phase } from '../types/types';
import { podeRegistrarCancelamento } from '../utils/cancelamentoUtils';

interface TabelaTurmasComercialProps {
  comissoes: Comissao[];
  renderMoney: (val: number, decimals?: number) => string;
  hideFinancialValues: boolean;
  onOpenCancelamentoModal: (turma: Comissao) => void;
  onNavigateToTurma?: (turmaId: string) => void;
}

type CommercialPhaseFilter = 'all' | 'prospeccao' | 'negociacao' | 'contrato' | 'arrecadacao' | 'pre_evento' | 'concluido' | 'cancelado';

export const TabelaTurmasComercial: React.FC<TabelaTurmasComercialProps> = ({
  comissoes,
  renderMoney,
  hideFinancialValues,
  onOpenCancelamentoModal,
  onNavigateToTurma
}) => {
  const [phaseFilter, setPhaseFilter] = useState<CommercialPhaseFilter>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [cidadeFilter, setCidadeFilter] = useState<string>('todas');
  const [selectedTurmaInfo, setSelectedTurmaInfo] = useState<Comissao | null>(null);

  // Cidades únicas para o select
  const cidadesDisponiveis = useMemo(() => {
    const setCidades = new Set<string>();
    comissoes.forEach(c => {
      const city = c.cidade || (c.university && c.university.split(' - ')[1]) || '';
      if (city.trim()) setCidades.add(city.trim());
    });
    return Array.from(setCidades).sort();
  }, [comissoes]);

  // Contagem por etapa para os badges dos filtros
  const contagemPorEtapa = useMemo(() => {
    const counts: Record<CommercialPhaseFilter, number> = {
      all: comissoes.length,
      prospeccao: 0,
      negociacao: 0,
      contrato: 0,
      arrecadacao: 0,
      pre_evento: 0,
      concluido: 0,
      cancelado: 0
    };

    comissoes.forEach(c => {
      const p = c.phase as CommercialPhaseFilter;
      if (counts[p] !== undefined) {
        counts[p]++;
      }
    });

    return counts;
  }, [comissoes]);

  // Lista filtrada
  const comissoesFiltradas = useMemo(() => {
    return comissoes.filter(c => {
      // Filtro de fase
      if (phaseFilter !== 'all') {
        if (c.phase !== phaseFilter) return false;
      }

      // Filtro de cidade
      if (cidadeFilter !== 'todas') {
        const city = (c.cidade || (c.university && c.university.split(' - ')[1]) || '').trim().toLowerCase();
        if (city !== cidadeFilter.toLowerCase()) return false;
      }

      // Busca de texto
      if (searchTerm.trim()) {
        const term = searchTerm.trim().toLowerCase();
        const nome = (c.name || '').toLowerCase();
        const uni = (c.university || '').toLowerCase();
        const curso = (c.course || '').toLowerCase();
        const resp = (c.responsavel || c.andamentoResponsible || '').toLowerCase();
        const motivoCanc = (c.cancelamentoInfo?.motivoCancelamento || '').toLowerCase();
        if (!nome.includes(term) && !uni.includes(term) && !curso.includes(term) && !resp.includes(term) && !motivoCanc.includes(term)) {
          return false;
        }
      }

      return true;
    });
  }, [comissoes, phaseFilter, cidadeFilter, searchTerm]);

  // Badge da etapa
  const renderPhaseBadge = (c: Comissao) => {
    switch (c.phase) {
      case 'cancelado':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-rose-500/15 text-rose-400 border border-rose-500/30">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></span>
            🔴 Cancelado
          </span>
        );
      case 'contrato':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            <CheckCircle className="w-3 h-3" />
            Assinado
          </span>
        );
      case 'arrecadacao':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-blue-500/15 text-blue-400 border border-blue-500/30">
            Arrecadação
          </span>
        );
      case 'pre_evento':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-purple-500/15 text-purple-400 border border-purple-500/30">
            Pré-evento
          </span>
        );
      case 'concluido':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-teal-500/15 text-teal-400 border border-teal-500/30">
            Concluído
          </span>
        );
      case 'negociacao':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">
            Negociação
          </span>
        );
      case 'prospeccao':
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-zinc-700/40 text-zinc-300 border border-zinc-600">
            Prospecção
          </span>
        );
    }
  };

  return (
    <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl p-5 shadow-lg space-y-4">
      {/* Top Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-[#262626]">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono uppercase font-bold text-[#C9A227] tracking-wider">
              Controle de Turmas & Contratos
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 bg-[#262626] text-zinc-300 rounded-full">
              {comissoesFiltradas.length} de {comissoes.length} turmas
            </span>
          </div>
          <h3 className="text-lg font-bold text-white font-sans mt-0.5">
            Gestão Comercial de Contratos & Status
          </h3>
        </div>

        {/* Barra de Pesquisa e Filtro de Cidade */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[220px]">
            <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar turma, curso, IES..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#0D0D0D] border border-zinc-700 focus:border-[#C9A227] rounded-xl pl-9 pr-3 py-2 text-xs text-white outline-none transition-all placeholder:text-zinc-500"
            />
            {searchTerm && (
              <button 
                onClick={() => setSearchTerm('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 bg-[#0D0D0D] border border-zinc-700 rounded-xl px-3 py-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#C9A227]" />
            <select
              value={cidadeFilter}
              onChange={(e) => setCidadeFilter(e.target.value)}
              className="bg-transparent text-xs text-zinc-300 outline-none cursor-pointer"
            >
              <option value="todas" className="bg-[#1A1A1A]">Todas as Cidades</option>
              {cidadesDisponiveis.map(cidade => (
                <option key={cidade} value={cidade} className="bg-[#1A1A1A]">{cidade}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 7. FILTROS DE ETAPAS (Todas, Prospecção, Negociação, Assinado, Arrecadação, Pré-evento, Concluído, 🔴 Cancelado) */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 nexus-scrollbar-x">
        {[
          { id: 'all', label: 'Todas as Turmas', count: contagemPorEtapa.all },
          { id: 'prospeccao', label: 'Prospecção', count: contagemPorEtapa.prospeccao },
          { id: 'negociacao', label: 'Negociação', count: contagemPorEtapa.negociacao },
          { id: 'contrato', label: 'Assinado', count: contagemPorEtapa.contrato },
          { id: 'arrecadacao', label: 'Arrecadação', count: contagemPorEtapa.arrecadacao },
          { id: 'pre_evento', label: 'Pré-evento', count: contagemPorEtapa.pre_evento },
          { id: 'concluido', label: 'Concluído', count: contagemPorEtapa.concluido },
          { id: 'cancelado', label: '🔴 Cancelado', count: contagemPorEtapa.cancelado, highlight: 'rose' }
        ].map((item) => {
          const isSelected = phaseFilter === item.id;
          const isCancelado = item.id === 'cancelado';

          return (
            <button
              key={item.id}
              onClick={() => setPhaseFilter(item.id as CommercialPhaseFilter)}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold whitespace-nowrap transition-all flex items-center gap-1.5 border ${
                isSelected
                  ? isCancelado
                    ? 'bg-rose-600 text-white border-rose-500 shadow-md shadow-rose-900/30'
                    : 'bg-[#C9A227] text-black border-[#C9A227] shadow-md shadow-[#C9A227]/20'
                  : isCancelado
                    ? 'bg-[#1F1215] text-rose-400 border-rose-500/30 hover:border-rose-500/60'
                    : 'bg-[#0D0D0D] text-zinc-400 border-zinc-800 hover:border-zinc-700 hover:text-white'
              }`}
            >
              <span>{item.label}</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                isSelected 
                  ? isCancelado ? 'bg-rose-800 text-white' : 'bg-black/40 text-black' 
                  : isCancelado ? 'bg-rose-500/20 text-rose-300' : 'bg-zinc-800 text-zinc-400'
              }`}>
                {item.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tabela de Turmas */}
      {comissoesFiltradas.length === 0 ? (
        <div className="text-center py-10 bg-[#0D0D0D] border border-zinc-800 rounded-xl">
          <Info className="w-8 h-8 text-zinc-500 mx-auto mb-2" />
          <p className="text-sm font-bold text-zinc-300">Nenhuma turma encontrada</p>
          <p className="text-xs text-zinc-500 font-mono mt-0.5">
            Tente ajustar os filtros ou a busca por texto.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto overflow-y-auto max-h-[560px] nexus-scrollbar border border-[#262626] rounded-xl">
          <table className="w-full min-w-[820px] text-left text-xs">
            <thead className="bg-[#121212] text-zinc-400 font-mono uppercase text-[10px] border-b border-[#262626]">
              <tr>
                <th className="px-4 py-3">Turma & Curso</th>
                <th className="px-3 py-3">Instituição & Cidade</th>
                <th className="px-3 py-3">Situação / Etapa</th>
                <th className="px-3 py-3">Valor do Contrato</th>
                <th className="px-3 py-3">Adesão / Alunos</th>
                <th className="px-3 py-3">Data Contrato</th>
                <th className="px-4 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#262626]">
              {comissoesFiltradas.map((c) => {
                const isCancelada = c.phase === 'cancelado';
                const elegivelCancelamento = podeRegistrarCancelamento(c);
                const valorExibido = isCancelada && c.cancelamentoInfo?.valorContratoCancelado 
                  ? c.cancelamentoInfo.valorContratoCancelado 
                  : (c.projectValue || 0);

                return (
                  <tr 
                    key={c.id} 
                    className={`hover:bg-[#1E1E1E] transition-colors ${
                      isCancelada ? 'bg-rose-950/10' : ''
                    }`}
                  >
                    {/* Turma & Curso */}
                    <td className="px-4 py-3">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <strong className="text-white text-sm block font-sans">{c.name}</strong>
                          {isCancelada && (
                            <span className="text-[9px] font-mono px-1.5 py-0.2 bg-rose-500/20 text-rose-400 rounded border border-rose-500/40">
                              CANCELADA
                            </span>
                          )}
                        </div>
                        <span className="text-zinc-400 text-xs">{c.course}</span>
                      </div>
                    </td>

                    {/* Instituição & Cidade */}
                    <td className="px-3 py-3">
                      <div className="text-zinc-300">
                        <span className="block truncate max-w-[180px]">{c.university}</span>
                        <span className="text-zinc-500 text-[10px] font-mono flex items-center gap-1">
                          <MapPin className="w-2.5 h-2.5" />
                          {c.cidade || 'São Paulo'} • {c.year}/{c.period}
                        </span>
                      </div>
                    </td>

                    {/* Situação / Etapa */}
                    <td className="px-3 py-3 whitespace-nowrap">
                      {renderPhaseBadge(c)}
                    </td>

                    {/* Valor do Contrato */}
                    <td className="px-3 py-3 whitespace-nowrap font-mono">
                      <span className={`font-bold ${isCancelada ? 'text-rose-400 line-through decoration-rose-500/50' : 'text-white'}`}>
                        {renderMoney(valorExibido)}
                      </span>
                      {isCancelada && (
                        <span className="text-[9.5px] text-rose-400/80 block font-mono">
                          Valor cancelado
                        </span>
                      )}
                    </td>

                    {/* Adesão / Alunos */}
                    <td className="px-3 py-3 whitespace-nowrap font-mono text-zinc-300">
                      <div>
                        <span className="text-white font-bold">{c.studentCount}</span>
                        <span className="text-zinc-500 text-[10px]"> / {c.totalStudentsExpected || c.studentCount} alunos</span>
                      </div>
                      <span className="text-[10px] text-zinc-400 font-mono block">
                        Adesão: {c.currentMembershipPercent || 0}%
                      </span>
                    </td>

                    {/* Data Contrato */}
                    <td className="px-3 py-3 whitespace-nowrap text-zinc-400 font-mono text-[11px]">
                      {c.signatureDate ? (
                        <span>{new Date(c.signatureDate).toLocaleDateString('pt-BR')}</span>
                      ) : (
                        <span className="text-zinc-600">-</span>
                      )}
                    </td>

                    {/* Ações */}
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2">
                        {/* Se Cancelada: Botão para ver detalhes do cancelamento */}
                        {isCancelada && c.cancelamentoInfo && (
                          <button
                            onClick={() => setSelectedTurmaInfo(c)}
                            className="px-2.5 py-1.5 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 text-xs font-mono font-bold rounded-lg border border-rose-500/40 transition-all flex items-center gap-1"
                            title="Ver detalhes e motivo do cancelamento"
                          >
                            <Info className="w-3.5 h-3.5" />
                            <span>Info Cancelamento</span>
                          </button>
                        )}

                        {/* Botão Registrar Cancelamento (para turmas elegíveis e não canceladas) */}
                        {elegivelCancelamento && (
                          <button
                            onClick={() => onOpenCancelamentoModal(c)}
                            className="px-2.5 py-1.5 bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white text-xs font-mono font-bold rounded-lg border border-rose-500/40 transition-all flex items-center gap-1 shadow-sm"
                            title="Registrar cancelamento desta turma"
                          >
                            <AlertOctagon className="w-3.5 h-3.5" />
                            <span>Registrar cancelamento</span>
                          </button>
                        )}

                        {/* Botão Ver Turma 360 */}
                        {onNavigateToTurma && (
                          <button
                            onClick={() => onNavigateToTurma(c.id)}
                            className="p-1.5 bg-[#262626] hover:bg-[#333] text-zinc-300 hover:text-white rounded-lg transition-all"
                            title="Abrir Visão 360° da Turma"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* MODAL DE VISUALIZAÇÃO DO CANCELAMENTO (ITEM 6) */}
      {selectedTurmaInfo && selectedTurmaInfo.cancelamentoInfo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-[#141414] border border-rose-500/40 rounded-2xl shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-rose-950 via-[#1A1114] to-[#141414] border-b border-rose-500/30 p-5 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-rose-500/20 text-rose-400 rounded-xl border border-rose-500/30">
                  <AlertOctagon className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase font-bold text-rose-400">
                    Histórico de Cancelamento
                  </span>
                  <h3 className="text-base font-bold text-white font-sans">
                    {selectedTurmaInfo.name}
                  </h3>
                </div>
              </div>
              <button
                onClick={() => setSelectedTurmaInfo(null)}
                className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Informações detalhadas do cancelamento */}
            <div className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3 bg-[#0D0D0D] border border-zinc-800 p-3 rounded-xl font-mono">
                <div>
                  <span className="text-[10px] text-zinc-500 uppercase block">Status Atual</span>
                  <span className="text-rose-400 font-bold flex items-center gap-1 mt-0.5">
                    🔴 Cancelado
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-zinc-500 uppercase block">Data do Cancelamento</span>
                  <span className="text-white font-bold mt-0.5 block">
                    {selectedTurmaInfo.cancelamentoInfo.dataCancelamento 
                      ? new Date(selectedTurmaInfo.cancelamentoInfo.dataCancelamento + 'T00:00:00').toLocaleDateString('pt-BR')
                      : '-'}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-zinc-500 uppercase block">Responsável</span>
                  <span className="text-zinc-200 font-bold mt-0.5 block">
                    {selectedTurmaInfo.cancelamentoInfo.responsavelCancelamento || 'Não informado'}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-zinc-500 uppercase block">Etapa Anterior</span>
                  <span className="text-zinc-300 font-bold capitalize mt-0.5 block">
                    {selectedTurmaInfo.cancelamentoInfo.etapaAnterior || 'Contrato'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 bg-[#0D0D0D] border border-zinc-800 p-3 rounded-xl font-mono">
                <div>
                  <span className="text-[10px] text-zinc-500 uppercase block">Valor do Contrato Cancelado</span>
                  <span className="text-rose-400 font-bold text-sm mt-0.5 block">
                    {renderMoney(selectedTurmaInfo.cancelamentoInfo.valorContratoCancelado || selectedTurmaInfo.projectValue || 0)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-zinc-500 uppercase block">Adesão no Cancelamento</span>
                  <span className="text-white font-bold text-sm mt-0.5 block">
                    {selectedTurmaInfo.cancelamentoInfo.percentualAdesaoCancelamento ?? 0}%
                  </span>
                </div>
              </div>

              {/* Motivo */}
              <div className="bg-[#1C1215] border border-rose-500/30 p-3.5 rounded-xl">
                <span className="text-[10px] font-mono uppercase font-bold text-rose-400 block mb-1">
                  Motivo do Cancelamento
                </span>
                <p className="text-sm font-bold text-white font-sans">
                  {selectedTurmaInfo.cancelamentoInfo.motivoCancelamento}
                </p>
              </div>

              {/* Observações */}
              {selectedTurmaInfo.cancelamentoInfo.observacoes && (
                <div className="bg-[#0D0D0D] border border-zinc-800 p-3.5 rounded-xl">
                  <span className="text-[10px] font-mono uppercase font-bold text-zinc-400 block mb-1">
                    Observações Registradas
                  </span>
                  <p className="text-xs text-zinc-300 leading-relaxed whitespace-pre-wrap">
                    {selectedTurmaInfo.cancelamentoInfo.observacoes}
                  </p>
                </div>
              )}

              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => setSelectedTurmaInfo(null)}
                  className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl font-mono text-xs font-bold"
                >
                  Fechar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
