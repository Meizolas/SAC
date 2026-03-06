'use client'

import React, { useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import {
  BarChart3,
  FileDown,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  QrCode,
  Users,
} from 'lucide-react'
import { FeedbackTable } from '@/components/FeedbackTable'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'

import {
  calculateAverage,
  formatPercentage,
  formatDate,
} from '@/lib/utils'


interface DashboardStats {
  total: number
  averageScore: number
  withCPF: number
  withPhone: number
}

interface FeedbackEntry {
  id: string
  tenant_id: string
  session_id: string
  score_geral: number
  score_limpeza?: number
  score_atendimento?: number
  score_conforto?: number
  cpf?: string
  phone?: string
  created_at: string
}

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, active: true },
  { label: 'Feedbacks', icon: MessageSquare, active: false },
  { label: 'Unidades', icon: Users, active: false },
  { label: 'QR Codes', icon: QrCode, active: false },
  { label: 'Relatorios', icon: BarChart3, active: false },
]

const demoFeedbacks: FeedbackEntry[] = [
  {
    id: '1',
    tenant_id: 'tenant-1',
    session_id: 'session-1',
    score_geral: 9,
    score_limpeza: 8,
    score_atendimento: 9,
    score_conforto: 10,
    cpf: '12345678901',
    phone: '11999999999',
    created_at: new Date().toISOString(),
  },
  {
    id: '2',
    tenant_id: 'tenant-1',
    session_id: 'session-2',
    score_geral: 7,
    score_limpeza: 7,
    score_atendimento: 7,
    score_conforto: 7,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
  },
]

export default function AdminDashboard() {
  const router = useRouter()
  const feedbacks = demoFeedbacks

  const stats = useMemo<DashboardStats>(() => {
    const total = feedbacks.length
    const scores = feedbacks.map((feedback) => feedback.score_geral)
    const withCPF = feedbacks.filter((feedback) => feedback.cpf).length
    const withPhone = feedbacks.filter((feedback) => feedback.phone).length

    return {
      total,
      averageScore: calculateAverage(scores),
      withCPF,
      withPhone,
    }
  }, [feedbacks])

  useEffect(() => {
    const token = localStorage.getItem('adminToken')
    if (!token) {
      router.push('/admin/login')
    }
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem('adminToken')
    localStorage.removeItem('adminEmail')
    router.push('/admin/login')
  }

  const handleExportCSV = () => {
    const headers = ['Data', 'Score Geral', 'Limpeza', 'Atendimento', 'Conforto', 'CPF', 'Telefone']
    const rows = feedbacks.map((feedback) => [
      new Date(feedback.created_at).toLocaleString('pt-BR'),
      feedback.score_geral,
      feedback.score_limpeza || '',
      feedback.score_atendimento || '',
      feedback.score_conforto || '',
      feedback.cpf ? '***' : '',
      feedback.phone ? '***' : '',
    ])

    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${cell}"`).join(','))
      .join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `feedbacks-${new Date().toISOString().split('T')[0]}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="grid min-h-screen lg:grid-cols-[260px_1fr]">
        <aside className="hidden border-r border-sidebar-border bg-sidebar lg:flex lg:flex-col">
          <div className="flex items-center gap-3 border-b border-sidebar-border p-4">
            <div className="flex size-9 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
              <LayoutDashboard className="size-4" />
            </div>
            <div>
              <p className="text-sm font-semibold text-sidebar-foreground">SAC Atomo</p>
              <p className="text-xs text-sidebar-foreground/70">Painel Admin</p>
            </div>
          </div>

          <nav className="space-y-1 p-3">
            {navItems.map(({ label, icon: Icon, active }) => (
              <button
                key={label}
                type="button"
                className={`flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm transition-colors ${
                  active
                    ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                    : 'text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                }`}
              >
                <Icon className="size-4" />
                <span>{label}</span>
              </button>
            ))}
          </nav>

          <div className="mt-auto border-t border-sidebar-border p-4">
            <Badge variant="secondary" className="mb-3">Demo mode</Badge>
            <Button variant="outline" className="w-full justify-start" onClick={handleLogout}>
              <LogOut className="size-4" />
              Sair
            </Button>
          </div>
        </aside>

        <div className="flex flex-col">
          <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b bg-background/95 px-4 backdrop-blur md:px-6">
            <div>
              <p className="text-sm text-muted-foreground">Visao geral</p>
              <h1 className="text-lg font-semibold">Dashboard Administrativo</h1>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="hidden sm:inline-flex">Atualizado agora</Badge>
              <Button variant="outline" size="sm" onClick={handleLogout} className="lg:hidden">
                <LogOut className="size-4" />
                Sair
              </Button>
            </div>
          </header>

          <main className="flex-1 space-y-6 p-4 md:p-6">
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Card>
                <CardHeader>
                  <CardDescription>Total de avaliacoes</CardDescription>
                  <CardTitle className="text-3xl">{stats.total}</CardTitle>
                </CardHeader>
              </Card>

              <Card>
                <CardHeader>
                  <CardDescription>Score medio</CardDescription>
                  <CardTitle className="text-3xl">{stats.averageScore}</CardTitle>
                </CardHeader>
                <CardContent className="text-xs text-muted-foreground">Escala de 0 a 10</CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardDescription>Com CPF</CardDescription>
                  <CardTitle className="text-3xl">{formatPercentage(stats.withCPF, stats.total)}</CardTitle>
                </CardHeader>
                <CardContent className="text-xs text-muted-foreground">{stats.withCPF} de {stats.total} respostas</CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardDescription>Com telefone</CardDescription>
                  <CardTitle className="text-3xl">{formatPercentage(stats.withPhone, stats.total)}</CardTitle>
                </CardHeader>
                <CardContent className="text-xs text-muted-foreground">{stats.withPhone} de {stats.total} respostas</CardContent>
              </Card>
            </section>

            <Card>
              <CardHeader className="sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle>Feedbacks recebidos</CardTitle>
                  <CardDescription>Exporte os dados para analise externa.</CardDescription>
                </div>
                <Button onClick={handleExportCSV}>
                  <FileDown className="size-4" />
                  Exportar CSV
                </Button>
              </CardHeader>
              <CardContent>
                <Separator className="mb-4" />
                <FeedbackTable data={feedbacks} isLoading={false} />
              </CardContent>
            </Card>
          </main>
        </div>
      </div>
    </div>
  )
}
