/** Tips belong entirely to the master; only card tips increase salon debt. */
export function calculateTips(tips: number, paymentMethod?: string | null) {
  const income = Number(tips);
  return { income, balance: paymentMethod === 'card' ? income : 0 };
}
