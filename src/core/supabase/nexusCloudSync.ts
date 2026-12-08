import { supabase, isSupabaseConfigured } from './supabaseClient';
import { normalizeEntityList } from '../../utils/entityUtils';

export type CloudSyncStatus =
  | 'unconfigured'
  | 'loading'
  | 'saving'
  | 'saved'
  | 'error';

export interface CloudSyncSnapshot {
  status: CloudSyncStatus;
  isConfigured: boolean;
  hasHydrated: boolean;
  hasCompletedWrite: boolean;
  lastLoadedAt: string | null;
  lastSavedAt: string | null;
  lastError: string | null;
  pendingKeys: string[];
  loadedKeysCount: number;
}

/**
 * Chaves de arrays criados pelo usuário (iniciam vazios por padrão).
 * Na primeira vinculação com a nuvem, fazemos mesclagem por ID para nunca
 * sobrescrever dados locais ou dados existentes na nuvem.
 */
export const USER_ARRAY_CLOUD_KEYS = [
  'ops_v3_comissoes',
  'ops_v3_tarefas',
  'ops_v3_reunioes',
  'ops_v3_alertas',
  'ops_v3_eventos_academicos',
  'ops_v3_periodos_justificativos',
  'ops_v3_pre_eventos',
  'ops_v3_viagens',
  'ops_v3_despesas_avulsas',
  'ops_v3_rotas',
] as const;

/**
 * Chaves de configuração, parâmetros e históricos que podem possuir defaults locais.
 */
export const CONFIG_CLOUD_KEYS = [
  'ops_v3_faculdades',
  'ops_v3_veiculo',
  'ops_v3_politica',
  'ops_v3_timeline_events',
  'ops_v3_annual_goal',
  'ops_v3_monthly_goal',
  'nexus_system_settings_v2',
  'nexus_audit_logs_v2',
] as const;

export const ALL_OPERATIONAL_CLOUD_KEYS: readonly string[] = [
  ...USER_ARRAY_CLOUD_KEYS,
  ...CONFIG_CLOUD_KEYS,
];

const FIRST_SYNC_FLAG_KEY = 'nexus_cloud_synced_once_v1';
export const CLOUD_HYDRATED_EVENT = 'nexus_cloud_hydrated';

interface NexusKvRow {
  key: string;
  value: unknown;
  updated_at?: string;
}

function parseKvValue(raw: unknown): unknown {
  if (typeof raw !== 'string') return raw;
  const trimmed = raw.trim();
  if (
    trimmed.startsWith('[') ||
    trimmed.startsWith('{') ||
    trimmed === 'true' ||
    trimmed === 'false' ||
    trimmed === 'null' ||
    /^-?\d+(\.\d+)?$/.test(trimmed)
  ) {
    try {
      return JSON.parse(trimmed);
    } catch {
      return raw;
    }
  }
  return raw;
}

function safeReadLocalJson<T>(key: string): T | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return null;
    return parseKvValue(raw) as T;
  } catch {
    return null;
  }
}

function safeWriteLocalValue(key: string, value: unknown): void {
  if (typeof window === 'undefined') return;
  try {
    if (typeof value === 'number' && (key === 'ops_v3_annual_goal' || key === 'ops_v3_monthly_goal')) {
      localStorage.setItem(key, String(value));
    } else if (typeof value === 'string' && (key === 'ops_v3_annual_goal' || key === 'ops_v3_monthly_goal')) {
      localStorage.setItem(key, value);
    } else {
      localStorage.setItem(key, JSON.stringify(value));
    }
  } catch (err) {
    console.warn(`[NexusCloudSync] Falha ao gravar cache local para ${key}:`, err);
  }
}

function mergeArraysById(cloudArr: unknown[], localArr: unknown[]): { merged: unknown[]; changedFromCloud: boolean } {
  const cloudNormalized = normalizeEntityList(cloudArr as any[]);
  const localNormalized = normalizeEntityList(localArr as any[]);
  const cloudIds = new Set(cloudNormalized.map((item: any) => item?.id).filter(Boolean));
  const extraLocal = localNormalized.filter((item: any) => !item?.id || !cloudIds.has(item.id));

  if (extraLocal.length === 0) {
    return { merged: cloudNormalized, changedFromCloud: false };
  }

  return {
    merged: [...cloudNormalized, ...extraLocal],
    changedFromCloud: true,
  };
}

function formatSupabaseError(err: any): string {
  if (!err) return 'Erro desconhecido ao comunicar com o Supabase.';
  const code = String(err.code || '');
  const message = String(err.message || err.error_description || '');
  const lower = message.toLowerCase();

  if (code === '42P01' || (lower.includes('nexus_kv') && (lower.includes('does not exist') || lower.includes('schema cache')))) {
    return 'Tabela public.nexus_kv não encontrada no projeto Supabase.';
  }
  if (code === '42501' || err.status === 401 || err.status === 403 || lower.includes('permission denied') || lower.includes('row-level security')) {
    return 'Acesso bloqueado pelas políticas RLS em public.nexus_kv.';
  }
  if (lower.includes('failed to fetch') || lower.includes('networkerror') || lower.includes('network request failed')) {
    return 'Sem conexão com o servidor Supabase. Verifique sua internet.';
  }
  return message || 'Falha ao sincronizar com o Supabase.';
}

class NexusCloudSyncService {
  private state: CloudSyncSnapshot = {
    status: isSupabaseConfigured() ? 'loading' : 'unconfigured',
    isConfigured: isSupabaseConfigured(),
    hasHydrated: false,
    hasCompletedWrite: false,
    lastLoadedAt: null,
    lastSavedAt: null,
    lastError: isSupabaseConfigured()
      ? null
      : 'Variáveis VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY não configuradas neste ambiente.',
    pendingKeys: [],
    loadedKeysCount: 0,
  };

  private listeners = new Set<(snapshot: CloudSyncSnapshot) => void>();
  private lastCloudSnapshot = new Map<string, string>();
  private pendingPayloads = new Map<string, unknown>();
  private debounceTimers = new Map<string, ReturnType<typeof setTimeout>>();
  private supportsUpdatedAtColumn = true;
  private hydrationPromise: Promise<Record<string, unknown> | null> | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      const flushOnHide = () => {
        if (this.debounceTimers.size > 0 && this.state.hasHydrated) {
          for (const [key, timer] of this.debounceTimers.entries()) {
            clearTimeout(timer);
            this.debounceTimers.delete(key);
            if (this.pendingPayloads.has(key)) {
              void this.upsertKeyNow(key, this.pendingPayloads.get(key));
            }
          }
        }
      };
      window.addEventListener('pagehide', flushOnHide);
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') {
          flushOnHide();
        }
      });
    }
  }

  public getSnapshot(): CloudSyncSnapshot {
    return {
      ...this.state,
      pendingKeys: [...this.state.pendingKeys],
    };
  }

  public subscribe(listener: (snapshot: CloudSyncSnapshot) => void): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private updateState(partial: Partial<CloudSyncSnapshot>): void {
    this.state = {
      ...this.state,
      ...partial,
    };
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }

  public isSyncedWithCloudSnapshot(key: string, value: unknown): boolean {
    const serialized = JSON.stringify(value);
    return this.lastCloudSnapshot.get(key) === serialized;
  }

  /**
   * Hidrata os dados operacionais a partir de public.nexus_kv de forma não destrutiva.
   * Nunca grava nem apaga dados na nuvem durante a leitura inicial, exceto quando
   * mescla dados locais pré-existentes na primeira vinculação sem perda de registros.
   */
  public async hydrateFromCloud(options: { silentRefresh?: boolean } = {}): Promise<Record<string, unknown> | null> {
    if (this.hydrationPromise) {
      return this.hydrationPromise;
    }

    if (!isSupabaseConfigured() || !supabase) {
      this.updateState({
        status: 'unconfigured',
        isConfigured: false,
        hasHydrated: false,
        lastError: 'Variáveis VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY não configuradas neste ambiente.',
      });
      return null;
    }

    if (!options.silentRefresh) {
      this.updateState({
        status: 'loading',
        isConfigured: true,
        lastError: null,
      });
    }

    this.hydrationPromise = (async () => {
      try {
        const { data, error } = await supabase
          .from('nexus_kv')
          .select('*')
          .in('key', ALL_OPERATIONAL_CLOUD_KEYS);

        if (error) {
          this.updateState({
            status: 'error',
            lastError: formatSupabaseError(error),
          });
          return null;
        }

        const rows = (data || []) as NexusKvRow[];
        const cloudMap = new Map<string, unknown>();
        rows.forEach((row) => {
          if (row && typeof row.key === 'string' && row.value !== undefined && row.value !== null) {
            cloudMap.set(row.key, parseKvValue(row.value));
          }
        });

        const wasSyncedBefore =
          typeof window !== 'undefined' && localStorage.getItem(FIRST_SYNC_FLAG_KEY) === 'true';

        const hydratedData: Record<string, unknown> = {};
        const keysToPushAfterHydration: Array<{ key: string; value: unknown }> = [];

        for (const key of ALL_OPERATIONAL_CLOUD_KEYS) {
          const isUserArray = (USER_ARRAY_CLOUD_KEYS as readonly string[]).includes(key);

          if (cloudMap.has(key)) {
            const cloudVal = cloudMap.get(key);
            const localVal = safeReadLocalJson<unknown>(key);

            if (
              !wasSyncedBefore &&
              isUserArray &&
              Array.isArray(cloudVal) &&
              Array.isArray(localVal) &&
              localVal.length > 0
            ) {
              if (cloudVal.length === 0) {
                // Evita que uma lista vazia inicial na nuvem apague dados reais locais na primeira conexão
                hydratedData[key] = localVal;
                safeWriteLocalValue(key, localVal);
                keysToPushAfterHydration.push({ key, value: localVal });
              } else {
                const { merged, changedFromCloud } = mergeArraysById(cloudVal, localVal);
                hydratedData[key] = merged;
                safeWriteLocalValue(key, merged);
                this.lastCloudSnapshot.set(key, JSON.stringify(cloudVal));
                if (changedFromCloud) {
                  keysToPushAfterHydration.push({ key, value: merged });
                }
              }
            } else {
              hydratedData[key] = cloudVal;
              safeWriteLocalValue(key, cloudVal);
              this.lastCloudSnapshot.set(key, JSON.stringify(cloudVal));
            }
          } else if (isUserArray) {
            // Chave ainda não existe em public.nexus_kv: preserva dados locais sem sobrescrever nada
            const localVal = safeReadLocalJson<unknown>(key);
            if (Array.isArray(localVal) && localVal.length > 0) {
              hydratedData[key] = localVal;
              keysToPushAfterHydration.push({ key, value: localVal });
            }
          }
        }

        if (typeof window !== 'undefined') {
          localStorage.setItem(FIRST_SYNC_FLAG_KEY, 'true');
        }

        const now = new Date().toISOString();
        this.updateState({
          status: this.state.pendingKeys.length > 0 ? 'saving' : 'saved',
          hasHydrated: true,
          lastLoadedAt: now,
          lastError: null,
          loadedKeysCount: cloudMap.size,
        });

        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent(CLOUD_HYDRATED_EVENT, { detail: hydratedData }));
        }

        // Envia apenas registros locais pré-existentes que ainda não estavam na nuvem
        for (const item of keysToPushAfterHydration) {
          await this.upsertKeyNow(item.key, item.value);
        }

        return hydratedData;
      } catch (err) {
        this.updateState({
          status: 'error',
          lastError: formatSupabaseError(err),
        });
        return null;
      } finally {
        this.hydrationPromise = null;
      }
    })();

    return this.hydrationPromise;
  }

  /**
   * Agenda gravação segura de uma chave operacional em public.nexus_kv.
   * Só confirma "Salvo na nuvem" após resposta positiva real do Supabase.
   */
  public queueSaveKey(key: string, value: unknown, debounceMs: number = 300): void {
    const serialized = JSON.stringify(value);
    if (this.lastCloudSnapshot.get(key) === serialized && !this.pendingPayloads.has(key)) {
      return;
    }

    if (!isSupabaseConfigured() || !supabase) {
      this.updateState({
        status: 'unconfigured',
        isConfigured: false,
      });
      return;
    }

    // Não envia gravações antes da hidratação inicial bem-sucedida, para nunca sobrescrever a nuvem com estado inicial vazio
    if (!this.state.hasHydrated) {
      this.pendingPayloads.set(key, value);
      this.syncPendingSet();
      if (this.state.status === 'error') {
        this.updateState({
          lastError: this.state.lastError || 'A leitura inicial da nuvem falhou. Clique em tentar novamente antes de enviar.',
        });
      }
      return;
    }

    this.pendingPayloads.set(key, value);
    this.syncPendingSet();
    this.updateState({ status: 'saving', lastError: null });

    const existingTimer = this.debounceTimers.get(key);
    if (existingTimer) {
      clearTimeout(existingTimer);
    }

    const timer = setTimeout(() => {
      this.debounceTimers.delete(key);
      void this.upsertKeyNow(key, this.pendingPayloads.get(key) ?? value);
    }, debounceMs);

    this.debounceTimers.set(key, timer);
  }

  private syncPendingSet(): void {
    const pendingKeys = Array.from(this.pendingPayloads.keys());
    this.updateState({ pendingKeys });
  }

  private async upsertKeyNow(key: string, value: unknown): Promise<boolean> {
    if (!isSupabaseConfigured() || !supabase) {
      this.updateState({
        status: 'unconfigured',
        isConfigured: false,
      });
      return false;
    }

    this.pendingPayloads.set(key, value);
    this.syncPendingSet();
    this.updateState({ status: 'saving', lastError: null });

    try {
      const now = new Date().toISOString();
      let { error } = this.supportsUpdatedAtColumn
        ? await supabase
            .from('nexus_kv')
            .upsert({ key, value, updated_at: now }, { onConflict: 'key' })
        : await supabase
            .from('nexus_kv')
            .upsert({ key, value }, { onConflict: 'key' });

      // Compatibilidade automática caso public.nexus_kv tenha sido criada sem coluna updated_at
      if (
        error &&
        this.supportsUpdatedAtColumn &&
        (error.code === 'PGRST204' || error.code === '42703' || error.message?.toLowerCase().includes('updated_at'))
      ) {
        this.supportsUpdatedAtColumn = false;
        const retry = await supabase
          .from('nexus_kv')
          .upsert({ key, value }, { onConflict: 'key' });
        error = retry.error;
      }

      if (error) {
        this.updateState({
          status: 'error',
          lastError: formatSupabaseError(error),
        });
        return false;
      }

      this.lastCloudSnapshot.set(key, JSON.stringify(value));
      this.pendingPayloads.delete(key);
      const remaining = Array.from(this.pendingPayloads.keys());

      this.updateState({
        pendingKeys: remaining,
        hasCompletedWrite: true,
        lastSavedAt: now,
        lastError: null,
        status: remaining.length === 0 ? 'saved' : 'saving',
        loadedKeysCount: Math.max(this.state.loadedKeysCount, this.lastCloudSnapshot.size),
      });

      return true;
    } catch (err) {
      this.updateState({
        status: 'error',
        lastError: formatSupabaseError(err),
      });
      return false;
    }
  }

  /**
   * Reenvia pendências ou refaz a leitura inicial caso ainda não tenha hidratado.
   */
  public async retryOrFlushPending(): Promise<boolean> {
    if (!isSupabaseConfigured() || !supabase) {
      this.updateState({
        status: 'unconfigured',
        isConfigured: false,
      });
      return false;
    }

    if (!this.state.hasHydrated) {
      const prePending = new Map(this.pendingPayloads);
      const hydrated = await this.hydrateFromCloud();
      if (!hydrated) return false;

      // Se havia edições locais feitas enquanto estava offline, reenvia após hidratar
      for (const [key, val] of prePending.entries()) {
        await this.upsertKeyNow(key, val);
      }
      return this.state.pendingKeys.length === 0 && this.state.status !== 'error';
    }

    // Limpa timers pendentes e envia imediatamente
    for (const [key, timer] of this.debounceTimers.entries()) {
      clearTimeout(timer);
      this.debounceTimers.delete(key);
      if (!this.pendingPayloads.has(key)) continue;
    }

    const entries = Array.from(this.pendingPayloads.entries());
    if (entries.length === 0) {
      const refreshed = await this.hydrateFromCloud({ silentRefresh: false });
      return refreshed !== null;
    }

    let allOk = true;
    for (const [key, val] of entries) {
      const ok = await this.upsertKeyNow(key, val);
      if (!ok) allOk = false;
    }
    return allOk;
  }

  /**
   * Força verificação imediata de leitura na nuvem (somente quando não há gravações pendentes).
   */
  public async reloadFromCloud(): Promise<boolean> {
    if (this.pendingPayloads.size > 0) {
      return this.retryOrFlushPending();
    }
    const res = await this.hydrateFromCloud({ silentRefresh: false });
    return res !== null;
  }
}

export const nexusCloudSync = new NexusCloudSyncService();
