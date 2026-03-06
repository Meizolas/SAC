'use client'

import React from 'react'
import { Badge } from '@/components/ui/badge'
import { formatDate } from '@/lib/utils'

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

interface FeedbackTableProps {
  data: FeedbackEntry[]
  isLoading: boolean
}

export function FeedbackTable({ data, isLoading }: FeedbackTableProps) {
  if (isLoading) {
    return (
      <div className="flex h-32 items-center justify-center">
        <p className="text-sm text-muted-foreground">Carregando...</p>
      </div>
    )
  }

  if (data.length === 0) {
    return (
      <div className="flex h-32 items-center justify-center">
        <p className="text-sm text-muted-foreground">Nenhum feedback encontrado</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card">
      <table className="w-full min-w-[820px]">
        <thead className="border-b bg-muted/40">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Data</th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Score Geral</th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Limpeza</th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Atendimento</th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Conforto</th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">CPF</th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Telefone</th>
          </tr>
        </thead>
        <tbody>
          {data.map((entry) => (
            <tr key={entry.id} className="border-b last:border-b-0 hover:bg-muted/20">
              <td className="px-4 py-3 text-sm">{formatDate(entry.created_at)}</td>
              <td className="px-4 py-3 text-sm">
                <Badge variant={entry.score_geral >= 8 ? 'default' : 'secondary'}>{entry.score_geral}</Badge>
              </td>
              <td className="px-4 py-3 text-sm">{entry.score_limpeza || '-'}</td>
              <td className="px-4 py-3 text-sm">{entry.score_atendimento || '-'}</td>
              <td className="px-4 py-3 text-sm">{entry.score_conforto || '-'}</td>
              <td className="px-4 py-3 text-sm text-muted-foreground">{entry.cpf ? '***' : '-'}</td>
              <td className="px-4 py-3 text-sm text-muted-foreground">{entry.phone ? '***' : '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
