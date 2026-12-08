/**
 * NEXUS v2.3.0 - Intelligent Filter Storage Helper
 * Gerenciador central de persistência de filtros favoritos e restauração automática.
 */

export interface SavedFilterState {
  id: string;
  name: string;
  updatedAt: string;
  filters: Record<string, any>;
}

export function saveLastFilter(moduleKey: string, filterState: Record<string, any>): void {
  try {
    const key = `nexus_filter_last_${moduleKey}`;
    localStorage.setItem(key, JSON.stringify(filterState));
  } catch (err) {
    console.warn(`Failed to save last filter for ${moduleKey}:`, err);
  }
}

export function restoreLastFilter<T extends Record<string, any>>(moduleKey: string, defaultFilters: T): T {
  try {
    const key = `nexus_filter_last_${moduleKey}`;
    const saved = localStorage.getItem(key);
    if (saved) {
      const parsed = JSON.parse(saved);
      return { ...defaultFilters, ...parsed };
    }
  } catch (err) {
    console.warn(`Failed to restore last filter for ${moduleKey}:`, err);
  }
  return defaultFilters;
}

export function saveFavoriteFilter(moduleKey: string, filterName: string, filterState: Record<string, any>): SavedFilterState[] {
  try {
    const key = `nexus_filter_favorites_${moduleKey}`;
    const existing = getFavoriteFilters(moduleKey);
    const newFavorite: SavedFilterState = {
      id: `fav_${Date.now()}`,
      name: filterName || `Filtro Favorito ${existing.length + 1}`,
      updatedAt: new Date().toISOString(),
      filters: filterState
    };
    const updated = [newFavorite, ...existing.filter(f => f.name !== filterName)];
    localStorage.setItem(key, JSON.stringify(updated));
    return updated;
  } catch (err) {
    console.warn(`Failed to save favorite filter for ${moduleKey}:`, err);
    return [];
  }
}

export function getFavoriteFilters(moduleKey: string): SavedFilterState[] {
  try {
    const key = `nexus_filter_favorites_${moduleKey}`;
    const saved = localStorage.getItem(key);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (err) {
    console.warn(`Failed to get favorite filters for ${moduleKey}:`, err);
  }
  return [];
}

export function deleteFavoriteFilter(moduleKey: string, id: string): SavedFilterState[] {
  try {
    const key = `nexus_filter_favorites_${moduleKey}`;
    const existing = getFavoriteFilters(moduleKey);
    const updated = existing.filter(f => f.id !== id);
    localStorage.setItem(key, JSON.stringify(updated));
    return updated;
  } catch (err) {
    console.warn(`Failed to delete favorite filter for ${moduleKey}:`, err);
    return [];
  }
}

export function clearModuleFilter(moduleKey: string): void {
  try {
    localStorage.removeItem(`nexus_filter_last_${moduleKey}`);
  } catch (err) {
    console.warn(`Failed to clear filter for ${moduleKey}:`, err);
  }
}
