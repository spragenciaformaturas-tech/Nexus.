import React from 'react';
import Header from './components/Header';
import ExecutiveDashboard from './components/ExecutiveDashboard';
import DashboardMetrics from './components/DashboardMetrics';
import AcoesIniciativa from './components/AcoesIniciativa';
import TurmasWorkspace from './components/TurmasWorkspace';
import Planejamento from './components/Planejamento';
import Comercial from './components/Comercial';
import GestaoDeslocamentos, { DeslocamentosService } from './components/GestaoDeslocamentos';
import Central360 from './components/Central360';
import Configuracoes from './components/Configuracoes';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { addDaysToDate, getTodayStrSaoPaulo } from './utils/dateUtils';
import { 
  normalizeEntityList, createBaseRecord, updateBaseRecord, generateUUID 
} from './utils/entityUtils';
import { eventBus } from './core/events/EventBus';
import { DOMAIN_EVENT_TYPES } from './core/events/EventTypes';
import { useAuth, canAccessModule } from './core/auth';
import { nexusCloudSync, CLOUD_HYDRATED_EVENT } from './core/supabase/nexusCloudSync';

import { 
  Comissao, Tarefa, Reuniao, Alerta, Phase, Documento, Checklist, CalendarioEvento, 
  Faculdade, PeriodoJustificativo, PreEvento, ViagemDeslocamento, VeiculoInfo, 
  ReembolsoPolitica, RotaCadastrada, ManutencaoVeiculo
} from './types';

import { 
  INITIAL_COMISSOES, 
  INITIAL_TAREFAS, 
  INITIAL_REUNIOES, 
  INITIAL_ALERTAS,
  INITIAL_EVENTOS,
  INITIAL_FACULDADES,
  INITIAL_PRE_EVENTOS,
  INITIAL_REEMBOLSO_POLITICA,
  INITIAL_VEICULO,
  INITIAL_ROTAS,
  INITIAL_VIAGENS
} from './initialData';

export default function App() {
  const { user } = useAuth();
  const [currentTab, setCurrentTab] = React.useState<string>('dashboard');
  const [navArg, setNavArg] = React.useState<any>(null);
  const [isSearchOpen, setIsSearchOpen] = React.useState<boolean>(false);

  // Global hotkey Ctrl+K / Cmd+K listener
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Redireciona para o Dashboard caso o usuário troque para um perfil sem acesso à aba ativa
  React.useEffect(() => {
    if (user && !canAccessModule(user, currentTab)) {
      setCurrentTab('dashboard');
    }
  }, [user, currentTab]);
  
  const [isAdmin, setIsAdmin] = React.useState<boolean>(() => {
    return localStorage.getItem('ops_v3_isAdmin') === 'true';
  });

  const handleToggleAdmin = (val: boolean) => {
    setIsAdmin(val);
    localStorage.setItem('ops_v3_isAdmin', val ? 'true' : 'false');
  };

  // Core state loaded from LocalStorage or defaults (using fresh v3 namespace to start completely empty)
  const [comissoes, setComissoes] = React.useState<Comissao[]>(() => {
    const saved = localStorage.getItem('ops_v3_comissoes');
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as Comissao[];
        const sanitized = parsed
          .filter(c => !['com_med_uem', 'com_dir_ufpr', 'com_eng_fag', 'com_adm_int'].includes(c.id))
          .map(c => ({
            ...c,
            courseStartDate: c.courseStartDate ? (c.courseStartDate.includes('-') ? c.courseStartDate.split('-')[0] : c.courseStartDate) : undefined,
            courseEndDate: c.courseEndDate ? (c.courseEndDate.includes('-') ? c.courseEndDate.split('-')[0] : c.courseEndDate) : undefined,
          }));
        return normalizeEntityList(sanitized);
      } catch (err) {
        console.error('Failed to parse saved comissoes:', err);
      }
    }
    localStorage.setItem('ops_v3_initialized', 'true');
    const norm = normalizeEntityList(INITIAL_COMISSOES);
    localStorage.setItem('ops_v3_comissoes', JSON.stringify(norm));
    return norm;
  });

  const [tarefas, setTarefas] = React.useState<Tarefa[]>(() => {
    const saved = localStorage.getItem('ops_v3_tarefas');
    if (saved) return normalizeEntityList(JSON.parse(saved));
    const norm = normalizeEntityList(INITIAL_TAREFAS);
    localStorage.setItem('ops_v3_tarefas', JSON.stringify(norm));
    return norm;
  });

  const [reunioes, setReunioes] = React.useState<Reuniao[]>(() => {
    const saved = localStorage.getItem('ops_v3_reunioes');
    if (saved) return normalizeEntityList(JSON.parse(saved));
    const norm = normalizeEntityList(INITIAL_REUNIOES);
    localStorage.setItem('ops_v3_reunioes', JSON.stringify(norm));
    return norm;
  });

  const [alertas, setAlertas] = React.useState<Alerta[]>(() => {
    const saved = localStorage.getItem('ops_v3_alertas');
    if (saved) return normalizeEntityList(JSON.parse(saved));
    const norm = normalizeEntityList(INITIAL_ALERTAS);
    localStorage.setItem('ops_v3_alertas', JSON.stringify(norm));
    return norm;
  });

  const [eventosAcademicos, setEventosAcademicos] = React.useState<CalendarioEvento[]>(() => {
    const saved = localStorage.getItem('ops_v3_eventos_academicos');
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as any[];
        const sanitized = parsed
          .filter(e => {
            const nameLower = (e.name || '').toLowerCase();
            if (nameLower.includes('inverno') || nameLower.includes('integração') || nameLower.includes('integracao')) {
              return false;
            }
            return true;
          })
          .map(e => {
            let eventType = e.eventType;
            if (eventType === 'holiday' || eventType === 'strike') {
              eventType = 'vacation';
            } else if (eventType === 'other') {
              eventType = 'academic_week';
            } else if (eventType !== 'vacation' && eventType !== 'exams' && eventType !== 'academic_week') {
              eventType = 'vacation';
            }
            return {
              ...e,
              eventType
            };
          });
        return normalizeEntityList(sanitized);
      } catch (err) {
        console.error('Failed to parse saved events:', err);
      }
    }
    const norm = normalizeEntityList(INITIAL_EVENTOS);
    localStorage.setItem('ops_v3_eventos_academicos', JSON.stringify(norm));
    return norm;
  });

  const [faculdades, setFaculdades] = React.useState<Faculdade[]>(() => {
    const LEGACY_DEMO_FAC_IDS = new Set([
      'fac_geral', 'fac_integrado', 'fac_fag', 'fac_ifpr', 'fac_uem',
      'fac_uems', 'fac_ufpr', 'fac_umfg', 'fac_unicampo', 'fac_unifatecie',
      'fac_unimeo', 'fac_unioeste', 'fac_unipar', 'fac_univel'
    ]);
    const saved = localStorage.getItem('ops_v3_faculdades');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const hasOnlyLegacyDefaults = parsed.every((f: Faculdade) => LEGACY_DEMO_FAC_IDS.has(f.id));
          if (hasOnlyLegacyDefaults) {
            localStorage.setItem('ops_v3_faculdades', JSON.stringify([]));
            return [];
          }
          return normalizeEntityList(parsed);
        }
      } catch (err) {
        console.error('Failed to parse saved faculdades:', err);
      }
    }
    const norm = normalizeEntityList(INITIAL_FACULDADES);
    localStorage.setItem('ops_v3_faculdades', JSON.stringify(norm));
    return norm;
  });

  const [periodosJustificativos, setPeriodosJustificativos] = React.useState<PeriodoJustificativo[]>(() => {
    const saved = localStorage.getItem('ops_v3_periodos_justificativos');
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as PeriodoJustificativo[];
        return normalizeEntityList(parsed.filter(per => !['per_initial_1', 'per_initial_2'].includes(per.id)));
      } catch (err) {
        console.error('Failed to parse saved periodos justificativos:', err);
      }
    }
    const initial: PeriodoJustificativo[] = [];
    localStorage.setItem('ops_v3_periodos_justificativos', JSON.stringify(initial));
    return initial;
  });

  const [preEventos, setPreEventos] = React.useState<PreEvento[]>(() => {
    const saved = localStorage.getItem('ops_v3_pre_eventos');
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as PreEvento[];
        return normalizeEntityList(parsed.filter(pe => !['pre_ev_1', 'pre_ev_2', 'pre_ev_3', 'pre_ev_4'].includes(pe.id)));
      } catch (err) {
        console.error('Failed to parse saved pre_eventos:', err);
      }
    }
    const norm = normalizeEntityList(INITIAL_PRE_EVENTOS);
    localStorage.setItem('ops_v3_pre_eventos', JSON.stringify(norm));
    return norm;
  });

  const didMountSyncRef = React.useRef<boolean>(false);
  const skipCloudSyncJsonRef = React.useRef<Map<string, string>>(new Map());

  React.useEffect(() => {
    const applyHydrated = (hydrated: Record<string, unknown> | null | undefined) => {
      if (!hydrated) return;

      if (Array.isArray(hydrated.ops_v3_comissoes)) {
        const norm = normalizeEntityList(hydrated.ops_v3_comissoes as Comissao[]);
        skipCloudSyncJsonRef.current.set('ops_v3_comissoes', JSON.stringify(norm));
        setComissoes(norm);
      }
      if (Array.isArray(hydrated.ops_v3_tarefas)) {
        const norm = normalizeEntityList(hydrated.ops_v3_tarefas as Tarefa[]);
        skipCloudSyncJsonRef.current.set('ops_v3_tarefas', JSON.stringify(norm));
        setTarefas(norm);
      }
      if (Array.isArray(hydrated.ops_v3_reunioes)) {
        const norm = normalizeEntityList(hydrated.ops_v3_reunioes as Reuniao[]);
        skipCloudSyncJsonRef.current.set('ops_v3_reunioes', JSON.stringify(norm));
        setReunioes(norm);
      }
      if (Array.isArray(hydrated.ops_v3_alertas)) {
        const norm = normalizeEntityList(hydrated.ops_v3_alertas as Alerta[]);
        skipCloudSyncJsonRef.current.set('ops_v3_alertas', JSON.stringify(norm));
        setAlertas(norm);
      }
      if (Array.isArray(hydrated.ops_v3_eventos_academicos)) {
        const norm = normalizeEntityList(hydrated.ops_v3_eventos_academicos as CalendarioEvento[]);
        skipCloudSyncJsonRef.current.set('ops_v3_eventos_academicos', JSON.stringify(norm));
        setEventosAcademicos(norm);
      }
      if (Array.isArray(hydrated.ops_v3_faculdades)) {
        const norm = normalizeEntityList(hydrated.ops_v3_faculdades as Faculdade[]);
        skipCloudSyncJsonRef.current.set('ops_v3_faculdades', JSON.stringify(norm));
        setFaculdades(norm);
      }
      if (Array.isArray(hydrated.ops_v3_periodos_justificativos)) {
        const norm = normalizeEntityList(hydrated.ops_v3_periodos_justificativos as PeriodoJustificativo[]);
        skipCloudSyncJsonRef.current.set('ops_v3_periodos_justificativos', JSON.stringify(norm));
        setPeriodosJustificativos(norm);
      }
      if (Array.isArray(hydrated.ops_v3_pre_eventos)) {
        const norm = normalizeEntityList(hydrated.ops_v3_pre_eventos as PreEvento[]);
        skipCloudSyncJsonRef.current.set('ops_v3_pre_eventos', JSON.stringify(norm));
        setPreEventos(norm);
      }
    };

    const handleHydratedEvent = (event: Event) => {
      const customEvent = event as CustomEvent<Record<string, unknown>>;
      applyHydrated(customEvent.detail);
    };

    window.addEventListener(CLOUD_HYDRATED_EVENT, handleHydratedEvent);
    void nexusCloudSync.hydrateFromCloud();

    let lastFocusRefresh = 0;
    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'hidden') return;
      const now = Date.now();
      if (now - lastFocusRefresh < 15000) return;
      const snap = nexusCloudSync.getSnapshot();
      if (!snap.hasHydrated || snap.pendingKeys.length > 0 || snap.status === 'saving') return;
      lastFocusRefresh = now;
      void nexusCloudSync.hydrateFromCloud({ silentRefresh: true });
    };

    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    return () => {
      window.removeEventListener(CLOUD_HYDRATED_EVENT, handleHydratedEvent);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, []);

  const persistOperationalKey = React.useCallback((key: string, data: unknown) => {
    const json = JSON.stringify(data);
    localStorage.setItem(key, json);
    if (skipCloudSyncJsonRef.current.get(key) === json) {
      skipCloudSyncJsonRef.current.delete(key);
      return;
    }
    if (!didMountSyncRef.current) return;
    nexusCloudSync.queueSaveKey(key, data);
  }, []);

  React.useEffect(() => {
    persistOperationalKey('ops_v3_pre_eventos', preEventos);
  }, [preEventos, persistOperationalKey]);

  // Gestão de Deslocamentos State and Persistence managed directly in module: useDeslocamentos()

  React.useEffect(() => {
    persistOperationalKey('ops_v3_periodos_justificativos', periodosJustificativos);
  }, [periodosJustificativos, persistOperationalKey]);

  // Sync state with LocalStorage + Cloud
  React.useEffect(() => {
    persistOperationalKey('ops_v3_comissoes', comissoes);
  }, [comissoes, persistOperationalKey]);

  React.useEffect(() => {
    persistOperationalKey('ops_v3_tarefas', tarefas);
  }, [tarefas, persistOperationalKey]);

  React.useEffect(() => {
    persistOperationalKey('ops_v3_reunioes', reunioes);
  }, [reunioes, persistOperationalKey]);

  React.useEffect(() => {
    persistOperationalKey('ops_v3_alertas', alertas);
  }, [alertas, persistOperationalKey]);

  React.useEffect(() => {
    persistOperationalKey('ops_v3_eventos_academicos', eventosAcademicos);
  }, [eventosAcademicos, persistOperationalKey]);

  React.useEffect(() => {
    persistOperationalKey('ops_v3_faculdades', faculdades);
  }, [faculdades, persistOperationalKey]);

  React.useEffect(() => {
    didMountSyncRef.current = true;
    return () => {
      didMountSyncRef.current = false;
    };
  }, []);

  // Reset function to clean slate
  const handleResetSystem = () => {
    if (window.confirm('Tem certeza de que deseja remover todos os dados cadastrados? Esta ação apagará todos os registros e manterá toda a estrutura e configurações do Nexus.')) {
      setComissoes([]);
      setTarefas([]);
      setReunioes([]);
      setAlertas([]);
      setEventosAcademicos([]);
      setPeriodosJustificativos([]);
      setPreEventos([]);
      setFaculdades(INITIAL_FACULDADES);
      DeslocamentosService.resetAllData();
      localStorage.setItem('ops_v3_comissoes', JSON.stringify([]));
      localStorage.setItem('ops_v3_tarefas', JSON.stringify([]));
      localStorage.setItem('ops_v3_reunioes', JSON.stringify([]));
      localStorage.setItem('ops_v3_alertas', JSON.stringify([]));
      localStorage.setItem('ops_v3_eventos_academicos', JSON.stringify([]));
      localStorage.setItem('ops_v3_periodos_justificativos', JSON.stringify([]));
      localStorage.setItem('ops_v3_pre_eventos', JSON.stringify([]));
      localStorage.setItem('ops_v3_faculdades', JSON.stringify(INITIAL_FACULDADES));
      localStorage.setItem('ops_v3_viagens', JSON.stringify(INITIAL_VIAGENS));
      localStorage.setItem('ops_v3_veiculo', JSON.stringify(INITIAL_VEICULO));
      localStorage.setItem('ops_v3_politica', JSON.stringify(INITIAL_REEMBOLSO_POLITICA));
      localStorage.setItem('ops_v3_rotas', JSON.stringify(INITIAL_ROTAS));
      localStorage.setItem('ops_v3_initialized', 'true');
      localStorage.removeItem('ops_v4_faculdades_pr_v2');
      
      // Also clear legacy keys
      localStorage.removeItem('ops_v2_comissoes');
      localStorage.removeItem('ops_v2_tarefas');
      localStorage.removeItem('ops_v2_reunioes');
      localStorage.removeItem('ops_v2_alertas');
      localStorage.removeItem('ops_v2_eventos_academicos');
      localStorage.removeItem('ops_v2_initialized');
      localStorage.removeItem('ops_comissoes');
      localStorage.removeItem('ops_tarefas');
      localStorage.removeItem('ops_reunioes');
      localStorage.removeItem('ops_alertas');
      
      window.location.reload();
    }
  };

  // Periodos Justificativos Mutators
  const handleAddPeriodoJustificativo = (p: Omit<PeriodoJustificativo, 'id'>) => {
    const newPeriodo = createBaseRecord(p);
    setPeriodosJustificativos(prev => [newPeriodo, ...prev]);
  };

  const handleUpdatePeriodoJustificativo = (updated: PeriodoJustificativo) => {
    setPeriodosJustificativos(prev => prev.map(p => p.id === updated.id ? updateBaseRecord(p, updated) : p));
  };

  const handleDeletePeriodoJustificativo = (id: string) => {
    setPeriodosJustificativos(prev => prev.filter(p => p.id !== id));
  };

  // Eventos Academicos Mutators
  const handleAddEventoAcademico = (newEvent: CalendarioEvento) => {
    const record = createBaseRecord(newEvent);
    setEventosAcademicos(prev => [record, ...prev]);
  };

  const handleUpdateEventoAcademico = (updatedEvent: CalendarioEvento) => {
    setEventosAcademicos(prev => prev.map(e => e.id === updatedEvent.id ? updateBaseRecord(e, updatedEvent) : e));
  };

  const handleDeleteEventoAcademico = (id: string) => {
    setEventosAcademicos(prev => prev.filter(e => e.id !== id));
  };

  // Pre Eventos Mutators
  const handleAddPreEvento = (p: Omit<PreEvento, 'id'>) => {
    const newPE = createBaseRecord(p);
    setPreEventos(prev => [newPE, ...prev]);
  };

  const handleUpdatePreEvento = (updated: PreEvento) => {
    setPreEventos(prev => prev.map(p => p.id === updated.id ? updateBaseRecord(p, updated) : p));
  };

  const handleDeletePreEvento = (id: string) => {
    setPreEventos(prev => prev.filter(p => p.id !== id));
  };

  // Faculdades Mutators
  const handleAddFaculdade = (name: string) => {
    const newFac = createBaseRecord({ name, active: true });
    setFaculdades(prev => [newFac, ...prev]);
  };

  const handleUpdateFaculdade = (id: string, name: string, active: boolean) => {
    setFaculdades(prev => prev.map(f => f.id === id ? updateBaseRecord(f, { name, active }) : f));
  };

  // Deslocamentos Mutators managed directly by useDeslocamentos hook inside GestaoDeslocamentos

  // PROACTIVE ACTIONS / STATE MUTATORS

  // 1. Task Toggling
  const handleToggleTask = (id: string) => {
    const task = tarefas.find(t => t.id === id);
    if (task) {
      const isNowDone = !task.done;
      if (isNowDone) {
        eventBus.publish({
          id: generateUUID(),
          type: DOMAIN_EVENT_TYPES.TAREFA_COMPLETED,
          timestamp: new Date().toISOString(),
          originModule: 'central_tarefas',
          payload: {
            comissaoId: task.linkedComissaoId,
            title: 'Tarefa Concluída',
            description: `Tarefa concluída: "${task.text}"`,
            text: task.text
          }
        });
      }
    }
    setTarefas(prev => prev.map(t => t.id === id ? updateBaseRecord(t, { done: !t.done }) : t));
  };

  const handleCompleteTask = (id: string) => {
    const task = tarefas.find(t => t.id === id);
    if (task) {
      eventBus.publish({
        id: generateUUID(),
        type: DOMAIN_EVENT_TYPES.TAREFA_COMPLETED,
        timestamp: new Date().toISOString(),
        originModule: 'central_tarefas',
        payload: {
          comissaoId: task.linkedComissaoId,
          title: 'Tarefa Concluída',
          description: `Tarefa concluída: "${task.text}"`,
          text: task.text
        }
      });
    }
    setTarefas(prev => prev.map(t => t.id === id ? updateBaseRecord(t, { done: true }) : t));
  };

  const handleAddTask = (newTask: Tarefa) => {
    const record = createBaseRecord(newTask);
    setTarefas(prev => [record, ...prev]);

    eventBus.publish({
      id: generateUUID(),
      type: DOMAIN_EVENT_TYPES.TAREFA_CREATED,
      timestamp: new Date().toISOString(),
      originModule: 'central_tarefas',
      payload: {
        comissaoId: newTask.linkedComissaoId,
        title: 'Tarefa Criada',
        description: `Nova tarefa cadastrada: "${newTask.text}"`,
        text: newTask.text
      }
    });
  };

  const handleDeleteTask = (id: string) => {
    setTarefas(prev => prev.filter(t => t.id !== id));
  };

  const handleUpdateTask = (updatedTask: Tarefa) => {
    setTarefas(prev => prev.map(t => t.id === updatedTask.id ? updateBaseRecord(t, updatedTask) : t));
  };

  // 2. Add New Commission
  const handleAddComissao = (newComissao: Comissao) => {
    const record = createBaseRecord(newComissao);
    setComissoes(prev => [record, ...prev]);
  };

  const handleDeleteComissao = (id: string) => {
    setComissoes(prev => prev.filter(c => c.id !== id));
  };

  const handleUpdateComissao = (updatedComissao: Comissao) => {
    setComissoes(prev => prev.map(c => c.id === updatedComissao.id ? updateBaseRecord(c, updatedComissao) : c));
  };

  // 3. Document Status Update with Proactive Resolvers
  const handleUpdateDocumentStatus = (comissaoId: string, docId: string, newStatus: 'pending' | 'sent' | 'signed') => {
    setComissoes(prev => prev.map(c => {
      if (c.id === comissaoId) {
        const updatedDocs = c.documents.map(d => d.id === docId ? { ...d, status: newStatus } : d);
        
        // Proactive validation: check if all documents of critical classes are now signed
        const hasPendingDocs = updatedDocs.some(d => d.status !== 'signed');
        
        let statusAlert = c.statusAlert;
        let alertReason = c.alertReason;

        if (!hasPendingDocs && c.statusAlert !== 'green') {
          // If the alert was due to a contract issue, clear it!
          if (c.alertReason?.toLowerCase().includes('contrato') || c.alertReason?.toLowerCase().includes('document')) {
            statusAlert = 'green';
            alertReason = undefined;
          }
        }

        return {
          ...c,
          documents: updatedDocs,
          statusAlert,
          alertReason
        };
      }
      return c;
    }));

    // Auto resolve related alerts in system
    if (newStatus === 'signed') {
      setAlertas(prev => prev.map(al => {
        if (al.linkedComissaoId === comissaoId && al.actionType === 'document') {
          return { ...al, resolved: true };
        }
        return al;
      }));
      // Remove resolved from active list
      setAlertas(prev => prev.filter(al => !(al.linkedComissaoId === comissaoId && al.actionType === 'document')));
    }
  };

  const handleResolveDocument = (comissaoId: string, docId: string) => {
    handleUpdateDocumentStatus(comissaoId, docId, 'signed');
  };

  // 4. Proactive Contact Registrar (Solves Contact Exceeded Alerts!)
  const handleRegisterContact = (comissaoId: string) => {
    const todayStr = getTodayStrSaoPaulo();
    const nextDateStr = addDaysToDate(todayStr, 7);

    setComissoes(prev => prev.map(c => {
      if (c.id === comissaoId) {
        let statusAlert = c.statusAlert;
        let alertReason = c.alertReason;

        // If class was yellow or red due to contact coldness, restore health!
        if (c.alertReason?.toLowerCase().includes('contato') || c.alertReason?.toLowerCase().includes('esfriando')) {
          statusAlert = 'green';
          alertReason = undefined;
        }

        return {
          ...c,
          lastContactDate: todayStr,
          nextContactDate: nextDateStr, // Reset frequency
          statusAlert,
          alertReason
        };
      }
      return c;
    }));

    // Auto resolve system alerts
    setAlertas(prev => prev.filter(al => !(al.linkedComissaoId === comissaoId && al.actionType === 'contact')));

    // Create an automated history log task
    const logTask = createBaseRecord({
      text: `Histórico: Contato de relacionamento realizado com sucesso com a comissão do comitê.`,
      dueDate: todayStr,
      done: true, // Marked as complete
      priority: 'low',
      category: 'relacionamento',
      linkedComissaoId: comissaoId
    });
    setTarefas(prev => [logTask, ...prev]);
  };

  // 5. Checklist Toggling
  const handleToggleChecklistItem = (comissaoId: string, checklistId: string, itemId: string) => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const dateStr = `${year}-${month}-${day}`;

    const formattedDate = now.toLocaleDateString('pt-BR');
    const formattedTime = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    const fullCompletedStr = `${formattedDate} às ${formattedTime}`;

    const operatorName = user?.name || 'Operador';

    setComissoes(prev => prev.map(c => {
      if (c.id === comissaoId) {
        let itemText = '';
        let isMarkedDone = false;

        const updatedChecklists = c.checklists.map(chk => {
          if (chk.id === checklistId) {
            return {
              ...chk,
              items: chk.items.map(item => {
                if (item.id === itemId) {
                  itemText = item.text;
                  isMarkedDone = !item.done;
                  if (isMarkedDone) {
                    return {
                      ...item,
                      done: true,
                      completedAt: fullCompletedStr,
                      completedBy: operatorName
                    };
                  } else {
                    return {
                      ...item,
                      done: false,
                      completedAt: undefined,
                      completedBy: undefined
                    };
                  }
                }
                return item;
              })
            };
          }
          return chk;
        });

        // Add history entry
        const historyEntry = {
          id: `hist_chk_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
          date: dateStr,
          description: isMarkedDone
            ? `${operatorName} concluiu o marco operacional: "${itemText}" às ${formattedTime}.`
            : `${operatorName} reabriu o marco operacional: "${itemText}" às ${formattedTime}.`
        };

        const existingHistory = c.commissionHistory || [];

        return {
          ...c,
          checklists: updatedChecklists,
          commissionHistory: [...existingHistory, historyEntry]
        };
      }
      return c;
    }));
  };

  // 6. Agenda/Reunião Add (with Proactive Prep Tasks & History Logging)
  const handleAddReuniao = (newReuniao: Reuniao) => {
    const record = createBaseRecord(newReuniao);
    setReunioes(prev => [record, ...prev]);

    eventBus.publish({
      id: generateUUID(),
      type: DOMAIN_EVENT_TYPES.REUNIAO_CREATED,
      timestamp: new Date().toISOString(),
      originModule: 'agenda',
      payload: {
        comissaoId: record.linkedComissaoId,
        title: 'Reunião Agendada',
        description: `Compromisso agendado: "${record.title}"`,
        reuniaoTitle: record.title,
        dateTime: record.dateTime
      }
    });

    // Proactive Action: Auto create task to prepare the meeting agenda!
    const prepTask = createBaseRecord({
      text: `Preparar pauta técnica para compromisso: "${record.title}"`,
      dueDate: record.dateTime.split('T')[0],
      done: false,
      priority: 'medium',
      category: 'evento',
      linkedComissaoId: record.linkedComissaoId
    });

    setTarefas(prev => [prepTask, ...prev]);

    // Link activity to the Turma history if linkedComissaoId exists
    if (newReuniao.linkedComissaoId) {
      const todayStr = getTodayStrSaoPaulo();
      const typeLabel = newReuniao.type === 'meet' ? 'Meet' : newReuniao.type === 'presencial' ? 'Presencial' : 'Pessoal';
      const formattedDate = newReuniao.dateTime.replace('T', ' às ');
      const historyEntry = {
        id: `hist_meet_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        date: todayStr,
        description: `[Agenda] Compromisso agendado (${typeLabel}): "${newReuniao.title}" para ${formattedDate}.`
      };

      setComissoes(prev => prev.map(c => {
        if (c.id === newReuniao.linkedComissaoId) {
          return {
            ...c,
            commissionHistory: [...(c.commissionHistory || []), historyEntry]
          };
        }
        return c;
      }));
    }
  };

  // 7. Complete / Update Meeting Status with Automatic History Logging
  const handleUpdateReuniaoStatus = (id: string, status: 'scheduled' | 'completed' | 'cancelled') => {
    setReunioes(prev => prev.map(r => r.id === id ? updateBaseRecord(r, { status }) : r));

    const r = reunioes.find(m => m.id === id);

    if (r) {
      const eventType = status === 'completed' ? DOMAIN_EVENT_TYPES.REUNIAO_COMPLETED : DOMAIN_EVENT_TYPES.REUNIAO_UPDATED;
      const titleText = status === 'completed' ? 'Reunião Concluída' : status === 'cancelled' ? 'Reunião Cancelada' : 'Reunião Reagendada';
      eventBus.publish({
        id: generateUUID(),
        type: eventType,
        timestamp: new Date().toISOString(),
        originModule: 'agenda',
        payload: {
          comissaoId: r.linkedComissaoId,
          title: titleText,
          description: `Compromisso "${r.title}" foi marcado como ${status === 'completed' ? 'concluído' : status}.`,
          reuniaoTitle: r.title,
          status
        }
      });
    }

    if (r && r.linkedComissaoId) {
      const todayStr = getTodayStrSaoPaulo();
      const statusText = status === 'completed' ? 'Concluído/Realizado' : status === 'cancelled' ? 'Cancelado' : 'Reagendado/Agendado';
      const historyEntry = {
        id: `hist_meet_st_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        date: todayStr,
        description: `[Agenda] Compromisso "${r.title}" foi marcado como ${statusText}.`
      };

      setComissoes(prev => prev.map(c => {
        if (c.id === r.linkedComissaoId) {
          return {
            ...c,
            lastContactDate: status === 'completed' ? todayStr : c.lastContactDate,
            commissionHistory: [...(c.commissionHistory || []), historyEntry]
          };
        }
        return c;
      }));

      if (status === 'completed') {
        handleRegisterContact(r.linkedComissaoId);
      }
    }
  };

  // 7b. Update Full Appointment Details
  const handleUpdateReuniao = (updatedReuniao: Reuniao) => {
    setReunioes(prev => prev.map(r => r.id === updatedReuniao.id ? updateBaseRecord(r, updatedReuniao) : r));

    eventBus.publish({
      id: generateUUID(),
      type: DOMAIN_EVENT_TYPES.REUNIAO_UPDATED,
      timestamp: new Date().toISOString(),
      originModule: 'agenda',
      payload: {
        comissaoId: updatedReuniao.linkedComissaoId,
        title: 'Reunião Reagendada/Atualizada',
        description: `Compromisso "${updatedReuniao.title}" foi atualizado.`,
        reuniaoTitle: updatedReuniao.title
      }
    });

    if (updatedReuniao.linkedComissaoId) {
      const todayStr = getTodayStrSaoPaulo();
      const historyEntry = {
        id: `hist_meet_up_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        date: todayStr,
        description: `[Agenda] Compromisso atualizado: "${updatedReuniao.title}".`
      };

      setComissoes(prev => prev.map(c => {
        if (c.id === updatedReuniao.linkedComissaoId) {
          return {
            ...c,
            commissionHistory: [...(c.commissionHistory || []), historyEntry]
          };
        }
        return c;
      }));
    }
  };

  // 7c. Delete Appointment
  const handleDeleteReuniao = (id: string) => {
    setReunioes(prev => prev.filter(r => r.id !== id));
  };

  // 8. Update Commission Phase
  const handleUpdatePhase = (id: string, newPhase: Phase, signatureDate?: string) => {
    const todayStr = getTodayStrSaoPaulo();
    setComissoes(prev => prev.map(c => {
      if (c.id === id) {
        const updated = { ...c, phase: newPhase };
        if (newPhase === 'contrato') {
          updated.signatureDate = signatureDate || todayStr;
        }
        return updated;
      }
      return c;
    }));

    const targetComissao = comissoes.find(c => c.id === id);
    const comName = targetComissao ? targetComissao.name : 'Turma';

    // Proactive task generation when phase changes!
    let newTasks: Tarefa[] = [];
    let newAlerts: Alerta[] = [];

    if (newPhase === 'contrato') {
      const sigDate = signatureDate || todayStr;
      
      // Auto-generate Graduation Journey reminders based on signatureDate
      const reminders = [
        {
          text: `[Jornada] Alinhamento Inicial com a comissão para alinhar cronograma de planejamento`,
          days: 15,
          priority: 'medium' as const,
          category: 'relacionamento' as const
        },
        {
          text: `[Jornada] Verificar andamento da abertura da conta bancária e CNPJ da comissão`,
          days: 45,
          priority: 'medium' as const,
          category: 'operacao' as const
        },
        {
          text: `[Jornada] Divulgação ativa e início das vendas de adesões (campanha de vendas)`,
          days: 60,
          priority: 'high' as const,
          category: 'comercial' as const
        },
        {
          text: `[Jornada] Acompanhamento da primeira assembleia geral e engajamento da turma`,
          days: 90,
          priority: 'low' as const,
          category: 'relacionamento' as const
        },
        {
          text: `[Jornada] Momento ideal para planejar Pré-Evento (Meio de Curso) - Fornecedores e buffet`,
          days: 180,
          priority: 'high' as const,
          category: 'evento' as const
        },
        {
          text: `[Jornada] Realizar auditoria geral de contratos de fornecedores de pré-evento`,
          days: 270,
          priority: 'medium' as const,
          category: 'documento' as const
        }
      ];

      reminders.forEach((r, idx) => {
        newTasks.push({
          id: `journey_task_${id}_${idx}_${Date.now()}`,
          text: `${comName}: ${r.text}`,
          dueDate: addDaysToDate(sigDate, r.days),
          done: false,
          priority: r.priority,
          category: r.category,
          linkedComissaoId: id
        });
      });

      // Also generate a dynamic assistant system Alerta for high priority!
      newAlerts.push({
        id: `journey_alert_sig_${id}_${Date.now()}`,
        title: `Contrato de ${comName} Assinado`,
        type: 'info',
        description: `Contrato assinado em ${sigDate}. Atividades e prazos da jornada gerados com base nesta data.`,
        actionText: 'Ver Turma',
        actionType: 'checklist',
        linkedComissaoId: id,
        resolved: false
      });

      // Warning when the Pré-Evento planning date is approaching or due!
      const preEventPlanDate = addDaysToDate(sigDate, 180);
      newAlerts.push({
        id: `journey_alert_pre_ev_${id}_${Date.now()}`,
        title: `Planejamento Pré-Evento (${comName})`,
        type: 'warning',
        description: `Aproximação do momento ideal para iniciar o planejamento do Pré-Evento (Meio de Curso) para ${comName} (Sugerido: ${preEventPlanDate}).`,
        actionText: 'Planejar',
        actionType: 'visit',
        linkedComissaoId: id,
        resolved: false
      });
    } else if (newPhase === 'arrecadacao') {
      newTasks.push({
        id: `auto_phase_arr_${id}_${Date.now()}`,
        text: `${comName}: Fase Arrecadação - Lançar lote de adesões e liberar link de pagamento coletivo`,
        dueDate: todayStr,
        done: false,
        priority: 'high',
        category: 'financeiro',
        linkedComissaoId: id,
        createdAt: new Date().toISOString()
      });
    } else if (newPhase === 'pre_evento') {
      newTasks.push({
        id: `auto_phase_prev_${id}_${Date.now()}`,
        text: `${comName}: Fase Pré-Evento - Realizar auditoria geral de contratos de fornecedores e buffet`,
        dueDate: todayStr,
        done: false,
        priority: 'high',
        category: 'evento',
        linkedComissaoId: id,
        createdAt: new Date().toISOString()
      });
    }

    if (newTasks.length > 0) {
      setTarefas(prev => [...newTasks, ...prev]);
    }
    if (newAlerts.length > 0) {
      setAlertas(prev => [...newAlerts, ...prev]);
    }
  };

  const handleResolveAlert = (alertId: string) => {
    const alert = alertas.find(a => a.id === alertId);
    if (alert && alert.linkedComissaoId) {
      handleRegisterContact(alert.linkedComissaoId);
    }
    setAlertas(prev => prev.filter(al => al.id !== alertId));
  };

  // Navigation controller with dynamic page scroll state logic
  const handleNavigate = (tab: string, arg?: any) => {
    if (tab === 'tarefas' || tab === 'central_tarefas' || tab === 'prioridades') {
      setCurrentTab('planejamento');
      setNavArg({ subTab: 'prioridades', ...(typeof arg === 'object' ? arg : { filterTimeline: arg }) });
    } else if (tab === 'tarefas_atrasadas') {
      setCurrentTab('planejamento');
      setNavArg({ subTab: 'prioridades', filterTimeline: 'overdue' });
    } else if (tab === 'tarefas_hoje') {
      setCurrentTab('planejamento');
      setNavArg({ subTab: 'prioridades', filterTimeline: 'today' });
    } else if (tab === 'agenda' || tab === 'calendario' || tab === 'compromissos') {
      setCurrentTab('planejamento');
      setNavArg({ subTab: 'agenda', ...(typeof arg === 'object' ? arg : {}) });
    } else if (tab === 'preeventos' || tab === 'pre_eventos') {
      setCurrentTab('planejamento');
      setNavArg({ subTab: 'checklist', ...(typeof arg === 'object' ? arg : { selectedPreEventoId: arg }) });
    } else {
      setCurrentTab(tab);
      if (arg) {
        setNavArg(arg);
      } else {
        setNavArg(null);
      }
    }
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-slate-100 font-sans antialiased bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(201,162,39,0.05),rgba(11,11,11,0))]">
      <Header
        comissoes={comissoes}
        tarefas={tarefas}
        reunioes={reunioes}
        activeAlertsCount={alertas.length}
        completedTasksCount={tarefas.filter(t => t.done).length}
        totalTasksCount={tarefas.length}
        onNavigate={handleNavigate}
        currentTab={currentTab}
        isAdmin={isAdmin}
        onToggleAdmin={handleToggleAdmin}
        onOpenSearch={() => setIsSearchOpen(true)}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Tab view controllers */}
        <div className="transition-all duration-300">
          {currentTab === 'dashboard' && (
            <ExecutiveDashboard
              comissoesProp={comissoes}
              tarefasProp={tarefas}
              reunioesProp={reunioes}
              eventosAcademicosProp={eventosAcademicos}
              alertasProp={alertas}
              onNavigateToTab={handleNavigate}
              onUpdateReuniaoStatus={handleUpdateReuniaoStatus}
              onSaveReuniao={handleUpdateReuniao}
              onDeleteReuniao={handleDeleteReuniao}
              onToggleTask={handleToggleTask}
              onCompleteTask={handleCompleteTask}
              onSaveTask={handleUpdateTask}
              onDeleteTask={handleDeleteTask}
              onAddTask={handleAddTask}
              onRegisterContact={handleRegisterContact}
            />
          )}

          {currentTab === 'central360' && (
            <Central360
              initialComissaoId={navArg}
              comissoesProp={comissoes}
              tarefasProp={tarefas}
              reunioesProp={reunioes}
              alertasProp={alertas}
              onNavigateToTab={handleNavigate}
            />
          )}

          {currentTab === 'turmas' && (
            <TurmasWorkspace
              comissoes={comissoes}
              eventosAcademicos={eventosAcademicos}
              faculdades={faculdades}
              periodosJustificativos={periodosJustificativos}
              onAddComissao={handleAddComissao}
              onDeleteComissao={handleDeleteComissao}
              onUpdateComissao={handleUpdateComissao}
              onUpdatePhase={handleUpdatePhase}
              onRegisterContact={handleRegisterContact}
              onToggleChecklistItem={handleToggleChecklistItem}
              onUpdateDocumentStatus={handleUpdateDocumentStatus}
              selectedCommissionIdFromArg={navArg}
              onClearNavArg={() => setNavArg(null)}
            />
          )}

          {currentTab === 'planejamento' && (
            <Planejamento
              reunioes={reunioes}
              comissoes={comissoes}
              tarefas={tarefas}
              periodosJustificativos={periodosJustificativos}
              onAddPeriodoJustificativo={handleAddPeriodoJustificativo}
              onUpdatePeriodoJustificativo={handleUpdatePeriodoJustificativo}
              onDeletePeriodoJustificativo={handleDeletePeriodoJustificativo}
              onAddReuniao={handleAddReuniao}
              onUpdateReuniaoStatus={handleUpdateReuniaoStatus}
              onUpdateReuniao={handleUpdateReuniao}
              onDeleteReuniao={handleDeleteReuniao}
              onNavigateToTab={handleNavigate}
              onAddTask={handleAddTask}
              onToggleTask={handleToggleTask}
              onDeleteTask={handleDeleteTask}
              onSaveTask={handleUpdateTask}
              onToggleChecklistItem={handleToggleChecklistItem}
              preEventos={preEventos}
              onAddPreEvento={handleAddPreEvento}
              onUpdatePreEvento={handleUpdatePreEvento}
              onDeletePreEvento={handleDeletePreEvento}
              selectedPreEventoIdFromArg={navArg}
              onClearNavArg={() => setNavArg(null)}
            />
          )}

          {currentTab === 'comercial' && (
            <Comercial
              comissoes={comissoes}
              onUpdateComissao={handleUpdateComissao}
              onNavigateToTab={handleNavigate}
            />
          )}

          {currentTab === 'deslocamentos' && (
            <GestaoDeslocamentos
              comissoes={comissoes}
              faculdades={faculdades}
              onNavigateToTab={handleNavigate}
            />
          )}

          {currentTab === 'configuracoes' && (
            <Configuracoes
              faculdades={faculdades}
              onAddFaculdade={handleAddFaculdade}
              onUpdateFaculdade={handleUpdateFaculdade}
              eventosAcademicos={eventosAcademicos}
              comissoes={comissoes}
              onAddEvento={handleAddEventoAcademico}
              onUpdateEvento={handleUpdateEventoAcademico}
              onDeleteEvento={handleDeleteEventoAcademico}
            />
          )}
        </div>
      </main>

      {/* Footer Branding */}
      <footer className="border-t border-[#2A2A2A] mt-16 py-8 font-sans text-xs text-[#7A7A7A] text-center bg-[#0B0B0B]/40">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="tracking-wide">Nexus • Versão 3.0</p>
          {isAdmin ? (
            <div className="flex flex-wrap items-center gap-3 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <button 
                onClick={handleResetSystem}
                className="text-[10px] font-mono tracking-wider text-[#C0392B] hover:text-[#E74C3C] bg-transparent hover:bg-[#C0392B]/5 border border-[#C0392B]/20 rounded px-3 py-1.5 transition-all cursor-pointer uppercase font-bold"
              >
                Limpar Todos os Dados
              </button>
            </div>
          ) : (
            <span className="text-[10px] font-mono text-[#444]">Modo Operador Principal</span>
          )}
        </div>
      </footer>

      {/* Global Search Modal */}
      <GlobalSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        comissoes={comissoes}
        faculdades={faculdades}
        tarefas={tarefas}
        reunioes={reunioes}
        onNavigate={handleNavigate}
      />
    </div>
  );
}
