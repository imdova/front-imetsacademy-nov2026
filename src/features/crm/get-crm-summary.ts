import "server-only";
import { getAdminPayments } from "@/features/payments-admin/data";

/**
 * Real payment figures for the CRM overview, derived from the same transactions
 * the Payments page and Reports use — so "Collected" and "Outstanding"
 * reconcile across the admin portal instead of showing invented totals.
 */
export type CrmPayments = {
  billed: number; // collected + outstanding
  collected: number; // successful transactions
  outstanding: number; // pending transactions
  paidPct: number;
  outstandingPct: number;
};

export async function getCrmPayments(): Promise<CrmPayments> {
  const { transactions } = await getAdminPayments();
  const collected = transactions
    .filter((t) => t.status === "successful")
    .reduce((n, t) => n + t.amount, 0);
  const outstanding = transactions
    .filter((t) => t.status === "pending")
    .reduce((n, t) => n + t.amount, 0);
  const billed = collected + outstanding;
  const paidPct = billed > 0 ? Math.round((collected / billed) * 100) : 0;
  return { billed, collected, outstanding, paidPct, outstandingPct: 100 - paidPct };
}
