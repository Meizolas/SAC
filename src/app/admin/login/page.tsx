'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function LoginPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      if (!formData.email || !formData.password) {
        setError('Preencha todos os campos.')
        setIsLoading(false)
        return
      }

      if (formData.email === 'admin@sac-atomo.test' && formData.password === 'admin123') {
        localStorage.setItem('adminToken', 'demo-token-' + Date.now())
        localStorage.setItem('adminEmail', formData.email)
        router.push('/admin')
      } else {
        setError('Credenciais invalidas. Use admin@sac-atomo.test / admin123')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ocorreu um erro.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background p-4">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,oklch(0.97_0.03_20),transparent_45%),radial-gradient(circle_at_bottom_right,oklch(0.96_0.015_20),transparent_35%)]" />

      <Card className="relative z-10 w-full max-w-md border shadow-lg">
        <CardHeader className="space-y-3">
          <Badge className="w-fit" variant="secondary">Painel administrativo</Badge>
          <CardTitle className="text-2xl">SAC Atomo</CardTitle>
          <CardDescription>Acesse com sua conta para gerenciar feedbacks.</CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                disabled={isLoading}
                placeholder="admin@sac-atomo.test"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <Input
                id="password"
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                disabled={isLoading}
                placeholder="********"
              />
            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Entrando...' : 'Entrar'}
            </Button>
          </form>
        </CardContent>

        <CardFooter className="flex-col items-start gap-1 text-xs text-muted-foreground">
          <p className="font-medium">Demo credentials</p>
          <p>Email: admin@sac-atomo.test</p>
          <p>Senha: admin123</p>
        </CardFooter>
      </Card>
    </main>
  )
}
