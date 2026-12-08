import React, { useState } from 'react';
import { Comissao, Phase, CalendarioEvento, Faculdade, PeriodoJustificativo, CancelamentoInfo } from './types/types';
import { useTurmasWorkspace } from './hooks/useTurmasWorkspace';
import { HeaderWorkspace } from './components/HeaderWorkspace';
import { PortfolioTurmas } from './components/PortfolioTurmas';
import { JornadaKanban } from './components/JornadaKanban';
import { DetalheTurma360 } from './components/DetalheTurma360';
import { NovaTurmaModal } from './components/Modals/NovaTurmaModal';
import { EditarTurmaModal } from './components/Modals/EditarTurmaModal';
import { SignaturePromptModal } from './components/Modals/SignaturePromptModal';
import { SimulatorModal } from './components/Modals/SimulatorModal';
import { ModalRegistrarCancelamento } from '../Comercial/components/ModalRegistrarCancelamento';
import { aplicarCancelamentoComissao } from '../Comercial/utils/cancelamentoUtils';

export interface TurmasWorkspaceProps {
  comissoes?: Comissao[];
  eventosAcademicos?: CalendarioEvento[];
  faculdades?: Faculdade[];
  periodosJustificativos?: PeriodoJustificativo[];
  onAddComissao?: (newComissao: Comissao) => void;
  onDeleteComissao?: (id: string) => void;
  onUpdateComissao?: (updatedComissao: Comissao) => void;
  onUpdatePhase?: (id: string, newPhase: Phase, signatureDate?: string) => void;
  onRegisterContact?: (id: string) => void;
  onToggleChecklistItem?: (comissaoId: string, checklistId: string, itemId: string) => void;
  onUpdateDocumentStatus?: (comissaoId: string, docId: string, newStatus: 'pending' | 'sent' | 'signed') => void;
  selectedCommissionIdFromArg?: string | null;
  onClearNavArg?: () => void;
}

export default function TurmasWorkspace(props: TurmasWorkspaceProps) {
  const workspace = useTurmasWorkspace({
    comissoesProp: props.comissoes,
    faculdadesProp: props.faculdades,
    eventosAcademicosProp: props.eventosAcademicos,
    periodosJustificativosProp: props.periodosJustificativos,
    onAddComissao: props.onAddComissao,
    onDeleteComissao: props.onDeleteComissao,
    onUpdateComissao: props.onUpdateComissao,
    onUpdatePhase: props.onUpdatePhase,
    onRegisterContact: props.onRegisterContact,
    onToggleChecklistItem: props.onToggleChecklistItem,
    onUpdateDocumentStatus: props.onUpdateDocumentStatus,
    selectedCommissionIdFromArg: props.selectedCommissionIdFromArg,
    onClearNavArg: props.onClearNavArg
  });

  const [turmaForCancelamento, setTurmaForCancelamento] = useState<Comissao | null>(null);

  const handleConfirmCancelamento = (turma: Comissao, cancelamentoInfo: CancelamentoInfo) => {
    const updated = aplicarCancelamentoComissao(turma, cancelamentoInfo, 'Operador');
    workspace.handleUpdateComissaoRecord(updated);
    setTurmaForCancelamento(null);
  };

  return (
    <div className="space-y-6" id="turmas-workspace-module">
      {/* Header Workspace Bar & Tab Navigation */}
      <HeaderWorkspace
        activeTab={workspace.activeTab}
        setActiveTab={workspace.setActiveTab}
        onOpenAddModal={() => workspace.setShowAddModal(true)}
        onOpenSimulator={() => workspace.setShowSimulator(true)}
        searchTerm={workspace.filters.searchTerm}
        onSearchChange={(term) => workspace.updateFilter('searchTerm', term)}
        totalTurmasCount={workspace.filteredComissoes.length}
      />

      {/* Main Content Area */}
      <div className="pt-2 animate-in fade-in duration-200 space-y-6">
        {workspace.activeTab === 'portfolio' && (
          <PortfolioTurmas
            comissoes={workspace.filteredComissoes}
            filters={workspace.filters}
            updateFilter={workspace.updateFilter}
            clearFilters={workspace.clearFilters}
            availableCourses={workspace.availableCourses}
            availableUniversities={workspace.availableUniversities}
            availableCities={workspace.availableCities}
            portfolioSummary={workspace.portfolioSummary}
            onSelectCommission={workspace.handleSelectCommission}
            onEditComissao={(c) => workspace.setEditingComissao(c)}
            onDeleteComissao={workspace.handleDeleteComissaoRecord}
          />
        )}

        {workspace.activeTab === 'jornada' && (
          <div className="space-y-6">
            <JornadaKanban
              comissoes={workspace.filteredComissoes}
              selectedClassId={workspace.selectedClassId}
              onSelectCommission={workspace.setSelectedClassId}
              onUpdatePhaseSelect={workspace.handlePhaseChangeSelect}
              onRegisterContact={workspace.handleQuickRegisterContact}
            />

            {/* 360° Detail View Panel for Selected Class */}
            {workspace.selectedComissao && (
              <DetalheTurma360
                comissao={workspace.selectedComissao}
                metrics={workspace.selectedComissao360Metrics}
                periodosJustificativos={workspace.periodosJustificativos}
                onRegisterContact={workspace.handleQuickRegisterContact}
                onToggleChecklistItem={workspace.handleToggleChecklistItemAction}
                onUpdateDocumentStatus={workspace.handleUpdateDocumentStatusAction}
                onEditComissao={(c) => workspace.setEditingComissao(c)}
                onRegistrarCancelamento={(c) => setTurmaForCancelamento(c)}
              />
            )}
          </div>
        )}
      </div>

      {/* Modals & Drawers */}
      <NovaTurmaModal
        isOpen={workspace.showAddModal}
        onClose={() => workspace.setShowAddModal(false)}
        faculdades={workspace.faculdades}
        onSubmit={workspace.handleCreateComissao}
      />

      <EditarTurmaModal
        isOpen={!!workspace.editingComissao}
        comissao={workspace.editingComissao}
        onClose={() => workspace.setEditingComissao(null)}
        faculdades={workspace.faculdades}
        onSubmit={workspace.handleUpdateComissaoRecord}
      />

      <SignaturePromptModal
        isOpen={workspace.showSignaturePrompt}
        onClose={() => workspace.setShowSignaturePrompt(false)}
        signatureDate={workspace.selectedSignatureDate}
        onSignatureDateChange={workspace.setSelectedSignatureDate}
        onConfirm={workspace.handleConfirmSignatureDate}
      />

      <SimulatorModal
        isOpen={workspace.showSimulator}
        onClose={() => workspace.setShowSimulator(false)}
      />

      {/* Modal Registrar Cancelamento */}
      <ModalRegistrarCancelamento
        turma={turmaForCancelamento}
        isOpen={Boolean(turmaForCancelamento)}
        onClose={() => setTurmaForCancelamento(null)}
        onConfirm={handleConfirmCancelamento}
      />
    </div>
  );
}
