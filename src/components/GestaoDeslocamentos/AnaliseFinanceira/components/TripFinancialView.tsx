import React, { useMemo } from 'react';
import { MapPin, Calendar, Car, Calculator, FileText, CheckCircle2 } from 'lucide-react';
import { ViagemDeslocamento, VeiculoInfo, ReembolsoPolitica } from '../../types';
import { DespesaExtra } from '../types';
import { calcularAnaliseViagem } from '../services/financialAnalyticsService';
import { FinancialSummaryCard } from './FinancialSummaryCard';
import { FuelCalculatorCard } from './FuelCalculatorCard';
import { MealsSection } from './MealsSection';
import { HotelSection } from './HotelSection';
import { PedagioSection } from './PedagioSection';
import { ExtraExpensesSection } from './ExtraExpensesSection';
import { EconomiaPrejuizoPanel } from './EconomiaPrejuizoPanel';
import { formatCurrency, formatDisplayDate } from '../utils/financialFormatters';

interface TripFinancialViewProps {
  viagem: ViagemDeslocamento;
  veiculo?: Partial<VeiculoInfo>;
  politica?: Partial<ReembolsoPolitica>;
  onUpdateViagem?: (updatedViagem: ViagemDeslocamento) => void;
}

export const TripFinancialView: React.FC<TripFinancialViewProps> = ({
  viagem,
  veiculo,
  politica,
  onUpdateViagem
}) => {
  // Re-calcula automaticamente qualquer métrica financeira utilizando os serviços e hooks já existentes
  const analise = useMemo(() => {
    return calcularAnaliseViagem(viagem, veiculo, politica);
  }, [viagem, veiculo, politica]);

  // Handler para adição de despesa extra com atualização reativa
  const handleAddDespesaExtra = (novaDespesa: DespesaExtra) => {
    if (!onUpdateViagem) return;
    const despesasAtuais = viagem.despesasExtras || [];
    const atualizada: ViagemDeslocamento = {
      ...viagem,
      despesasExtras: [...despesasAtuais, novaDespesa]
    };
    onUpdateViagem(atualizada);
  };

  // Handler para remoção de despesa extra com atualização reativa
  const handleRemoveDespesaExtra = (id: string) => {
    if (!onUpdateViagem) return;
    const despesasAtuais = viagem.despesasExtras || [];
    const atualizada: ViagemDeslocamento = {
      ...viagem,
      despesasExtras: despesasAtuais.filter((d) => d.id !== id)
    };
    onUpdateViagem(atualizada);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header com Informações do Deslocamento */}
      <div className="bg-[#121212] border border-[#2A2A2A] rounded-xl p-5 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="bg-[#C9A227]/10 text-[#C9A227] px-2.5 py-0.5 rounded text-xs font-mono font-bold border border-[#C9A227]/30">
              NEXUS Financial Audit
            </span>
            <span className="text-xs text-[#A0A0A0] font-mono">
              ID: {viagem.id || 'N/A'}
            </span>
          </div>
          <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
            <MapPin className="w-5 h-5 text-[#C9A227]" />
            <span>Deslocamento: {viagem.cidade || 'Destino Não Especificado'}</span>
          </h2>
          <p className="text-xs text-[#A0A0A0]">
            {viagem.instituicao || 'Atendimento Comercial'} • Data:{' '}
            <strong className="text-white font-mono">{formatDisplayDate(viagem.data)}</strong>
          </p>
        </div>

        <div className="flex items-center space-x-4 font-mono text-xs bg-[#181818] p-3 rounded-lg border border-[#222222]">
          <div>
            <span className="text-[10px] text-[#A0A0A0] block">Distância Total</span>
            <span className="text-sm font-bold text-white">
              {analise.custoReal.distanciaKmTotal} km
            </span>
          </div>
          <div className="h-8 w-px bg-[#222222]" />
          <div>
            <span className="text-[10px] text-[#A0A0A0] block">Reembolso / KM</span>
            <span className="text-sm font-bold text-sky-400">
              {formatCurrency(analise.valorKmEmpresaEfetivo)}/km
            </span>
          </div>
        </div>
      </div>

      {/* 1. Card de Resumo do Saldo (Gasto x Recebido x Saldo x Margin) */}
      <FinancialSummaryCard analise={analise} />

      {/* 2. Calculadora de Quilometragem e Combustível (Taxa Ideal x Efetiva) */}
      <FuelCalculatorCard analise={analise} />

      {/* 3. Seção de Alimentação (Café, Almoço, Jantar) */}
      <MealsSection analise={analise} />

      {/* 4 & 5. Seções de Hospedagem e Pedágios em Grid Responsivo */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <HotelSection analise={analise} />
        <PedagioSection analise={analise} />
      </div>

      {/* 6. Seção de Despesas Extras Ilimitadas */}
      <ExtraExpensesSection
        despesas={viagem.despesasExtras || []}
        onAddDespesa={handleAddDespesaExtra}
        onRemoveDespesa={handleRemoveDespesaExtra}
      />

      {/* 7. Quadro Consolidado: Economia x Prejuízo */}
      <EconomiaPrejuizoPanel analise={analise} />
    </div>
  );
};
