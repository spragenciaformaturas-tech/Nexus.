/**
 * Date utility helper functions for the Graduation Journey
 */

export function addDaysToDate(dateStr: string, days: number): string {
  // Use noon to avoid timezone shift issues on Date conversions
  const date = new Date(dateStr + 'T12:00:00');
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
}

export function formatLocalDate(dateStr: string): string {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function getTodayStrSaoPaulo(): string {
  try {
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Sao_Paulo',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
    return formatter.format(new Date());
  } catch (e) {
    const d = new Date();
    const utc = d.getTime() + (d.getTimezoneOffset() * 60000);
    const spTime = new Date(utc + (3600000 * -3));
    const year = spTime.getFullYear();
    const month = String(spTime.getMonth() + 1).padStart(2, '0');
    const day = String(spTime.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}

export function daysBetween(dateStr1: string, dateStr2: string): number {
  const d1 = new Date(dateStr1 + 'T12:00:00');
  const d2 = new Date(dateStr2 + 'T12:00:00');
  const diffTime = d2.getTime() - d1.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

export interface OverlapResult {
  periodId: string;
  name: string;
  category: string;
  startDate: string;
  endDate: string;
  overlapDays: number;
  message: string;
}

export function getNegotiationOverlaps(
  negotiationStartDate: string | undefined,
  negotiationEndDate: string | undefined,
  periodosJustificativos: { id: string; name: string; category: string; startDate: string; endDate: string; active: boolean }[]
): OverlapResult[] {
  if (!negotiationStartDate) return [];

  const negStart = negotiationStartDate;
  const negEnd = negotiationEndDate || getTodayStrSaoPaulo();

  const activePeriods = periodosJustificativos.filter(p => p.active);
  const results: OverlapResult[] = [];

  for (const p of activePeriods) {
    const overlapStart = negStart > p.startDate ? negStart : p.startDate;
    const overlapEnd = negEnd < p.endDate ? negEnd : p.endDate;

    if (overlapStart <= overlapEnd) {
      const days = daysBetween(overlapStart, overlapEnd) + 1;
      if (days > 0) {
        results.push({
          periodId: p.id,
          name: p.name,
          category: p.category,
          startDate: p.startDate,
          endDate: p.endDate,
          overlapDays: days,
          message: `Esta negociação atravessou o período: ${p.name} — ${formatLocalDate(p.startDate)} a ${formatLocalDate(p.endDate)} (${days} ${days === 1 ? 'dia' : 'dias'} de sobreposição).`
        });
      }
    }
  }

  return results;
}
