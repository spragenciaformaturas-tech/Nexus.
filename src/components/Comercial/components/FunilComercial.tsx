import React from 'react';
import { Layers, ChevronRight } from 'lucide-react';
import { FunnelStage } from '../types/types';

interface FunilComercialProps {
  funnelData: { stages: FunnelStage[]; totalPipelineValue: number };
  expandedFunnelStage: string | null;
  setExpandedFunnelStage: (stageId: string | null) => void;
  renderMoney: (val: number, decimals?: number) => string;
  onNavigateToTab?: (tab: string, entityId?: string) => void;
}

export const FunilComercial: React.FC<FunilComercialProps> = ({
  funnelData,
  expandedFunnelStage,
  setExpandedFunnelStage,
  renderMoney,
  onNavigateToTab,
}) => {
  return (
    <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl p-6 shadow-xl space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-4 border-b border-[#2A2A2A]">
        <div>
          <h3 className="text-sm font-bold text-white uppercase font-sans tracking-wide flex items-center">
            <Layers className="w-4 h-4 mr-2 text-[#C9A227]" /> Funil Comercial por Etapas
          </h3>
          <p className="text-xs text-[#7A7A7A] mt-0.5">Acompanhamento do ciclo de vida comercial, volumes acumulados e taxas de conversão inter-etapas.</p>
        </div>
        <span className="text-xs font-mono font-bold bg-[#0B0B0B] border border-[#2A2A2A] px-3 py-1 rounded-xl text-[#C9A227]">
          Pipeline Total: {renderMoney(funnelData.totalPipelineValue)}
        </span>
      </div>

      {/* FUNNEL STAGES GRID */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3.5">
        {funnelData.stages.map((stage, index) => {
          const isExpanded = expandedFunnelStage === stage.id;
          return (
            <div 
              key={stage.id} 
              className={`bg-[#0B0B0B] border rounded-2xl p-4 flex flex-col justify-between transition-all duration-200 hover:shadow-lg ${
                stage.borderColor
              }`}
            >
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className={`text-xs font-bold uppercase font-sans ${stage.textColor}`}>
                    {stage.title}
                  </span>
                  <span className="text-[10px] font-mono font-bold text-[#7A7A7A] bg-[#171717] px-2 py-0.5 rounded border border-[#2A2A2A]">
                    {stage.count} turmas
                  </span>
                </div>
                <p className="text-[10px] text-[#7A7A7A] mb-3">{stage.subtitle}</p>

                <div className="p-2.5 bg-[#171717] rounded-xl border border-[#2A2A2A] mb-3">
                  <span className="text-[9px] font-mono text-[#7A7A7A] uppercase block">Valor em Carteira</span>
                  <span className="text-xs font-bold text-white font-mono block mt-0.5">
                    {renderMoney(stage.value)}
                  </span>
                </div>

                {/* Inter-stage conversion indicator */}
                {index > 0 && index < 4 && (
                  <div className="flex justify-between items-center text-[9.5px] font-mono text-[#7A7A7A] mb-3 bg-[#171717]/40 px-2 py-1 rounded border border-[#2A2A2A]/40">
                    <span>Conversão Etapa:</span>
                    <strong className={stage.textColor}>{stage.conversionFromPrev}%</strong>
                  </div>
                )}
              </div>

              <div>
                <button
                  onClick={() => setExpandedFunnelStage(isExpanded ? null : stage.id)}
                  className="w-full py-1.5 px-2 bg-[#171717] hover:bg-[#2A2A2A] text-[#7A7A7A] hover:text-white rounded-lg text-[10px] font-mono font-bold uppercase transition-all cursor-pointer flex justify-between items-center border border-[#2A2A2A]"
                >
                  <span>{isExpanded ? 'Ocultar' : 'Ver Turmas'} ({stage.count})</span>
                  <ChevronRight className={`w-3.5 h-3.5 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* EXPANDED STAGE TURMAS LIST */}
      {expandedFunnelStage && (
        <div className="p-4 bg-[#0B0B0B] border border-[#2A2A2A] rounded-2xl animate-in fade-in duration-200">
          {(() => {
            const stageObj = funnelData.stages.find(s => s.id === expandedFunnelStage);
            if (!stageObj) return null;
            return (
              <div className="space-y-3">
                <div className="flex justify-between items-center pb-2 border-b border-[#2A2A2A]">
                  <h4 className={`text-xs font-bold uppercase font-sans ${stageObj.textColor}`}>
                    Turmas na etapa: {stageObj.title} ({stageObj.count})
                  </h4>
                  <button onClick={() => setExpandedFunnelStage(null)} className="text-[#7A7A7A] hover:text-white text-xs font-mono">
                    Fechar [X]
                  </button>
                </div>

                {stageObj.list.length === 0 ? (
                  <p className="text-xs text-[#7A7A7A] italic py-4 text-center">Nenhuma turma nesta etapa do funil no momento.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {stageObj.list.map(t => (
                      <div key={t.id} className="p-3 bg-[#171717] border border-[#2A2A2A] rounded-xl flex justify-between items-center">
                        <div>
                          <span className="text-xs font-bold text-white block">{t.name}</span>
                          <span className="text-[10px] text-[#7A7A7A] block mt-0.5">{t.university} • {t.course}</span>
                          <span className="text-[10px] font-mono text-[#C9A227] block mt-1">{renderMoney(t.projectValue || 0)}</span>
                        </div>
                        {onNavigateToTab && (
                          <button
                            onClick={() => onNavigateToTab('turmas', t.id)}
                            className="px-2.5 py-1.5 bg-[#2A2A2A] hover:bg-[#C9A227] text-white hover:text-black rounded-lg text-[10px] font-mono font-bold transition-all cursor-pointer shrink-0"
                          >
                            Ver
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
};
