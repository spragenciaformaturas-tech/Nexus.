import React from 'react';
import { JornadaKanban } from './TurmasWorkspace/components/JornadaKanban';
import { DetalheTurma360 } from './TurmasWorkspace/components/DetalheTurma360';
import { Comissao, Phase, PeriodoJustificativo } from './TurmasWorkspace/types/types';
import { useTurmasWorkspace } from './TurmasWorkspace/hooks/useTurmasWorkspace';

interface JornadaComissaoProps {
  comissoes: Comissao[];
  periodosJustificativos?: PeriodoJustificativo[];
  onUpdatePhase: (id: string, newPhase: Phase, signatureDate?: string) => void;
  onRegisterContact: (id: string) => void;
  onToggleChecklistItem: (comissaoId: string, checklistId: string, itemId: string) => void;
  onUpdateDocumentStatus: (comissaoId: string, docId: string, newStatus: 'pending' | 'sent' | 'signed') => void;
  selectedCommissionIdFromArg?: string;
  onUpdateComissao: (updated: Comissao) => void;
}

export default function JornadaComissao(props: JornadaComissaoProps) {
  const workspace = useTurmasWorkspace({
    comissoesProp: props.comissoes,
    periodosJustificativosProp: props.periodosJustificativos,
    onUpdatePhase: props.onUpdatePhase,
    onRegisterContact: props.onRegisterContact,
    onToggleChecklistItem: props.onToggleChecklistItem,
    onUpdateDocumentStatus: props.onUpdateDocumentStatus,
    onUpdateComissao: props.onUpdateComissao,
    selectedCommissionIdFromArg: props.selectedCommissionIdFromArg
  });

  return (
    <div className="space-y-6">
      <JornadaKanban
        comissoes={workspace.filteredComissoes}
        selectedClassId={workspace.selectedClassId}
        onSelectCommission={workspace.setSelectedClassId}
        onUpdatePhaseSelect={workspace.handlePhaseChangeSelect}
        onRegisterContact={workspace.handleQuickRegisterContact}
      />

      {workspace.selectedComissao && (
        <DetalheTurma360
          comissao={workspace.selectedComissao}
          metrics={workspace.selectedComissao360Metrics}
          periodosJustificativos={workspace.periodosJustificativos}
          onRegisterContact={workspace.handleQuickRegisterContact}
          onToggleChecklistItem={workspace.handleToggleChecklistItemAction}
          onUpdateDocumentStatus={workspace.handleUpdateDocumentStatusAction}
          onEditComissao={(c) => workspace.setEditingComissao(c)}
        />
      )}
    </div>
  );
}
