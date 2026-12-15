import test from 'node:test';
import assert from 'node:assert/strict';
import { facilityLimit, repaymentEstimate } from '../src/lib/financingCalculator.js';

test('matches the original 2 million HKD example and calculates the total before rounding', () => {
  const result = repaymentEstimate(2_000_000, 5.2, 60);
  assert.equal(Math.round(result.monthly), 37_926);
  assert.equal(Math.round(result.total), 2_275_560);
  assert.equal(Math.round(result.interest), 275_560);
});

test('zero interest repays only principal and longer positive-rate terms trade monthly cost for interest', () => {
  assert.deepEqual(repaymentEstimate(36_000, 0, 36), { monthly: 1000, total: 36_000, interest: 0 });
  const shorter = repaymentEstimate(2_000_000, 5.2, 36);
  const longer = repaymentEstimate(2_000_000, 5.2, 120);
  assert.ok(longer.monthly < shorter.monthly);
  assert.ok(longer.interest > shorter.interest);
});

test('rejects unavailable, non-finite, out-of-range, and invalid term values', () => {
  for (const parameters of [
    [0, 5, 60], [facilityLimit + 1, 5, 60], [NaN, 5, 60], [1000, NaN, 60],
    [1000, -1, 60], [1000, 101, 60], [1000, 5, 0], [1000, 5, 121], [1000, 5, 36.5],
  ]) assert.equal(repaymentEstimate(...parameters), null);
  assert.ok(Number.isFinite(repaymentEstimate(facilityLimit, 0.01, 120).monthly));
});
