import { Comissao, CommercialFilterOptions } from '../types/types';
import { daysBetween } from '../../../utils/dateUtils';

/**
 * Filtra comissões com base nos critérios de filtro fornecidos.
 */
export function filterComissoes(
  comissoes: Comissao[], 
  options: CommercialFilterOptions,
  todayStr: string
): Comissao[] {
  return comissoes.filter(c => {
    if (options.cidade) {
      const city = (c.cidade || c.university.split(' - ')[1] || '').trim().toLowerCase();
      if (!city.includes(options.cidade.trim().toLowerCase())) return false;
    }

    if (options.course) {
      const course = (c.course || '').trim().toLowerCase();
      if (!course.includes(options.course.trim().toLowerCase())) return false;
    }

    if (options.phase && options.phase !== 'all' && c.phase !== options.phase) {
      return false;
    }

    if (options.search && options.search.trim()) {
      const term = options.search.trim().toLowerCase();
      const name = (c.name || '').toLowerCase();
      const uni = (c.university || '').toLowerCase();
      const course = (c.course || '').toLowerCase();
      const city = (c.cidade || '').toLowerCase();
      const resp = (c.responsavel || c.andamentoResponsible || '').toLowerCase();
      if (!name.includes(term) && !uni.includes(term) && !course.includes(term) && !city.includes(term) && !resp.includes(term)) {
        return false;
      }
    }

    if (options.responsavel) {
      const resp = (c.responsavel || c.andamentoResponsible || '').trim().toLowerCase();
      if (!resp.includes(options.responsavel.trim().toLowerCase())) return false;
    }

    if (options.minDaysInactive !== undefined && options.minDaysInactive > 0) {
      const last = c.lastContactDate || c.andamentoLastUpdate || c.negotiationStartDate || todayStr;
      const days = daysBetween(last, todayStr);
      if (days < options.minDaysInactive) return false;
    }

    return true;
  });
}

/**
 * Filtro específico por cidade.
 */
export function filterComissoesByCity(comissoes: Comissao[], city: string): Comissao[] {
  if (!city) return comissoes;
  const target = city.trim().toLowerCase();
  return comissoes.filter(c => {
    const cCity = (c.cidade || c.university.split(' - ')[1] || '').trim().toLowerCase();
    return cCity.includes(target);
  });
}

/**
 * Filtro específico por curso.
 */
export function filterComissoesByCourse(comissoes: Comissao[], course: string): Comissao[] {
  if (!course) return comissoes;
  const target = course.trim().toLowerCase();
  return comissoes.filter(c => (c.course || '').trim().toLowerCase().includes(target));
}

/**
 * Filtro por fase do funil.
 */
export function filterComissoesByPhase(comissoes: Comissao[], phase: string): Comissao[] {
  if (!phase) return comissoes;
  return comissoes.filter(c => c.phase === phase);
}
