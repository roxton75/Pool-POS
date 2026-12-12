/**
 * All monetary values are stored as whole rupees.
 * Hourly rates are rupees per hour.
 *
 * Billing Rules:
 * 1. 12-minute grace period — No charge if session ends within grace
 * 2. Proportional extra billing — After grace, billed per minute at hourly rate / 60
 * 3. Final amount rounded up to nearest ₹10 (configurable)
 * 4. Minimum charge — ₹50 (covers grace period exit)
 */

// Grace period in seconds (12 minutes)
const DEFAULT_GRACE_PERIOD_SECONDS = 720;

export function calculateSessionAmount(
  ratePerHour: number,
  elapsedSeconds: number,
  pausedSeconds: number,
  gracePeriodSeconds: number = DEFAULT_GRACE_PERIOD_SECONDS,
  roundUpTo: number = 10,
  minCharge: number = 50,
): number {
  const activeSeconds = Math.max(0, elapsedSeconds - pausedSeconds);

  // First 12 minutes are free
  if (activeSeconds <= gracePeriodSeconds) {
    return 0;
  }

  // Billable time after grace period
  const billableSeconds = activeSeconds - gracePeriodSeconds;

  if (billableSeconds <= 0 || ratePerHour <= 0) {
    return 0;
  }

  // Calculate amount: rate per second * billable seconds
  const ratePerSecond = ratePerHour / 3600;
  const rawAmount = ratePerSecond * billableSeconds;

  // Round up to nearest specified amount (default ₹10)
  const roundedAmount = Math.ceil(rawAmount / roundUpTo) * roundUpTo;

  // Minimum charge
  return Math.max(minCharge, roundedAmount);
}

export function calculateBillTotal(
  sessionAmount: number,
  foodAmount: number,
): number {
  return Math.max(0, sessionAmount) + Math.max(0, foodAmount);
}