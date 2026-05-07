# NeverDrop — Guia de Lançamento Rápido

Este guia te leva do zero ao app publicado na Play Store com o mínimo de esforço.

## 📋 Visão Geral

O que você vai configurar:

1. ✅ Site no Vercel (grátis, com domínio)
2. ✅ Emails via Resend (grátis até 3k/mês)
3. ✅ Supabase Auth configurado
4. ✅ Google Play Console
5. ✅ RevenueCat para assinaturas

**Tempo estimado:** 2-4 horas

---

## 1️⃣ Site no Vercel (10 min)

O Vercel te dá um domínio grátis: `seu-projeto.vercel.app`

### Passo a passo:

```bash
# 1. Entre na pasta do site
cd website

# 2. Instale as dependências
npm install

# 3. Teste localmente
npm run dev
# Abra http://localhost:3000

# 4. Deploy no Vercel
npx vercel

# Siga as instruções:
# - Faça login (cria conta se não tiver)
# - Aceite os defaults
# - Pronto! Você terá uma URL como: neverdrop.vercel.app
```

### Domínio customizado (opcional):

1. Compre um domínio (Cloudflare, Namecheap, ~$10/ano)
2. No Vercel: Project Settings → Domains → Add
3. Configure os DNS records conforme instruído

**Seu site terá:**

- `/` — Landing page
- `/privacy` — Política de Privacidade
- `/terms` — Termos de Uso
- `/support` — FAQ e contato
- `/delete-account` — Instruções para deletar conta
- `/auth/confirm` — Redireciona confirmação de email para o app
- `/auth/reset` — Redireciona reset de senha para o app

---

## 2️⃣ Emails com Resend (15 min)

O Resend oferece 3.000 emails/mês grátis — suficiente para a maioria dos apps.

### 2.1 Criar conta no Resend

1. Acesse [resend.com](https://resend.com) e crie uma conta
2. Vá em **API Keys** → Create API Key
3. Copie a chave (começa com `re_`)

### 2.2 Configurar domínio (recomendado)

Se você tem domínio próprio:

1. No Resend: **Domains** → Add Domain
2. Adicione os records DNS (SPF, DKIM)
3. Aguarde verificação (pode levar alguns minutos)

Se não tem domínio, pode usar o remetente padrão do Resend (limitado).

### 2.3 Configurar Supabase SMTP

No Supabase Dashboard:

1. Vá em **Project Settings** → **Auth** → **SMTP Settings**
2. Enable "Custom SMTP"
3. Configure:

```
Host: smtp.resend.com
Port: 465
User: resend
Password: re_XXXXXXXX (sua API key)
Sender email: NeverDrop <no-reply@seudominio.com>
```

4. Clique em **Save**

### 2.4 Configurar URLs de redirecionamento

No Supabase Dashboard:

1. Vá em **Auth** → **URL Configuration**
2. Configure:

```
Site URL: https://neverdrop.vercel.app
Redirect URLs:
  - https://neverdrop.vercel.app/auth/confirm
  - https://neverdrop.vercel.app/auth/reset
  - neverdrop://auth/confirm
  - neverdrop://auth/reset
```

3. Salve as alterações

### 2.5 Personalizar templates de email

Em **Auth** → **Email Templates**, customize cada template:

**Confirm signup:**

```html
<h2>Confirme sua conta NeverDrop</h2>
<p>Clique no botão abaixo para confirmar seu email:</p>
<a
  href="{{ .ConfirmationURL }}"
  style="background:#D7FF1F;color:#000;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold;"
>
  Confirmar Email
</a>
<p style="margin-top:20px;color:#666;">Ou use o código: <strong>{{ .Token }}</strong></p>
```

**Reset password:**

```html
<h2>Redefinir senha NeverDrop</h2>
<p>Clique no botão abaixo para criar uma nova senha:</p>
<a
  href="{{ .ConfirmationURL }}"
  style="background:#D7FF1F;color:#000;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold;"
>
  Redefinir Senha
</a>
```

---

## 3️⃣ Google Play Console (30 min)

### 3.1 Criar conta de desenvolvedor

1. Acesse [play.google.com/console](https://play.google.com/console)
2. Pague a taxa única de $25
3. Complete a verificação de identidade

### 3.2 Criar o app

1. **Create app**
2. Preencha:
   - App name: NeverDrop
   - Default language: Portuguese (Brazil)
   - App or game: App
   - Free or paid: Free

### 3.3 Store listing

**Main store listing:**

- Short description (80 chars): "Registre treinos, veja progresso e nunca mais esqueça onde parou."
- Full description: (veja sugestão abaixo)
- App icon: 512x512 PNG
- Feature graphic: 1024x500 PNG
- Screenshots: mínimo 2 (celular)

**Sugestão de descrição completa:**

```
💪 NeverDrop — Seu diário de treino inteligente

Chega de anotar em papel ou esquecer quanto peso usou. O NeverDrop registra cada série e mostra seu progresso real.

✅ FUNCIONA 100% OFFLINE
Seus treinos ficam salvos no celular. Treine na academia sem sinal.

📊 VEJA SUA EVOLUÇÃO
Gráficos que mostram quanto você está evoluindo em cada exercício.

🏋️ +500 EXERCÍCIOS
Biblioteca completa com imagens. Crie rotinas personalizadas.

⏱️ TIMER INTELIGENTE
Avisa quando o descanso acabou. Nunca mais perca tempo.

📈 HISTÓRICO COMPLETO
Reveja qualquer treino passado. Compare semanas e meses.

🚀 NEVER DROP PRO
Desbloqueie recursos avançados:
• Shape Timeline (fotos antes/depois)
• Heatmap muscular
• Calculadora 1RM
• Backup na nuvem
• Temas exclusivos
• Sem anúncios

Baixe agora e comece a treinar com inteligência!
```

### 3.4 Políticas obrigatórias

Em **Policy** → **App content**:

1. **Privacy policy**: `https://neverdrop.vercel.app/privacy`
2. **Data safety**:
   - Data collected: Email (if account created)
   - Data shared: None sold
   - Security: Encrypted in transit
3. **Ads**: Yes, contains ads (se tiver AdMob)
4. **Target audience**: 13+ (not for children)

### 3.5 Build e upload

```bash
# Gerar build de produção
eas build --platform android --profile production

# O EAS vai gerar um .aab
# Baixe e faça upload no Play Console → Production → Create new release
```

### 3.6 Testes

1. **Internal testing** (imediato): Adicione testadores por email
2. **Closed testing** (revisão leve): Beta para grupo maior
3. **Production** (revisão completa): Lançamento público

---

## 4️⃣ RevenueCat (20 min)

### 4.1 Criar conta e projeto

1. Acesse [app.revenuecat.com](https://app.revenuecat.com)
2. Crie um projeto: NeverDrop
3. Adicione o app Android:
   - Package name: `com.neverdrop.app`
   - Store: Google Play Store

### 4.2 Conectar ao Google Play

1. No Google Play Console: **Setup** → **API access**
2. Crie uma Service Account com permissões de Financial
3. Baixe o JSON da chave
4. No RevenueCat: **App Settings** → **Service Credentials** → Upload JSON

### 4.3 Criar produtos no Play Console

Em **Monetize** → **Products** → **Subscriptions**:

1. Crie: `neverdrop_pro_lifetime`
   - Tipo: Lifetime (ou subscription mensal/anual)
   - Preço: R$ 49,90 (ou o que preferir)

### 4.4 Configurar no RevenueCat

1. **Products** → Add Product → ID igual ao do Play Console
2. **Entitlements** → Create: `pro`
3. **Offerings** → Create: `default` → Add package com seu produto

### 4.5 Configurar no app

Adicione ao seu `.env`:

```
EXPO_PUBLIC_REVENUECAT_API_KEY_ANDROID=appl_XXXXXXXX
```

---

## 5️⃣ AdMob (20 min) — Opcional

Se quiser mostrar anúncios para usuários free:

### 5.1 Criar conta AdMob

1. Acesse [admob.google.com](https://admob.google.com)
2. Crie o app Android
3. Crie ad units:
   - Banner: para mostrar na home
   - Interstitial: após finalizar treino (opcional)

### 5.2 Configurar no app

```bash
npm install react-native-google-mobile-ads
```

Adicione ao `app.json`:

```json
{
  "expo": {
    "plugins": [
      [
        "react-native-google-mobile-ads",
        {
          "androidAppId": "ca-app-pub-XXXXXXXX~XXXXXXXX"
        }
      ]
    ]
  }
}
```

Atualize os IDs em `src/components/AdBannerWithFallback.tsx`:

```typescript
const PROD_BANNER_ID_ANDROID = 'ca-app-pub-XXXXXXXX/XXXXXXXX';
```

---

## 6️⃣ Email de boas-vindas PRO (10 min)

### 6.1 Adicionar secret no Supabase

```bash
supabase secrets set RESEND_API_KEY=re_XXXXXXXX
```

### 6.2 Deploy da função

```bash
supabase functions deploy welcome-email
```

### 6.3 Criar trigger (SQL Editor)

Execute o SQL de `supabase/functions/welcome-email/trigger.sql`, substituindo:

- `<YOUR_PROJECT_REF>` pelo ref do seu projeto
- `<YOUR_SERVICE_ROLE_KEY>` pela service role key

---

## ✅ Checklist Final

Antes de publicar, confirme:

- [ ] Site funcionando no Vercel
- [ ] Emails chegando (teste criar conta)
- [ ] Confirmação de email redireciona para o app
- [ ] Reset de senha funciona end-to-end
- [ ] Compra PRO funciona (teste com internal testing)
- [ ] Build de produção sem crashes
- [ ] Store listing completo
- [ ] Políticas configuradas

---

## 🚀 Próximos passos

1. **Subir para Internal Testing** e testar tudo
2. **Coletar feedback** de beta testers
3. **Publicar em Produção**
4. **Acompanhar métricas** no Play Console e RevenueCat

Boa sorte! 💪
