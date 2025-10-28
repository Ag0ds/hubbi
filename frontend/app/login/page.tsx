"use client"

import type React from "react"

import { useState } from "react"
import { login } from "../api/login"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function LoginPage() {
  const router = useRouter()
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setIsLoading(true)

    try {
      await login(username, password)
      router.push("/vendas")
    } catch (e: any) {
      setError("Credenciais inválidas ou servidor indisponível")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="relative w-full max-w-md overflow-hidden rounded-[3rem] bg-gradient-to-br from-purple-600 via-purple-700 to-purple-900 p-12 shadow-2xl shadow-purple-500/20">
        <h1 className="mb-12 text-center text-5xl font-bold tracking-tight text-white">sign in</h1>

        <form onSubmit={onSubmit} className="space-y-8">
          <div className="space-y-3">
            <Label htmlFor="username" className="text-lg font-light text-white/90">
              Username
            </Label>
            <Input
              id="username"
              type="text"
              placeholder=""
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="h-14 rounded-full border-0 bg-gray-200 text-gray-900 placeholder:text-gray-500 focus:ring-2 focus:ring-purple-400/50"
              required
            />
          </div>

          <div className="space-y-3">
            <Label htmlFor="password" className="text-lg font-light text-white/90">
              Password
            </Label>
            <Input
              id="password"
              type="password"
              placeholder=""
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-14 rounded-full border-0 bg-gray-200 text-gray-900 placeholder:text-gray-500 focus:ring-2 focus:ring-purple-400/50"
              required
            />
          </div>

          {error && <div className="rounded-full bg-red-500/20 px-4 py-3 text-center text-sm text-white">{error}</div>}

          <Button
            type="submit"
            disabled={isLoading}
            className="mt-8 h-16 w-full rounded-full bg-purple-800/80 text-xl font-bold uppercase tracking-wider text-white shadow-lg shadow-purple-900/50 hover:bg-purple-800 hover:shadow-xl hover:shadow-purple-900/60 transition-all duration-200"
          >
            {isLoading ? "..." : "LOGIN"}
          </Button>
        </form>
      </div>
    </div>
  )
}
