"use client";
import Protected from "../../auth/protected";
import PurchaseForm from "../../components/PurchaseForm";
import Link from "next/link";

export default function NewPurchasePage() {
  return (
    <Protected>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Criar Compra</h1>
          <Link href="/compras" className="text-blue-600 underline">Voltar</Link>
        </div>
        <PurchaseForm />
      </div>
    </Protected>
  );
}