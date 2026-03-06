import { z } from 'zod'

export const feedbackFormSchema = z.object({
  score_geral: z.number().int().min(0).max(10, 'Score deve estar entre 0 e 10'),
  score_limpeza: z.number().int().min(0).max(10).optional().nullable(),
  score_atendimento: z.number().int().min(0).max(10).optional().nullable(),
  score_conforto: z.number().int().min(0).max(10).optional().nullable(),
  cpf: z.string()
    .optional()
    .nullable()
    .refine((val) => {
      if (!val) return true
      // Remove non-digits and validate CPF length
      const digits = val.replace(/\D/g, '')
      return digits.length === 11
    }, 'CPF inválido'),
  phone: z.string()
    .optional()
    .nullable()
    .refine((val) => {
      if (!val) return true
      // Basic phone validation: 10-11 digits after removing non-digits
      const digits = val.replace(/\D/g, '')
      return digits.length >= 10 && digits.length <= 11
    }, 'Telefone inválido'),
})

export type FeedbackForm = z.infer<typeof feedbackFormSchema>

export const tenantSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/, 'Slug inválido'),
  active: z.boolean(),
  created_at: z.string(),
})

export type Tenant = z.infer<typeof tenantSchema>

export const loginSchema = z.object({
  email: z.string().email('E-mail inválido'),
  password: z.string().min(6, 'Senha deve ter no mínimo 6 caracteres'),
})

export type LoginForm = z.infer<typeof loginSchema>
