import React from 'react';
import { PortfolioTurmas } from './TurmasWorkspace/components/PortfolioTurmas';
import { Comissao, Faculdade, CalendarioEvento, PeriodoJustificativo } from './TurmasWorkspace/types/types';
import { useTurmasWorkspace } from './TurmasWorkspace/hooks/useTurmasWorkspace';

interface ListaComissoesProps {
  comissoes: Comissao[];
  eventosAcademicos?: CalendarioEvento[];
  faculdades: Faculdade[];
  periodosJustificativos?: PeriodoJustificativo[];
  onAddComissao: (newComissao: Comissao) => void;
  onDeleteComissao: (id: string) => void;
  onSelectCommission: (id: string) => void;
  onUpdateComissao: (updatedComissao: Comissao) => void;
  hideFinanceSummary?: boolean;
}

export default function ListaComissoes(props: ListaComissoesProps) {
  const workspace = useTurmasWorkspace({
    comissoesProp: props.comissoes,
    faculdadesProp: props.faculdades,
    eventosAcademicosProp: props.eventosAcademicos,
    periodosJustificativosProp: props.periodosJustificativos,
    onAddComissao: props.onAddComissao,
    onDeleteComissao: props.onDeleteComissao,
    onUpdateComissao: props.onUpdateComissao
  });

  return (
    <PortfolioTurmas
      comissoes={workspace.filteredComissoes}
      filters={workspace.filters}
      updateFilter={workspace.updateFilter}
      clearFilters={workspace.clearFilters}
      availableCourses={workspace.availableCourses}
      availableUniversities={workspace.availableUniversities}
      availableCities={workspace.availableCities}
      portfolioSummary={workspace.portfolioSummary}
      onSelectCommission={props.onSelectCommission || workspace.handleSelectCommission}
      onEditComissao={(c) => workspace.setEditingComissao(c)}
      onDeleteComissao={props.onDeleteComissao || workspace.handleDeleteComissaoRecord}
    />
  );
}
