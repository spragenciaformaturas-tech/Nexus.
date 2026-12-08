import React from 'react';
import { 
  Receipt, Plus, ChevronRight, DollarSign, 
  Calendar, MapPin, Eye, CheckCircle2, Clock, AlertCircle, Sparkles, Check
} from 'lucide-react';
import { DespesaAvulsa } from '../types';
import { 
  CATEGORIAS_DESPESA_AVULSA, 
  getCategoriaDespesaInfo, 
  getStatusReembolsoBadge,
  calcularValoresDespesa
} from './despesaAvulsaUtils';

interface CardDespesasAvulsasVisaoGeralProps {
  despesasAvulsas: DespesaAvulsa[];
  metricas: {
    count: number;
    totalValor: number;
    totalPagoUsuario: number;
    totalPagoEmpresa: number;
    totalAReembolsar?: number;
    totalPendente?: number;
    totalReembolsado?: number;
    totalRecebido?: number;
    totalPendentesCount?: number;
    totalParciaisCount?: number;
    totalRecebidasCount?: number;
    totalPorCategoria: Record<string, { total: number; count: number }>;
  };
  onNovaDespesa: () => void;
  onVerHistorico: () => void;
  onOpenDetalhes: (d: DespesaAvulsa) => void;
  onRegistrarRecebimento?: (d: DespesaAvulsa) => void;
}

export const CardDespesasAvulsasVisaoGeral: React.FC<CardDespesasAvulsasVisaoGeralProps> = ({
  despesasAvulsas = [],
  metricas = {
    count: 0,
    totalValor: 0,
    totalPagoUsuario: 0,
    totalPagoEmpresa: 0,
    totalPendente: 0,
    totalRecebido: 0,
    totalPorCategoria: {}
  },
  onNovaDespesa,
  onVerHistorico,
  onOpenDetalhes,
  onRegistrarRecebimento
}) => {
  const formatMoney = (val: number) => `R$ ${(val || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const ultimasDespesas = (despesasAvulsas || []).slice(0, 4);

  const totalCadastrado = metricas.totalValor || 0;
  const pagoUsuario = metricas.totalPagoUsuario || 0;
  const recebido = (metricas as any).totalRecebido ?? (metricas as any).totalReembolsado ?? 0;
  const aReceber = (metricas as any).totalPendente ?? (metricas as any).totalAReembolsar ?? 0;

  // Porcentagem de recuperação do reembolso
  const percRecebido = pagoUsuario > 0 ? Math.min(100, Math.round((recebido / pagoUsuario) * 100)) : 0;

  return (
    <div className="bg-[#121212] border border-[#222222] rounded-xl p-5 shadow-lg space-y-5">
      
      {/* Header com Ações */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#222222] pb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-400">
            <Receipt className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-white">Despesas Profissionais Avulsas</h3>
              <span className="text-[10px] bg-amber-500/10 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full font-mono">
                {metricas.count} {metricas.count === 1 ? 'lançamento' : 'lançamentos'}
              </span>
            </div>
            <p className="text-xs text-[#888]">
              Alimentação, reuniões, estacionamentos e gastos independentes de KM/veículo
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={onNovaDespesa}
            className="flex items-center space-x-1.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-bold text-xs px-3.5 py-2 rounded-lg transition shadow cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ Lançar Despesa Avulsa</span>
          </button>

          {despesasAvulsas.length > 0 && (
            <button
              onClick={onVerHistorico}
              className="text-xs text-[#888] hover:text-white flex items-center gap-1 px-2.5 py-2 rounded-lg hover:bg-[#1E1E1E] transition cursor-pointer"
            >
              <span>Ver todas</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* 1. RESUMO DAS DESPESAS (4 Indicadores Estratégicos) */}
      <div className="space-y-2">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          
          {/* Card 1: Total Cadastrado */}
          <div className="bg-[#181818] border border-[#262626] rounded-xl p-3.5 relative overflow-hidden">
            <div className="flex items-center justify-between text-[#888] mb-1">
              <span className="text-[10px] font-mono uppercase tracking-wider">Total Cadastrado</span>
              <Receipt className="w-3.5 h-3.5 text-zinc-400" />
            </div>
            <div className="text-lg font-bold font-mono text-white">
              {formatMoney(totalCadastrado)}
            </div>
            <div className="text-[10px] text-[#777] mt-0.5">
              Soma de todas as despesas avulsas
            </div>
          </div>

          {/* Card 2: Pago pelo Usuário */}
          <div className="bg-[#181818] border border-[#262626] rounded-xl p-3.5 relative overflow-hidden">
            <div className="flex items-center justify-between text-[#888] mb-1">
              <span className="text-[10px] font-mono uppercase tracking-wider">Pago pelo Usuário</span>
              <span className="text-xs">👤</span>
            </div>
            <div className="text-lg font-bold font-mono text-amber-300">
              {formatMoney(pagoUsuario)}
            </div>
            <div className="text-[10px] text-[#777] mt-0.5">
              Desembolso do próprio bolso
            </div>
          </div>

          {/* Card 3: Recebido / Reembolsado */}
          <div className="bg-[#181818] border border-emerald-500/20 bg-emerald-950/5 rounded-xl p-3.5 relative overflow-hidden">
            <div className="flex items-center justify-between text-emerald-400 mb-1">
              <span className="text-[10px] font-mono uppercase tracking-wider">Total Recebido</span>
              <CheckCircle2 className="w-3.5 h-3.5" />
            </div>
            <div className="text-lg font-bold font-mono text-emerald-400">
              {formatMoney(recebido)}
            </div>
            <div className="text-[10px] text-emerald-500/80 mt-0.5">
              {percRecebido}% do valor desembolsado
            </div>
          </div>

          {/* Card 4: Pendente de Recebimento (A Receber) */}
          <div className="bg-[#181818] border border-orange-500/20 bg-orange-950/5 rounded-xl p-3.5 relative overflow-hidden">
            <div className="flex items-center justify-between text-orange-400 mb-1">
              <span className="text-[10px] font-mono uppercase tracking-wider">A Receber (Pendente)</span>
              <Clock className="w-3.5 h-3.5" />
            </div>
            <div className="text-lg font-bold font-mono text-orange-400">
              {formatMoney(aReceber)}
            </div>
            <div className="text-[10px] text-orange-500/80 mt-0.5">
              Aguardando liquidação/reembolso
            </div>
          </div>

        </div>

        {/* Barra de Progresso de Reembolso */}
        {pagoUsuario > 0 && (
          <div className="bg-[#161616] border border-[#222] rounded-lg p-2.5 flex items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-[#A0A0A0]">Status Geral de Recuperação:</span>
              <span className="font-mono font-bold text-white">{percRecebido}%</span>
            </div>
            <div className="flex-1 max-w-md bg-[#222] h-2 rounded-full overflow-hidden">
              <div 
                className={`h-full transition-all duration-500 rounded-full ${
                  percRecebido === 100 
                    ? 'bg-emerald-500' 
                    : percRecebido > 0 
                      ? 'bg-gradient-to-r from-yellow-500 to-emerald-500' 
                      : 'bg-orange-500'
                }`}
                style={{ width: `${percRecebido}%` }}
              />
            </div>
            <div className="text-[11px] font-mono text-[#888]">
              {formatMoney(recebido)} de {formatMoney(pagoUsuario)}
            </div>
          </div>
        )}
      </div>

      {/* Breakdown por Categoria */}
      {Object.keys(metricas.totalPorCategoria).length > 0 && (
        <div className="space-y-2">
          <span className="text-[11px] font-mono text-[#888] uppercase tracking-wider block">
            Distribuição por Categoria de Gasto
          </span>
          <div className="flex flex-wrap gap-2">
            {CATEGORIAS_DESPESA_AVULSA.map(cat => {
              const info = metricas.totalPorCategoria[cat.id];
              if (!info || info.total <= 0) return null;
              return (
                <div 
                  key={cat.id} 
                  className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg border text-xs ${cat.bgBadge} ${cat.borderBadge}`}
                >
                  <span className="font-medium">{cat.label}:</span>
                  <span className="font-mono font-bold">{formatMoney(info.total)}</span>
                  <span className="text-[10px] opacity-75">({info.count})</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tabela Rápida dos Últimos Lançamentos */}
      {despesasAvulsas.length === 0 ? (
        <div className="text-center py-6 border border-dashed border-[#222222] rounded-xl bg-[#141414]">
          <Receipt className="w-6 h-6 text-[#555] mx-auto mb-1.5" />
          <p className="text-xs text-[#888]">Nenhuma despesa avulsa registrada até o momento.</p>
          <button
            onClick={onNovaDespesa}
            className="mt-2.5 text-xs text-amber-400 hover:text-amber-300 underline font-medium cursor-pointer"
          >
            Lançar primeira despesa avulsa (sem KM)
          </button>
        </div>
      ) : (
        <div className="divide-y divide-[#1F1F1F] bg-[#141414] rounded-xl border border-[#222222] overflow-hidden">
          {ultimasDespesas.map(d => {
            const catInfo = getCategoriaDespesaInfo(d.categoria);
            const calc = calcularValoresDespesa(d);
            const statusBadge = getStatusReembolsoBadge(
              calc.statusCalculado, 
              calc.reembolsavel, 
              calc.pagoPor, 
              calc.valorRecebido, 
              calc.valorTotal
            );

            return (
              <div 
                key={d.id} 
                className="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#1C1C1C] transition cursor-pointer"
                onClick={() => onOpenDetalhes(d)}
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold border ${catInfo.bgBadge} ${catInfo.borderBadge}`}>
                    🍽️
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-white">{d.descricao}</span>
                      <span className={`text-[10px] px-2 py-0.2 rounded border ${catInfo.bgBadge} ${catInfo.borderBadge}`}>
                        {catInfo.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-[#777] mt-0.5 flex-wrap">
                      <span className="font-mono">{d.data}</span>
                      <span>•</span>
                      <span>{d.cidade || 'Local não especificado'}</span>
                      <span>•</span>
                      <span className="text-zinc-400">
                        {d.pagoPor === 'usuario' ? '👤 Meu Bolso' : '🏢 Empresa'}
                      </span>
                      {d.dataRecebimento && (
                        <>
                          <span>•</span>
                          <span className="text-emerald-400/80 font-mono">
                            Recebido em: {d.dataRecebimento}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end space-x-3">
                  <div className="text-right">
                    <div className="flex items-center gap-1.5 justify-end">
                      <span className="text-xs font-bold font-mono text-white">
                        {formatMoney(calc.valorTotal)}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-1.5 justify-end mt-0.5">
                      <span className={`text-[10px] px-2 py-0.2 rounded-full font-medium inline-flex items-center gap-1 ${statusBadge.bgClass}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${statusBadge.dotClass}`} />
                        {statusBadge.label}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-1">
                    {onRegistrarRecebimento && calc.reembolsavel && calc.pagoPor === 'usuario' && calc.statusCalculado !== 'recebido' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onRegistrarRecebimento(d);
                        }}
                        className="px-2.5 py-1 text-[11px] bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 rounded-lg font-medium transition cursor-pointer flex items-center gap-1"
                        title="Registrar recebimento/reembolso"
                      >
                        <DollarSign className="w-3 h-3" />
                        <span>Receber</span>
                      </button>
                    )}

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenDetalhes(d);
                      }}
                      className="p-1.5 text-[#888] hover:text-white rounded hover:bg-[#2A2A2A] transition"
                      title="Ver detalhes"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};
