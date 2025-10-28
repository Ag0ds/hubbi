"use client";
import { Purchase } from "../app/types";

export default function PurchasesTable({ purchases }: { purchases: Purchase[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="bg-gray-100">
            <th className="p-2 text-left">#ID</th>
            <th className="p-2 text-left">Venda</th>
            <th className="p-2 text-left">Fornecedor</th>
            <th className="p-2 text-left">Criada em</th>
            <th className="p-2 text-left">Itens</th>
          </tr>
        </thead>
        <tbody>
          {purchases.map((p) => (
            <tr key={p.id} className="border-b">
              <td className="p-2">{p.id}</td>
              <td className="p-2">#{p.sale}</td>
              <td className="p-2">{p.supplier || "—"}</td>
              <td className="p-2">{new Date(p.created_at).toLocaleString()}</td>
              <td className="p-2">
                {p.items.map((it) => (
                  <span key={it.id} className="mr-2 inline-block rounded bg-gray-100 px-2 py-0.5 text-xs">
                    {it.product.sku} × {it.quantity}
                  </span>
                ))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
