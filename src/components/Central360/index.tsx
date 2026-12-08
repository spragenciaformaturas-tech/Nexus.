import React from 'react';
import { useCentral360 } from './hooks/useCentral360';
import { Central360Props } from './types/central360Types';
import { Central360Header } from './components/Central360Header';
import { Central360SummaryCards } from './components/Central360SummaryCards';
import { Central360TimelineSection } from './components/Central360TimelineSection';
import { Central360TasksSection } from './components/Central360TasksSection';
import { Central360MeetingsSection } from './components/Central360MeetingsSection';
import { Central360ChecklistSection } from './components/Central360ChecklistSection';
import { Central360DocumentsSection } from './components/Central360DocumentsSection';
import { Central360FinancialSection } from './components/Central360FinancialSection';

export default function Central360({
  initialComissaoId,
  comissoesProp,
  tarefasProp,
  reunioesProp,
  deslocamentosProp,
  alertasProp,
  onNavigateToTab
}: Central360Props) {
  const {
    comissoes,
    selectedComissaoId,
    setSelectedComissaoId,
    data360
  } = useCentral360({
    initialComissaoId,
    comissoesProp,
    tarefasProp,
    reunioesProp,
    deslocamentosProp,
    alertasProp
  });

  if (!data360 || comissoes.length === 0) {
    return (
      <div className="bg-[#171717] border border-[#222222] rounded-2xl p-12 text-center text-white space-y-3">
        <h3 className="text-lg font-bold font-sans">Central 360° da Turma</h3>
        <p className="text-xs text-[#A0A0A0] font-mono">
          Nenhuma comissão ou turma cadastrada no sistema. Cadastre uma turma no Workspace para habilitar a consulta 360°.
        </p>
      </div>
    );
  }

  const handleNavigateWorkspace = (id: string) => {
    onNavigateToTab?.('turmas', id);
  };

  const handleNavigateComercial = (id: string) => {
    onNavigateToTab?.('comercial', id);
  };

  const handleNavigateDeslocamentos = (id: string) => {
    onNavigateToTab?.('deslocamentos', id);
  };

  return (
    <div className="space-y-6">
      
      {/* 1. Header Executivo da Turma */}
      <Central360Header
        comissoes={comissoes}
        selectedComissao={data360.comissao}
        health={data360.health}
        onSelectComissao={setSelectedComissaoId}
        onNavigateToWorkspace={handleNavigateWorkspace}
        onNavigateToComercial={handleNavigateComercial}
        onNavigateToDeslocamentos={handleNavigateDeslocamentos}
      />

      {/* 2. Cards Resumo (KPIs Primários) */}
      <Central360SummaryCards data={data360} />

      {/* 3. Indicadores Financeiros */}
      <Central360FinancialSection data={data360} />

      {/* 4. Grid Operacional de Duas Colunas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Coluna Esquerda: Tarefas & Reuniões */}
        <div className="space-y-6">
          <Central360TasksSection
            tasks={data360.tarefas}
            totalTarefas={data360.totalTarefas}
            tarefasConcluidas={data360.tarefasConcluidas}
            tarefasAtrasadas={data360.tarefasAtrasadas}
          />

          <Central360MeetingsSection
            meetings={data360.proximosCompromissos}
          />
        </div>

        {/* Coluna Direita: Checklists & Documentos */}
        <div className="space-y-6">
          <Central360ChecklistSection
            checklists={data360.comissao.checklists}
            totalChecklistItems={data360.totalChecklistItems}
            completedChecklistItems={data360.completedChecklistItems}
            checklistPercent={data360.checklistPercent}
          />

          <Central360DocumentsSection
            documents={data360.comissao.documents}
            totalDocumentos={data360.totalDocumentos}
            signedDocumentos={data360.signedDocumentos}
            pendingDocumentos={data360.pendingDocumentos}
          />
        </div>

      </div>

      {/* 5. Timeline Integrada (Somente Leitura) */}
      <Central360TimelineSection events={data360.timelineEvents} />

    </div>
  );
}
