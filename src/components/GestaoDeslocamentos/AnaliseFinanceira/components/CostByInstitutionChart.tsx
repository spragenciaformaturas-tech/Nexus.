import React from 'react';
import { School, Building, AlertCircle } from 'lucide-react';
import { RelatorioFinanceiroAgregado, MetricaAgregadaGrupo } from '../types';
import { formatCurrency } from '../utils/financialFormatters';

interface CostByInstitutionChartProps {
  relatorio: RelatorioFinanceiroAgregado;
}

export const CostByInstitutionChart: React.FC<CostByInstitutionChartProps> = ({ relatorio }) => {
  const { porInstituicao } = relatorio;

  // Converter e ordenar pelo maior gasto/investimento operacional
  const instOrdenadas = (Object.entries(porInstituicao) as [string, MetricaAgregadaGrupo][])
    .map(([instituicao, stats]) => ({
      instituicao,
      ...stats
    }))
    .sort((a, b) => b.totalGasto - a.totalGasto);

  if (instOrdenadas.length === 0) {
    return (
      <div className="bg-[#121212] border border-[#222222] rounded-xl p-5 text-center text-[#A0A0A0] text-xs">
        Nenhuma faculdade ou instituição registrada no período.
      </div>
    );
  }

  const maxGasto = Math.max(1, ...instOrdenadas.map((i) => i.totalGasto));

  return (
    <div className="bg-[#121212] border border-[#222222] rounded-xl p-5 shadow-lg space-y-4">
      <div className="flex items-center justify-between border-b border-[#222222] pb-3">
        <div className="flex items-center space-x-2">
          <div className="p-2 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
            <School className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Ranking por Faculdade / Instituição</h3>
            <p className="text-[11px] text-[#A0A0A0]">
              Gasto, recebido, saldo e total de atendimentos por instituição
            </p>
          </div>
        </div>
        <span className="text-[10px] font-mono text-[#A0A0A0] bg-[#181818] px-2.5 py-1 rounded-lg border border-[#222222]">
          {instOrdenadas.length} instituições
        </span>
      </div>

      <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1 custom-scrollbar">
        {instOrdenadas.map((item, idx) => {
          const isPrejuizo = item.saldo < -0.01;
          const isLucro = item.saldo > 0.01;
          const barWidth = Math.max(5, Math.min(100, (item.totalGasto / maxGasto) * 100));

          return (
            <div
              key={item.instituicao}
              className="bg-[#181818] border border-[#222222] rounded-lg p-3 space-y-2 hover:border-[#333333] transition"
            >
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center space-x-2">
                  <span className="w-5 h-5 rounded-full bg-[#222222] text-[#A0A0A0] text-[10px] font-mono flex items-center justify-center font-bold">
                    #{idx + 1}
                  </span>
                  <span className="font-bold text-white truncate max-w-[180px] sm:max-w-[240px]">
                    {item.instituicao}
                  </span>
                  <span className="text-[10px] text-[#888888] font-mono">
                    ({item.totalViagens} {item.totalViagens === 1 ? 'atendimento' : 'atendimentos'})
                  </span>
                </div>

                <div className="flex items-center space-x-2 font-mono text-xs">
                  <span className="text-[#A0A0A0]">Gasto: {formatCurrency(item.totalGasto)}</span>
                  <span className="text-[#888888]">|</span>
                  <span className="text-sky-400">Rec: {formatCurrency(item.totalReembolsado)}</span>
                  <span className="text-[#888888]">|</span>
                  <span
                    className={`font-bold px-2 py-0.5 rounded text-[11px] ${
                      isPrejuizo
                        ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        : isLucro
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                    }`}
                  >
                    Saldo: {item.saldo > 0 ? `+${formatCurrency(item.saldo)}` : formatCurrency(item.saldo)}
                  </span>
                </div>
              </div>

              {/* Bar visualization */}
              <div className="w-full bg-[#121212] h-1.5 rounded-full overflow-hidden">
                <div
                  style={{ width: `${barWidth}%` }}
                  className="h-full rounded-full bg-indigo-500"
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
