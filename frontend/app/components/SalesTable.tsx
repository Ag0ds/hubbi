import { Sale } from "../types";

export default function SalesTable({ sales }: { sales: Sale[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="bg-gray-100">
            <th className="p-2 text-left">#ID</th>
            <th className="p-2 text-left">Cliente</th>
            <th className="p-2 text-left">Status</th>
            <th className="p-2 text-right">Total</th>
            <th className="p-2 text-left">Criada em</th>
            <th className="p-2 text-left">Atendimento</th>
          </tr>
        </thead>
        <tbody>
          {sales.map((s) => (
            <tr key={s.id} className="border-b">
              <td className="p-2">{s.id}</td>
              <td className="p-2">{s.customer || "—"}</td>
              <td className="p-2">
                <span
                  className={
                    "rounded px-2 py-1 text-xs " +
                    (s.status === "FULFILLED"
                      ? "bg-green-100 text-green-700"
                      : s.status === "PARTIAL"
                      ? "bg-yellow-100 text-yellow-700"
                      : "bg-gray-100 text-gray-700")
                  }
                >
                  {s.status}
                </span>
              </td>
              <td className="p-2 text-right">R$ {Number(s.total).toFixed(2)}</td>
              <td className="p-2">{new Date(s.created_at).toLocaleString()}</td>
              <td className="p-2 text-xs text-gray-600">
                vend.: {s.attendance.sold_total} • comp.: {s.attendance.purchased_total} • faltam: {s.attendance.remaining_total}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}