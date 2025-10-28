"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { listSales } from "../api/sales";
import SalesTable from "../components/SalesTable";

export default function SalesPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sales, setSales] = useState<any[]>([]);

  const loadSales = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listSales();
      setSales(Array.isArray(data) ? data : []);
    } catch {
      setError("Falha ao carregar vendas (verifique login e API).");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSales();
  }, [loadSales]);

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4">
      {/* Header card */}
      <div className="flex items-center justify-between rounded-2xl border border-zinc-200 bg-white/90 p-6 shadow-lg shadow-black/5 backdrop-blur-sm dark:border-white/10 dark:bg-zinc-900/60 dark:shadow-black/40">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
            Vendas
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Acompanhe e cadastre novas vendas.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Ghost pill (atualizar) */}
          <button
            onClick={loadSales}
            className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 shadow-sm transition-all hover:bg-zinc-50 active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-violet-400/50 dark:border-white/10 dark:bg-zinc-900/70 dark:text-zinc-200 dark:hover:bg-zinc-800/70"
          >
            Atualizar
          </button>

          {/* Primary pill com gradiente tipo navbar */}
          <Link
            href="/vendas/nova"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-fuchsia-600/20 ring-1 ring-black/10 transition-all hover:shadow-fuchsia-600/30 active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-violet-400/60"
          >
            Nova Venda
          </Link>
        </div>
      </div>

      {/* Mensagem de erro */}
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-200">
          {error}
        </div>
      )}

      {/* Loading */}
      {loading && !error && (
        <div className="flex items-center justify-center rounded-2xl border border-zinc-200 bg-white/90 p-10 shadow-md shadow-black/5 backdrop-blur-sm dark:border-white/10 dark:bg-zinc-900/60 dark:shadow-black/40">
          <div className="flex items-center gap-3">
            <span className="inline-block h-5 w-5 animate-spin rounded-full border-2 border-zinc-300 border-t-transparent dark:border-zinc-600" />
            <span className="text-zinc-700 dark:text-zinc-300">
              Carregando vendas…
            </span>
          </div>
        </div>
      )}

      {/* Vazio */}
      {!loading && !error && sales.length === 0 && (
        <div className="rounded-2xl border border-zinc-200 bg-white/90 p-10 text-center shadow-md shadow-black/5 backdrop-blur-sm dark:border-white/10 dark:bg-zinc-900/60 dark:shadow-black/40">
          <p className="text-zinc-700 dark:text-zinc-300">
            Nenhuma venda encontrada.
          </p>
          <Link
            href="/vendas/nova"
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-fuchsia-600/20 ring-1 ring-black/10 transition-all hover:shadow-fuchsia-600/30 focus:outline-none focus:ring-2 focus:ring-violet-400/60"
          >
            Cadastrar primeira venda
          </Link>
        </div>
      )}

      {/* Tabela em card */}
      {!loading && !error && sales.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white/90 shadow-lg shadow-black/5 backdrop-blur-sm dark:border-white/10 dark:bg-zinc-900/60 dark:shadow-black/40">
          <SalesTable sales={sales} />
        </div>
      )}
    </div>
  );
}
