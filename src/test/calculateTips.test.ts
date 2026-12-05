import { describe, expect, it } from 'vitest';
import { calculateTips } from '@/lib/calculateTips';

describe('tips accounting', () => {
  it('credits all €6 of card tips, making a €65 card service at 50% worth €38.50', () => {
    const tips = calculateTips(6, 'card');
    expect(tips).toEqual({ income: 6, balance: 6 });
    expect(65 * 0.5 + tips.balance).toBe(38.5);
    expect(65 * 0.5 + tips.income).toBe(38.5);
  });
  it('credits all cash tips to income without changing salon debt', () => {
    expect(calculateTips(6, 'cash')).toEqual({ income: 6, balance: 0 });
  });
  it('treats legacy tips without a payment method as cash', () => {
    expect(calculateTips(6, null)).toEqual({ income: 6, balance: 0 });
    expect(calculateTips(6)).toEqual({ income: 6, balance: 0 });
  });
  it('credits card tips in full even when the service was paid in cash', () => {
    const tips = calculateTips(6, 'card');
    expect(-(65 * 0.5) + tips.balance).toBe(-26.5);
    expect(65 * 0.5 + tips.income).toBe(38.5);
  });
});
