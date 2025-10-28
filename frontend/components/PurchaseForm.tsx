"use client";
import { useEffect, useMemo, useState } from "react";
import { createPurchase } from "../app/api/purchases";
import { getSale, listSales } from "../app/api/sales";
import type { Sale } from "../app/types";
import { useRouter } from "next/navigation";

type Row = { product_id: number | ""; qty: number; unit_cost: string };
type SaleOption = { id: number; label: string };

export default function PurchaseForm() {
  const router = useRouter();
  const [supplier, setSupplier] = useState("");
  const [saleId, setSaleId] = useState<number | "">("");
  const [sale, setSale] = useState<Sale | null>(null);
  const [rows, setRows] = useState<Row[]>([{ product_id: "", qty: 1, unit_cost: "0" }]);
  const [salesOptions, setSalesOptions] = useState<SaleOption[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const sales = await listSales();
        setSalesOptions(
          sales.map((s) => ({ id: s.id, label: `#${s.id} — ${s.customer || "(sem cliente)"} — ${s.status}` }))
        );
      } catch {
        setError("Falha ao carregar vendas");
      }
    })();
  }, []);

  useEffect(() => {
    (async () => {
      if (saleId && typeof saleId === "number") {
        try {
          const s = await getSale(saleId);
          setSale(s);
        } catch {
          setError("Falha ao carregar itens da venda");
        }
      } else {
        setSale(null);
      }
    })();
  }, [saleId]);

  const productsAllowed = useMemo(() => {
    return sale ? sale.items.map((it) => ({ id: it.product.id, label: `${it.product.sku} — ${it.product.name}` })) : [];
  }, [sale]);

  function setRow(i: number, patch: Partial<Row>) {
    setRows((prev) => prev.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));
  }
  function addRow() {
    setRows((prev) => [...prev, { product_id: "", qty: 1, unit_cost: "0" }]);
  }
  function removeRow(i: number) {
    setRows((prev) => prev.filter((_, idx) => idx !== i));
  }

  const total = useMemo(() => {
    return rows.reduce((acc, r) => acc + (Number(r.unit_cost) || 0) * (r.qty || 0), 0);
  }, [rows]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      if (!saleId || typeof saleId !== "number") {
        setError("Selecione uma venda");
        return;
      }
      setLoading(true);
      const items = rows.map((r) => ({
        product_id: Number(r.product_id),
        quantity: Number(r.qty),
        unit_cost: String(r.unit_cost),
      }));
      await createPurchase({ sale_id: saleId, supplier: supplier || undefined, items });
      router.push("/compras");
    } catch (e: any) {
      setError(e?.response?.data ? JSON.stringify(e.response.data) : "Erro ao criar compra");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid grid-cols-12 gap-3">
        <div className="col-span-6">
          <label className="block text-sm font-medium">Venda</label>
          <select
            className="mt-1 w-full rounded border p-2"
            value={saleId as any}
            onChange={(e) => setSaleId(e.target.value ? Number(e.target.value) : "")}
          >
            <option value="">Selecione uma venda…</option>
            {salesOptions.map((o) => (
              <option key={o.id} value={o.id}>{o.label}</option>
            ))}
          </select>
        </div>
        <div className="col-span-6">
          <label className="block text-sm font-medium">Fornecedor</label>
          <input className="mt-1 w-full rounded border p-2" value={supplier} onChange={(e) => setSupplier(e.target.value)} />
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">Itens da Compra (produtos precisam existir na venda)</h3>
          <button type="button" onClick={addRow} className="rounded bg-blue-600 px-3 py-1 text-white">+ Item</button>
        </div>

        {rows.map((r, i) => (
          <div key={i} className="grid grid-cols-12 gap-2">
            <div className="col-span-6">
              <select
                className="w-full rounded border p-2"
                value={r.product_id}
                onChange={(e) => setRow(i, { product_id: (e.target.value ? Number(e.target.value) : "") as any })}
                disabled={!sale}
              >
                <option value="">{sale ? "Selecione…" : "Escolha a venda primeiro"}</option>
                {productsAllowed.map((p) => (
                  <option key={p.id} value={p.id}>{p.label}</option>
                ))}
              </select>
            </div>
            <div className="col-span-2">
              <input
                type="number"
                min={1}
                className="w-full rounded border p-2"
                value={r.qty}
                onChange={(e) => setRow(i, { qty: Number(e.target.value) })}
              />
            </div>
            <div className="col-span-3">
              <input
                type="number"
                step="0.01"
                className="w-full rounded border p-2"
                value={r.unit_cost}
                onChange={(e) => setRow(i, { unit_cost: e.target.value })}
              />
            </div>
            <div className="col-span-1 flex items-center justify-end">
              <button type="button" onClick={() => removeRow(i)} className="rounded border px-2 py-1">x</button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between border-t pt-3">
        <span className="text-sm text-gray-600">Total (estimado)</span>
        <span className="text-lg font-semibold">R$ {total.toFixed(2)}</span>
      </div>

      {error && <p className="rounded bg-red-50 p-2 text-sm text-red-700">{error}</p>}

      <button disabled={loading} className="rounded bg-green-600 px-4 py-2 text-white disabled:opacity-50">
        {loading ? "Criando…" : "Criar Compra"}
      </button>
    </form>
  );
}
