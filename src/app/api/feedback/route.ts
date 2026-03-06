import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase/client'
import { feedbackFormSchema } from '@/lib/validation'
import { generateVoucherCode, checkRateLimit, normalizeCPF } from '@/lib/security'
import { v4 as uuidv4 } from 'uuid'

export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body = await request.json()
    const { tenant_slug, session_id, ...feedbackData } = body

    // Validate required fields
    if (!tenant_slug || !session_id) {
      return NextResponse.json(
        { error: 'Missing tenant_slug or session_id' },
        { status: 400 }
      )
    }

    // Validate feedback data
    const validationResult = feedbackFormSchema.safeParse(feedbackData)
    if (!validationResult.success) {
      return NextResponse.json(
        { errors: validationResult.error.flatten() },
        { status: 400 }
      )
    }

    const feedback = validationResult.data

    // Rate limiting: max 5 requests per minute per session
    if (!checkRateLimit(`feedback:${session_id}`, 5, 60000)) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429 }
      )
    }

    // Get tenant by slug
    const { data: tenant, error: tenantError } = await supabase
      .from('tenants')
      .select('id, slug')
      .eq('slug', tenant_slug)
      .eq('active', true)
      .single()

    if (tenantError || !tenant) {
      return NextResponse.json(
        { error: 'Invalid tenant' },
        { status: 404 }
      )
    }

    // Check for recent feedback (antifraude)
    const timestamp7DaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()

    // Check by session_id in the last 7 days
    const { data: existingBySession } = await supabase
      .from('feedback_entries')
      .select('id')
      .eq('tenant_id', tenant.id)
      .eq('session_id', session_id)
      .gte('created_at', timestamp7DaysAgo)

    if (existingBySession && existingBySession.length > 0) {
      return NextResponse.json(
        { error: 'You have already submitted feedback recently. Please try again later.' },
        { status: 409 }
      )
    }

    // If CPF is provided, also check by CPF
    if (feedback.cpf) {
      const normalizedCPF = normalizeCPF(feedback.cpf)
      const { data: existingByCPF } = await supabase
        .from('feedback_entries')
        .select('id')
        .eq('tenant_id', tenant.id)
        .eq('cpf', normalizedCPF)
        .gte('created_at', timestamp7DaysAgo)

      if (existingByCPF && existingByCPF.length > 0) {
        return NextResponse.json(
          { error: 'A feedback from this CPF was already submitted recently.' },
          { status: 409 }
        )
      }
    }

    // Insert feedback
    const feedbackId = uuidv4()
    const normalizedCPF = feedback.cpf ? normalizeCPF(feedback.cpf) : null

    const { error: insertError } = await supabase
      .from('feedback_entries')
      .insert({
        id: feedbackId,
        tenant_id: tenant.id,
        session_id,
        score_geral: feedback.score_geral,
        score_limpeza: feedback.score_limpeza || null,
        score_atendimento: feedback.score_atendimento || null,
        score_conforto: feedback.score_conforto || null,
        cpf: normalizedCPF,
        phone: feedback.phone || null,
        created_at: new Date().toISOString(),
      })

    if (insertError) {
      console.error('Error inserting feedback:', insertError)
      return NextResponse.json(
        { error: 'Failed to save feedback' },
        { status: 500 }
      )
    }

    // Generate voucher if CPF or phone is provided
    let voucherCode: string | null = null
    if ((feedback.cpf || feedback.phone) && (normalizedCPF || feedback.phone)) {
      voucherCode = generateVoucherCode()
      const voucherId = uuidv4()

      const { error: voucherError } = await supabase
        .from('vouchers')
        .insert({
          id: voucherId,
          tenant_id: tenant.id,
          feedback_id: feedbackId,
          code: voucherCode,
          cpf: normalizedCPF,
          phone: feedback.phone || null,
          used: false,
          created_at: new Date().toISOString(),
        })

      if (voucherError) {
        console.error('Error creating voucher:', voucherError)
        // Don't fail the request if voucher creation fails
      }
    }

    return NextResponse.json({
      success: true,
      feedbackId,
      voucherCode,
      message: voucherCode
        ? `Thank you! Your voucher code is: ${voucherCode}`
        : 'Thank you for your feedback!',
    })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
