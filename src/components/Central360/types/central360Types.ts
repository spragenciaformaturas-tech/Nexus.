import { 
  Comissao, Tarefa, Reuniao, Alerta, Documento, Checklist 
} from '../../../types';
import { TimelineEvent } from '../../Timeline/types/timelineTypes';
import { ViagemDeslocamento } from '../../GestaoDeslocamentos/types';

export type HealthStatusLevel = 'otimo' | 'bom' | 'atencao' | 'critico';

export interface HealthScoreResult {
  score: number; // 0 to 100
  level: HealthStatusLevel;
  label: string;
  badgeColor: string;
  reasons: string[];
}

export interface Central360Data {
  comissao: Comissao;
  health: HealthScoreResult;
  tarefas: Tarefa[];
  reunioes: Reuniao[];
  deslocamentos: ViagemDeslocamento[];
  timelineEvents: TimelineEvent[];
  alertas: Alerta[];
  
  // Computed summary metrics
  totalTarefas: number;
  tarefasConcluidas: number;
  tarefasAtrasadas: number;
  
  totalReunioes: number;
  proximosCompromissos: Reuniao[];
  
  totalChecklistItems: number;
  completedChecklistItems: number;
  checklistPercent: number;
  
  totalDocumentos: number;
  signedDocumentos: number;
  pendingDocumentos: number;
  
  projectValue: number;
  expectedCommission: number;
  adesaoPercent: number;
  fundoArrecadado: number;
  metaArrecadacao: number;
  
  diasSemContato: number;
  proximaAcao: string;
  ultimoContato: string;
}

export interface Central360Props {
  initialComissaoId?: string;
  comissoesProp?: Comissao[];
  tarefasProp?: Tarefa[];
  reunioesProp?: Reuniao[];
  deslocamentosProp?: ViagemDeslocamento[];
  alertasProp?: Alerta[];
  onNavigateToTab?: (tab: string, arg?: any) => void;
}
