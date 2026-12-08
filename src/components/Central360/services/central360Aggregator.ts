import { 
  Comissao, Tarefa, Reuniao, Alerta 
} from '../../../types';
import { TimelineEvent } from '../../Timeline/types/timelineTypes';
import { ViagemDeslocamento } from '../../GestaoDeslocamentos/types';
import { Central360Data } from '../types/central360Types';
import { calculateHealthScore } from '../utils/healthCalculator';
import { TurmasWorkspaceService } from '../../TurmasWorkspace/services/turmasWorkspaceService';
import { DeslocamentosService } from '../../GestaoDeslocamentos/services/deslocamentosService';
import { timelineService } from '../../Timeline/services/timelineService';
import { normalizeEntityList } from '../../../utils/entityUtils';
import { getTodayStrSaoPaulo } from '../../../utils/dateUtils';

export class Central360AggregatorService {
  /**
   * Obtém a lista completa de comissões/turmas registradas
   */
  public static getAllComissoes(): Comissao[] {
    return TurmasWorkspaceService.getComissoes();
  }

  /**
   * Consolida a visão Central 360° para uma comissão específica
   */
  public static get360DataForComissao(
    comissaoId: string,
    providedTarefas?: Tarefa[],
    providedReunioes?: Reuniao[],
    providedAlertas?: Alerta[],
    providedDeslocamentos?: ViagemDeslocamento[]
  ): Central360Data | null {
    const comissoes = this.getAllComissoes();
    const comissao = comissoes.find(c => c.id === comissaoId) || comissoes[0];

    if (!comissao) return null;

    const targetId = comissao.id;

    // 1. Tarefas vinculadas
    const allTarefas: Tarefa[] = providedTarefas || this.loadFromStorage('ops_v3_tarefas');
    const comissaoTarefas = allTarefas.filter(t => t.linkedComissaoId === targetId);

    const TODAY = new Date(getTodayStrSaoPaulo());
    const totalTarefas = comissaoTarefas.length;
    const tarefasConcluidas = comissaoTarefas.filter(t => t.done).length;
    const tarefasAtrasadas = comissaoTarefas.filter(t => !t.done && new Date(t.dueDate) < TODAY).length;

    // 2. Reuniões vinculadas
    const allReunioes: Reuniao[] = providedReunioes || this.loadFromStorage('ops_v3_reunioes');
    const comissaoReunioes = allReunioes.filter(r => r.linkedComissaoId === targetId);
    const proximosCompromissos = comissaoReunioes
      .filter(r => r.status === 'scheduled')
      .sort((a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime());

    // 3. Deslocamentos vinculados
    const allDeslocamentos: ViagemDeslocamento[] = providedDeslocamentos || DeslocamentosService.getViagens();
    const comissaoDeslocamentos = allDeslocamentos.filter(v => (v as any).linkedComissaoId === targetId || v.comissaoId === targetId);

    // 4. Alertas vinculados
    const allAlertas: Alerta[] = providedAlertas || this.loadFromStorage('ops_v3_alertas');
    const comissaoAlertas = allAlertas.filter(a => a.linkedComissaoId === targetId);

    // 5. Timeline Events
    const timelineEvents = timelineService.getEventsByComissao(targetId);

    // 6. Health Score
    const health = calculateHealthScore(comissao, comissaoTarefas, comissaoAlertas);

    // 7. Checklists
    let totalChecklistItems = 0;
    let completedChecklistItems = 0;
    if (comissao.checklists) {
      comissao.checklists.forEach(chk => {
        if (chk.items) {
          totalChecklistItems += chk.items.length;
          completedChecklistItems += chk.items.filter(i => i.done).length;
        }
      });
    }
    const checklistPercent = totalChecklistItems > 0 
      ? Math.round((completedChecklistItems / totalChecklistItems) * 100) 
      : 0;

    // 8. Documentos
    const docs = comissao.documents || [];
    const totalDocumentos = docs.length;
    const signedDocumentos = docs.filter(d => d.status === 'signed').length;
    const pendingDocumentos = docs.filter(d => d.status === 'pending' || d.status === 'sent').length;

    // 9. Cálculos Financeiros e Comerciais
    const projectValue = comissao.projectValue || 0;
    const commissionPercent = comissao.commissionPercent || 10;
    const expectedCommission = (projectValue * commissionPercent) / 100;
    const adesaoPercent = comissao.currentMembershipPercent || 
      (comissao.totalStudentsExpected > 0 ? Math.round((comissao.studentCount / comissao.totalStudentsExpected) * 100) : 0);

    // 10. Contatos e Prazos
    const lastContact = comissao.lastContactDate ? new Date(comissao.lastContactDate) : TODAY;
    const diffDays = Math.ceil(Math.abs(TODAY.getTime() - lastContact.getTime()) / (1000 * 60 * 60 * 24));

    const proximaAcao = comissao.nextContactDate 
      ? `Acompanhamento agendado para ${comissao.nextContactDate}`
      : 'Sem próximo contato agendado';

    const ultimoContato = comissao.lastContactDate 
      ? `${diasSemContatoText(diffDays)} (${comissao.lastContactDate})`
      : 'Nenhum contato registrado';

    return {
      comissao,
      health,
      tarefas: comissaoTarefas,
      reunioes: comissaoReunioes,
      deslocamentos: comissaoDeslocamentos,
      timelineEvents,
      alertas: comissaoAlertas,

      totalTarefas,
      tarefasConcluidas,
      tarefasAtrasadas,

      totalReunioes: comissaoReunioes.length,
      proximosCompromissos,

      totalChecklistItems,
      completedChecklistItems,
      checklistPercent,

      totalDocumentos,
      signedDocumentos,
      pendingDocumentos,

      projectValue,
      expectedCommission,
      adesaoPercent,
      fundoArrecadado: comissao.currentFundraised || 0,
      metaArrecadacao: comissao.fundraisingGoal || 0,

      diasSemContato: diffDays,
      proximaAcao,
      ultimoContato
    };
  }

  private static loadFromStorage<T>(key: string): T[] {
    try {
      const saved = localStorage.getItem(key);
      if (saved) return normalizeEntityList<T>(JSON.parse(saved));
    } catch (e) {
      console.error(`Failed to load ${key}:`, e);
    }
    return [];
  }
}

function diasSemContatoText(days: number): string {
  if (days === 0) return 'Hoje';
  if (days === 1) return 'Há 1 dia';
  return `Há ${days} dias`;
}
