import { 
  Comissao, Tarefa, Reuniao, Alerta, Documento, Checklist, CalendarioEvento 
} from '../../../types';
import { ViagemDeslocamento } from '../../GestaoDeslocamentos/types';
import { TimelineEvent } from '../../Timeline/types/timelineTypes';
import { HealthScoreResult } from '../../Central360/types/central360Types';

export interface TodayPriorities {
  reunioesHoje: Reuniao[];
  proximasReunioes: Reuniao[];
  visitasHoje: ViagemDeslocamento[];
  tarefasHojeOuAtrasadas: Tarefa[];
  turmasSemContato: { comissao: Comissao; diasSemContato: number }[];
  totalPrioridadesCount: number;
}

export interface CriticalClassItem {
  comissao: Comissao;
  health: HealthScoreResult;
  reasons: string[];
  tarefasAtrasadasCount: number;
  alertReason?: string;
}

export interface CommercialSummary {
  receitaPrevistaTotal: number;
  receitaConfirmadaTotal: number;
  comissaoPrevistaTotal: number;
  comissaoConfirmadaTotal: number;
  comissaoEmRiscoTotal: number;
  turmasPorFase: Record<string, number>;
  totalTurmasEmNegociacao: number;
  taxaConversaoEstimada: number;
}

export interface OperationalSummary {
  totalTarefas: number;
  tarefasConcluidas: number;
  tarefasAtrasadas: number;
  totalChecklists: number;
  checklistsConcluidosPercent: number;
  documentosTotais: number;
  documentosAssinados: number;
  documentosPendentes: Documento[];
  proximosPreEventos: Comissao[];
}

export interface ExecutiveKpis {
  totalTurmasAtivas: number;
  healthScoreMedio: number;
  turmasCriticasCount: number;
  receitaConfirmada: number;
  comissaoEstimada: number;
  visitasSemanaCount: number;
  reunioesHojeCount: number;
  tarefasAtrasadasCount: number;
}

export interface OperationalInsight {
  id: string;
  type: 'alert' | 'opportunity' | 'suggestion';
  title: string;
  description: string;
  comissaoId?: string;
  impactLevel: 'high' | 'medium' | 'low';
}

export interface ExecutiveDashboardData {
  kpis: ExecutiveKpis;
  todayPriorities: TodayPriorities;
  criticalClasses: CriticalClassItem[];
  commercialSummary: CommercialSummary;
  operationalSummary: OperationalSummary;
  proximasViagens: ViagemDeslocamento[];
  aiInsights?: OperationalInsight[];
}

export interface UseExecutiveDashboardOptions {
  comissoesProp?: Comissao[];
  tarefasProp?: Tarefa[];
  reunioesProp?: Reuniao[];
  deslocamentosProp?: ViagemDeslocamento[];
  alertasProp?: Alerta[];
}

export interface ExecutiveDashboardProps {
  comissoesProp?: Comissao[];
  tarefasProp?: Tarefa[];
  reunioesProp?: Reuniao[];
  eventosAcademicosProp?: CalendarioEvento[];
  deslocamentosProp?: ViagemDeslocamento[];
  alertasProp?: Alerta[];
  onNavigateToTab?: (tab: string, arg?: any) => void;
  onUpdateReuniaoStatus?: (id: string, status: 'scheduled' | 'completed' | 'cancelled') => void;
  onSaveReuniao?: (updated: Reuniao) => void;
  onDeleteReuniao?: (id: string) => void;
  onToggleTask?: (id: string) => void;
  onCompleteTask?: (id: string) => void;
  onSaveTask?: (updatedTask: Tarefa) => void;
  onDeleteTask?: (id: string) => void;
  onAddTask?: (task: Tarefa) => void;
  onRegisterContact?: (comissaoId: string) => void;
}
