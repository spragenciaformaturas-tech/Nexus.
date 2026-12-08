import { Comissao, TurmaWorkspaceFilters } from '../types/types';

/**
 * Filter turmas based on search terms and specific drop-down filters
 */
export function filterTurmas(comissoes: Comissao[], filters: TurmaWorkspaceFilters): Comissao[] {
  return comissoes.filter(c => {
    if (c.registroStatus === 'excluido') return false;

    // Search term check (name, course, university, city)
    if (filters.searchTerm) {
      const term = filters.searchTerm.toLowerCase().trim();
      const matchName = c.name?.toLowerCase().includes(term);
      const matchCourse = c.course?.toLowerCase().includes(term);
      const matchUni = c.university?.toLowerCase().includes(term);
      const matchCity = c.cidade?.toLowerCase().includes(term);
      if (!matchName && !matchCourse && !matchUni && !matchCity) {
        return false;
      }
    }

    // Phase Filter
    if (filters.phaseFilter && filters.phaseFilter !== 'all') {
      if (c.phase !== filters.phaseFilter) return false;
    }

    // Status Alert Filter
    if (filters.statusFilter && filters.statusFilter !== 'all') {
      if (c.statusAlert !== filters.statusFilter) return false;
    }

    // Course Filter
    if (filters.courseFilter && filters.courseFilter !== 'all') {
      if (c.course !== filters.courseFilter) return false;
    }

    // University Filter
    if (filters.universityFilter && filters.universityFilter !== 'all') {
      if (c.university !== filters.universityFilter) return false;
    }

    // City Filter
    if (filters.cityFilter && filters.cityFilter !== 'all') {
      if (c.cidade !== filters.cityFilter) return false;
    }

    return true;
  });
}

/**
 * Extracts unique courses list from comissoes
 */
export function getAvailableCourses(comissoes: Comissao[]): string[] {
  const set = new Set<string>();
  comissoes.forEach(c => {
    if (c.course && c.registroStatus !== 'excluido') set.add(c.course);
  });
  return Array.from(set).sort((a, b) => a.localeCompare(b, 'pt-BR'));
}

/**
 * Extracts unique universities list from comissoes
 */
export function getAvailableUniversities(comissoes: Comissao[]): string[] {
  const set = new Set<string>();
  comissoes.forEach(c => {
    if (c.university && c.registroStatus !== 'excluido') set.add(c.university);
  });
  return Array.from(set).sort((a, b) => a.localeCompare(b, 'pt-BR'));
}

/**
 * Extracts unique cities list from comissoes
 */
export function getAvailableCities(comissoes: Comissao[]): string[] {
  const set = new Set<string>();
  comissoes.forEach(c => {
    if (c.cidade && c.registroStatus !== 'excluido') set.add(c.cidade);
  });
  return Array.from(set).sort((a, b) => a.localeCompare(b, 'pt-BR'));
}
