/**
 * Q-Zone POS Billing Rules
 *
 * - Hourly rates are stored in whole rupees.
 * - Grace period controls when billing becomes visible.
 * - Once grace expires, charge for the ENTIRE active duration.
 * - Paused time is excluded.
 * - Amount is rounded up to the next whole rupee.
 * - No minimum charge or denomination-based rounding.
 */

const DEFAULT_GRACE_PERIOD_MINUTES = 12;

/**
 * Calculates the session amount.
 *
 * Before grace expires: ₹0
 * At/after grace expiry: charge from original session start.
 */
export function calculateSessionAmount(
  ratePerHour: number,
  elapsedSeconds: number,
  pausedSeconds: number,
  gracePeriodMinutes: number = DEFAULT_GRACE_PERIOD_MINUTES,
): number {
  if (
    !Number.isFinite(ratePerHour) ||
    !Number.isFinite(elapsedSeconds) ||
    !Number.isFinite(pausedSeconds) ||
    !Number.isFinite(gracePeriodMinutes) ||
    ratePerHour <= 0
  ) {
    return 0;
  }

  const activeSeconds = Math.max(0, elapsedSeconds - pausedSeconds);

  const gracePeriodSeconds = Math.max(0, gracePeriodMinutes * 60);

  // Do not display any charge until grace expires.
  if (activeSeconds < gracePeriodSeconds) {
    return 0;
  }

  // Calculate from the original session start,
  // NOT from the end of the grace period.
  const rawAmount = (ratePerHour * activeSeconds) / 3600;

  // Round up to the next whole rupee.
  return Math.ceil(rawAmount);
}

/**
 * Calculates the final bill including food items.
 */
export function calculateBillTotal(
  sessionAmount: number,
  foodAmount: number,
): number {
  return Math.max(0, sessionAmount) + Math.max(0, foodAmount);
}
