# GUIA PASSO A PASSO - NEVER DROP PRODUÇÃO

## SUMÁRIO
Este guia cubre todo o processo de configurar o app Never Drop para produção.

---

## ÍNDICE
1. [Pré-requisitos](#1-pré-requisitos)
2. [Configuração AdMob](#2-configuração-admob)
3. [Configuração RevenueCat](#3-configuração-revenuecat)
4. [Configuração Google Play Console](#4-configuração-google-play-console)
5. [Testes Internos](#5-testes-internos)
6. [Testes Fechados](#6-testes-fechados)
7. [Produção](#7-produção)

---

## 1. PRÉ-REQUISITOS

### Verificar antes de começar:
- [ ] Conta Google Play Console aprovada
- [ ] Código do app no GitHub (backup)
- [ ] Supabase configurado
- [ ] .env atualizado com as credenciais

---

## 2. CONFIGURAÇÃO ADMOB

### 2.1 Criar Conta AdMob

1. Acesse: https://apps.admob.com
2. Faça login com a mesma conta do Google Play Console
3. Aceite os termos de serviço

### 2.2 Criar o App

1. Clique em **Apps** → **Add App**
2. Preencha:
   - **App name:** Never Drop
   - **Platform:** Android
   - **Category:** Health & Fitness
3. Clique em **Add App**

### 2.3 Criar Ad Units

**Banner Ad:**
```
Nome: Banner - Home
Formato: Banner
ID gerado: ca-app-pub-XXXXXXXX/YYYYYYYYY
```

**Interstitial Ad:**
```
Nome: Interstitial - Post Workout
Formato: Interstitial
ID gerado: ca-app-pub-XXXXXXXX/ZZZZZZZZZ
```

### 2.4 Copiar os IDs

Salve estes IDs - você vai precisar deles:
```bash
EXPO_PUBLIC_ADMOB_BANNER_ID=ca-app-pub-XXXXXXXX/YYYYYYYYY
EXPO_PUBLIC_ADMOB_INTERSTITIAL_ID=ca-app-pub-XXXXXXXX/ZZZZZZZZZ
```

### 2.5 Ativar o App (IMPORTANTE!)

1. No AdMob, vá em **Apps** → **Never Drop**
2. Clique em **App settings**
3. Role até **App status**
4. Clique em **"Send for review"**
5. Preencha as informações:
   - App URL: (deixe vazio por enquanto)
   - Category: Health & Fitness
6. Submeta para revisão

**Observação:** O AdMob pode levar 1-3 dias para aprovar. Continue com os testes usando test IDs.

---

## 3. CONFIGURAÇÃO REVENUECAT

### 3.1 Criar Conta RevenueCat

1. Acesse: https://app.revenuecat.com
2. Faça login (mesma conta do Play Console)
3. Clique em **Create new project**

### 3.2 Configurar o Projeto

```
Project name: Never Drop
Type: Mobile App
Platforms: Android (adicionar iOS depois)
Currency: BRL (R$)
```

### 3.3 Criar Products

Vá em **Products** → **Create** → **Subscription**:

**Product 1 - Mensal:**
```
Display Name: Never Drop Monthly
Description: Acesso completo a todos os recursos PRO
Duration: Monthly
Price: R$ 12,90
Product ID: neverdrop_monthly
```

**Product 2 - Anual:**
```
Display Name: Never Drop Annual
Description: Economize 35% com plano anual
Duration: Annual
Price: R$ 99,90
Product ID: neverdrop_annual
```

**Product 3 - Vitalício:**
```
Display Name: Never Drop Lifetime
Description: Pagamento único, acesso para sempre
Duration: Lifetime
Price: R$ 199,90
Product ID: neverdrop_lifetime
```

### 3.4 Criar Offering

1. Vá em **Offerings** → **Create Offering**
2. Nome: `main`
3. Descrição: `Never Drop PRO`
4. Adicione os 3 produtos criados
5. Arraste na ordem: Mensal → Anual → Vitalício

### 3.5 Configurar Entitlements

1. Vá em **Entitlements** → **Create**
2. Nome: `pro`
3. Display Name: `PRO Access`

### 3.6 Copiar API Key

1. Vá em **Settings** → **API Keys**
2. Copie a **Public Key**
3. Salve no seu .env:
```bash
EXPO_PUBLIC_REVENUECAT_API_KEY_ANDROID=goog_xxxxxxxxxxxxxx
```

---

## 4. CONFIGURAÇÃO GOOGLE PLAY CONSOLE

### 4.1 Informações do App

**Nome do app:**
```
Never Drop
```

**Descrição curta:**
```
Track workouts, build routines, never skip leg day. Your personal fitness journal.
```

**Descrição completa:**
```
Never Drop - Your Personal Training Log

Create custom workout routines, log every set, and track your progress with detailed analytics. Built for serious lifters who never quit.

KEY FEATURES:
• Custom Routines - Build personalized workouts
• Set Logging - Track weight, reps, and rest times
• Complete History - All your workouts organized
• Advanced Analytics - Progress charts by exercise
• Body Measurements - Track your physical evolution
• Premium Themes - Dark mode and Purple Edition

NEVER DROP PRO (Subscription):
• Cloud Sync - Backup and sync across devices
• Shape Timeline - Save your before/after photos
• Muscle Heatmap - Discover neglected muscle groups
• 1RM Calculator - Estimate your strength safely
• Share Cards - Show off your PRs
• Ad-free experience

Works offline - Train without internet!

FAQ:
• Is the app free? Yes! Basic features are free. PRO is optional.
• Can I use it offline? Yes! All core features work without internet.
• Is my data safe? Yes! Your data stays on your device. PRO adds optional cloud backup.

Terms: neverdrop.app/terms
Privacy: neverdrop.app/privacy
Contact: support@neverdrop.app
```

### 4.2 Gráficos e Screenshots

Você precisará de:

**Ícone:** 512x512px PNG
- Já está em `assets/images/icon.png` ✅

**Feature Graphic:** 1024x500px PNG
- Crie um banner com o logo e slogan "Never Drop - Training Log"

**Screenshots:** Pelo menos 2 (recomendado 4-5)
- Capturas das telas principais do app
- Use dispositivos Android reais (não emulador)

### 4.3 Categoria e Classificação

- **Categoria:** Health & Fitness
- **Classificação:** PEGI 3 / Everyone

---

## 5. TESTES INTERNOS

### 5.1 O que são Testes Internos?

Testes Internos são para **VOCÊ testar sozinho** antes de compartilhar com outras pessoas.

### 5.2 Configurar Testes Internos

1. No Google Play Console, vá em **Testing** → **Internal testing**
2. Clique em **Create new release**
3. Clique em **Upload new bundle**
4. Você precisará criar um APK/AAB primeiro (veja seção 7.1)

### 5.3 Como criar o AAB para testes

```bash
# No seu projeto
npm install

# Criar build para testes internos
eas build --platform android --profile internal

# Ou use development build
eas build --platform android --profile development
```

### 5.4 Testar no seu dispositivo

1. Baixe o APK/AAB do link que aparecer no Internal Testing
2. Instale no seu Android
3. Teste TODAS as funcionalidades:
   - [ ] Login/Signup
   - [ ] Criar rotina
   - [ ] Registrar treino
   - [ ] Ver gráficos
   - [ ] Testar anúncios (devem aparecer em dev)
   - [ ] Testar tela PRO

### 5.5 Lista de verificação

Antes de avançar, verifique:
- [ ] App crasha em algum momento?
- [ ] Anúncios aparecem (em dev)?
- [ ] Login está funcionando?
- [ ] Dados são salvos localmente?
- [ ] Tema funciona bem?

---

## 6. TESTES FECHADOS

### 6.1 O que são Testes Fechados?

Testes Fechados são para **você convidar pessoas específicas** (amigos, família, testadores beta) antes de lançar para o público geral.

### 6.2 Criar lista de teste

1. No Google Play Console, vá em **Testing** → **Closed testing**
2. Clique em **Create new list**
3. Nome: "Beta Testers v1"
4. Adicione emails de testadores (mínimo 3 pessoas)

### 6.3 Criar release para Testes Fechados

```bash
# Build para testes fechados
eas build --platform android --profile preview
```

1. Suba o AAB no Closed Testing
2. Aguarde processamento (5-15 min)
3. Compartilhe o link com seus testadores

### 6.4 O que pedir para os testadores

- [ ] Conseguiu instalar?
- [ ] App crashou em algum momento?
- [ ] As cores/telas ficaram boas?
- [ ] Anúncios aparecem?
- [ ] Telas são fáceis de entender?
- [ ] Encontrou algum bug?

---

## 7. PRODUÇÃO

### 7.1 Criar AAB de Produção

**IMPORTANTE:** Antes de criar o build de produção, verifique:

1. **Variáveis de ambiente atualizadas:**
```bash
# .env
EXPO_PUBLIC_SUPABASE_URL=https://SEU_PROJETO.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=SUA_CHAVE
EXPO_PUBLIC_REVENUECAT_API_KEY_ANDROID=sua_chave
EXPO_PUBLIC_ADMOB_BANNER_ID=seu_id
EXPO_PUBLIC_ADMOB_INTERSTITIAL_ID=seu_id
```

2. **Versão do app:**
```bash
# app.json ou app.config.ts
"version": "1.0.0",
"versionCode": 1
```

3. **Build de produção:**
```bash
eas build --platform android --profile production
```

### 7.2 Criar Release de Produção

1. No Google Play Console, vá em **Releases** → **Production**
2. Clique em **Create new release**
3. Faça upload do AAB gerado
4. Preencha:
   - **Release name:** "Never Drop 1.0.0 - Launch"
   - **Release notes:**
     ```
     Never Drop is here! 🏋️

     First release with:
     • Custom workout routines
     • Set logging and progress tracking
     • Advanced analytics
     • PRO features available
     ```

### 7.3 Preparar produtos no Google Play Console

ANTES de publicar, você precisa criar os produtos in-app:

1. Vá em **Monetize** → **In-app products**
2. Crie os produtos EXATAMENTE IGUAIS aos do RevenueCat:

**Subscription - Mensal:**
```
Product ID: neverdrop_monthly
Name: Never Drop Monthly
Description: Acesso completo PRO
Billing period: Monthly
Price: R$ 12,90
```

**Subscription - Anual:**
```
Product ID: neverdrop_annual
Name: Never Drop Annual
Description: Economize 35%
Billing period: Annual
Price: R$ 99,90
```

**In-app product - Vitalício:**
```
Product ID: neverdrop_lifetime
Name: Never Drop Lifetime
Description: Pagamento único
Price: R$ 199,90
```

### 7.4 Configurar preços por país

1. Em cada produto, clique em **Pricing**
2. Configure preços para os países principais:
   - Brasil (BRL)
   - Estados Unidos (USD)
   - Portugal (EUR)
   - Outros que desejar

### 7.5 Ativar Subscriptions

Vá em **Monetize** → **Subscriptions** → Configure:

```
Subscription period: Monthly
Billing interval: 1 month
Grace period: 7 days
Proration mode: CHARGE_FULL_PRICE
```

### 7.6 Publicar o App

1. Depois de fazer upload do AAB e criar os produtos
2. Clique em **Review** → **Start rollout to production**
3. O app ficará em "Revisão" (1-3 dias)
4. Aprovado! O app estará na loja

---

## 8. CHECKLIST FINAL

### Antes de clicar em "Publish":

**Testes:**
- [ ] Testei em pelo menos 3 dispositivos Android
- [ ] Testei com e sem internet
- [ ] Testei fluxo de compra (test mode)
- [ ] Testei todas as telas principais

**Informações:**
- [ ] Nome do app está correto
- [ ] Descrição está correta
- [ ] Screenshots são de qualidade
- [ ] Ícone está bom

**Produtos:**
- [ ] Produtos criados no Google Play Console
- [ ] Produtos iguais aos do RevenueCat
- [ ] Preços configurados

**Políticas:**
- [ ] Política de privacidade online
- [ ] Termos de uso online
- [ ] E-mail de suporte configurado

---

## 9. LINKS ÚTEIS

- **Google Play Console:** https://play.google.com/console
- **AdMob:** https://apps.admob.com
- **RevenueCat:** https://app.revenuecat.com
- **Supabase:** https://supabase.com
- **EAS Build:** https://expo.dev

---

## 10. SOLUÇÃO DE PROBLEMAS

### App não aparece na busca
- Pode levar 24-48h após publicação
- Verifique se o status é "Published"

### Produtos não aparecem
- Product IDs devem ser IDÊNTICOS no RevenueCat e Play Console
- Pode levar 1-2h para produtos aparecerem

### Build falha
- Verifique se as variáveis de ambiente estão corretas
- Execute `npm run typecheck` e `npm run lint`

### AdMob não mostra anúncios
- Em desenvolvimento, usa test IDs (você deve ver "Test Ad")
- Em produção, pode levar 1-2h após aprovação do AdMob

### RevenueCat não funciona
- Verifique a API key
- Verifique se os Product IDs estão corretos
- Use test mode durante desenvolvimento

---

## 11. SUPORTE

Se precisar de ajuda:
- **EAS Build Status:** https://expo.dev
- **RevenueCat Docs:** https://docs.revenuecat.com
- **AdMob Help:** https://support.google.com/admob

---

**Boa sorte com o lançamento! 🚀**
