# 🚀 QUICK START - SAC Átomo

**Comece em 5 minutos!**

---

## ⚡ Passo 1: Abrir Terminal

Abra um PowerShell ou CMD na pasta do projeto:
```
cd d:\VS-Code\SAC\sac-atomo
```

---

## ⚡ Passo 2: Iniciar Servidor

```bash
npm run dev
```

Aguarde até ver:
```
✓ Ready in XXX ms
```

---

## ⚡ Passo 3: Abrir no Navegador

### Home Page
```
http://localhost:3000
```

### Formulário de Teste
```
http://localhost:3000/f/opium
```

Preencha a avaliação e clique em "Enviar"

### Admin (Demo)
```
http://localhost:3000/admin
```

**Login:**
- Email: `admin@sac-atomo.test`
- Senha: `admin123`

---

## ✅ Pronto!

Você tem um sistema de avaliação funcional executando.

---

## 📚 Próximos Passos

### 1️⃣ Configurar Supabase (Importante!)
Leia: `docs/SETUP.md` - Seção "Configuração do Supabase"

### 2️⃣ Customizar
- Mude as cores em `src/app/page.tsx`
- Adapte os textos
- Adicione seu logo

### 3️⃣ Deploy
- Push para GitHub
- Connect ao Vercel
- Configure domínio

---

## 💾 Comandos Úteis

```bash
# Desenvolvimento
npm run dev

# Build para produção
npm run build

# Rodar produção localmente
npm run start

# Verificar erros TypeScript
npm run lint

# Instalar dependências
npm install
```

---

## 🆘 Problemas?

**Servidor não inicia?**
```bash
rm -rf node_modules
npm install
npm run dev
```

**Porta 3000 já em uso?**
```bash
npm run dev -- -p 3001
```

**Erros de TypeScript?**
```bash
npm install --save-dev @types/[package]
```

---

## 📞 Mais Informações

- **README.md** - Overview geral
- **docs/SETUP.md** - Guia completo passo a passo
- **docs/TECHNICAL.md** - Arquitetura técnica detalhada

---

**Sucesso! 🎉**

Seu sistema SAC Átomo está rodando agora!
