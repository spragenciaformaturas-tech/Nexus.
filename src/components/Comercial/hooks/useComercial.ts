import { useState, useEffect, useMemo, useCallback } from 'react';
import { Comissao, RankingTab, CancelamentoInfo } from '../types/types';
import { ComercialService } from '../services/comercialService';
import { useFinancialPrivacy } from '../../../core/privacy/useFinancialPrivacy';
import { 
  calculateTopKPIs, 
  calculateFunnelData, 
  calculateRankings, 
  calculateCommissionProjection, 
  calculateCommercialAlerts, 
  calculateSimulatorOutput 
} from '../utils/comercialCalcs';
import { aplicarCancelamentoComissao } from '../utils/cancelamentoUtils';
import { getTodayStrSaoPaulo } from '../../../utils/dateUtils';
import { CLOUD_HYDRATED_EVENT } from '../../../core/supabase/nexusCloudSync';

interface UseComercialProps {
  comissoesProp?: Comissao[];
  onUpdateComissao?: (updated: Comissao) => void;
}

export function useComercial({ comissoesProp, onUpdateComissao }: UseComercialProps = {}) {
  // Today ISO String (YYYY-MM-DD)
  const todayStr = useMemo(() => getTodayStrSaoPaulo(), []);

  // Internal comissoes fallback if not provided via props
  const [internalComissoes, setInternalComissoes] = useState<Comissao[]>(() => {
    return comissoesProp && comissoesProp.length > 0 ? comissoesProp : ComercialService.getComissoes();
  });

  const comissoes = comissoesProp || internalComissoes;

  // 1. FINANCIAL PRIVACY TOGGLE VIA SHARED HOOK
  const { hideFinancialValues, toggleHideFinancialValues } = useFinancialPrivacy();

  // Helper for money rendering with privacy mode support
  const renderMoney = useCallback((val: number, decimals: number = 0) => {
    if (hideFinancialValues) return '••••••';
    return `R$ ${val.toLocaleString('pt-BR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;
  }, [hideFinancialValues]);

  // 2. GOALS MANAGEMENT
  const [goals, setGoalsState] = useState(() => ComercialService.getGoals());
  const { annualGoal, monthlyGoal } = goals;

  useEffect(() => {
    const handleHydrated = () => {
      const hydratedGoals = ComercialService.getGoals();
      setGoalsState(hydratedGoals);
      setTempAnnual(hydratedGoals.annualGoal.toString());
      setTempMonthly(hydratedGoals.monthlyGoal.toString());
      if (!comissoesProp) {
        setInternalComissoes(ComercialService.getComissoes());
      }
    };
    window.addEventListener(CLOUD_HYDRATED_EVENT, handleHydrated);
    return () => window.removeEventListener(CLOUD_HYDRATED_EVENT, handleHydrated);
  }, [comissoesProp]);

  const [isEditingGoal, setIsEditingGoal] = useState<boolean>(false);
  const [tempAnnual, setTempAnnual] = useState<string>(annualGoal.toString());
  const [tempMonthly, setTempMonthly] = useState<string>(monthlyGoal.toString());

  const saveGoals = useCallback(() => {
    const newAnnual = Number(tempAnnual) || annualGoal;
    const newMonthly = Number(tempMonthly) || monthlyGoal;
    ComercialService.saveGoals(newAnnual, newMonthly);
    setGoalsState({ annualGoal: newAnnual, monthlyGoal: newMonthly });
    setIsEditingGoal(false);
  }, [tempAnnual, tempMonthly, annualGoal, monthlyGoal]);

  // 3. UI TAB & EXPANDED STAGE STATES
  const [rankingTab, setRankingTab] = useState<RankingTab>('cidade');
  const [expandedFunnelStage, setExpandedFunnelStage] = useState<string | null>(null);

  // 4. SIMULATOR STATE
  const [showSimulator, setShowSimulator] = useState<boolean>(false);
  const [simProjectValue, setSimProjectValue] = useState<number>(1000000);
  const [simRate, setSimRate] = useState<number>(12); // 12% do projeto
  const [simAdesao, setSimAdesao] = useState<number>(65); // 65%

  // 5. QUICK CONTACT REGISTRATION MODAL
  const [selectedTurmaForContact, setSelectedTurmaForContact] = useState<Comissao | null>(null);
  const [contactNote, setContactNote] = useState<string>('');

  const handleQuickRegisterContact = useCallback((turma: Comissao) => {
    const updated = ComercialService.updateComissao(turma, {
      lastContactDate: todayStr,
      andamentoLastUpdate: todayStr,
      observacoesInternas: contactNote.trim()
        ? `[Contato em ${todayStr}]: ${contactNote.trim()}\n${turma.observacoesInternas || ''}`
        : turma.observacoesInternas
    });

    if (onUpdateComissao) {
      onUpdateComissao(updated);
    } else {
      setInternalComissoes(prev => prev.map(c => c.id === updated.id ? updated : c));
    }

    setSelectedTurmaForContact(null);
    setContactNote('');
  }, [todayStr, onUpdateComissao]);

  // 6. CANCELAMENTO MODAL STATE & HANDLER
  const [selectedTurmaForCancelamento, setSelectedTurmaForCancelamento] = useState<Comissao | null>(null);

  const handleConfirmCancelamento = useCallback((turma: Comissao, cancelamentoInfo: CancelamentoInfo) => {
    const updated = aplicarCancelamentoComissao(turma, cancelamentoInfo, 'Operador Comercial');
    const saved = ComercialService.updateComissao(turma, updated);

    if (onUpdateComissao) {
      onUpdateComissao(saved);
    } else {
      setInternalComissoes(prev => prev.map(c => c.id === saved.id ? saved : c));
    }

    setSelectedTurmaForCancelamento(null);
  }, [onUpdateComissao]);

  // 7. DIRECT COMISSAO UPDATE
  const handleUpdateComissaoDirect = useCallback((updated: Comissao) => {
    const saved = ComercialService.updateComissao(updated, updated);
    if (onUpdateComissao) {
      onUpdateComissao(saved);
    } else {
      setInternalComissoes(prev => prev.map(c => c.id === saved.id ? saved : c));
    }
  }, [onUpdateComissao]);

  // ==========================================
  // MEMOIZED COMPUTATIONS
  // ==========================================
  const topKPIs = useMemo(() => {
    return calculateTopKPIs(comissoes, todayStr, annualGoal, monthlyGoal);
  }, [comissoes, todayStr, annualGoal, monthlyGoal]);

  const funnelData = useMemo(() => {
    return calculateFunnelData(comissoes);
  }, [comissoes]);

  const rankings = useMemo(() => {
    return calculateRankings(comissoes);
  }, [comissoes]);

  const commissionProjection = useMemo(() => {
    return calculateCommissionProjection(comissoes, todayStr);
  }, [comissoes, todayStr]);

  const commercialAlerts = useMemo(() => {
    return calculateCommercialAlerts(comissoes, todayStr);
  }, [comissoes, todayStr]);

  const simulatorOutput = useMemo(() => {
    return calculateSimulatorOutput(simProjectValue, simRate, simAdesao);
  }, [simProjectValue, simRate, simAdesao]);

  return {
    todayStr,
    comissoes,
    hideFinancialValues,
    toggleHideFinancialValues,
    renderMoney,

    // Goals
    annualGoal,
    monthlyGoal,
    isEditingGoal,
    setIsEditingGoal,
    tempAnnual,
    setTempAnnual,
    tempMonthly,
    setTempMonthly,
    saveGoals,

    // Tabs & Filters
    rankingTab,
    setRankingTab,
    expandedFunnelStage,
    setExpandedFunnelStage,

    // Simulator
    showSimulator,
    setShowSimulator,
    simProjectValue,
    setSimProjectValue,
    simRate,
    setSimRate,
    simAdesao,
    setSimAdesao,
    simulatorOutput,

    // Quick Contact
    selectedTurmaForContact,
    setSelectedTurmaForContact,
    contactNote,
    setContactNote,
    handleQuickRegisterContact,

    // Cancelamento
    selectedTurmaForCancelamento,
    setSelectedTurmaForCancelamento,
    handleConfirmCancelamento,

    // Update Comissao
    handleUpdateComissaoDirect,

    // Calculations
    topKPIs,
    funnelData,
    rankings,
    commissionProjection,
    commercialAlerts
  };
}
