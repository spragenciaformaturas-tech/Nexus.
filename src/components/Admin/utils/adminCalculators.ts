/**
 * Cálculos puros de apoio a decisões administrativas do NEXUS
 */

export function calculateCommercialMargins(targetSales: number, commissionPercent: number) {
  const estimatedCommission = (targetSales * commissionPercent) / 100;
  const netSalesValue = targetSales - estimatedCommission;
  return {
    targetSales,
    commissionPercent,
    estimatedCommission,
    netSalesValue
  };
}

export function calculateTaxRetention(grossValue: number, taxRatePercent: number) {
  const taxAmount = (grossValue * taxRatePercent) / 100;
  const netValue = grossValue - taxAmount;
  return {
    grossValue,
    taxRatePercent,
    taxAmount,
    netValue
  };
}

export function calculateOperationalVehicleCost(totalKm: number, costPerKm: number) {
  const totalCost = totalKm * costPerKm;
  return {
    totalKm,
    costPerKm,
    totalCost
  };
}
