"use client";
import { useEffect, useState } from "react";
import { listPurchases } from "../api/purchases";
import PurchasesTable from "../components/PurchasesTable";
import Link from "next/link";

export default function PurchasesPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [purchases, setPurchases] = useState([] as any[]);

  useEffect(() => {
    (async () => {
      try {
        const data = await listPurchases();
        setPurchases(data);
      } catch (e: any) {
        setError("Falha ao carregar compras");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Compras</h1>
        <Link href="/compras/nova" className="rounded bg-green-600 px-4 py-2 text-white">Nova Compra</Link>
      </div>

      {loading && <p>Carregando…</p>}
      {error && <p className="rounded bg-red-50 p-2 text-sm text-red-700">{error}</p>}
      {!loading && !error && <PurchasesTable purchases={purchases} />}
    </div>
  );
}