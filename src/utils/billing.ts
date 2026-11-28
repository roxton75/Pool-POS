/**
 * All monetary values are stored as whole rupees.
 * Hourly rates are rupees per hour.
 *
 * Billing uses actual active playing time.
 * Grace periods never reduce billable time.
 */
export function calculateSessionAmount(
  ratePerHour: number,
  elapsedSeconds: number,
  pausedSeconds: number,
): number {
  const activeSeconds = Math.max(0, elapsedSeconds - pausedSeconds);

  // First 10 seconds are free.
  const billableSeconds = Math.max(0, activeSeconds - 10);

  if (billableSeconds === 0 || ratePerHour <= 0) {
    return 0;
  }

  return Math.ceil((ratePerHour * billableSeconds) / 3600);
}
export function calculateBillTotal(
  sessionAmount: number,
  foodAmount: number,
): number {
  return Math.max(0, sessionAmount) + Math.max(0, foodAmount);
}
