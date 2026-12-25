import "server-only";
import { apiFetch, unwrap } from "@/lib/api/client";

/** Payments HTTP adapter (NestJS payments module). */
export type ApiPaymentUser = { id: string; name: string; email: string };

export type ApiPayment = {
  id: string;
  reference: string;
  item: string;
  subtitle?: string;
  amount: number;
  currency?: string;
  status: "Paid" | "Pending" | "Refunded";
  method?: "credit" | "paypal" | "bank";
  paidAt?: string;
  userId?: ApiPaymentUser | string | null;
};

export async function listAllPayments(): Promise<ApiPayment[]> {
  const res = await apiFetch("/payments", {
    auth: true,
    next: { tags: ["payments"] },
  });
  return unwrap<ApiPayment[]>(res);
}
