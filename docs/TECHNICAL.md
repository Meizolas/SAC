# Documentação Técnica - SAC Átomo

## 📐 Arquitetura

### Visão Geral

```
┌─────────────────────────────────────────────────────────────┐
│                      Cliente Final                           │
│  Escaneia QR → https://sac-atomo.com.br/f/{empresa}         │
└──────────────────────────┬──────────────────────────────────┘
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
     (POST)           (GET + CREATE)      (GET)
     Feedback         Form Page         Verificação
    /api/feedback    /f/[tenant]        Antifraude
        │                  │                  │
        └──────────────────┼──────────────────┘
                           │
        ┌──────────────────▼──────────────────┐
        │   Next.js API Route + Server       │
        │  - Validação Zod                    │
        │  - Rate Limiting                    │
        │  - Geração Voucher                  │
        │  - Antifraude (CPF + SessionId)     │
        └──────────────────┬──────────────────┘
                           │
        ┌──────────────────▼──────────────────┐
        │    Supabase (PostgreSQL)            │
        │  - feedback_entries                 │
        │  - tenants                          │
        │  - vouchers                         │
        │  - RLS (Row Level Security)         │
        └─────────────────────────────────────┘
```

## 🌐 Rotas Públicas

### GET /
**Home page** com links para formulários e admin.

### GET /f/[tenant]
**Formulário de avaliação público**.

**Query Params:**
- `tenant` (path): slug da empresa (ex: `opium`)

**Features:**
- Rating 0-10 interativo
- Campos opcionais: CPF, Telefone
- Scores adicionais: Limpeza, Atendimento, Conforto
- Detecção de fraude (sessionId + cookie)
- Geração de UUID na primeira visita

### GET /f/[tenant]/thank-you
**Página de agradecimento** após submission.

**Query Params:**
- `voucher`: código de voucher gerado (opcional)

## 🔐 Rotas Administrativas

### GET /admin
**Dashboard administrativo**.

**Features:**
- Proteção por localStorage token (demo)
- Estatísticas gerais
- Listagem de feedbacks
- Exportação CSV
- Filtros por data, score, empresa

### GET /admin/login
**Página de login**.

**Demo Credentials:**
- Email: `admin@sac-atomo.test`
- Password: `admin123`

## 📡 Rotas de API

### POST /api/feedback
**Salva um novo feedback**.

**Request:**
```json
{
  "tenant_slug": "opium",
  "session_id": "uuid-v4",
  "score_geral": 9,
  "score_limpeza": 8,
  "score_atendimento": 9,
  "score_conforto": 10,
  "cpf": "12345678901",
  "phone": "11999999999"
}
```

**Response (200):**
```json
{
  "success": true,
  "feedbackId": "uuid-aqui",
  "voucherCode": "ABC123DEF456",
  "message": "Thank you! Your voucher code is: ABC123DEF456"
}
```

**Errors:**
- `400`: Validação falhou
- `404`: Tenant não encontrado
- `409`: Feedback duplicado (antifraude)
- `429`: Rate limit excedido
- `500`: Erro interno

## 🔒 Segurança & Antifraude

### 1. SessionId (Client-side)
Gerado na primeira visita e armazenado em cookie:
```javascript
// Cookie name: session_{tenant}
// Expiration: 30 dias
// Value: UUID v4
```

### 2. Cookie de Bloqueio (Client-side)
Após envio bem-sucedido:
```javascript
// Cookie name: rated_{tenant}
// Value: true
// Expiration: 7 dias
```

### 3. Verificação Backend
```sql
-- Bloqueia feedback de mesma sessão em 7 dias
SELECT * FROM feedback_entries
WHERE tenant_id = $1
AND session_id = $2
AND created_at > now() - INTERVAL '7 days'

-- Se CPF fornecido, também bloqueia por CPF normalizado
SELECT * FROM feedback_entries
WHERE tenant_id = $1
AND cpf = $2
AND created_at > now() - INTERVAL '7 days'
```

### 4. Rate Limiting
Máximo 5 requisições por segundo por session_id.
Implementado em memória; considere Redis em produção.

## 🎁 Sistema de Vouchers

### Condições para Geração
- CPF E/OU Telefone preenchidos
- Feedback válido (passou em antifraude)

### Geração
```typescript
// Código aleatório: 10 caracteres (A-Z 0-9)
const code = "ABC123DEF456"
```

### Armazenamento
```sql
INSERT INTO vouchers (
  id, tenant_id, feedback_id, code, cpf, phone, used
) VALUES (...)
```

## 🗄️ Modelos de Dados

### Tenant
```typescript
{
  id: UUID
  name: string        // "Opium Lounge"
  slug: string        // "opium" (UNIQUE)
  active: boolean
  created_at: Date
  updated_at: Date
}
```

### FeedbackEntry
```typescript
{
  id: UUID
  tenant_id: UUID
  session_id: string  // UUID gerado no client
  score_geral: 0-10
  score_limpeza?: 0-10
  score_atendimento?: 0-10
  score_conforto?: 0-10
  cpf?: string (11 dígitos, normalizado)
  phone?: string (10-11 dígitos)
  created_at: Date
  updated_at: Date
}
```

### Voucher
```typescript
{
  id: UUID
  tenant_id: UUID
  feedback_id: UUID
  code: string        // UNIQUE
  cpf?: string
  phone?: string
  used: boolean
  used_at?: Date
  created_at: Date
  updated_at: Date
}
```

## 🔄 Fluxo Completo de Avaliação

```
1. Cliente escaneia QR → https://sac-atomo.com.br/f/opium
   ↓
2. Browser gera sessionId (ou recupera do cookie)
   ↓
3. Cliente preenche forma (ratings + CPF/phone opcional)
   ↓
4. Frontend valida com Zod
   ↓
5. POST /api/feedback com dados + sessionId
   ↓
6. Backend:
   a) Valida novamente (Zod)
   b) Verifica rate limit
   c) Busca tenant por slug
   d) Verifica antifraude (sessionId + CPF)
   e) Insere feedback em DB
   f) Se CPF/phone: gera voucher
   ↓
7. Response com voucherCode
   ↓
8. Frontend:
   a) Set cookie: rated_{tenant}=true (7 dias)
   b) Exibe agradecimento
   c) Mostra voucher (se gerado)
   ↓
9. Redireciona para /f/{tenant}/thank-you
```

## 🧪 Teste Local

### CURL - Submeter Feedback
```bash
curl -X POST http://localhost:3000/api/feedback \
  -H "Content-Type: application/json" \
  -d '{
    "tenant_slug": "opium",
    "session_id": "550e8400-e29b-41d4-a716-446655440000",
    "score_geral": 9,
    "score_limpeza": 8,
    "score_atendimento": 9,
    "score_conforto": 10,
    "cpf": "12345678901",
    "phone": "11999999999"
  }'
```

### URL Formulário
```
http://localhost:3000/f/opium
```

### URL Admin
```
http://localhost:3000/admin
Login: admin@sac-atomo.test / admin123
```

## 📊 Queries SQL Úteis

### Média de Score por Tenant
```sql
SELECT 
  t.slug,
  AVG(f.score_geral) as media_geral,
  AVG(f.score_limpeza) as media_limpeza,
  AVG(f.score_atendimento) as media_atendimento,
  AVG(f.score_conforto) as media_conforto,
  COUNT(*) as total_feedbacks
FROM feedback_entries f
JOIN tenants t ON f.tenant_id = t.id
GROUP BY t.id, t.slug;
```

### Vouchers Usados vs Não Usados
```sql
SELECT 
  t.slug,
  COUNT(*) FILTER (WHERE v.used = false) as nao_usados,
  COUNT(*) FILTER (WHERE v.used = true) as usados
FROM vouchers v
JOIN tenants t ON v.tenant_id = t.id
GROUP BY t.id, t.slug;
```

### Feedbacks por Data (últimos 30 dias)
```sql
SELECT 
  DATE(f.created_at) as data,
  t.slug,
  COUNT(*) as total,
  AVG(f.score_geral) as media
FROM feedback_entries f
JOIN tenants t ON f.tenant_id = t.id
WHERE f.created_at > now() - INTERVAL '30 days'
GROUP BY DATE(f.created_at), t.slug
ORDER BY data DESC;
```

## 🚀 Próximos Passos

1. **Implementar Supabase Auth** em `/admin/login`
2. **Adicionar Gráficos** com Recharts ou Chart.js
3. **Sistema de Relatórios** PDF
4. **Notificações por Email** de novos feedbacks
5. **Dashboard em Tempo Real** com WebSockets
6. **Integração com Analytics** (Google Analytics, Mixpanel)
7. **A/B Testing** de e-mail/SMS para coleta de CPF
8. **Integração com CRM** (HubSpot, Zendesk)

---

**Última atualização:** Março 2026
