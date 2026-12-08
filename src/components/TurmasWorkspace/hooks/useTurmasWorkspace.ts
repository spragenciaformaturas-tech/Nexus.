import { useState, useMemo, useEffect, useCallback } from 'react';
import { 
  Comissao, Phase, Documento, Checklist, BonusRule, 
  CalendarioEvento, Faculdade, PeriodoJustificativo,
  WorkspaceTab, TurmaWorkspaceFilters
} from '../types/types';
import { filterTurmas, getAvailableCourses, getAvailableUniversities, getAvailableCities } from '../utils/turmasWorkspaceFilters';
import { calculatePortfolioSummary, calculateTurma360Metrics } from '../utils/turmasWorkspaceCalcs';
import { TurmasWorkspaceService } from '../services/turmasWorkspaceService';
import { getTodayStrSaoPaulo } from '../../../utils/dateUtils';
import { eventBus } from '../../../core/events/EventBus';
import { DOMAIN_EVENT_TYPES } from '../../../core/events/EventTypes';
import { generateUUID } from '../../../utils/entityUtils';

interface UseTurmasWorkspaceProps {
  comissoesProp?: Comissao[];
  faculdadesProp?: Faculdade[];
  eventosAcademicosProp?: CalendarioEvento[];
  periodosJustificativosProp?: PeriodoJustificativo[];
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

export function useTurmasWorkspace({
  comissoesProp,
  faculdadesProp,
  eventosAcademicosProp = [],
  periodosJustificativosProp = [],
  onAddComissao,
  onDeleteComissao,
  onUpdateComissao,
  onUpdatePhase,
  onRegisterContact,
  onToggleChecklistItem,
  onUpdateDocumentStatus,
  selectedCommissionIdFromArg,
  onClearNavArg
}: UseTurmasWorkspaceProps = {}) {
  // Today ISO String
  const todayStr = useMemo(() => getTodayStrSaoPaulo(), []);

  // Internal comissoes fallback
  const [internalComissoes, setInternalComissoes] = useState<Comissao[]>(() => {
    return comissoesProp || TurmasWorkspaceService.getComissoes();
  });

  const comissoes = comissoesProp || internalComissoes;

  // Internal faculdades fallback
  const [internalFaculdades, setInternalFaculdades] = useState<Faculdade[]>(() => {
    return faculdadesProp || TurmasWorkspaceService.getFaculdades();
  });

  const faculdades = faculdadesProp || internalFaculdades;

  // Tab & Selection state
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('portfolio');
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);

  // Synchronize navigation args
  useEffect(() => {
    if (selectedCommissionIdFromArg) {
      setSelectedClassId(selectedCommissionIdFromArg);
      setActiveTab('jornada');
      if (onClearNavArg) onClearNavArg();
    }
  }, [selectedCommissionIdFromArg, onClearNavArg]);

  // Filters State
  const [filters, setFilters] = useState<TurmaWorkspaceFilters>({
    searchTerm: '',
    phaseFilter: 'all',
    statusFilter: 'all',
    courseFilter: 'all',
    universityFilter: 'all',
    cityFilter: 'all'
  });

  const updateFilter = useCallback((key: keyof TurmaWorkspaceFilters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  }, []);

  const clearFilters = useCallback(() => {
    setFilters({
      searchTerm: '',
      phaseFilter: 'all',
      statusFilter: 'all',
      courseFilter: 'all',
      universityFilter: 'all',
      cityFilter: 'all'
    });
  }, []);

  // Modals & Drawers
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingComissao, setEditingComissao] = useState<Comissao | null>(null);
  const [showSignaturePrompt, setShowSignaturePrompt] = useState(false);
  const [signaturePromptComissaoId, setSignaturePromptComissaoId] = useState<string | null>(null);
  const [tempNextPhase, setTempNextPhase] = useState<Phase | null>(null);
  const [selectedSignatureDate, setSelectedSignatureDate] = useState<string>(todayStr);
  const [showSimulator, setShowSimulator] = useState(false);

  // Derived filtered comissoes
  const filteredComissoes = useMemo(() => {
    return filterTurmas(comissoes, filters);
  }, [comissoes, filters]);

  // Available filter options
  const availableCourses = useMemo(() => getAvailableCourses(comissoes), [comissoes]);
  const availableUniversities = useMemo(() => getAvailableUniversities(comissoes), [comissoes]);
  const availableCities = useMemo(() => getAvailableCities(comissoes), [comissoes]);

  // Portfolio Summary
  const portfolioSummary = useMemo(() => {
    return calculatePortfolioSummary(comissoes);
  }, [comissoes]);

  // Currently selected comissao
  const selectedComissao = useMemo(() => {
    if (!selectedClassId) return null;
    return comissoes.find(c => c.id === selectedClassId) || null;
  }, [comissoes, selectedClassId]);

  // Currently selected comissao 360° metrics
  const selectedComissao360Metrics = useMemo(() => {
    if (!selectedComissao) return null;
    return calculateTurma360Metrics(selectedComissao, todayStr);
  }, [selectedComissao, todayStr]);

  // Handlers
  const handleSelectCommission = useCallback((id: string) => {
    setSelectedClassId(id);
    setActiveTab('jornada');
  }, []);

  const handleCreateComissao = useCallback((comissaoData: Omit<Comissao, 'id'>) => {
    const created = TurmasWorkspaceService.createComissao(comissaoData);
    if (onAddComissao) {
      onAddComissao(created);
    } else {
      setInternalComissoes(prev => {
        const next = [created, ...prev];
        TurmasWorkspaceService.saveComissoes(next);
        return next;
      });
    }
    setShowAddModal(false);
  }, [onAddComissao]);

  const handleUpdateComissaoRecord = useCallback((updated: Comissao) => {
    if (onUpdateComissao) {
      onUpdateComissao(updated);
    } else {
      setInternalComissoes(prev => {
        const next = prev.map(c => c.id === updated.id ? updated : c);
        TurmasWorkspaceService.saveComissoes(next);
        return next;
      });
    }
    setEditingComissao(null);
  }, [onUpdateComissao]);

  const handleDeleteComissaoRecord = useCallback((id: string) => {
    if (onDeleteComissao) {
      onDeleteComissao(id);
    } else {
      setInternalComissoes(prev => {
        const next = prev.filter(c => c.id !== id);
        TurmasWorkspaceService.saveComissoes(next);
        return next;
      });
    }
    if (selectedClassId === id) setSelectedClassId(null);
  }, [onDeleteComissao, selectedClassId]);

  const handlePhaseChangeSelect = useCallback((comissaoId: string, newPhase: Phase) => {
    if (newPhase === 'contrato') {
      setSignaturePromptComissaoId(comissaoId);
      setTempNextPhase('contrato');
      setSelectedSignatureDate(todayStr);
      setShowSignaturePrompt(true);
    } else {
      if (onUpdatePhase) {
        onUpdatePhase(comissaoId, newPhase);
      } else {
        setInternalComissoes(prev => {
          const next = prev.map(c => {
            if (c.id === comissaoId) {
              return TurmasWorkspaceService.updatePhase(c, newPhase);
            }
            return c;
          });
          TurmasWorkspaceService.saveComissoes(next);
          return next;
        });
      }
    }
  }, [onUpdatePhase, todayStr]);

  const handleConfirmSignatureDate = useCallback(() => {
    if (signaturePromptComissaoId && tempNextPhase) {
      if (onUpdatePhase) {
        onUpdatePhase(signaturePromptComissaoId, tempNextPhase, selectedSignatureDate);
      } else {
        setInternalComissoes(prev => {
          const next = prev.map(c => {
            if (c.id === signaturePromptComissaoId) {
              return TurmasWorkspaceService.updatePhase(c, tempNextPhase, selectedSignatureDate);
            }
            return c;
          });
          TurmasWorkspaceService.saveComissoes(next);
          return next;
        });
      }
    }
    setShowSignaturePrompt(false);
    setSignaturePromptComissaoId(null);
    setTempNextPhase(null);
  }, [signaturePromptComissaoId, tempNextPhase, selectedSignatureDate, onUpdatePhase]);

  const handleQuickRegisterContact = useCallback((comissaoId: string) => {
    if (onRegisterContact) {
      onRegisterContact(comissaoId);
    } else {
      setInternalComissoes(prev => {
        const next = prev.map(c => {
          if (c.id === comissaoId) {
            return TurmasWorkspaceService.registerContact(c);
          }
          return c;
        });
        TurmasWorkspaceService.saveComissoes(next);
        return next;
      });
    }
  }, [onRegisterContact]);

  const handleToggleChecklistItemAction = useCallback((comissaoId: string, checklistId: string, itemId: string) => {
    eventBus.publish({
      id: generateUUID(),
      type: DOMAIN_EVENT_TYPES.CHECKLIST_UPDATED,
      timestamp: new Date().toISOString(),
      originModule: 'workspace',
      payload: {
        comissaoId,
        checklistId,
        itemId,
        title: 'Checklist Atualizado',
        description: 'Item do checklist da turma foi atualizado.'
      }
    });

    if (onToggleChecklistItem) {
      onToggleChecklistItem(comissaoId, checklistId, itemId);
    } else {
      setInternalComissoes(prev => {
        const next = prev.map(c => {
          if (c.id === comissaoId) {
            const updatedChecklists = c.checklists.map(chk => {
              if (chk.id === checklistId) {
                return {
                  ...chk,
                  items: chk.items.map(item => {
                    if (item.id === itemId) {
                      const isDone = !item.done;
                      return {
                        ...item,
                        done: isDone,
                        completedAt: isDone ? new Date().toLocaleDateString('pt-BR') : undefined
                      };
                    }
                    return item;
                  })
                };
              }
              return chk;
            });
            return { ...c, checklists: updatedChecklists };
          }
          return c;
        });
        TurmasWorkspaceService.saveComissoes(next);
        return next;
      });
    }
  }, [onToggleChecklistItem]);

  const handleUpdateDocumentStatusAction = useCallback((comissaoId: string, docId: string, newStatus: 'pending' | 'sent' | 'signed') => {
    const statusLabels: Record<string, string> = { pending: 'Pendente', sent: 'Enviado', signed: 'Assinado' };
    eventBus.publish({
      id: generateUUID(),
      type: DOMAIN_EVENT_TYPES.DOCUMENT_UPDATED,
      timestamp: new Date().toISOString(),
      originModule: 'workspace',
      payload: {
        comissaoId,
        docId,
        newStatus,
        title: 'Documento Atualizado',
        description: `Status do documento alterado para "${statusLabels[newStatus] || newStatus}".`
      }
    });

    if (onUpdateDocumentStatus) {
      onUpdateDocumentStatus(comissaoId, docId, newStatus);
    } else {
      setInternalComissoes(prev => {
        const next = prev.map(c => {
          if (c.id === comissaoId) {
            const updatedDocs = c.documents.map(d => {
              if (d.id === docId) {
                return { ...d, status: newStatus };
              }
              return d;
            });
            return { ...c, documents: updatedDocs };
          }
          return c;
        });
        TurmasWorkspaceService.saveComissoes(next);
        return next;
      });
    }
  }, [onUpdateDocumentStatus]);

  return {
    todayStr,
    comissoes,
    faculdades,
    eventosAcademicos: eventosAcademicosProp,
    periodosJustificativos: periodosJustificativosProp,
    
    // Tab & Navigation
    activeTab,
    setActiveTab,
    selectedClassId,
    setSelectedClassId,
    selectedComissao,
    selectedComissao360Metrics,
    handleSelectCommission,

    // Filters & Summary
    filters,
    updateFilter,
    clearFilters,
    filteredComissoes,
    availableCourses,
    availableUniversities,
    availableCities,
    portfolioSummary,

    // Modals
    showAddModal,
    setShowAddModal,
    editingComissao,
    setEditingComissao,
    showSignaturePrompt,
    setShowSignaturePrompt,
    signaturePromptComissaoId,
    selectedSignatureDate,
    setSelectedSignatureDate,
    showSimulator,
    setShowSimulator,

    // Actions
    handleCreateComissao,
    handleUpdateComissaoRecord,
    handleDeleteComissaoRecord,
    handlePhaseChangeSelect,
    handleConfirmSignatureDate,
    handleQuickRegisterContact,
    handleToggleChecklistItemAction,
    handleUpdateDocumentStatusAction
  };
}
