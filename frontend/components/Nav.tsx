"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { isAuthenticated, logout } from "../app/api/login";
import { useEffect, useState } from "react";

export default function Nav() {
  const router = useRouter();
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    setAuthed(isAuthenticated());
  }, []);

  function doLogout() {
    logout();
    setAuthed(false);
    router.push("/login");
  }

  return (
    <nav className="flex items-center gap-6 border-b border-gray-200 bg-white/80 backdrop-blur-sm px-6 py-4 shadow-sm">
      <div className="flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-purple-600 to-purple-800 text-sm font-bold text-white shadow-lg shadow-purple-500/20">
          H
        </div>
        <span className="text-lg font-bold text-gray-900">Hubbi</span>
      </div>

      <Link href="/vendas" className="font-medium text-gray-700 transition-colors hover:text-purple-600">
        Vendas
      </Link>
      <Link href="/compras" className="font-medium text-gray-700 transition-colors hover:text-purple-600">
        Compras
      </Link>

      <div className="ml-auto" />

      {!authed ? (
        <Link
          href="/login"
          className="rounded-lg bg-gradient-to-r from-purple-600 to-purple-700 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-purple-500/20 transition-all hover:shadow-purple-500/30"
        >
          Entrar
        </Link>
      ) : (
        <button
          onClick={doLogout}
          className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-800 transition-colors hover:bg-gray-50"
        >
          Sair
        </button>
      )}
    </nav>
  );
}
