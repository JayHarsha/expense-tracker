import type { Expense } from '../types';

/** Settlements are stored as expenses under this category (same rule as the backend's spending summary). */
export function isRepaymentCategory(name: string | null | undefined): boolean {
  return name?.toLowerCase() === 'repayment';
}

export interface ExpenseTotals {
  spent: number;
  expenseCount: number;
  repaid: number;
  repaymentCount: number;
}

/** Totals real spending separately from repayments, which only move money between members. */
export function totalExpenses(expenses: Expense[]): ExpenseTotals {
  const totals: ExpenseTotals = { spent: 0, expenseCount: 0, repaid: 0, repaymentCount: 0 };
  for (const e of expenses) {
    if (isRepaymentCategory(e.categoryName)) {
      totals.repaid += e.amount;
      totals.repaymentCount += 1;
    } else {
      totals.spent += e.amount;
      totals.expenseCount += 1;
    }
  }
  return totals;
}

/** e.g. "Sam paid you back", "You paid Sam back", "Sam paid Alex back". */
export function repaymentTitle(expense: Expense, currentUserId: number): string {
  const youPaid = expense.paidByUserId === currentUserId;
  const receivers = expense.splits.filter((s) => s.userId !== expense.paidByUserId && s.amount > 0);
  const receiver =
    receivers.length !== 1
      ? `${receivers.length} people`
      : receivers[0].userId === currentUserId
        ? 'you'
        : receivers[0].userName;
  return `${youPaid ? 'You' : expense.paidByName} paid ${receiver} back`;
}
