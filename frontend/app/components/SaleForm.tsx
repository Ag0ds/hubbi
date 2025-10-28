"use client";
import { useEffect, useMemo, useState } from "react";
import { createSale, listProducts, ProductOption } from "../api/sales";
import { useRouter } from "next/navigation";

type Row = { product_id: number | ""; qty: number; unit_price?: string };

export default function SaleForm() {
  const router = useRouter();
  const [customer, setCustomer] = useState("");
  const [rows, setRows] = useState<Row[]>([{ product_id: "", qty: 1 }]);
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const ps = await listProducts();
        setProducts(ps);
      } catch (e: any) {
        setError("Falha ao carregar produtos");
      }
    })();
  }, []);

  const total = useMemo(() => {
    return rows.reduce((acc, r) => {
      const prod = products.find((p) => p.id === r.product_id);
      const price = r.unit_price ? Number(r.unit_price) : prod ? Number(prod.price) : 0;
      return acc + (isNaN(price) ? 0 : price) * (r.qty || 0);
    }, 0);
  }, [rows, products]);

  function setRow(i: number, patch: Partial<Row>) {
    setRows((prev) => prev.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));
  }
  function addRow() {
    setRows((prev) => [...prev, { product_id: "", qty: 1 }]);
  }
  function removeRow(i: number) {
    setRows((prev) => prev.filter((_, idx) => idx !== i));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      setLoading(true);
      const items = rows.map((r) => ({
        product_id: Number(r.product_id),
        quantity: Number(r.qty),
        unit_price: r.unit_price && r.unit_price !== "" ? String(r.unit_price) : undefined,
      }));
      await createSale({ customer: customer || undefined, items });
      router.push("/vendas");
    } catch (e: any) {
      setError(e?.response?.data ? JSON.stringify(e.response.data) : "Erro ao criar venda");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium">Cliente</label>
        <input
          className="mt-1 w-full rounded border p-2"
          value={customer}
          onChange={(e) => setCustomer(e.target.value)}
          placeholder="Opcional"
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">Itens</h3>
          <button type="button" onClick={addRow} className="rounded bg-blue-600 px-3 py-1 text-white">+ Item</button>
        </div>

        {rows.map((r, i) => (
          <div key={i} className="grid grid-cols-12 gap-2">
            <div className="col-span-6">
              <select
                className="w-full rounded border p-2"
                value={r.product_id}
                onChange={(e) => setRow(i, { product_id: (e.target.value ? Number(e.target.value) : "") as any })}
              >
                <option value="">Selecione um produto…</option>
                {products.map((p) => (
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
                value={r.unit_price ?? ""}
                onChange={(e) => setRow(i, { unit_price: e.target.value })}
                placeholder="(opcional)"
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
        {loading ? "Criando…" : "Criar Venda"}
      </button>
    </form>
  );
}