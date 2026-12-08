import { Comissao, BonusRule, CommissionHistoryEntry } from '../types';

export interface CommissionCalculationResult {
  baseCommission: number;
  bonusPercent: number;
  bonusValue: number;
  totalCommission: number;
  activeBonusRule: BonusRule | null;
  nextBonusRule: BonusRule | null;
}

/**
 * Calculates the complete commission breakdown.
 */
export function calculateCommission(
  projectValue: number = 0,
  commissionPercent: number = 0,
  currentMembershipPercent: number = 0,
  bonusRules: BonusRule[] = []
): CommissionCalculationResult {
  const baseCommission = projectValue * (commissionPercent / 100);

  // Find the highest rule met by currentMembershipPercent
  let activeBonusRule: BonusRule | null = null;
  let maxMetPercent = -1;

  bonusRules.forEach((rule) => {
    if (
      currentMembershipPercent >= rule.membershipPercent &&
      rule.membershipPercent > maxMetPercent
    ) {
      activeBonusRule = rule;
      maxMetPercent = rule.membershipPercent;
    }
  });

  const bonusPercent = activeBonusRule ? (activeBonusRule as BonusRule).bonusPercent : 0;
  const bonusValue = baseCommission * (bonusPercent / 100);
  const totalCommission = baseCommission + bonusValue;

  // Find the next upcoming bonus rule
  let nextBonusRule: BonusRule | null = null;
  let minNextPercent = 999;

  bonusRules.forEach((rule) => {
    if (
      rule.membershipPercent > currentMembershipPercent &&
      rule.membershipPercent < minNextPercent
    ) {
      nextBonusRule = rule;
      minNextPercent = rule.membershipPercent;
    }
  });

  return {
    baseCommission,
    bonusPercent,
    bonusValue,
    totalCommission,
    activeBonusRule,
    nextBonusRule,
  };
}

/**
 * Returns default bonus rules if none are set.
 */
export const DEFAULT_BONUS_RULES: BonusRule[] = [
  { id: 'b1', membershipPercent: 50, bonusPercent: 10 },
  { id: 'b2', membershipPercent: 70, bonusPercent: 20 },
  { id: 'b3', membershipPercent: 85, bonusPercent: 30 },
  { id: 'b4', membershipPercent: 100, bonusPercent: 50 },
];
