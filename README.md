# SAC Átomo - Sistema de Avaliação via QR Code

Um sistema completo de avaliação multi-tenant com QR Code, desenvolvido em Next.js, TypeScript e Supabase.

## 🎯 Características Principais

- **Multi-tenant**: Suporte para múltiplas empresas com dados isolados
- **Formulário Público**: Avaliação com escala 0-10 e perguntas adicionais (limpeza, atendimento, conforto)
- **Antifraude**: Bloqueio por sessionId e CPF para evitar múltiplas avaliações
- **Vouchers**: Geração automática de cupons ao preencher CPF/telefone
- **Dashboard Administrativo**: Visualização de estatísticas e listagem de feedbacks
- **Exportação CSV**: Exporte de dados para análise
- **Segurança**: Rate limiting, validações e RLS (Row Level Security)

## 🚀 Stack Tecnológico

- **Frontend**: Next.js 15, React 19, TypeScript
- **Estilos**: Tailwind CSS 4
- **Backend/DB**: Supabase (PostgreSQL)
- **Validações**: Zod
- **Utilidades**: date-fns, uuid, js-cookie

## 📋 Pré-requisitos

- Node.js 18+
- npm ou yarn
- Conta no Supabase (gratuita)

## 🔧 Instalação

### 1. Clonar ou extrair o projeto

```bash
cd sac-atomo
```

### 2. Instalar dependências

```bash
npm install
```

### 3. Configurar Supabase

Crie um arquivo `.env.local` na raiz do projeto:

```env
NEXT_PUBLIC_SUPABASE_URL=https://sua-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-chave-anonima
SUPABASE_SERVICE_ROLE_KEY=sua-chave-service-role
```

### 4. Executar Migrações do Banco de Dados

Acesse [Supabase Console](https://supabase.com) e execute as migrações SQL encontradas em `docs/database.sql`.

### 5. Iniciar o Servidor de Desenvolvimento

```bash
npm run dev
```

Acesse `http://localhost:3000`

## 📚 Estrutura do Projeto

```
src/
├── app/
│   ├── page.tsx                    # Home page
│   ├── layout.tsx                  # Layout raiz
│   ├── f/[tenant]/
│   │   ├── page.tsx               # Formulário público
│   │   └── thank-you/page.tsx     # Página de agradecimento
│   ├── admin/
│   │   ├── login/page.tsx         # Login administrativo
│   │   └── page.tsx               # Dashboard
│   └── api/
│       └── feedback/route.ts       # API para salvar feedback
├── components/
│   ├── Rating0to10.tsx            # Componente de rating
│   ├── FeedbackTable.tsx          # Tabela de feedbacks
├── lib/
│   ├── supabase/
│   │   ├── client.ts              # Cliente Supabase (client-side)
│   │   └── server.ts              # Cliente Supabase (server-side)
│   ├── validation.ts              # Schemas Zod
│   ├── security.ts                # Funções de segurança e antifraude
│   └── utils.ts                   # Utilidades gerais
└── styles/
    └── globals.css                # Estilos globais
```

## 🔌 Endpoints da API

### POST /api/feedback

Salva um novo feedback de avaliação.

**Request Body:**
```json
{
  "tenant_slug": "opium",
  "session_id": "uuid-aqui",
  "score_geral": 9,
  "score_limpeza": 8,
  "score_atendimento": 9,
  "score_conforto": 10,
  "cpf": "123.456.789-10",
  "phone": "(11) 99999-9999"
}
```

**Response:**
```json
{
  "success": true,
  "feedbackId": "uuid-aqui",
  "voucherCode": "ABC123DEF456",
  "message": "Thank you! Your voucher code is: ABC123DEF456"
}
```

## 🗄️ Estrutura do Banco de Dados

### Tabelas Principais

- **tenants**: Empresas/clientes
- **feedback_entries**: Registros de feedback
- **vouchers**: Códigos de cupom

Veja `docs/database.sql` para o schema completo.

## 🔐 Autenticação Admin

**Demo Credentials:**
- Email: `admin@sac-atomo.test`
- Senha: `admin123`

⚠️ **NOTA**: Em produção, integrar com Supabase Auth.

## 📊 Funcionalidades do Dashboard

- **Estatísticas Gerais**: Total de avaliações, score médio
- **Filtros**: Por empresa, data, faixa de nota
- **Listagem**: Visualização de todos os feedbacks
- **Exportação**: CSV para análise em Excel/BI
- **Vouchers**: Gerenciamento de códigos de desconto

## 🛡️ Segurança

### Antifraude

1. **sessionId**: Identificador único por cliente (armazenado em cookie)
2. **Cookie de bloqueio**: `rated_{tenant}=true` com expiração de 7 dias
3. **Verificação backend**: Bloqueia múltiplos feedbacks por session_id ou CPF

### Rate Limiting

- Máx 5 requisições por minuto por session_id
- Implementado em memória (considere Redis em produção)

### Validações

- CPF: Validação de 11 dígitos
- Telefone: 10-11 dígitos
- Score: 0-10 (inclusive)
- Email: RFC 5322 compliant

## 🚢 Deploy

### Vercel
```bash
npm install -g vercel
vercel
```

### Outros Hosts
```bash
npm run build
npm start
```

## 📝 Roadmap Futuro

- [ ] Integração com Supabase Auth
- [ ] Gráficos avançados (Chart.js/Recharts)
- [ ] Multi-idioma (i18n)
- [ ] Notificações por email
- [ ] Relatórios PDF
- [ ] Custom NPS (Net Promoter Score)
- [ ] Integração com BI (Metabase, etc)

## 📧 Contato & Suporte

Para dúvidas ou sugestões, abra uma issue no repositório.

---

**SAC Átomo** © 2026. Todos os direitos reservados.

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
