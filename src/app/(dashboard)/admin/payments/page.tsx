import type { Metadata } from "next";
import { CreditCard, Database, Download, FileText, RotateCcw, Settings } from "lucide-react";
import { getAdminPayments } from "@/features/payments-admin/data";
import { formatPrice } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { TrendStat } from "@/components/shared/trend-stat";
import {
  PaymentMethodsDonut,
  RevenueTrendChart,
} from "@/features/payments-admin/components/payments-charts";
import { TransactionsTable } from "@/features/payments-admin/components/transactions-table";

export const metadata: Metadata = { title: "Payments · Admin" };

export default async function AdminPaymentsPage() {
  const { transactions, revenueTrend, paymentMethods } = await getAdminPayments();

  const successful = transactions.filter((t) => t.status === "successful");
  const refunded = transactions.filter((t) => t.status === "refunded");
  const totalRevenue = successful.reduce((sum, t) => sum + t.amount, 0);
  const refundsTotal = refunded.reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="space-y-6 p-4 md:p-6 lg:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-h1 text-ink">Payments &amp; Transactions</h1>
          <p className="mt-1 text-body text-ink-muted">
            Track revenue, manage transactions, and monitor payments across your platform.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <Button variant="outline" size="lg" disabled title="Export is coming soon" aria-label="Export (coming soon)" className="cursor-not-allowed opacity-40">
            <Download className="size-5" aria-hidden="true" />
            Export
          </Button>
          <Button size="lg" disabled title="Payment settings are coming soon" aria-label="Payment settings (coming soon)" className="cursor-not-allowed opacity-40">
            <Settings className="size-5" aria-hidden="true" />
            Payment Settings
          </Button>
        </div>
      </div>

      {/* Stats + charts */}
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="grid gap-4 sm:grid-cols-2">
          <TrendStat tone="primary" icon={<Database className="size-6" />} value={formatPrice(totalRevenue)} label="Total Revenue" />
          <TrendStat tone="teal" icon={<CreditCard className="size-6" />} value={successful.length} label="Successful Payments" />
          <TrendStat tone="rose" icon={<RotateCcw className="size-6" />} value={formatPrice(refundsTotal)} label="Refunds" />
          <TrendStat tone="violet" icon={<FileText className="size-6" />} value={transactions.length} label="Total Transactions" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
          <RevenueTrendChart points={revenueTrend} />
          <PaymentMethodsDonut segments={paymentMethods} centerValue={formatPrice(totalRevenue)} />
        </div>
      </div>

      <TransactionsTable transactions={transactions} />
    </div>
  );
}
