import type React from "react"
import type { Metadata } from "next";
import "./globals.css";
import Nav from "../components/Nav";
import { Geist, Geist_Mono } from "next/font/google"

export const metadata: Metadata = { title: "Hubbi" };
const _geist = Geist({ subsets: ["latin"] })
const _geistMono = Geist_Mono({ subsets: ["latin"] })

export default function RootLayout({ children }: Readonly< { children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className="dark">
      <body className={`font-sans antialiased min-h-screen bg-background`}>
        <Nav />
        <main className="mx-auto max-w-5xl p-6">{children}</main>
      </body>
    </html>
  );
}