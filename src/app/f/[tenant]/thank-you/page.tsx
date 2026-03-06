'use client'

import React, { useSearchParams } from 'next/navigation'
import Link from 'next/link'

export default function ThankYouPage({ params }: { params: { tenant: string } }) {
  const searchParams = useSearchParams()
  const voucher = searchParams.get('voucher')

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-100 p-4">
      <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full text-center">
        <div className="text-6xl mb-4">✨</div>
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Obrigado!</h1>
        <p className="text-gray-600 mb-6">
          Sua avaliação foi registrada com sucesso.
        </p>

        {voucher && (
          <div className="bg-gradient-to-br from-blue-50 to-indigo-100 border-2 border-blue-400 rounded-lg p-6 mb-6">
            <p className="text-sm text-gray-700 mb-2 font-semibold">
              Seu Código de Voucher:
            </p>
            <p className="text-3xl font-bold text-blue-600 mb-2 font-mono tracking-widest">
              {voucher}
            </p>
            <p className="text-xs text-gray-600">
              Guarde este código para receber seu desconto!
            </p>
          </div>
        )}

        <p className="text-gray-600 mb-6">
          Sua opinião é muito importante e ajuda a melhorar nossos serviços.
        </p>

        <Link
          href={`/f/${params.tenant}`}
          className="inline-block bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-6 rounded-lg transition-colors"
        >
          Fazer nova avaliação
        </Link>
      </div>
    </div>
  )
}
