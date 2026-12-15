export const financingPath = '/financing-calculator';
export const facilityLimit = 18_000_000;
export const maximumTermMonths = 120;

// Equal monthly principal-and-interest repayments, with monthly accrual on the outstanding balance.
export function repaymentEstimate(principal, annualRate, months) {
  if (!Number.isFinite(principal) || principal <= 0 || principal > facilityLimit ||
      !Number.isFinite(annualRate) || annualRate < 0 || annualRate > 100 ||
      !Number.isInteger(months) || months < 1 || months > maximumTermMonths) {
    return null;
  }

  const monthlyRate = annualRate / 1200;
  const monthly = monthlyRate === 0
    ? principal / months
    : principal * (monthlyRate / -Math.expm1(-months * Math.log1p(monthlyRate)));
  const total = monthly * months;
  return { monthly, total, interest: Math.max(0, total - principal) };
}
