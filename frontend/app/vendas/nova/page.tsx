"use client";
import SaleForm from "../../components/SaleForm";
import Link from "next/link";

export default function NewSalePage() {
  return (
    <div className="space-y-4 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Criar Venda</h1>
        <Link href="/vendas" className="text-blue-600 underline">
          Voltar
        </Link>
      </div>
      <SaleForm />
    </div>
  );
}