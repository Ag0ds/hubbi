"use client";
import { Sale } from "../app/types";

type StatusKey = "FULFILLED" | "PARTIAL" | "OPEN" | "PENDING" | "CANCELLED" | string;

const statusStyles: Record<StatusKey, string> = {
  FULFILLED:
    "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200 dark:bg-emerald-950/25 dark:text-emerald-300 dark:ring-emerald-900/40",
  PARTIAL:
    "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200 dark:bg-amber-950/25 dark:text-amber-300 dark:ring-amber-900/40",
  OPEN:
    "bg-zinc-50 text-zinc-700 ring-1 ring-inset ring-zinc-200 dark:bg-zinc-800/70 dark:text-zinc-200 dark:ring-zinc-700",
  PENDING:
    "bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200 dark:bg-sky-950/25 dark:text-sky-300 dark:ring-sky-900/40",
  CANCELLED:
    "bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200 dark:bg-rose-950/25 dark:text-rose-300 dark:ring-rose-900/40",
};

const nfBRL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

function fmtDate(d: string | number | Date) {
  const date = new Date(d);
  return isNaN(date.getTime())
    ? "—"
    : date.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
}

export default function SalesTable({ sales }: { sales: Sale[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full table-auto text-sm">
        <thead>
          <tr className="border-b border-zinc-200 bg-zinc-50/80 text-zinc-700 dark:border-white/10 dark:bg-zinc-900/40 dark:text-zinc-200">
            <th scope="col" className="p-3 text-left font-medium">#ID</th>
            <th scope="col" className="p-3 text-left font-medium">Cliente</th>
            <th scope="col" className="p-3 text-left font-medium">Status</th>
            <th scope="col" className="p-3 text-right font-medium">Total</th>
            <th scope="col" className="p-3 text-left font-medium">Criada em</th>
            <th scope="col" className="p-3 text-left font-medium">Atendimento</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-200 dark:divide-white/10">
          {sales.map((s) => {
            const attendance = s.attendance ?? {
              sold_total: 0,
              purchased_total: 0,
              remaining_total: 0,
            };
            const chip = statusStyles[s.status as StatusKey] ?? statusStyles.OPEN;

            return (
              <tr key={s.id} className="bg-white dark:bg-transparent hover:bg-zinc-50 dark:hover:bg-white/5">
                <td className="p-3 tabular-nums text-zinc-800 dark:text-zinc-200">{s.id}</td>
                <td className="p-3 text-zinc-800 dark:text-zinc-200">
                  <span className="block max-w-[28ch] truncate">{s.customer || "—"}</span>
                </td>
                <td className="p-3">
                  <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs ${chip}`}>
                    {s.status}
                  </span>
                </td>
                <td className="p-3 text-right tabular-nums text-zinc-900 dark:text-zinc-100">
                  {typeof s.total === "number" ? nfBRL.format(s.total) : "—"}
                </td>
                <td className="p-3 text-zinc-700 dark:text-zinc-300">{fmtDate(s.created_at)}</td>
                <td className="p-3 text-xs text-zinc-600 dark:text-zinc-400">
                  vend.: {attendance.sold_total} • comp.: {attendance.purchased_total} • faltam: {attendance.remaining_total}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
