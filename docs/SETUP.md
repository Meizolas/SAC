# 🚀 Guia de Setup - SAC Átomo

Parabéns! O projeto **SAC Átomo** foi criado com sucesso. Aqui estão os próximos passos para colocar em produção.

## ⚡ Quick Start (Desenvolvimento Local)

### 1. Iniciar o servidor de desenvolvimento

```bash
npm run dev
```

Acesse `http://localhost:3000` no seu navegador.

### 2. Testar o Formulário Público

Abra: `http://localhost:3000/f/opium`

- Fill the form with ratings (0-10)
- Optionally add CPF/phone to generate a voucher
- Submit and see the thank-you page

### 3. Acessar o Painel Admin (Demo)

Abra: `http://localhost:3000/admin`

**Login Demo:**
- Email: `admin@sac-atomo.test`
- Senha: `admin123`

## 🔧 Configuração do Supabase (IMPORTANTE)

### Passo 1: Criar Projeto no Supabase

1. Acesse [supabase.com](https://supabase.com)
2. Clique em "New Project"
3. Preencha com os dados do seu projeto
4. Copie a **API URL** e **Anon Key** do seu projeto

### Passo 2: Atualizar .env.local

```bash
# Na raiz do projeto (sac-atomo/)
# Edite o arquivo .env.local com seus dados:

NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...suaChaveAqui...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...suaServiceRoleKey...
```

**Onde encontrar estas chaves?**

```
Supabase Dashboard
  → Project Settings
    → API
      → Project URL (copie para NEXT_PUBLIC_SUPABASE_URL)
      → API Keys
        → anon public (copie para NEXT_PUBLIC_SUPABASE_ANON_KEY)
        → service_role (copie para SUPABASE_SERVICE_ROLE_KEY)
```

### Passo 3: Executar Migrations do Banco de Dados

1. Abra o **SQL Editor** no Supabase Dashboard
2. Copie todo o conteúdo de `docs/database.sql`
3. Cole no editor do Supabase
4. Clique em "Run"

**O que será criado:**
- Tabela `tenants` (empresas)
- Tabela `feedback_entries` (avaliações)
- Tabela `vouchers` (cupons)
- Tabela `admin_users` (usuários admin)
- Políticas de RLS (Row Level Security)
- Triggers e índices otimizados

### Passo 4: Inserir Primeiro Tenant (Empresa)

Se o SQL não inseriu automaticamente, execute manualmente:

```sql
INSERT INTO tenants (name, slug, active) VALUES
('Sua Empresa', 'seu-slug', true);
```

Substitua `seu-slug` pelo slug desejado (ex: `opium`, `empresa-x`, etc).

### Passo 5: Criar Admin User (Recomendado)

No Supabase SQL Editor:

```sql
INSERT INTO admin_users (email, password_hash, role, active) VALUES
('seu-email@example.com', 'seu-hash-bcrypt-aqui', 'admin_global', true);
```

⚠️ **NOTA**: Em produção, utilize `Supabase Auth` com hashing real (bcrypt).

## 🔐 Implementar Autenticação Real (Produção)

O demo usa localStorage. Para produção:

### 1. Integrar Supabase Auth

Edite `src/app/admin/login/page.tsx`:

```typescript
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(url, anonKey)

// Login com Supabase Auth
const { data, error } = await supabase.auth.signInWithPassword({
  email: formData.email,
  password: formData.password,
})

if (error) throw error

// Salvar sessão
localStorage.setItem('authToken', data.session?.access_token || '')
```

### 2. Atualizar API /api/feedback

Para validar tokens no backend:

```typescript
import { supabaseAdmin } from '@/lib/supabase/server'

// Validar token JWT
const { data: { user }, error } = await supabaseAdmin.auth.getUser(token)
```

### 3. Ativar RLS Policies Reais

As policies no `database.sql` já estão prontas. Você pode customizá-las.

## 🎯 Gerar QR Codes

### Opção 1: Usar QR Code Online (Rápido)

1. Acesse [qr-code-generator.com](https://www.qrcode-monkey.com/)
2. Cole a URL: `https://seu-dominio.com.br/f/opium`
3. Customize o design
4. Download e imprima

### Opção 2: Gerar via Código (Programático)

```bash
npm install qrcode
```

```typescript
import QRCode from 'qrcode'

const tenantUrl = `https://seu-dominio.com.br/f/opium`
const qrCodeDataUrl = await QRCode.toDataURL(tenantUrl)
// Use qrCodeDataUrl em uma imagem
```

## 📊 Funcionalidades Implementadas

### ✅ Formulário Público (`/f/[tenant]`)
- Rating 0-10 interativo
- Campos de CPF e telefone (opcionais)
- Scores adicionais (limpeza, atendimento, conforto)
- Detecção de fraude por sessionId
- Cookie para bloquear reavalição por 7 dias
- Geração de voucher ao preencher CPF/telefone

### ✅ API de Feedback (`/api/feedback`)
- Validação com Zod
- Rate limiting (5 req/min)
- Antifraude (sessionId + CPF)
- Inserção em banco
- Geração de voucher

### ✅ Painel Admin (`/admin`)
- Dashboard com estatísticas
- Listagem de feedbacks
- Exportação CSV
- Demo authentication

### ✅ Banco de Dados (Supabase/PostgreSQL)
- Tabelas com constraints
- RLS policies
- Triggers para updated_at
- Índices otimizados

## 🚢 Deploy (Vercel)

### 1. Push para Git

```bash
git init
git add .
git commit -m "Initial SAC Atomo commit"
git branch -M main
git remote add origin https://github.com/seu-usuario/sac-atomo.git
git push -u origin main
```

### 2. Deploy no Vercel

```bash
npm install -g vercel
vercel
```

Ou conecte seu repositório GitHub diretamente em [vercel.com](https://vercel.com).

### 3. Configurar Environment Variables no Vercel

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
```

### 4. Deploy em Produção

```bash
vercel --prod
```

## 📝 Roadmap Tecnológico

### Fase 1 (Agora) ✅
- [x] Setup Next.js
- [x] Formulário público
- [x] API de feedback
- [x] Antifraude básico
- [x] Sistema de vouchers
- [x] Dashboard demo
- [x] RLS no Supabase

### Fase 2 (Próximas)
- [ ] Supabase Auth real
- [ ] Gráficos (Recharts/Chart.js)
- [ ] Filtros avançados no admin
- [ ] Exportação PDF
- [ ] Webhooks para notificações

### Fase 3 (Avançado)
- [ ] NPS (Net Promoter Score)
- [ ] Multi-idioma (i18n)
- [ ] Integração CRM (HubSpot, Zendesk)
- [ ] Analytics custom
- [ ] SMS/Email automático

## 🆘 Troubleshooting

### Erro: "Invalid tenant"
**Solução**: Certifique-se de que o tenant com o slug correto existe no banco.

```sql
SELECT * FROM tenants WHERE slug = 'opium';
```

### Erro: "Too many requests"
**Solução**: Rate limit ativado. Aguarde 1 minuto ou limpe o cache.

### Erro: "Could not find a declaration file"
**Solução**: Execute `npm install --save-dev @types/[package]`

### Formulário não envia
**Solução**: Verifique console do navegador (F12) para erros de rede.

## 📧 Suporte & Documentação

- **README.md**: Overview geral
- **docs/TECHNICAL.md**: Arquitetura detalhada
- **docs/database.sql**: Schema do banco completo

## 🎓 Próximos Passos

1. ✅ **Testar localmente** (`npm run dev`)
2. ✅ **Configurar Supabase** com suas credentials
3. ✅ **Rodar migrations** do banco
4. ✅ **Criar tenants** para suas empresas
5. ⏭️ **Implementar Supabase Auth** real
6. ⏭️ **Deploy no Vercel** e configurar domínio
7. ⏭️ **Gerar QR codes** para suas empresas
8. ⏭️ **Customizações** (cores, textos, features)

---

**Sucesso! 🚀 SAC Átomo está pronto para usar.**

Para dúvidas, consulte a documentação técnica em `docs/TECHNICAL.md`.
