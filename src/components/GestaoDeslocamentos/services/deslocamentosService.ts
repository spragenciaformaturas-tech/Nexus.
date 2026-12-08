import { 
  ViagemDeslocamento, VeiculoInfo, ReembolsoPolitica, RotaCadastrada, ManutencaoVeiculo, DespesaAvulsa 
} from '../types';
import { 
  INITIAL_VIAGENS, INITIAL_VEICULO, INITIAL_REEMBOLSO_POLITICA, INITIAL_ROTAS, INITIAL_DESPESAS_AVULSAS 
} from '../../../initialData';
import { 
  normalizeEntityList, createBaseRecord, updateBaseRecord 
} from '../../../utils/entityUtils';
import { nexusCloudSync } from '../../../core/supabase/nexusCloudSync';

const STORAGE_KEYS = {
  VIAGENS: 'ops_v3_viagens',
  DESPESAS_AVULSAS: 'ops_v3_despesas_avulsas',
  VEICULO: 'ops_v3_veiculo',
  POLITICA: 'ops_v3_politica',
  ROTAS: 'ops_v3_rotas',
  CLEANED_FLAG: 'ops_v4_deslocamentos_cleaned_v2'
};

export class DeslocamentosService {
  /**
   * Carrega a lista de viagens gravadas com normalização de campos internos.
   */
  static getViagens(): ViagemDeslocamento[] {
    const forcedClean = localStorage.getItem(STORAGE_KEYS.CLEANED_FLAG);
    if (!forcedClean) {
      localStorage.setItem(STORAGE_KEYS.CLEANED_FLAG, 'true');
      const normViagens = normalizeEntityList(INITIAL_VIAGENS as any[]);
      this.saveViagens(normViagens, false);
      this.saveVeiculo({
        ...(INITIAL_VEICULO as any),
        manutencoes: normalizeEntityList((INITIAL_VEICULO as any).manutencoes || [])
      }, false);
      this.saveRotas(normalizeEntityList(INITIAL_ROTAS as any[]), false);
      return normViagens;
    }

    const saved = localStorage.getItem(STORAGE_KEYS.VIAGENS);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return normalizeEntityList(parsed);
      } catch (err) {
        console.error('Erro ao carregar viagens do localStorage:', err);
      }
    }

    const norm = normalizeEntityList(INITIAL_VIAGENS as any[]);
    this.saveViagens(norm, false);
    return norm;
  }

  /**
   * Salva a lista de viagens.
   */
  static saveViagens(viagens: ViagemDeslocamento[], syncCloud: boolean = true): void {
    localStorage.setItem(STORAGE_KEYS.VIAGENS, JSON.stringify(viagens));
    if (syncCloud) {
      nexusCloudSync.queueSaveKey(STORAGE_KEYS.VIAGENS, viagens);
    }
  }

  /**
   * Carrega a lista de despesas avulsas (gastos profissionais sem vínculo com KM/veículo).
   */
  static getDespesasAvulsas(): DespesaAvulsa[] {
    const saved = localStorage.getItem(STORAGE_KEYS.DESPESAS_AVULSAS);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return normalizeEntityList(parsed);
      } catch (err) {
        console.error('Erro ao carregar despesas avulsas do localStorage:', err);
      }
    }

    const norm = normalizeEntityList(INITIAL_DESPESAS_AVULSAS as any[]);
    this.saveDespesasAvulsas(norm, false);
    return norm;
  }

  /**
   * Salva a lista de despesas avulsas.
   */
  static saveDespesasAvulsas(despesas: DespesaAvulsa[], syncCloud: boolean = true): void {
    localStorage.setItem(STORAGE_KEYS.DESPESAS_AVULSAS, JSON.stringify(despesas));
    if (syncCloud) {
      nexusCloudSync.queueSaveKey(STORAGE_KEYS.DESPESAS_AVULSAS, despesas);
    }
  }

  /**
   * Carrega informações do veículo e suas manutenções.
   */
  static getVeiculo(): VeiculoInfo {
    const saved = localStorage.getItem(STORAGE_KEYS.VEICULO);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          ...parsed,
          consumoKmL: parsed.consumoKmL || parsed.consumoMedioKmL || 10.0,
          precoCombustivelLitro: parsed.precoCombustivelLitro || parsed.precoCombustivel || 5.80,
          custoOperacionalPorKm: parsed.custoOperacionalPorKm || 1.45,
          tipoCombustivel: parsed.tipoCombustivel || 'gasolina',
          manutencoes: normalizeEntityList(parsed.manutencoes || [])
        };
      } catch (err) {
        console.error('Erro ao carregar veículo do localStorage:', err);
      }
    }

    const defaultVeiculo: VeiculoInfo = {
      modelo: (INITIAL_VEICULO as any).modelo || '',
      ano: '2021',
      placa: (INITIAL_VEICULO as any).placa || '',
      consumoKmL: (INITIAL_VEICULO as any).consumoMedioKmL || 10.0,
      precoCombustivelLitro: (INITIAL_VEICULO as any).precoCombustivel || 5.80,
      custoOperacionalPorKm: (INITIAL_VEICULO as any).custoOperacionalPorKm || 1.45,
      tipoCombustivel: 'gasolina',
      manutencoes: normalizeEntityList((INITIAL_VEICULO as any).manutencoes || [])
    };
    this.saveVeiculo(defaultVeiculo, false);
    return defaultVeiculo;
  }

  /**
   * Salva informações do veículo.
   */
  static saveVeiculo(veiculo: VeiculoInfo, syncCloud: boolean = true): void {
    localStorage.setItem(STORAGE_KEYS.VEICULO, JSON.stringify(veiculo));
    if (syncCloud) {
      nexusCloudSync.queueSaveKey(STORAGE_KEYS.VEICULO, veiculo);
    }
  }

  /**
   * Carrega os parâmetros de política de reembolso.
   */
  static getPolitica(): ReembolsoPolitica {
    const saved = localStorage.getItem(STORAGE_KEYS.POLITICA);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          valorKmRodadoEmpresa: parsed.valorKmRodadoEmpresa || parsed.valorKm || 1.30,
          limiteAlmoco: parsed.limiteAlmoco || 50.00,
          limiteJantar: parsed.limiteJantar || 65.00,
          limiteCafe: parsed.limiteCafe || 30.00,
          limiteHospedagem: parsed.limiteHospedagem || 280.00,
          exigeComprovanteAcimaDe: parsed.exigeComprovanteAcimaDe || 20.00,
          reembolsaOutrasDespesas: parsed.reembolsaOutrasDespesas ?? true
        };
      } catch (err) {
        console.error('Erro ao carregar política do localStorage:', err);
      }
    }

    const defaultPolitica: ReembolsoPolitica = {
      valorKmRodadoEmpresa: (INITIAL_REEMBOLSO_POLITICA as any).valorKm || 1.30,
      limiteAlmoco: (INITIAL_REEMBOLSO_POLITICA as any).limiteAlmoco || 50.00,
      limiteJantar: (INITIAL_REEMBOLSO_POLITICA as any).limiteJantar || 65.00,
      limiteCafe: (INITIAL_REEMBOLSO_POLITICA as any).limiteCafe || 30.00,
      limiteHospedagem: (INITIAL_REEMBOLSO_POLITICA as any).limiteHospedagem || 280.00,
      exigeComprovanteAcimaDe: 20.00,
      reembolsaOutrasDespesas: true
    };
    this.savePolitica(defaultPolitica, false);
    return defaultPolitica;
  }

  /**
   * Salva parâmetros da política de reembolso.
   */
  static savePolitica(politica: ReembolsoPolitica, syncCloud: boolean = true): void {
    localStorage.setItem(STORAGE_KEYS.POLITICA, JSON.stringify(politica));
    if (syncCloud) {
      nexusCloudSync.queueSaveKey(STORAGE_KEYS.POLITICA, politica);
    }
  }

  /**
   * Carrega rotas cadastradas.
   */
  static getRotas(): RotaCadastrada[] {
    const saved = localStorage.getItem(STORAGE_KEYS.ROTAS);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return normalizeEntityList(parsed);
      } catch (err) {
        console.error('Erro ao carregar rotas do localStorage:', err);
      }
    }

    const norm = normalizeEntityList(INITIAL_ROTAS as any[]);
    this.saveRotas(norm, false);
    return norm;
  }

  /**
   * Salva rotas cadastradas.
   */
  static saveRotas(rotas: RotaCadastrada[], syncCloud: boolean = true): void {
    localStorage.setItem(STORAGE_KEYS.ROTAS, JSON.stringify(rotas));
    if (syncCloud) {
      nexusCloudSync.queueSaveKey(STORAGE_KEYS.ROTAS, rotas);
    }
  }

  /**
   * Auxiliares para inserção e edição padronizada com BaseEntity
   */
  static createViagemRecord(v: Omit<ViagemDeslocamento, 'id'>, user: string = 'AS'): ViagemDeslocamento {
    return createBaseRecord(v, user);
  }

  static updateViagemRecord(existing: ViagemDeslocamento, updates: Partial<ViagemDeslocamento>, user: string = 'AS'): ViagemDeslocamento {
    return updateBaseRecord(existing, updates, user);
  }

  static createManutencaoRecord(m: Omit<ManutencaoVeiculo, 'id'>, user: string = 'AS'): ManutencaoVeiculo {
    return createBaseRecord(m, user);
  }

  static createRotaRecord(r: Omit<RotaCadastrada, 'id'>, user: string = 'AS'): RotaCadastrada {
    return createBaseRecord(r, user);
  }

  static createDespesaAvulsaRecord(d: Omit<DespesaAvulsa, 'id'>, user: string = 'AS'): DespesaAvulsa {
    return createBaseRecord({
      ...d,
      tipoRegistro: 'despesa_avulsa'
    }, user);
  }

  static updateDespesaAvulsaRecord(existing: DespesaAvulsa, updates: Partial<DespesaAvulsa>, user: string = 'AS'): DespesaAvulsa {
    return updateBaseRecord(existing, {
      ...updates,
      tipoRegistro: 'despesa_avulsa'
    }, user);
  }

  static resetAllData(): void {
    localStorage.setItem(STORAGE_KEYS.VIAGENS, JSON.stringify(normalizeEntityList(INITIAL_VIAGENS)));
    localStorage.setItem(STORAGE_KEYS.DESPESAS_AVULSAS, JSON.stringify(normalizeEntityList(INITIAL_DESPESAS_AVULSAS)));
    localStorage.setItem(STORAGE_KEYS.VEICULO, JSON.stringify({
      ...INITIAL_VEICULO,
      manutencoes: normalizeEntityList(INITIAL_VEICULO.manutencoes || [])
    }));
    localStorage.setItem(STORAGE_KEYS.POLITICA, JSON.stringify(INITIAL_REEMBOLSO_POLITICA));
    localStorage.setItem(STORAGE_KEYS.ROTAS, JSON.stringify(normalizeEntityList(INITIAL_ROTAS)));
  }
}
