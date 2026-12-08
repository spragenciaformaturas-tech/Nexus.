/**
 * Formata uma data no formato YYYY-MM-DD para DD/MM/YYYY.
 */
export function formatDisplayDate(dateStr?: string): string {
  if (!dateStr) return '-';
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return dateStr;
}

/**
 * Formata um valor numérico para Moeda Brasileira (BRL).
 */
export function formatCurrency(value: number): string {
  if (isNaN(value) || value === null || value === undefined) return 'R$ 0,00';
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value);
}

/**
 * Formata um valor de quilometragem.
 */
export function formatKm(value: number): string {
  if (isNaN(value) || value === null || value === undefined) return '0 km';
  return `${new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 }).format(value)} km`;
}

/**
 * Formata uma taxa/valor por KM (ex: R$ 1,07/km).
 */
export function formatKmRate(value: number): string {
  if (isNaN(value) || value === null || value === undefined) return 'R$ 0,00/km';
  return `${formatCurrency(value)}/km`;
}

/**
 * Formata um percentual de ganho/perda ou defasagem.
 */
export function formatPercent(value: number, showSign: boolean = true): string {
  if (isNaN(value) || value === null || value === undefined) return '0,0%';
  const formatted = new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1
  }).format(Math.abs(value));

  if (!showSign || value === 0) return `${formatted}%`;
  return value > 0 ? `+${formatted}%` : `-${formatted}%`;
}

/**
 * Calcula o valor ideal do KM para zerar prejuízo do colaborador.
 * Fórmula: (Custo Total Real - Outros Reembolsos Efetivos) / Distância em KM
 */
export function calcValorIdealKm(
  custoTotalReal: number,
  outrosReembolsosEfetivos: number,
  distanciaKmTotal: number
): number {
  if (distanciaKmTotal <= 0) return 0;
  const custoKmLiquido = Math.max(0, custoTotalReal - outrosReembolsosEfetivos);
  return custoKmLiquido / distanciaKmTotal;
}

/**
 * Calcula o percentual de defasagem entre a taxa paga pela empresa e a taxa ideal.
 */
export function calcDefasagemPercentual(valorEfetivo: number, valorIdeal: number): number {
  if (valorIdeal <= 0) return 0;
  return ((valorIdeal - valorEfetivo) / valorIdeal) * 100;
}
