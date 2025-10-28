"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createSale, listProducts, ProductOption } from "../app/api/sales";

type Row = { product_id: number | ""; qty: number; unit_price?: string };

const nfBRL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export default function SaleForm() {
  const router = useRouter();
  const [customer, setCustomer] = useState("");
  const [rows, setRows] = useState<Row[]>([{ product_id: "", qty: 1 }]);
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        setLoadingProducts(true);
        const ps = await listProducts();
        setProducts(ps || []);
      } catch {
        setError("Falha ao carregar produtos");
      } finally {
        setLoadingProducts(false);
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

  const labelCls = "block text-sm font-medium text-zinc-800 dark:text-zinc-200";
  const fieldCls =
    "mt-1 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-zinc-900 shadow-sm placeholder:text-zinc-400 " +
    "focus:outline-none focus:ring-2 focus:ring-violet-400/50 dark:border-white/10 dark:bg-zinc-900/70 dark:text-zinc-100";
  const ghostBtn =
    "inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 shadow-sm " +
    "transition-all hover:bg-zinc-50 active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-violet-400/50 " +
    "disabled:opacity-50 dark:border-white/10 dark:bg-zinc-900/70 dark:text-zinc-200 dark:hover:bg-zinc-800/70";
  const primaryBtn =
    "inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-2 text-sm font-semibold text-white " +
    "shadow-lg shadow-fuchsia-600/20 ring-1 ring-black/10 transition-all hover:shadow-fuchsia-600/30 active:scale-[0.99] " +
    "focus:outline-none focus:ring-2 focus:ring-violet-400/60 disabled:opacity-50";
  const dangerGhost =
    "inline-flex items-center justify-center rounded-full border border-rose-200 px-2.5 py-1.5 text-xs font-medium text-rose-700 " +
    "hover:bg-rose-50 dark:border-rose-900/40 dark:text-rose-300 dark:hover:bg-rose-900/30";

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4">
      {/* Header */}
      <div className="flex items-center justify-between rounded-2xl border border-zinc-200 bg-white/90 p-6 shadow-lg shadow-black/5 backdrop-blur-sm dark:border-white/10 dark:bg-zinc-900/60 dark:shadow-black/40">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">Nova venda</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">Preencha os dados e adicione os itens.</p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/vendas" className={ghostBtn}>
            Cancelar
          </Link>
          <button form="sale-form" type="submit" disabled={loading} className={primaryBtn}>
            {loading ? "Salvando…" : "Salvar"}
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white/90 p-6 shadow-lg shadow-black/5 backdrop-blur-sm dark:border-white/10 dark:bg-zinc-900/60 dark:shadow-black/40">
        <form id="sale-form" onSubmit={onSubmit} className="space-y-6">
          <div>
            <label className={labelCls}>Cliente</label>
            <input
              className={fieldCls}
              value={customer}
              onChange={(e) => setCustomer(e.target.value)}
              placeholder="Opcional"
              autoComplete="off"
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-zinc-800 dark:text-zinc-100">Itens</h3>
              <button type="button" onClick={addRow} className={primaryBtn}>
                + Item
              </button>
            </div>

            <div className="space-y-2">
              {rows.map((r, i) => (
                <div key={i} className="grid grid-cols-12 gap-2 rounded-xl border border-zinc-200 bg-white/70 p-3 dark:border-white/10 dark:bg-zinc-900/40">
                  <div className="col-span-12 sm:col-span-6">
                    <label className="sr-only">Produto</label>
                    <select
                      className={fieldCls}
                      value={r.product_id}
                      disabled={loadingProducts}
                      onChange={(e) =>
                        setRow(i, { product_id: (e.target.value ? Number(e.target.value) : "") as any })
                      }
                    >
                      <option value="">{loadingProducts ? "Carregando..." : "Selecione um produto…"}</option>
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-span-6 sm:col-span-2">
                    <label className="sr-only">Quantidade</label>
                    <input
                      type="number"
                      min={1}
                      className={fieldCls}
                      value={r.qty}
                      onChange={(e) => setRow(i, { qty: Number(e.target.value) })}
                    />
                  </div>

                  <div className="col-span-5 sm:col-span-3">
                    <label className="sr-only">Preço unitário</label>
                    <input
                      type="number"
                      step="0.01"
                      inputMode="decimal"
                      className={fieldCls}
                      value={r.unit_price ?? ""}
                      onChange={(e) => setRow(i, { unit_price: e.target.value })}
                      placeholder="Preço (opcional)"
                    />
                  </div>

                  <div className="col-span-1 flex items-center justify-end">
                    <button
                      type="button"
                      onClick={() => removeRow(i)}
                      className={dangerGhost}
                      aria-label={`Remover item ${i + 1}`}
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-zinc-200 pt-4 dark:border-white/10">
            <span className="text-sm text-zinc-600 dark:text-zinc-400">Total (estimado)</span>
            <span className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">{nfBRL.format(total)}</span>
          </div>

          {error && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-200">
              {error}
            </p>
          )}
          <div className="flex items-center justify-end gap-3 sm:hidden">
            <Link href="/vendas" className={ghostBtn}>
              Cancelar
            </Link>
            <button type="submit" disabled={loading} className={primaryBtn}>
              {loading ? "Salvando…" : "Salvar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
