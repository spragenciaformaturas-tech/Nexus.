import React from 'react';
import { Scale, TrendingUp, TrendingDown, Minus, ArrowRight } from 'lucide-react';
import { AnaliseFinanceiraDeslocamento } from '../types';
import { formatCurrency, formatPercent } from '../utils/financialFormatters';

interface EconomiaPrejuizoPanelProps {
  analise: AnaliseFinanceiraDeslocamento;
}

export const EconomiaPrejuizoPanel: React.FC<EconomiaPrejuizoPanelProps> = ({ analise }) => {
  const { custoReal, reembolsoEmpresa, saldoFinanceiro, resultado } = analise;

  const linhas = [
    {
      categoria: 'Combustível',
      gastei: custoReal.custoCombustivelReal,
      recebi: reembolsoEmpresa.reembolsoKm,
      diferenca: reembolsoEmpresa.reembolsoKm - custoReal.custoCombustivelReal
    },
    {
      categoria: 'Café da Manhã',
      gastei: custoReal.custoAlimentacaoReal.cafe,
      recebi: reembolsoEmpresa.reembolsoAlimentacao.cafe,
      diferenca:
        reembolsoEmpresa.reembolsoAlimentacao.cafe - custoReal.custoAlimentacaoReal.cafe
    },
    {
      categoria: 'Almoço',
      gastei: custoReal.custoAlimentacaoReal.almoco,
      recebi: reembolsoEmpresa.reembolsoAlimentacao.almoco,
      diferenca:
        reembolsoEmpresa.reembolsoAlimentacao.almoco - custoReal.custoAlimentacaoReal.almoco
    },
    {
      categoria: 'Jantar',
      gastei: custoReal.custoAlimentacaoReal.jantar,
      recebi: reembolsoEmpresa.reembolsoAlimentacao.jantar,
      diferenca:
        reembolsoEmpresa.reembolsoAlimentacao.jantar - custoReal.custoAlimentacaoReal.jantar
    },
    {
      categoria: 'Hospedagem / Hotel',
      gastei: custoReal.custoHotelReal,
      recebi: reembolsoEmpresa.reembolsoHotel,
      diferenca: reembolsoEmpresa.reembolsoHotel - custoReal.custoHotelReal
    },
    {
      categoria: 'Pedágios',
      gastei: custoReal.custoPedagioReal,
      recebi: reembolsoEmpresa.reembolsoPedagio,
      diferenca: reembolsoEmpresa.reembolsoPedagio - custoReal.custoPedagioReal
    },
    {
      categoria: 'Despesas Extras',
      gastei: custoReal.custoDespesasExtrasReal,
      recebi: reembolsoEmpresa.reembolsoDespesasExtras,
      diferenca:
        reembolsoEmpresa.reembolsoDespesasExtras - custoReal.custoDespesasExtrasReal
    }
  ];

  const totalGastei = custoReal.custoTotalReal;
  const totalRecebi = reembolsoEmpresa.reembolsoTotal;

  const isLucro = resultado === 'lucro';
  const isPrejuizo = resultado === 'prejuizo';

  return (
    <div className="bg-[#121212] border border-[#2A2A2A] rounded-xl p-5 shadow-lg space-y-4">
      <div className="flex items-center justify-between border-b border-[#222222] pb-3">
        <div className="flex items-center space-x-2">
          <Scale className="w-5 h-5 text-[#C9A227]" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
            Quadro Comparativo: Economia x Prejuízo por Categoria
          </h3>
        </div>
        <span className="text-[10px] font-mono text-[#A0A0A0] bg-[#181818] px-2 py-0.5 rounded border border-[#333]">
          Balanço Efetivo
        </span>
      </div>

      <div className="overflow-x-auto rounded-lg border border-[#222222]">
        <table className="w-full text-left text-xs font-mono">
          <thead className="bg-[#181818] text-[#A0A0A0] uppercase text-[10px] border-b border-[#222222]">
            <tr>
              <th className="py-2.5 px-4">Categoria da Despesa</th>
              <th className="py-2.5 px-4 text-right">Gastei (Custo Real)</th>
              <th className="py-2.5 px-4 text-right">Recebi (Empresa)</th>
              <th className="py-2.5 px-4 text-right">Diferença / Saldo</th>
              <th className="py-2.5 px-4 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1F1F1F] bg-[#121212]">
            {linhas.map((row) => {
              const rowLucro = row.diferenca > 0.01;
              const rowPrejuizo = row.diferenca < -0.01;

              return (
                <tr key={row.categoria} className="hover:bg-[#181818]/60 transition-colors">
                  <td className="py-2.5 px-4 font-bold text-white">{row.categoria}</td>
                  <td className="py-2.5 px-4 text-right text-white">
                    {formatCurrency(row.gastei)}
                  </td>
                  <td className="py-2.5 px-4 text-right text-sky-400">
                    {formatCurrency(row.recebi)}
                  </td>
                  <td
                    className={`py-2.5 px-4 text-right font-bold ${
                      rowLucro
                        ? 'text-emerald-400'
                        : rowPrejuizo
                        ? 'text-rose-400'
                        : 'text-blue-400'
                    }`}
                  >
                    {row.diferenca > 0 ? `+${formatCurrency(row.diferenca)}` : formatCurrency(row.diferenca)}
                  </td>
                  <td className="py-2.5 px-4 text-center">
                    {rowLucro && (
                      <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                        Lucro +
                      </span>
                    )}
                    {rowPrejuizo && (
                      <span className="text-[10px] font-bold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">
                        Prejuízo -
                      </span>
                    )}
                    {!rowLucro && !rowPrejuizo && (
                      <span className="text-[10px] font-bold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
                        Empate =
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot className="bg-[#181818] font-bold text-xs border-t-2 border-[#333]">
            <tr>
              <td className="py-3 px-4 text-white uppercase font-mono">Total Geral da Viagem</td>
              <td className="py-3 px-4 text-right text-white">{formatCurrency(totalGastei)}</td>
              <td className="py-3 px-4 text-right text-sky-400">{formatCurrency(totalRecebi)}</td>
              <td
                className={`py-3 px-4 text-right text-sm ${
                  isLucro ? 'text-emerald-400' : isPrejuizo ? 'text-rose-400' : 'text-blue-400'
                }`}
              >
                {saldoFinanceiro > 0 ? `+${formatCurrency(saldoFinanceiro)}` : formatCurrency(saldoFinanceiro)}
              </td>
              <td className="py-3 px-4 text-center">
                <span
                  className={`px-2.5 py-1 rounded text-[10px] font-mono border uppercase ${
                    isLucro
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                      : isPrejuizo
                      ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                      : 'bg-blue-500/20 text-blue-300 border-blue-500/40'
                  }`}
                >
                  {isLucro ? 'Lucro' : isPrejuizo ? 'Prejuízo' : 'Empate'}
                </span>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Destaque Visual do Saldo Final */}
      <div
        className={`p-5 rounded-xl border flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl ${
          isLucro
            ? 'bg-gradient-to-r from-emerald-950/40 via-[#181818] to-[#121212] border-emerald-500/40'
            : isPrejuizo
            ? 'bg-gradient-to-r from-rose-950/40 via-[#181818] to-[#121212] border-rose-500/40'
            : 'bg-gradient-to-r from-blue-950/40 via-[#181818] to-[#121212] border-blue-500/40'
        }`}
      >
        <div className="space-y-1 text-center sm:text-left">
          <span className="text-xs font-mono uppercase text-[#A0A0A0] tracking-wider block">
            Balanço Consolidado da Viagem
          </span>
          <h4 className="text-lg font-bold text-white flex items-center justify-center sm:justify-start gap-2">
            {isLucro && <TrendingUp className="w-5 h-5 text-emerald-400" />}
            {isPrejuizo && <TrendingDown className="w-5 h-5 text-rose-400" />}
            {!isLucro && !isPrejuizo && <Minus className="w-5 h-5 text-blue-400" />}
            <span>
              {isLucro
                ? 'Superávit Operacional na Viagem'
                : isPrejuizo
                ? 'Prejuízo Assumido pelo Colaborador'
                : 'Ponto de Equilíbrio Atingido'}
            </span>
          </h4>
        </div>

        <div className="text-center sm:text-right font-mono">
          <span
            className={`text-2xl font-extrabold block ${
              isLucro ? 'text-emerald-400' : isPrejuizo ? 'text-rose-400' : 'text-blue-400'
            }`}
          >
            {saldoFinanceiro > 0 ? `+${formatCurrency(saldoFinanceiro)}` : formatCurrency(saldoFinanceiro)}
          </span>
          <span className="text-[10px] text-[#A0A0A0]">
            {isPrejuizo ? 'Gasto do bolso não reembolsado' : 'Sobrou no seu bolso'}
          </span>
        </div>
      </div>
    </div>
  );
};
