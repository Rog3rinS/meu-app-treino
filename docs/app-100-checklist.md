# NeverDrop — Checklist “App 100%” (Produção)

Este documento é um guia prático para levar o NeverDrop ao nível “pronto para loja”, cobrindo:

- Auth/Supabase (confirmação de email, recuperação de senha, redirects, deep links)
- Emails (templates com design NeverDrop + SMTP)
- Google Play (publicação)
- RevenueCat (assinaturas e PRO)
- iOS/App Store (planejamento futuro)
- Site (landing + páginas legais)
- QA/Operação (testes, crash reporting, build/release)

> Leitura complementar já existente no repo:

- [docs/release-checklist.md](release-checklist.md)
- [docs/revenuecat-setup.md](revenuecat-setup.md)
- [docs/supabase-sync-setup.md](supabase-sync-setup.md)
- [docs/performance-audit.md](performance-audit.md)
- Guia prático (passo-a-passo): [docs/production-setup.md](production-setup.md)

**Status (atualizado em 2026-01-11)**

- ✅ App: fluxo de recuperação de senha (email → deep link → nova senha)
- ✅ App: deep links/redirect handler para flows de Auth
- ✅ App: tela de auth (login/signup) com strings via i18n (sem textos hardcoded PT)
- ✅ App: idioma inicial persistido a partir do device locale (melhora o “americano abrindo em PT”)
- ✅ Site: i18n consistente em páginas secundárias via cookie `site_lang` (pronto para deploy)
- ✅ Site: hero usando os mockups `iphoneNeverDrop.png` e `iphonePurpleTheme.png`
- ✅ App: banner de Ads com fallback (PRO/offline) implementado (AdMob real ainda pendente)
- ⏳ Produção: SMTP + templates definitivos (Supabase Auth)
- ⏳ Produção: AdMob real (react-native-google-mobile-ads + IDs + revisão de políticas)
- ⏳ Loja: Play Console listing/policies + build AAB + testes

---

## 0) Pré-requisitos de produção

- [ ] Domínio do produto (recomendado): `neverdrop.app` (ou similar)
- [ ] Email de envio: `no-reply@neverdrop.app` e suporte: `support@neverdrop.app`
- [ ] Conta Google Play Console (para Android)
- [ ] Conta RevenueCat
- [ ] (Futuro iOS) Conta Apple Developer Program

---

## 1) Identidade do app + versionamento

Android:

- [ ] Definir package name real (ex.: `com.neverdrop.app`)
- [ ] Garantir `expo.version` e `expo.android.versionCode` incrementando a cada release

iOS (futuro):

- [ ] Definir bundle identifier (ex.: `com.neverdrop.app`)

Checklist relacionado: [docs/release-checklist.md](release-checklist.md)

---

## 2) Supabase Auth “bem feito” (produção)

### 2.1 Configuração base (Dashboard)

Em Supabase → **Auth**:

- [ ] Conferir **Site URL** (use o domínio do seu site, ex. `https://neverdrop.app`)
- [ ] Ajustar **Redirect URLs allowlist**
  - Inclua o(s) deep links do app (Expo/custom scheme)
  - Inclua URLs web usadas para flows (ex.: `/auth/callback`, `/confirm`, `/reset`)

### 2.2 Confirmação de email

- [ ] Decidir se confirmação é obrigatória
  - Recomendado para produção: **sim**
- [ ] Ajustar UX no app:
  - Após sign up, mostrar tela “Verifique seu email”
  - Botão “Reenviar email”
  - Opcional: fluxo OTP (código) para evitar problemas de prefetch de links

> Observação importante: alguns provedores de email “pré-abrem” links por segurança (prefetch), consumindo tokens. Um fluxo por **OTP** costuma ser mais robusto.

### 2.3 Recuperação de senha

- [x] Implementar fluxo completo no app:
  - Tela “Esqueci minha senha” (envia email)
  - Tratamento do redirect/deeplink quando o usuário clica no email
  - Tela “Nova senha” (confirmar e salvar)

### 2.4 Segurança (notificações)

Em Supabase → **Auth → Emails → Security**:

- [ ] Habilitar:
  - Password changed
  - Email address changed
- [ ] Opcional (se usa login social): Identity linked/unlinked

---

## 3) Emails “NeverDrop” (templates + deliverability)

### 3.1 Não depender do built-in em produção

O built-in email service do Supabase é bom para dev/beta, mas para produção:

- [ ] Configurar **SMTP custom** (Resend, Postmark, SendGrid, SES)

Motivos:

- melhor entregabilidade
- reputação do seu domínio
- controle de remetente e suporte

### 3.2 Configurar SMTP (passo a passo)

1. Provedor (ex. Resend/Postmark):

- [ ] Verificar domínio (DNS)
- [ ] Configurar SPF/DKIM
- [ ] (Recomendado) DMARC

2. Supabase → Auth → Emails → **SMTP Settings**:

- [ ] Host / Port / Username / Password
- [ ] Sender name: `NeverDrop`
- [ ] Sender email: `no-reply@neverdrop.app`
- [ ] Reply-to (se disponível): `support@neverdrop.app`

3. Provedor:

- [ ] Desativar “email tracking” (tracking pode reescrever links e quebrar confirmação)

### 3.3 Templates de email com design NeverDrop

Supabase usa **Go Templates**. Variáveis comuns:

- `{{ .ConfirmationURL }}` link de ação
- `{{ .Token }}` OTP (6 dígitos)
- `{{ .SiteURL }}` URL do seu site
- `{{ .RedirectTo }}` redirect passado pelo client
- `{{ .Email }}` email do usuário

Use um logo hospedado publicamente (site/CDN/Supabase Storage público).

#### Template base (recomendado)

Troque `LOGO_URL_AQUI` e ajuste o accent conforme sua marca.

**Base HTML (copiar/colar e só trocar título/CTA/link):**

```html
<div style="margin:0;padding:0;background:#0B0F14;">
  <div
    style="max-width:600px;margin:0 auto;padding:32px 18px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#E5E7EB;"
  >
    <div style="text-align:center;margin-bottom:18px;">
      <img
        src="LOGO_URL_AQUI"
        width="72"
        height="72"
        alt="NeverDrop"
        style="display:inline-block;border-radius:18px;"
      />
      <div style="font-size:14px;letter-spacing:4px;font-weight:800;margin-top:12px;color:#E5E7EB;">
        NEVERDROP
      </div>
    </div>

    <div
      style="background:#0F172A;border:1px solid rgba(255,255,255,0.08);border-radius:18px;padding:22px;"
    >
      <h1 style="margin:0 0 10px 0;font-size:20px;color:#FFFFFF;">{{ .Title }}</h1>
      <p style="margin:0 0 16px 0;color:#A7B0BE;line-height:1.6;">{{ .Body }}</p>

      <div style="text-align:center;margin:18px 0 10px 0;">
        <a
          href="{{ .ActionURL }}"
          style="display:inline-block;background:#D7FF1F;color:#0B0F14;text-decoration:none;font-weight:800;padding:14px 18px;border-radius:12px;"
          >{{ .ActionText }}</a
        >
      </div>

      <p style="margin:14px 0 0 0;color:#A7B0BE;font-size:13px;line-height:1.6;">
        Se o botão não abrir, use este link:<br />
        <a href="{{ .ActionURL }}" style="color:#D7FF1F;word-break:break-all;">{{ .ActionURL }}</a>
      </p>

      <div style="margin-top:16px;padding-top:16px;border-top:1px solid rgba(255,255,255,0.08);">
        <p style="margin:0;color:#A7B0BE;font-size:13px;line-height:1.6;">
          Código (opcional):
          <span
            style="display:inline-block;margin-left:8px;background:rgba(215,255,31,0.12);border:1px solid rgba(215,255,31,0.35);padding:6px 10px;border-radius:10px;color:#D7FF1F;font-weight:800;letter-spacing:2px;"
            >{{ .Token }}</span
          >
        </p>
      </div>
    </div>

    <p style="margin:16px 0 0 0;text-align:center;color:#6B7280;font-size:12px;line-height:1.6;">
      Se você não solicitou isso, ignore este email.
    </p>
  </div>
</div>
```

> No Supabase você não tem `.Title`/`.Body`/`.ActionURL` por padrão. Para usar o template “base”, você cola o HTML e substitui manualmente por `{{ .ConfirmationURL }}` e textos fixos.

Templates que você deve personalizar no Supabase:

- [ ] Confirm sign up
- [ ] Magic link
- [ ] Reset password
- [ ] Change email address
- [ ] Invite user
- [ ] Reauthentication

Security templates (se habilitar):

- [ ] Password changed
- [ ] Email address changed

---

## 4) Deep links (email → app)

Para o UX ficar “100%”, o usuário deve:

- clicar no email
- voltar para o app automaticamente
- ver um feedback claro (confirmado / senha redefinida / link inválido)

Checklist:

- [x] Definir e testar scheme do app (Expo + Android/iOS)
- [x] Configurar allowlist de Redirect URLs no Supabase
- [x] Garantir que `redirectTo` usado no `signUp`/`resetPasswordForEmail` aponta para o deep link correto
- [x] Implementar handler no app para capturar URL recebida e finalizar o fluxo

---

## 5) PRO / Pagamentos (RevenueCat)

Você já tem a base no repo.
Siga: [docs/revenuecat-setup.md](revenuecat-setup.md)

Checklist resumido:

- [ ] Google Play Console: criar produtos (subscription ou lifetime)
- [ ] RevenueCat:
  - Entitlement `pro`
  - Offering `default`
  - Conectar app ao Google Play via Service Account
- [ ] Supabase:
  - Secrets do webhook
  - Deploy da function `revenuecat-webhook`
- [ ] App:
  - `EXPO_PUBLIC_REVENUECAT_API_KEY_ANDROID`
  - Exigir login antes de comprar (para mapear `supabase_user_id`)

### 5.1 Preços por país (como configurar de forma correta)

Regra de ouro: **o app não define preços**. Quem define é a loja (Google Play / App Store) e o app só exibe o preço retornado pela Billing API (via RevenueCat).

O que isso resolve:

- o preço aparece no idioma/moeda do usuário
- impostos/formatos locais ficam consistentes
- você evita manter tabela manual por país dentro do app

#### Como configurar preços por país no Google Play (Android)

1. Play Console → **Monetize**
   - Para assinatura: **Subscriptions** (recomendado)
   - Para “lifetime”: **In-app products** (one-time)
2. Crie o produto com um ID estável (ex.: `neverdrop_pro_monthly`, `neverdrop_pro_yearly`, `neverdrop_pro_lifetime`).
3. Defina um preço base.
4. Abra **Manage prices / Preços por país** (o nome exato varia por UI do Play Console):
   - Use “conversão automática” para gerar preços locais, e
   - **sobrescreva manualmente** países específicos onde você quer um preço diferente.
5. Publique/ative o produto (ele precisa estar “Active”).

#### Como isso entra no RevenueCat

1. No RevenueCat, adicione os produtos com os **mesmos IDs** do Play Console.
2. Crie o entitlement `pro`.
3. Crie um offering (ex.: `default`) e adicione packages (monthly/yearly/etc.).

#### Como exibir no app (sem hardcode)

- Mostre sempre o preço retornado pelo produto, por exemplo `product.priceString`/`localizedPriceString` (o nome exato depende do wrapper usado).
- Evite exibir “R$ 19,90” fixo em texto traduzido — isso quebra por país.

#### Teste realista de preços

- Preço e moeda dependem principalmente do **país da conta Google Play** e do produto configurado, não apenas do idioma do aparelho.
- Para validar de ponta a ponta:
  - Suba um build em **Internal testing**
  - Use testadores em países/contas diferentes (ou preços locais configurados)
  - Verifique se o paywall exibe o `priceString` correto

---

## 6) Google Play (publicação Android)

Checklist relacionado: [docs/release-checklist.md](release-checklist.md)

### 6.1 Play Console

- [ ] Criar app no Play Console com o package name correto
- [ ] Configurar App Signing

### 6.2 Store listing

- [ ] Ícone 512×512
- [ ] Feature Graphic 1024×500
- [ ] Screenshots (celular; tablet opcional)
- [ ] Descrição curta/longa (PT-BR e EN recomendado)

### 6.3 Políticas

- [ ] Privacy Policy (URL)
- [ ] Terms (URL recomendado)
- [ ] Data Safety (declarar dados coletados/compartilhados)
- [ ] Data Deletion (URL e instruções)

### 6.4 Teste e release

- [ ] Subir build AAB (EAS production)
- [ ] Testar em “Internal testing”
- [ ] Ajustar crashes/ANRs
- [ ] Subir para “Closed testing”
- [ ] Release para produção

---

## 7) iOS / App Store (futuro)

Quando for lançar no iPhone:

- [ ] Apple Developer Program
- [ ] Criar App no App Store Connect
- [ ] Bundle ID + certificates/provisioning (se não usar gerenciamento automático)
- [ ] Build iOS (EAS)

In-app purchases:

- [ ] Criar produtos no App Store Connect
- [ ] Conectar o app iOS no RevenueCat e configurar `EXPO_PUBLIC_REVENUECAT_API_KEY_IOS`
- [ ] Testar compras com usuários sandbox

Revisão Apple:

- [ ] Screenshots e descrição
- [ ] Privacy policy/terms
- [ ] Informações de “data collected” e permissões

---

## 8) Site do NeverDrop (recomendado/necessário)

Você deve ter um site porque:

- Play Console exige URLs (privacy policy, data deletion)
- melhora confiança e conversão
- centraliza suporte e documentação

### 8.1 Páginas mínimas (MVP)

- [ ] `/` Landing (valor, screenshots, CTA)
- [ ] `/privacy` Política de Privacidade
- [ ] `/terms` Termos
- [ ] `/support` Suporte/Contato/FAQ
- [ ] `/delete-account` Instruções para deletar conta/dados

### 8.4 Deploy no Vercel (passo a passo)

Você já faz deploy no Vercel; aqui é o caminho “padrão do repo” para ficar registrado neste checklist.

1. Entrar na pasta do site:

```bash
cd website
```

2. Instalar deps e rodar local:

```bash
npm install
npm run dev
```

3. Deploy:

```bash
npx vercel
```

4. Conferir no deploy:

- Navegar em `/privacy` e `/terms`
- Trocar idioma no `/` e verificar que o idioma se mantém ao navegar (cookie `site_lang`)

> Guia completo: [docs/launch-guide.md](launch-guide.md)

> Observação: se o site já foi feito em um repo separado, marque estas caixas quando o domínio estiver publicado e os links estiverem estáveis (Play Console depende disso).

### 8.2 Stack recomendada

- Next.js + Vercel (simples, rápido, ótimo para SEO)
- Alternativa: Astro (site estático ainda mais leve)

### 8.3 Conteúdo que ajuda na aprovação e confiança

- Email de suporte público
- Explicação de dados (o que salva local vs nuvem PRO)
- Se existir assinatura: termos de cobrança, cancelamento e restauração

---

## 9) QA e operação

### 9.1 Verificações no repo

- [ ] `npm run format:check`
- [ ] `npm run typecheck`
- [ ] `npm run test`
- [ ] `npm run lint`

### 9.2 Testes manuais (mínimos)

- [ ] Login/logout
- [ ] Signup + confirmação de email
- [ ] Reset password
- [ ] Compra PRO + restaurar compra
- [ ] Sync PRO em dois dispositivos (se aplicável)
- [ ] App offline (fluxo principal não quebra)
- [ ] Notificações (permissão, opt-in, comportamento)

### 9.4 Teste de idioma (i18n) — passo a passo

Pergunta comum: “se eu colocar o emulador em alemão e rodar `npx expo run:android`, abre em alemão?”

Resposta prática: **sim**, desde que seja um “primeiro run” (sem idioma já salvo). Como o app persiste `@gymbro:language`, se você já abriu antes, ele pode continuar no idioma antigo até você limpar os dados.

#### Teste do caso mais importante (primeira abertura)

1. No emulador: **Settings → System → Languages** → coloque **Deutsch** como 1º.
2. Garanta “fresh install”:

- Opção simples: desinstale o app no emulador (segure o ícone → uninstall).
- Opção via adb (quando souber o applicationId): `adb uninstall <applicationId>`

3. Rode o build dev:

```bash
npx expo run:android
```

4. Na primeira tela (auth/onboarding), confira que strings aparecem em alemão.

#### Se não mudou o idioma (debug rápido)

1. Limpe dados do app no emulador: **Settings → Apps → NeverDrop → Storage → Clear storage**.
2. Alternativa: desinstalar e instalar novamente.
3. Se existir seletor de idioma no app (Configurações), teste também alterando por lá.

#### Observações importantes

- Idioma do app depende do **locale do Android** e do fallback definido no seu i18n.
- Preço/moeda de assinatura **não** depende só do idioma do Android (ver seção 5.1).

### 9.3 Crash reporting / observabilidade

- [ ] Sentry configurado corretamente em builds de produção
- [ ] Verificar sourcemaps (EAS/Sentry)

---

## 10) Domínio e Email Grátis (opções)

Para ter domínio e email profissional sem custo ou custo mínimo:

### 10.1 Domínio Gratuito/Barato

Opções:

- [ ] **Freenom** (`.tk`, `.ml`, `.ga`) — grátis, mas instável; não recomendado para produção
- [ ] **GitHub Student Pack** — domínio `.me` grátis por 1 ano (se elegível)
- [ ] **Cloudflare Registrar** — domínios `.com` a preço de custo (~$9/ano, sem markup)
- [ ] **Namecheap** — `.com` ~$10/ano (primeira compra com desconto)

**Recomendação**: Compre um `.com` ou `.app` — é barato (~$10-15/ano) e passa credibilidade.

### 10.2 Email de Envio Gratuito

Para enviar emails transacionais (confirmação, reset, promoções):

| Serviço                   | Plano Grátis                     | Vantagens                                       |
| ------------------------- | -------------------------------- | ----------------------------------------------- |
| **Resend**                | 3.000 emails/mês                 | API moderna, fácil setup, ótima entregabilidade |
| **Brevo (ex-Sendinblue)** | 300 emails/dia (~9.000/mês)      | Templates drag-drop, automações                 |
| **Mailgun**               | 5.000 emails/mês (3 meses trial) | Robusto, bom para escala                        |
| **Amazon SES**            | 62.000/mês (se enviado de EC2)   | Barato após trial                               |
| **Postmark**              | 100 emails/mês (dev)             | Excelente entregabilidade                       |

**Recomendação**: **Resend** (3k/mês grátis, API simples) ou **Brevo** (mais emails grátis).

### 10.3 Setup Domínio + Email (passo a passo)

1. Comprar domínio (ex: `neverdrop.app` no Cloudflare ou Namecheap)
2. Criar conta no Resend/Brevo
3. Adicionar domínio no provedor de email:
   - Configurar **SPF** (TXT record)
   - Configurar **DKIM** (TXT record)
   - (Opcional) Configurar **DMARC**
4. No Supabase → Auth → SMTP Settings:
   - Host: `smtp.resend.com` (ou do seu provedor)
   - Port: 587 (TLS) ou 465 (SSL)
   - Username: (API key ou credencial do provedor)
   - Password: (API key)
   - Sender: `no-reply@neverdrop.app`
5. Testar enviando email de confirmação

**Aliases grátis para suporte**:

- Use **ImprovMX** (grátis) para encaminhar `support@neverdrop.app` → seu Gmail
- Ou **Cloudflare Email Routing** (grátis com domínio no Cloudflare)

---

## 11) Email de Boas-Vindas / Promoção PRO

Quando o usuário criar conta, enviar email promocional do PRO.

### 11.1 Opção A: Webhook no Supabase (recomendado)

Criar uma Edge Function que dispara quando um novo usuário é criado:

```sql
-- No Supabase SQL Editor, crie um trigger:
CREATE OR REPLACE FUNCTION notify_new_user()
RETURNS TRIGGER AS $$
BEGIN
  -- Chama sua edge function
  PERFORM net.http_post(
    url := 'https://<project>.supabase.co/functions/v1/welcome-email',
    headers := '{"Authorization": "Bearer <SERVICE_ROLE_KEY>", "Content-Type": "application/json"}'::jsonb,
    body := json_build_object('email', NEW.email, 'user_id', NEW.id)::text
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION notify_new_user();
```

Edge Function (`supabase/functions/welcome-email/index.ts`):

```typescript
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');

serve(async (req) => {
  const { email, user_id } = await req.json();

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: 'NeverDrop <no-reply@neverdrop.app>',
      to: email,
      subject: '🔥 Bem-vindo ao NeverDrop! Oferta especial PRO',
      html: `
        <div style="background:#0B0F14;padding:32px;font-family:sans-serif;color:#E5E7EB;">
          <h1 style="color:#D7FF1F;">Bem-vindo ao NeverDrop! 💪</h1>
          <p>Você deu o primeiro passo para treinos mais inteligentes.</p>
          
          <div style="background:#0F172A;padding:20px;border-radius:12px;margin:20px 0;">
            <h2 style="color:#FFFFFF;margin:0 0 10px 0;">🚀 Oferta de Boas-Vindas: PRO com 30% OFF</h2>
            <p style="color:#A7B0BE;">Desbloqueie agora:</p>
            <ul style="color:#A7B0BE;">
              <li>📸 Shape Timeline (antes/depois)</li>
              <li>🔥 Mapa de calor muscular</li>
              <li>📈 Calculadora 1RM + tendências</li>
              <li>☁️ Backup na nuvem</li>
              <li>🎨 Temas e ícones exclusivos</li>
            </ul>
            <a href="neverdrop://pro" style="display:inline-block;background:#D7FF1F;color:#0B0F14;padding:14px 24px;border-radius:12px;text-decoration:none;font-weight:bold;margin-top:10px;">
              ATIVAR PRO AGORA
            </a>
          </div>
          
          <p style="color:#6B7280;font-size:12px;">
            Oferta válida por 48 horas. Cancele quando quiser.
          </p>
        </div>
      `,
    }),
  });

  return new Response(JSON.stringify({ success: res.ok }), { status: 200 });
});
```

### 11.2 Opção B: No próprio app (após signup)

Adicionar chamada de email após signup bem-sucedido no app:

```typescript
// Em src/services/welcomeEmail.ts
export async function sendWelcomeEmail(email: string) {
  // Chama sua edge function ou API
  await fetch('https://<project>.supabase.co/functions/v1/welcome-email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
}
```

Checklist:

- [ ] Escolher provedor de email (Resend recomendado)
- [ ] Configurar API key no Supabase Secrets
- [ ] Criar Edge Function `welcome-email`
- [ ] Criar template HTML do email promocional
- [ ] Testar com conta de teste
- [ ] (Opcional) Adicionar link de unsubscribe para compliance

---

## 12) AdMob + Fallback Offline para PRO

### 12.1 Instalar expo-ads-admob (ou react-native-google-mobile-ads)

**Opção A: expo-ads-admob (deprecated, mas funciona)**

```bash
npx expo install expo-ads-admob
```

**Opção B: react-native-google-mobile-ads (recomendado)**

```bash
npm install react-native-google-mobile-ads
```

Configuração no `app.json`:

```json
{
  "expo": {
    "plugins": [
      [
        "react-native-google-mobile-ads",
        {
          "androidAppId": "ca-app-pub-XXXXXXXX~XXXXXXXX",
          "iosAppId": "ca-app-pub-XXXXXXXX~XXXXXXXX"
        }
      ]
    ]
  }
}
```

### 12.2 Criar serviço de verificação de rede

> No app atual, o serviço de rede existe sem dependências (checagem periódica via fetch). Você pode trocar por NetInfo depois, mas não é obrigatório para o fallback funcionar.

```typescript
// src/services/network.ts
import NetInfo, { NetInfoState } from '@react-native-community/netinfo';
import { useEffect, useState } from 'react';

export function useNetworkStatus() {
  const [isConnected, setIsConnected] = useState<boolean | null>(true);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state: NetInfoState) => {
      setIsConnected(state.isConnected);
    });
    return () => unsubscribe();
  }, []);

  return isConnected;
}

export async function checkNetwork(): Promise<boolean> {
  const state = await NetInfo.fetch();
  return state.isConnected ?? false;
}
```

Instalar:

```bash
npx expo install @react-native-community/netinfo
```

### 12.3 Componente de Ad com Fallback PRO

```typescript
// src/components/AdBannerWithFallback.tsx
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useNetworkStatus } from '../services/network';
import { useIsPro } from '../services/pro';
import { useTheme } from '../theme';
// import { BannerAd, BannerAdSize } from 'react-native-google-mobile-ads';

const AD_UNIT_ID = __DEV__
  ? 'ca-app-pub-3940256099942544/6300978111' // Test ID
  : 'ca-app-pub-SEU_ID/SEU_AD_UNIT';

export function AdBannerWithFallback() {
  const isConnected = useNetworkStatus();
  const isPro = useIsPro();
  const router = useRouter();
  const theme = useTheme();

  // Não mostra nada se for PRO
  if (isPro) return null;

  // Offline: mostra banner promovendo PRO
  if (!isConnected) {
    return (
      <TouchableOpacity
        style={[styles.promoContainer, { backgroundColor: theme.accent.color + '20' }]}
        onPress={() => router.push('/pro')}
      >
        <Text style={[styles.promoEmoji]}>🚀</Text>
        <View style={styles.promoTextContainer}>
          <Text style={[styles.promoTitle, { color: theme.colors.text }]}>
            Vá PRO e treine offline sem anúncios!
          </Text>
          <Text style={[styles.promoSubtitle, { color: theme.colors.textSecondary }]}>
            + Shape Timeline, 1RM, Backup na nuvem
          </Text>
        </View>
        <Text style={[styles.promoArrow, { color: theme.accent.color }]}>→</Text>
      </TouchableOpacity>
    );
  }

  // Online: mostra anúncio real do AdMob
  return (
    <View style={styles.adContainer}>
      {/* Descomente quando configurar AdMob:
      <BannerAd
        unitId={AD_UNIT_ID}
        size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
        requestOptions={{ requestNonPersonalizedAdsOnly: true }}
      />
      */}
      <TouchableOpacity
        style={[styles.promoContainer, { backgroundColor: '#1a1a2e' }]}
        onPress={() => router.push('/pro')}
      >
        <Text style={styles.promoEmoji}>⭐</Text>
        <Text style={[styles.promoTitle, { color: '#fff' }]}>Remova anúncios com PRO</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  adContainer: {
    width: '100%',
    alignItems: 'center',
  },
  promoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 12,
  },
  promoEmoji: {
    fontSize: 24,
    marginRight: 12,
  },
  promoTextContainer: {
    flex: 1,
  },
  promoTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  promoSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  promoArrow: {
    fontSize: 20,
    fontWeight: 'bold',
  },
});
```

### 12.4 Checklist AdMob

- [ ] Criar conta no Google AdMob (https://admob.google.com)
- [ ] Criar app Android no AdMob
- [ ] Criar ad units (Banner, Interstitial, etc.)
- [ ] Instalar `react-native-google-mobile-ads`
- [ ] Configurar app IDs no `app.json`
- [x] Implementar `AdBannerWithFallback` (fallback PRO/offline pronto)
- [x] Implementar serviço de rede (NetInfo ou fetch)
- [ ] Testar com ad units de teste
- [ ] (Produção) Substituir por ad units reais
- [ ] Verificar compliance com políticas do AdMob

### 12.5 Onde colocar os anúncios (sugestões)

- Na tela inicial (tabs/index) — banner no topo ou rodapé
- Entre exercícios na tela de sessão
- Após finalizar treino (interstitial)
- Na tela de histórico

**Importante**: Não exagere nos ads para não prejudicar a experiência!

---

## 13) "Pronto para postar" (resumo)

Você está "100%" quando:

- Auth e emails funcionam e têm UX consistente
- Templates são personalizados (NeverDrop) e enviados via SMTP do seu domínio
- Play Console está completo (políticas, data safety, listing)
- Compra PRO funciona no build instalado via Play (internal testing)
- Site publicado com páginas legais e suporte
- Build de produção passa QA e não tem crashes críticos
- Email de boas-vindas/promo PRO está funcionando
- AdMob configurado com fallback offline para promo PRO
