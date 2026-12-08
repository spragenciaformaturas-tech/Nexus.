import React, { useState } from 'react';
import { Comissao } from './types/types';
import { useComercial } from './hooks/useComercial';
import { HeaderComercial } from './components/HeaderComercial';
import { MetasModal } from './components/MetasModal';
import { IndicadoresCards } from './components/IndicadoresCards';
import { AlertasComerciais } from './components/AlertasComerciais';
import { FunilComercial } from './components/FunilComercial';
import { TabelaTurmasComercial } from './components/TabelaTurmasComercial';
import { RankingsComerciais } from './components/RankingsComerciais';
import { ProjecaoComissao } from './components/ProjecaoComissao';
import { SimuladorRemuneracao } from './components/SimuladorRemuneracao';
import { RegistrarContatoModal } from './components/RegistrarContatoModal';
import { ModalRegistrarCancelamento } from './components/ModalRegistrarCancelamento';
import { RelatorioComercial } from './components/RelatorioComercial';

export interface ComercialProps {
  comissoes?: Comissao[];
  onUpdateComissao?: (updated: Comissao) => void;
  onNavigateToTab?: (tab: string, entityId?: string) => void;
}

export function Comercial({ comissoes: comissoesProp, onUpdateComissao, onNavigateToTab }: ComercialProps) {
  const [activeView, setActiveView] = useState<'pipeline' | 'relatorio'>('pipeline');
  const {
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

    // Calculated Data
    topKPIs,
    funnelData,
    rankings,
    commissionProjection,
    commercialAlerts
  } = useComercial({ comissoesProp, onUpdateComissao });

  return (
    <div className="space-y-8" id="comercial-module">
      
      {/* 1. HEADER SECTION COM SUB-TABS */}
      <HeaderComercial
        hideFinancialValues={hideFinancialValues}
        toggleHideFinancialValues={toggleHideFinancialValues}
        isEditingGoal={isEditingGoal}
        setIsEditingGoal={setIsEditingGoal}
        setTempAnnual={setTempAnnual}
        setTempMonthly={setTempMonthly}
        annualGoal={annualGoal}
        monthlyGoal={monthlyGoal}
        showSimulator={showSimulator}
        setShowSimulator={setShowSimulator}
        activeView={activeView}
        setActiveView={setActiveView}
        totalTurmasCount={comissoes.length}
      />

      {/* 2. METAS EDITOR PANEL */}
      <MetasModal
        isEditingGoal={isEditingGoal}
        setIsEditingGoal={setIsEditingGoal}
        tempAnnual={tempAnnual}
        setTempAnnual={setTempAnnual}
        tempMonthly={tempMonthly}
        setTempMonthly={setTempMonthly}
        saveGoals={saveGoals}
      />

      {/* 3. CONDITIONAL MAIN VIEW */}
      {activeView === 'relatorio' ? (
        <RelatorioComercial
          comissoes={comissoes}
          onUpdateComissao={handleUpdateComissaoDirect}
          hideFinancialValues={hideFinancialValues}
          onNavigateToTurma={(turmaId) => onNavigateToTab && onNavigateToTab('turmas', turmaId)}
        />
      ) : (
        <>
          {/* 3. INDICADORES GERAIS NO TOPO (TOP KPI GRID & BALANÇO COMERCIAL) */}
          <IndicadoresCards
            topKPIs={topKPIs}
            hideFinancialValues={hideFinancialValues}
            renderMoney={renderMoney}
            annualGoal={annualGoal}
            monthlyGoal={monthlyGoal}
          />

          {/* 4. ALERTAS DE INTELIGÊNCIA COMERCIAL & OPORTUNIDADES */}
          <AlertasComerciais
            commercialAlerts={commercialAlerts}
            todayStr={todayStr}
            renderMoney={renderMoney}
            setSelectedTurmaForContact={setSelectedTurmaForContact}
            onNavigateToTab={onNavigateToTab}
          />

          {/* 5. GESTÃO DE TURMAS, CONTRATOS & FILTRO POR ETAPAS (INCLUINDO CANCELADAS) */}
          <TabelaTurmasComercial
            comissoes={comissoes}
            renderMoney={renderMoney}
            hideFinancialValues={hideFinancialValues}
            onOpenCancelamentoModal={setSelectedTurmaForCancelamento}
            onNavigateToTurma={(turmaId) => onNavigateToTab && onNavigateToTab('turmas', turmaId)}
          />

          {/* 6. FUNIL COMERCIAL POR ETAPAS (PIPELINE VISUAL) */}
          <FunilComercial
            funnelData={funnelData}
            expandedFunnelStage={expandedFunnelStage}
            setExpandedFunnelStage={setExpandedFunnelStage}
            renderMoney={renderMoney}
            onNavigateToTab={onNavigateToTab}
          />

          {/* 7. RANKINGS DE DESEMPENHO (CIDADE, CURSO, UNIVERSIDADE) */}
          <RankingsComerciais
            rankingTab={rankingTab}
            setRankingTab={setRankingTab}
            rankings={rankings}
            renderMoney={renderMoney}
          />

          {/* 8. ÁREA DE PROJEÇÃO DE COMISSÃO & DETALHES FINANCEIROS */}
          <ProjecaoComissao
            commissionProjection={commissionProjection}
            hideFinancialValues={hideFinancialValues}
            toggleHideFinancialValues={toggleHideFinancialValues}
            renderMoney={renderMoney}
            onNavigateToTab={onNavigateToTab}
          />
        </>
      )}

      {/* 9. SIMULATOR MODAL */}
      <SimuladorRemuneracao
        showSimulator={showSimulator}
        setShowSimulator={setShowSimulator}
        simProjectValue={simProjectValue}
        setSimProjectValue={setSimProjectValue}
        simRate={simRate}
        setSimRate={setSimRate}
        simAdesao={simAdesao}
        setSimAdesao={setSimAdesao}
        simulatorOutput={simulatorOutput}
        renderMoney={renderMoney}
      />

      {/* 10. QUICK CONTACT REGISTER MODAL */}
      <RegistrarContatoModal
        selectedTurmaForContact={selectedTurmaForContact}
        setSelectedTurmaForContact={setSelectedTurmaForContact}
        contactNote={contactNote}
        setContactNote={setContactNote}
        handleQuickRegisterContact={handleQuickRegisterContact}
      />

      {/* 11. REGISTRO DE CANCELAMENTO MODAL */}
      <ModalRegistrarCancelamento
        turma={selectedTurmaForCancelamento}
        isOpen={Boolean(selectedTurmaForCancelamento)}
        onClose={() => setSelectedTurmaForCancelamento(null)}
        onConfirm={handleConfirmCancelamento}
      />

    </div>
  );
}

export default Comercial;
