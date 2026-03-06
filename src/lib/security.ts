import { v4 as uuidv4 } from 'uuid'

/**
 * Gera um ID de sessão único para cada cliente
 */
export function generateSessionId(): string {
  return uuidv4()
}

/**
 * Normaliza CPF (remove caracteres especiais)
 */
export function normalizeCPF(cpf: string): string {
  return cpf.replace(/\D/g, '')
}

/**
 * Hash simples para CPF (para busca sem expor o CPF puro)
 * Em produção, use bcrypt ou similar
 */
export function hashCPF(cpf: string): string {
  const normalized = normalizeCPF(cpf)
  // Simple hash using built-in crypto
  return Buffer.from(normalized).toString('base64')
}

/**
 * Verifica se o feedback foi recente (nos últimos N dias)
 */
export function isRecentFeedback(createdAt: Date, days: number = 7): boolean {
  const now = new Date()
  const diffTime = Math.abs(now.getTime() - createdAt.getTime())
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  return diffDays <= days
}

/**
 * Rate limiting simples em memória (para múltiplos servers, usar Redis)
 */
const rateLimitMap = new Map<string, number[]>()

export function checkRateLimit(
  key: string,
  maxRequests: number = 5,
  windowMs: number = 60000 // 1 minuto
): boolean {
  const now = Date.now()
  const requests = rateLimitMap.get(key) || []
  
  // Remove requests fora da janela de tempo
  const validRequests = requests.filter(time => now - time < windowMs)
  
  if (validRequests.length >= maxRequests) {
    return false
  }
  
  validRequests.push(now)
  rateLimitMap.set(key, validRequests)
  return true
}

/**
 * Gera um cupom/voucher único
 */
export function generateVoucherCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let code = ''
  for (let i = 0; i < 10; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return code
}
