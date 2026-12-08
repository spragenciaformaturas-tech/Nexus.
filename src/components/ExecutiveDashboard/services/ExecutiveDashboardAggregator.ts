import { Comissao, Tarefa, Reuniao, Alerta } from '../../../types';
import { ViagemDeslocamento } from '../../GestaoDeslocamentos/types';
import { ExecutiveDashboardData, OperationalInsight } from '../types/executiveDashboardTypes';
import { TurmasWorkspaceService } from '../../TurmasWorkspace/services/turmasWorkspaceService';
import { DeslocamentosService } from '../../GestaoDeslocamentos/services/deslocamentosService';
import { normalizeEntityList } from '../../../utils/entityUtils';
import { getTodayStrSaoPaulo } from '../../../utils/dateUtils';
import { 
  calculateTodayPriorities, 
  calculateCriticalClasses, 
  calculateCommercialSummary, 
  calculateOperationalSummary, 
  calculateUpcomingTrips, 
  calculateExecutiveKPIs 
} from '../utils/executiveCalculators';

export class ExecutiveDashboardAggregatorService {
  /**
   * Agrega e consolida dados de toda a plataforma para o Painel Executivo Operacional
   */
  public static getDashboardData(
    providedComissoes?: Comissao[],
    providedTarefas?: Tarefa[],
    providedReunioes?: Reuniao[],
    providedDeslocamentos?: ViagemDeslocamento[],
    providedAlertas?: Alerta[]
  ): ExecutiveDashboardData {
    const todayStr = getTodayStrSaoPaulo();

    // 1. Consome ou carrega do storage sem duplicar estado
    const comissoes: Comissao[] = providedComissoes || TurmasWorkspaceService.getComissoes();
    const tarefas: Tarefa[] = providedTarefas || this.loadFromStorage('ops_v3_tarefas');
    const reunioes: Reuniao[] = providedReunioes || this.loadFromStorage('ops_v3_reunioes');
    const deslocamentos: ViagemDeslocamento[] = providedDeslocamentos || DeslocamentosService.getViagens();
    const alertas: Alerta[] = providedAlertas || this.loadFromStorage('ops_v3_alertas');

    // 2. Executa cálculos puros desacoplados
    const kpis = calculateExecutiveKPIs(comissoes, tarefas, reunioes, deslocamentos);
    const todayPriorities = calculateTodayPriorities(tarefas, reunioes, deslocamentos, comissoes, todayStr);
    const criticalClasses = calculateCriticalClasses(comissoes, tarefas, alertas);
    const commercialSummary = calculateCommercialSummary(comissoes);
    const operationalSummary = calculateOperationalSummary(comissoes, tarefas);
    const proximasViagens = calculateUpcomingTrips(deslocamentos, todayStr);

    // 3. Gera Insights Inteligentes de Prontidão (Preparado para IA Preditiva Future-Proof)
    const aiInsights: OperationalInsight[] = [];

    if (criticalClasses.length > 0) {
      aiInsights.push({
        id: 'insight-1',
        type: 'alert',
        title: 'Turmas em Atenção Crítica',
        description: `Existem ${criticalClasses.length} turma(s) com Health Score em risco ou alertas ativos requerendo contato imediato do consultor.`,
        impactLevel: 'high'
      });
    }

    if (todayPriorities.tarefasHojeOuAtrasadas.length > 0) {
      aiInsights.push({
        id: 'insight-2',
        type: 'suggestion',
        title: 'Demandas Operacionais Pendentes',
        description: `Há ${todayPriorities.tarefasHojeOuAtrasadas.length} tarefa(s) vencendo hoje ou em atraso. Recomenda-se dar prioridade ao acompanhamento de propostas.`,
        impactLevel: 'medium'
      });
    }

    if (commercialSummary.comissaoEmRiscoTotal > 0) {
      aiInsights.push({
        id: 'insight-3',
        type: 'opportunity',
        title: 'Proteção de Carteira Comercial',
        description: `Comissão de R$ ${commercialSummary.comissaoEmRiscoTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} em turmas com alertas de inatividade. Realizar alinhamento com responsáveis.`,
        impactLevel: 'high'
      });
    }

    return {
      kpis,
      todayPriorities,
      criticalClasses,
      commercialSummary,
      operationalSummary,
      proximasViagens,
      aiInsights
    };
  }

  private static loadFromStorage<T>(key: string): T[] {
    try {
      const saved = localStorage.getItem(key);
      if (saved) return normalizeEntityList<T>(JSON.parse(saved));
    } catch (e) {
      console.error(`Failed to load storage key ${key}:`, e);
    }
    return [];
  }
}
