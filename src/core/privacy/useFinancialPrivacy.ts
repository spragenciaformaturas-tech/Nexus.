import { useState, useEffect, useCallback } from 'react';
import { eventBus } from '../events/EventBus';
import { DOMAIN_EVENT_TYPES } from '../events/EventTypes';

const STORAGE_KEY = 'ops_v3_hide_financial_values';
const CUSTOM_EVENT_KEY = 'ops_financial_values_toggle';

export function getStoredFinancialPrivacy(): boolean {
  if (typeof window === 'undefined') return true;
  const item = localStorage.getItem(STORAGE_KEY);
  if (item === null) {
    // Inicialização protegida por padrão conforme especificação NEXUS v2.0.1
    localStorage.setItem(STORAGE_KEY, 'true');
    return true;
  }
  return item === 'true';
}

export function useFinancialPrivacy() {
  const [hideFinancialValues, setHideFinancialValuesState] = useState<boolean>(() => {
    return getStoredFinancialPrivacy();
  });

  // Atualizador centralizado com sincronização e emissão de eventos no EventBus
  const setHideFinancialValues = useCallback((value: boolean) => {
    localStorage.setItem(STORAGE_KEY, String(value));
    setHideFinancialValuesState(value);

    // Emite evento no EventBus central
    eventBus.publish({
      id: `privacy-event-${Date.now()}`,
      type: DOMAIN_EVENT_TYPES.FINANCIAL_VALUES_VISIBILITY_CHANGED,
      timestamp: new Date().toISOString(),
      originModule: 'privacy',
      payload: {
        hideFinancialValues: value
      }
    });

    // Emite evento DOM para compatibilidade de janela
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event(CUSTOM_EVENT_KEY));
    }
  }, []);

  const toggleHideFinancialValues = useCallback(() => {
    setHideFinancialValues(!hideFinancialValues);
  }, [hideFinancialValues, setHideFinancialValues]);

  useEffect(() => {
    // Garantir que ops_v3_hide_financial_values esteja salvo caso ainda não estivesse
    if (localStorage.getItem(STORAGE_KEY) === null) {
      localStorage.setItem(STORAGE_KEY, 'true');
    }

    // 1. Escuta alterações vindas do EventBus
    const unsubscribeEventBus = eventBus.subscribe(
      DOMAIN_EVENT_TYPES.FINANCIAL_VALUES_VISIBILITY_CHANGED,
      (event) => {
        if (event.payload && typeof event.payload.hideFinancialValues === 'boolean') {
          setHideFinancialValuesState(event.payload.hideFinancialValues);
        }
      }
    );

    // 2. Escuta alterações em outras abas (storage event) e eventos customizados DOM
    const handleSync = () => {
      setHideFinancialValuesState(getStoredFinancialPrivacy());
    };

    window.addEventListener('storage', handleSync);
    window.addEventListener(CUSTOM_EVENT_KEY, handleSync);

    return () => {
      unsubscribeEventBus();
      window.removeEventListener('storage', handleSync);
      window.removeEventListener(CUSTOM_EVENT_KEY, handleSync);
    };
  }, []);

  /**
   * Helper para formatação de valores respeitando o modo privacidade
   */
  const formatValue = useCallback((value: number | string, customMask: string = 'R$ ••••••'): string => {
    if (hideFinancialValues) {
      return customMask;
    }
    if (typeof value === 'number') {
      return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    }
    return String(value);
  }, [hideFinancialValues]);

  return {
    hideFinancialValues,
    setHideFinancialValues,
    toggleHideFinancialValues,
    formatValue
  };
}
