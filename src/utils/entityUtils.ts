import { BaseEntity, EntityStatus } from '../types';

export const DEFAULT_CURRENT_USER = 'AS'; // Preparado para autenticação multiusuário futura

/**
 * Gerador de UUID v4 ou fallback seguro de ID único
 */
export function generateUUID(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'idx_' + Math.random().toString(36).substring(2, 11) + '_' + Date.now();
}

/**
 * Garante que um objeto possua todos os campos internos padronizados da NEXUS.
 * Útil para sanitarizar dados carregados do localStorage ou APIs externas.
 */
export function normalizeEntity<T extends Partial<BaseEntity>>(
  item: T,
  defaultUser: string = DEFAULT_CURRENT_USER
): T & BaseEntity {
  const now = new Date().toISOString();
  
  // Normalização segura de data de criação (não inventar data atual se não existir)
  let createdDateIso: string | undefined = undefined;
  if (item.createdAt) {
    if (typeof item.createdAt === 'number') {
      createdDateIso = new Date(item.createdAt).toISOString();
    } else if (typeof item.createdAt === 'string' && item.createdAt.trim() !== '') {
      createdDateIso = item.createdAt;
    }
  }

  return {
    ...item,
    id: item.id || generateUUID(),
    createdAt: createdDateIso,
    updatedAt: item.updatedAt || createdDateIso || now,
    responsavel: item.responsavel || (item as any).atendimentoResponsavel || (item as any).andamentoResponsible || defaultUser,
    createdBy: item.createdBy || defaultUser,
    updatedBy: item.updatedBy || defaultUser,
    registroStatus: item.registroStatus || 'ativo',
    observacoesInternas: item.observacoesInternas || ''
  } as T & BaseEntity;
}

/**
 * Normaliza uma lista de entidades garantindo que todos os elementos possuam a estrutura padrão.
 */
export function normalizeEntityList<T extends Partial<BaseEntity>>(
  list: T[],
  defaultUser: string = DEFAULT_CURRENT_USER
): (T & BaseEntity)[] {
  if (!Array.isArray(list)) return [];
  return list.map(item => normalizeEntity(item, defaultUser));
}

/**
 * Prepara e retorna um novo registro com todos os campos estruturais preenchidos automaticamente.
 */
export function createBaseRecord<T extends Record<string, any>>(
  data: T,
  currentUser: string = DEFAULT_CURRENT_USER
): T & BaseEntity {
  const now = new Date().toISOString();
  return {
    ...data,
    id: data.id || generateUUID(),
    createdAt: data.createdAt ? String(data.createdAt) : now,
    updatedAt: now,
    responsavel: data.responsavel || currentUser,
    createdBy: data.createdBy || currentUser,
    updatedBy: currentUser,
    registroStatus: data.registroStatus || 'ativo',
    observacoesInternas: data.observacoesInternas || ''
  } as T & BaseEntity;
}

/**
 * Atualiza um registro existente, renovando automaticamente os campos updatedAt e updatedBy.
 */
export function updateBaseRecord<T extends Record<string, any>>(
  existing: T,
  updates: Record<string, any>,
  currentUser: string = DEFAULT_CURRENT_USER
): T & BaseEntity {
  const now = new Date().toISOString();
  return {
    ...existing,
    ...updates,
    createdAt: (existing as any).createdAt || (updates as any).createdAt,
    updatedAt: now,
    updatedBy: currentUser
  } as T & BaseEntity;
}
