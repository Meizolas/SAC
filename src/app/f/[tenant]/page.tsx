'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Rating0to10 } from '@/components/Rating0to10'
import { generateSessionId } from '@/lib/security'
import Cookies from 'js-cookie'

interface FeedbackFormPageProps {
  params: { tenant: string }
}

export default function FeedbackFormPage({ params }: FeedbackFormPageProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [voucherCode, setVoucherCode] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    score_geral: 5,
    score_limpeza: null as number | null,
    score_atendimento: null as number | null,
    score_conforto: null as number | null,
    cpf: '',
    phone: '',
  })

  const [sessionId, setSessionId] = useState<string | null>(null)

  useEffect(() => {
    // Check if user already submitted feedback in the last 7 days
    const ratedCookie = Cookies.get(`rated_${params.tenant}`)
    if (ratedCookie) {
      setError('You have already submitted feedback recently. Please try again later.')
    }

    // Get or create session ID
    let sid = Cookies.get(`session_${params.tenant}`)
    if (!sid) {
      sid = generateSessionId()
      Cookies.set(`session_${params.tenant}`, sid, { expires: 30 })
    }
    setSessionId(sid)
  }, [params.tenant])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    if (!sessionId) {
      setError('Session ID not initialized')
      setIsLoading(false)
      return
    }

    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tenant_slug: params.tenant,
          session_id: sessionId,
          ...formData,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Failed to submit feedback')
        setIsLoading(false)
        return
      }

      // Set cookie to prevent re-submission
      Cookies.set(`rated_${params.tenant}`, 'true', { expires: 7 })

      setSuccess(true)
      if (data.voucherCode) {
        setVoucherCode(data.voucherCode)
      }

      // Redirect after 5 seconds
      setTimeout(() => {
        router.push(`/f/${params.tenant}/thank-you?voucher=${data.voucherCode || ''}`)
      }, 2000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  if (error && error.includes('already submitted')) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Feedback Recente</h1>
          <p className="text-gray-600 mb-6">
            Você já enviou um feedback recentemente. Obrigado por sua participação!
          </p>
          <p className="text-sm text-gray-500">
            Você pode enviar um novo feedback em 7 dias.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="bg-white rounded-lg shadow-lg p-8 max-w-2xl w-full">
        <h1 className="text-3xl font-bold text-center mb-2 text-gray-800">
          Avaliação de Satisfação
        </h1>
        <p className="text-center text-gray-600 mb-8">
          Sua opinião é muito importante para nós!
        </p>

        {success ? (
          <div className="text-center py-8">
            <div className="text-5xl mb-4">✓</div>
            <h2 className="text-2xl font-bold text-green-600 mb-2">Obrigado!</h2>
            <p className="text-gray-600 mb-4">Seu feedback foi registrado com sucesso.</p>
            {voucherCode && (
              <div className="bg-blue-50 border-2 border-blue-500 rounded-lg p-4 mt-4">
                <p className="text-sm text-gray-600 mb-2">Seu código de voucher:</p>
                <p className="text-2xl font-bold text-blue-600">{voucherCode}</p>
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-700">{error}</p>
              </div>
            )}

            <div>
              <label className="block text-lg font-semibold text-gray-700 mb-4">
                Como foi sua experiência? (0 = Muito Insatisfeito | 10 = Muito Satisfeito)
              </label>
              <Rating0to10
                value={formData.score_geral}
                onChange={(value) =>
                  setFormData({ ...formData, score_geral: value })
                }
                disabled={isLoading}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Limpeza (opcional)
                </label>
                <Rating0to10
                  value={formData.score_limpeza || 5}
                  onChange={(value) =>
                    setFormData({ ...formData, score_limpeza: value })
                  }
                  disabled={isLoading}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Atendimento (opcional)
                </label>
                <Rating0to10
                  value={formData.score_atendimento || 5}
                  onChange={(value) =>
                    setFormData({ ...formData, score_atendimento: value })
                  }
                  disabled={isLoading}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Conforto (opcional)
                </label>
                <Rating0to10
                  value={formData.score_conforto || 5}
                  onChange={(value) =>
                    setFormData({ ...formData, score_conforto: value })
                  }
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  CPF (opcional)
                </label>
                <input
                  type="text"
                  placeholder="000.000.000-00"
                  value={formData.cpf}
                  onChange={(e) =>
                    setFormData({ ...formData, cpf: e.target.value })
                  }
                  disabled={isLoading}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Telefone (opcional)
                </label>
                <input
                  type="tel"
                  placeholder="(00) 00000-0000"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({ ...formData, phone: e.target.value })
                  }
                  disabled={isLoading}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                />
              </div>
            </div>

            <p className="text-xs text-gray-500">
              * Informar CPF e/ou telefone permite que você receba um voucher/cupom de desconto
            </p>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-blue-500 hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 rounded-lg transition-colors"
            >
              {isLoading ? 'Enviando...' : 'Enviar Avaliação'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
