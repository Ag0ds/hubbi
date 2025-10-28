"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { isAuthenticated, logout } from "../api/login";
import { useEffect, useState } from "react";

export default function Nav() {
  const router = useRouter();
  const [authed, setAuthed] = useState(false);
  useEffect(() => { setAuthed(isAuthenticated()); }, []);

  function doLogout() {
    logout();
    setAuthed(false);
    router.push("/login");
  }

  return (
    <nav className="flex items-center gap-4 border-b bg-white p-3">
      <Link href="/vendas" className="font-semibold">Vendas</Link>
      <Link href="/compras" className="font-semibold">Compras</Link>
      <div className="ml-auto" />
      {!authed ? (
        <Link href="/login" className="rounded bg-blue-600 px-3 py-1 text-white">Entrar</Link>
      ) : (
        <button onClick={doLogout} className="rounded border px-3 py-1">Sair</button>
      )}
    </nav>
  );
}