# NeverDrop — Guia de Produção (SMTP/Resend, Supabase, Play Console, RevenueCat, AdMob)

Este guia é o “passo a passo” do que falta para produção, com foco em não quebrar Auth, compras e publicação.

> Observação: nomes/menus do Supabase/Play Console podem mudar levemente com o tempo, mas os conceitos e campos são os mesmos.

---

## 0) Domínio no Vercel (neverdro.app) — o que fazer com o seu print

Pelo seu print, o Vercel está mostrando um aviso do tipo:
"Update the nameservers in your DNS provider to manage your DNS records on Vercel".

Isso significa: **o DNS do seu domínio ainda não está apontando para o Vercel como nameserver autoritativo**.

### 0.1 Escolha 1 (recomendada): deixar o Vercel gerenciar o DNS

1. No seu registrador (onde você comprou `neverdro.app`), vá em **Nameservers (NS)**.
2. Troque para os nameservers do Vercel:

- `ns1.vercel-dns.com`
- `ns2.vercel-dns.com`

3. Aguarde propagação (normalmente 10 min a algumas horas; às vezes 24–48h).
4. Quando estiver ok, o aviso amarelo no Vercel some.

Depois disso, você adiciona os registros de email (Resend) diretamente dentro do Vercel.

### 0.2 Escolha 2: manter DNS no registrador (sem Vercel DNS)

Se você não quiser mudar nameservers, tudo bem — mas aí:

- você precisa criar os registros de Vercel (A/CNAME) **no DNS do registrador**, e
- também criar os registros do Resend (SPF/DKIM/DMARC) lá.

Como o seu print já está no painel de DNS do Vercel, o caminho mais simples é a **Escolha 1**.

---

## 1) Supabase Auth — URLs (passo 1)

Pelo print, está correto você ter:

- Site URL: `https://neverdrop.vercel.app`
- Redirect URLs allowlist:
  - `https://neverdrop.vercel.app/auth/reset`
  - `https://neverdrop.vercel.app/auth/confirm`
  - `neverdrop://auth`
  - `neverdrop://auth/reset`
  - `neverdrop://auth/confirm`

Isso bate com o fluxo atual:

- Reset password: app → Supabase → redirect para site `/auth/reset` → site abre app `neverdrop://auth/reset`
- Confirm signup: emailRedirectTo `/auth/confirm` → site abre app `neverdrop://auth/confirm`
- Google OAuth: usa `neverdrop://auth`

---

## 2) SMTP + Resend (passo 2)

Você **não precisa sair do Vercel**.

- **Vercel** = hospeda o site (URLs de privacy/terms/auth callbacks etc.)
- **Resend/SMTP** = envia emails transacionais (confirmação, reset, etc.)

O mais comum em produção é: **site no Vercel + emails no Resend**.

### 2.1 O que você precisa antes

- Para emails com boa entregabilidade: um domínio seu (recomendado): `neverdrop.app` ou `neverdrop.com`.
- Endereços de email: `no-reply@seu-dominio` e `support@seu-dominio`.

Importante:

- O domínio do site pode continuar `https://neverdrop.vercel.app`.
- O domínio do email (no-reply@...) idealmente é um domínio seu.

Opcional (recomendado): comprar um domínio e apontar para o Vercel.

- Ex.: você compra `neverdrop.app` e configura no Vercel para o site abrir em `https://neverdrop.app`.
- Depois você atualiza o **Site URL** no Supabase para `https://neverdrop.app`.

Sem domínio próprio para emails, dá pra até usar remetentes genéricos em dev/beta, mas em produção a entregabilidade costuma ser pior e isso impacta confirmação de conta e reset.

### 2.2 Criar e configurar Resend

1. Crie conta no Resend.
2. No Resend, vá em **Domains** → **Add domain**.
   - Adicione seu domínio (ex.: `neverdrop.app`).
3. O Resend vai te mostrar registros DNS para adicionar no seu provedor (Cloudflare/Namecheap/etc):
   - SPF (TXT)
   - DKIM (TXT)
   - (Recomendado) DMARC (TXT)

**Como regra prática**:

- SPF/DKIM são obrigatórios para boa entregabilidade.
- DMARC é altamente recomendado para evitar spoofing.

4. Após adicionar DNS, volte no Resend e aguarde o domínio ficar **Verified**.

### 2.2.1 (Opcional) Domínio do site no Vercel

Se você comprar um domínio para o site:

1. Vercel → Project Settings → **Domains** → Add `neverdrop.app`
2. Siga as instruções de DNS (A/CNAME) que o Vercel pedir
3. Após propagar, atualize:

- Supabase → Auth → URL Configuration → **Site URL** = `https://neverdrop.app`
- `EXPO_PUBLIC_WEBSITE_URL` (EAS/CI) = `https://neverdrop.app`

### 2.2.2 Adicionar os registros do Resend no DNS do Vercel

Depois que o Vercel estiver gerenciando o DNS (seção 0.1):

1. No Resend → **Domains** → selecione `neverdrop.app` → copie os registros sugeridos.
2. No Vercel → Domain → **DNS Records** → adicione exatamente os registros que o Resend mandou.

Você normalmente verá algo como:

- **SPF** (TXT) no root (`@`) com algo do tipo `v=spf1 include:... ~all`
- **DKIM** (TXT) em um subdomínio (ex.: `resend._domainkey`) com uma chave longa
- **DMARC** (TXT) em `_dmarc` (recomendado)

Quando terminar, espere o Resend marcar o domínio como **Verified**.

Observação importante:

- SPF **não pode** ter múltiplos registros separados; se você já tiver um SPF, precisa mesclar.
- DKIM e DMARC podem coexistir sem problema.

### 2.3 Pegar credenciais SMTP do Resend

No Resend:

- Abra **SMTP** (ou “SMTP credentials”) e gere uma credencial.
- Você terá:
  - Host (ex.: `smtp.resend.com`)
  - Port (geralmente 465 SSL ou 587 TLS)
  - Username (normalmente `resend` ou algo indicado)
  - Password (chave gerada)

> Dica: prefira **587 (TLS)** quando possível.

### 2.4 Configurar SMTP no Supabase

No Supabase Dashboard → **Auth** → **Emails** → **SMTP Settings**:

- **Enable Custom SMTP**: ON
- **Host**: (do Resend)
- **Port**: 587
- **Username**: (do Resend)
- **Password**: (do Resend)
- **Sender name**: `NeverDrop`
- **Sender email**: `no-reply@seu-dominio`
- (Se tiver) **Reply-to**: `support@seu-dominio`

Depois:

- Use o botão de **Send test email** (quando existir) ou teste na prática com o app.

### 2.5 Templates de email (Supabase)

No Supabase → **Auth → Emails → Templates**, personalize pelo menos:

- Confirm signup
- Reset password
- Magic link (se você for usar)

Recomendações:

- Evite imagens gigantes.
- Inclua um link “fallback” visível (pra caso o botão falhe).
- Se o provedor tiver “email tracking”/re-write de links, desabilite (pode quebrar tokens).

Variáveis úteis (dependem do template):

- `{{ .ConfirmationURL }}` (confirm signup)
- `{{ .Token }}` (OTP, se habilitar)
- `{{ .SiteURL }}`

### 2.6 Habilitar emails de segurança

Supabase → **Auth → Emails → Security**:

- Password changed
- Email address changed

---

## 2.7 Pós-domínio: o que atualizar no Supabase e no app

Quando `https://neverdro.app` estiver funcionando:

1. Supabase → Auth → URL Configuration

- **Site URL**: troque de `https://neverdrop.vercel.app` para `https://neverdrop.app`
- **Redirect URLs**: atualize/adicione as versões com o domínio novo:
  - `https://neverdrop.app/auth/reset`
  - `https://neverdrop.app/auth/confirm`
  - (mantenha os deep links `neverdrop://...`)

2. App (EAS/CI)

- Defina `EXPO_PUBLIC_WEBSITE_URL=https://neverdrop.app`

3. Site (Vercel)

- Garanta que `neverdrop.app` está como domínio do projeto e está respondendo.

## 3) Validar Auth “no mundo real” (check rápido)

Depois de SMTP + templates:

1. **Signup**

- Cadastre um email real.
- Confirme no email.
- Deve abrir o site `/auth/confirm` e depois o app.

2. **Reset password**

- “Esqueci minha senha” no app.
- Email chega.
- Link abre `/auth/reset` no site e depois o app.
- App permite trocar a senha e concluir.

3. **Spam/Deliverability**

- Teste em Gmail e Outlook se possível.

---

## 4) Google Play Console (publicação)

### 4.1 Criar app e ativar App Signing

1. Crie o app no Play Console.
2. Configure **App signing**.

### 4.2 Store listing

Você vai precisar:

- Ícone 512×512
- Feature graphic 1024×500
- Screenshots (celular; tablet opcional)
- Descrição curta + longa (PT-BR e EN recomendado)

### 4.3 Políticas

- Privacy Policy URL: use seu domínio do site (por enquanto pode ser `https://neverdrop.vercel.app/privacy`)
- Terms URL: `https://neverdrop.vercel.app/terms`
- Data deletion URL: `https://neverdrop.vercel.app/delete-account`
- Preencher **Data Safety** com base no que seu app realmente coleta/compartilha.

### 4.4 Build e testes

- Subir AAB via EAS (internal testing)
- Testar login/signup/reset
- Testar compra (se PRO)
- Testar ads (se Free com anúncios)

---

## 5) RevenueCat (PRO) — setup completo

### 5.1 No Play Console: criar produtos

Decida o modelo:

- Assinatura mensal (recomendado)
- Assinatura anual (opcional)
- Lifetime (opcional)

Crie IDs estáveis, exemplo:

- `neverdrop_pro_monthly`
- `neverdrop_pro_yearly`

### 5.2 Desconto 20% por 3 meses (recomendado)

Faça como **Offer** no Play Console:

- Oferta: “20% off por 3 meses”
- Elegibilidade: “new subscribers”

Vantagem: o usuário não precisa digitar cupom.

### 5.3 No RevenueCat

1. Crie o app Android.
2. Conecte o **Google Play** via Service Account.
3. Crie:

- Entitlement: `pro`
- Offering: `default`
- Packages (monthly/yearly) apontando pros produtos do Play

### 5.4 No Supabase (webhook)

O repo já tem a função:

- `supabase/supabase/functions/revenuecat-webhook/index.ts`

Você precisa:

- Definir secret `REVENUECAT_WEBHOOK_TOKEN` no Supabase (Secrets)
- Configurar o webhook no RevenueCat apontando para a URL da function

### 5.5 No app

Env vars necessárias (EAS/CI):

- `EXPO_PUBLIC_REVENUECAT_API_KEY_ANDROID`

Recomendado:

- Exigir login antes de comprar (pra mapear `supabase_user_id`).

---

## 6) AdMob (se versão Free tiver anúncios)

### 6.1 Conta e apps

1. Crie conta no AdMob.
2. Crie o app Android.
3. Crie ad units (comece por Banner).

### 6.2 Integração no app

Você já tem o componente e fallback:

- `src/components/AdBannerWithFallback.tsx`

Falta:

- Instalar/configurar `react-native-google-mobile-ads`
- Configurar app IDs no `app.json`/plugins (conforme docs da lib)
- Substituir IDs `ca-app-pub-XXXXXXXX/XXXXXXXX` por IDs reais
- Testar primeiro com IDs de teste, depois produção.

### 6.3 Políticas e consentimento

Dependendo dos países e personalização de ads, pode ser necessário coletar consentimento (ex.: GDPR/EEA).

---

## 7) Variáveis de ambiente recomendadas

No EAS / CI:

- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`
- `EXPO_PUBLIC_WEBSITE_URL` (ex.: `https://neverdrop.vercel.app`)
- `EXPO_PUBLIC_REVENUECAT_API_KEY_ANDROID`
- (Opcional) `EXPO_PUBLIC_SENTRY_DSN`

---

## 8) Checklist mínimo antes de “Internal testing”

- Signup → confirmação ok
- Reset password ok
- Login ok
- PRO compra/restore (se habilitar PRO)
- Ads aparecem só no Free (se habilitar Ads)
- Site (privacy/terms/support/delete-account) publicado e acessível

---

## 9) Fluxo recomendado — Free com anúncios + PRO para remover Ads

Esta é a ordem mais “sem dor” para você lançar:

### 9.1 Publicar a base (sem monetização ainda) — 1º

Objetivo: ter um AAB rodando no **Internal testing** com login/signup/reset estáveis.

1. Play Console

- Criar o app
- Preencher Store listing (mínimo)
- Políticas: privacy/terms/delete-account (URLs do Vercel ok)

2. Build AAB

- Subir via EAS para Internal testing
- Testar: signup → confirmar → login; reset password; app offline

Checkpoint: você tem testadores usando o app instalado pela Play.

### 9.2 PRO (RevenueCat) para remover Ads — 2º

Objetivo: compra e restore funcionando (sem Ads ainda).

1. Play Console → Monetize → Subscriptions

- Criar produto (ex.: `neverdrop_pro_monthly`)
- Publicar/ativar o produto
- (Opcional) Criar Offer de desconto (ex.: 20% por 3 meses para novos assinantes)

2. RevenueCat

- Criar App Android
- Conectar Google Play via Service Account
- Entitlement: `pro`
- Offering: `default`
- Package “monthly” apontando para `neverdrop_pro_monthly`

3. App

- Definir `EXPO_PUBLIC_REVENUECAT_API_KEY_ANDROID` no EAS
- Garantir que o usuário esteja logado antes de comprar (melhor para mapear `supabase_user_id`)

4. Teste real (Internal testing)

- Comprar com conta de testador (license testing)
- Validar “Restore purchases”
- Validar que o estado PRO ativa corretamente

Checkpoint: PRO ativa e restaura corretamente.

### 9.3 Ads (AdMob) apenas para Free — 3º

Objetivo: Ads aparecendo só no Free e sumindo no PRO.

1. AdMob

- Criar app Android no AdMob
- Criar Ad Units (comece por Banner)

2. App

- Instalar e configurar `react-native-google-mobile-ads`
- Adicionar o plugin/config no `app.json`/`app.config.ts` conforme a lib exigir
- Colocar IDs reais do AdMob
- Testar primeiro com IDs de teste; depois usar IDs reais

3. Políticas

- Se necessário, implementar consentimento (GDPR/EEA) para anúncios personalizados

Checkpoint: Free mostra banner; PRO não mostra nada.

### 9.4 Preparar release público — 4º

- Revisar Data Safety (inclui Ads/Crash reporting/Payments)
- Rodar testes finais
- Subir para Closed testing → Produção
