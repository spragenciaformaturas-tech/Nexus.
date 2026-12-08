import React from 'react';
import { ExecutiveDashboardProps } from './types/executiveDashboardTypes';
import DashboardNegociacoesPanel from '../DashboardNegociacoesPanel';
import DashboardCalendar from '../DashboardCalendar';
import DashboardAgendaResumida from '../DashboardAgendaResumida';
import { getTodayStrSaoPaulo } from '../../utils/dateUtils';
import { TurmasWorkspaceService } from '../TurmasWorkspace/services/turmasWorkspaceService';
import { normalizeEntityList } from '../../utils/entityUtils';
import { Tarefa, Reuniao, CalendarioEvento } from '../../types';

function loadFallbackFromStorage<T>(key: string): T[] {
  try {
    const saved = localStorage.getItem(key);
    if (saved) return normalizeEntityList<T>(JSON.parse(saved));
  } catch {
    // Ignora erro de leitura local
  }
  return [];
}

export const ExecutiveDashboard: React.FC<ExecutiveDashboardProps> = ({
  comissoesProp,
  tarefasProp,
  reunioesProp,
  eventosAcademicosProp,
  onNavigateToTab = () => {},
  onUpdateReuniaoStatus,
  onSaveReuniao,
  onDeleteReuniao,
  onToggleTask,
  onCompleteTask,
  onRegisterContact
}) => {
  const todayStr = React.useMemo(() => getTodayStrSaoPaulo(), []);
  const [selectedDate, setSelectedDate] = React.useState<string>(todayStr);

  const comissoes = React.useMemo(
    () => comissoesProp || TurmasWorkspaceService.getComissoes(),
    [comissoesProp]
  );

  const tarefas = React.useMemo(
    () => tarefasProp || loadFallbackFromStorage<Tarefa>('ops_v3_tarefas'),
    [tarefasProp]
  );

  const reunioes = React.useMemo(
    () => reunioesProp || loadFallbackFromStorage<Reuniao>('ops_v3_reunioes'),
    [reunioesProp]
  );

  const eventosAcademicos = React.useMemo(
    () => eventosAcademicosProp || loadFallbackFromStorage<CalendarioEvento>('ops_v3_eventos_academicos'),
    [eventosAcademicosProp]
  );

  const handleCompleteTask = onCompleteTask || onToggleTask || (() => {});

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6 animate-fade-in pb-4">
      {/* 1. Painel direto com a quantidade de negociações e controle OCULTO/VISÍVEL */}
      <DashboardNegociacoesPanel
        comissoes={comissoes}
        onNavigateToTab={onNavigateToTab}
      />

      {/* 2. Somente dois quadros abaixo: Calendário de Eventos e Lembretes de Compromissos */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 xl:col-span-8">
          <DashboardCalendar
            reunioes={reunioes}
            eventosAcademicos={eventosAcademicos}
            tarefas={tarefas}
            TODAY_STR={todayStr}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            title="CALENDÁRIO DE EVENTOS"
            subtitle="Eventos, reuniões e prazos do mês"
          />
        </div>

        <div className="lg:col-span-5 xl:col-span-4">
          <DashboardAgendaResumida
            selectedDate={selectedDate}
            TODAY_STR={todayStr}
            reunioes={reunioes}
            tarefas={tarefas}
            comissoes={comissoes}
            onCompleteTask={handleCompleteTask}
            onRegisterContact={onRegisterContact || (() => {})}
            onNavigateToTab={onNavigateToTab}
            onSelectToday={() => setSelectedDate(todayStr)}
            onUpdateReuniaoStatus={onUpdateReuniaoStatus}
            onSaveReuniao={onSaveReuniao}
            onDeleteReuniao={onDeleteReuniao}
            title="LEMBRETES DE COMPROMISSOS"
            showCommercialContacts={false}
          />
        </div>
      </div>
    </div>
  );
};

export default ExecutiveDashboard;
