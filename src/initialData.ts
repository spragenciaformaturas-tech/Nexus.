import { 
  Comissao, Tarefa, Reuniao, Alerta, CalendarioEvento, Faculdade, PreEvento,
  ReembolsoPolitica, VeiculoInfo, RotaCadastrada, ViagemDeslocamento, DespesaAvulsa 
} from './types';

export const INITIAL_FACULDADES: Faculdade[] = [];

const getPastDate = (daysAgo: number) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
};

export const INITIAL_COMISSOES: Comissao[] = [];

export const INITIAL_TAREFAS: Tarefa[] = [];
export const INITIAL_REUNIOES: Reuniao[] = [];
export const INITIAL_ALERTAS: Alerta[] = [];
export const INITIAL_EVENTOS: CalendarioEvento[] = [];

export const INITIAL_PRE_EVENTOS: PreEvento[] = [];

export const INITIAL_REEMBOLSO_POLITICA: ReembolsoPolitica = {
  valorKm: 1.30,
  limiteHospedagem: 280.00,
  limiteCafe: 30.00,
  limiteAlmoco: 50.00,
  limiteJantar: 65.00,
  reembolsaPedagioIntegral: true,
  reembolsaOutrasDespesas: true,
};

export const INITIAL_VEICULO: VeiculoInfo = {
  modelo: "",
  placa: "",
  consumoMedioKmL: 10.0,
  precoCombustivel: 5.80,
  kmAtual: 0,
  custoOperacionalPorKm: 1.45,
  manutencoes: []
};

export const INITIAL_ROTAS: RotaCadastrada[] = [];

export const INITIAL_VIAGENS: ViagemDeslocamento[] = [];

export const INITIAL_DESPESAS_AVULSAS: DespesaAvulsa[] = [];



