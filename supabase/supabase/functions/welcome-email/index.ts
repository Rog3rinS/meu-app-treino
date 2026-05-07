/**
 * Welcome Email Edge Function
 *
 * Sends a promotional email to new users inviting them to upgrade to PRO.
 *
 * Setup:
 * 1. Add RESEND_API_KEY to Supabase secrets:
 *    supabase secrets set RESEND_API_KEY=re_xxxxx
 *
 * 2. Deploy:
 *    supabase functions deploy welcome-email
 *
 * 3. Create trigger in Supabase SQL Editor (see trigger.sql in this folder)
 */

/* eslint-disable import/no-unresolved */

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');
const SENDER_EMAIL = Deno.env.get('SENDER_EMAIL') || 'NeverDrop <no-reply@neverdrop.app>';
const APP_NAME = 'NeverDrop';
const APP_SCHEME = 'neverdrop';

interface WelcomeEmailPayload {
  email: string;
  user_id?: string;
  display_name?: string;
}

const emailTemplate = (displayName?: string) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background:#0B0F14;">
  <div style="max-width:600px;margin:0 auto;padding:32px 18px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#E5E7EB;">
    
    <!-- Logo -->
    <div style="text-align:center;margin-bottom:24px;">
      <div style="font-size:14px;letter-spacing:4px;font-weight:800;color:#D7FF1F;">
        ${APP_NAME.toUpperCase()}
      </div>
    </div>

    <!-- Main Card -->
    <div style="background:#0F172A;border:1px solid rgba(255,255,255,0.08);border-radius:18px;padding:28px;">
      
      <!-- Welcome Header -->
      <h1 style="margin:0 0 8px 0;font-size:24px;color:#FFFFFF;">
        💪 Bem-vindo${displayName ? `, ${displayName}` : ''}!
      </h1>
      <p style="margin:0 0 20px 0;color:#A7B0BE;line-height:1.6;font-size:15px;">
        Você deu o primeiro passo para treinos mais inteligentes. 
        Agora é hora de levar sua evolução para o próximo nível.
      </p>

      <!-- PRO Offer -->
      <div style="background:rgba(215,255,31,0.08);border:1px solid rgba(215,255,31,0.25);border-radius:14px;padding:20px;margin:20px 0;">
        <div style="font-size:12px;letter-spacing:2px;color:#D7FF1F;font-weight:700;margin-bottom:8px;">
          🚀 OFERTA DE BOAS-VINDAS
        </div>
        <h2 style="margin:0 0 12px 0;font-size:20px;color:#FFFFFF;">
          PRO Vitalício — Primeiros 48h
        </h2>
        <p style="margin:0 0 16px 0;color:#A7B0BE;font-size:14px;line-height:1.5;">
          Desbloqueie todos os recursos premium e treine como um profissional:
        </p>
        
        <table style="width:100%;border-collapse:collapse;margin-bottom:16px;">
          <tr>
            <td style="padding:6px 0;color:#E5E7EB;font-size:14px;">📸 Shape Timeline</td>
            <td style="padding:6px 0;color:#E5E7EB;font-size:14px;">🔥 Mapa Muscular</td>
          </tr>
          <tr>
            <td style="padding:6px 0;color:#E5E7EB;font-size:14px;">📈 Calculadora 1RM</td>
            <td style="padding:6px 0;color:#E5E7EB;font-size:14px;">☁️ Backup na Nuvem</td>
          </tr>
          <tr>
            <td style="padding:6px 0;color:#E5E7EB;font-size:14px;">🎨 Temas Exclusivos</td>
            <td style="padding:6px 0;color:#E5E7EB;font-size:14px;">📱 Ícones Premium</td>
          </tr>
          <tr>
            <td style="padding:6px 0;color:#E5E7EB;font-size:14px;">🚫 Sem Anúncios</td>
            <td style="padding:6px 0;color:#E5E7EB;font-size:14px;">📤 Share Cards</td>
          </tr>
        </table>

        <div style="text-align:center;">
          <a href="${APP_SCHEME}://pro" style="display:inline-block;background:#D7FF1F;color:#0B0F14;text-decoration:none;font-weight:800;padding:16px 32px;border-radius:12px;font-size:15px;">
            ATIVAR PRO AGORA →
          </a>
        </div>
      </div>

      <!-- Timer urgency -->
      <p style="margin:16px 0 0 0;text-align:center;color:#6B7280;font-size:13px;">
        ⏰ Esta oferta expira em 48 horas
      </p>

    </div>

    <!-- Footer -->
    <div style="margin-top:24px;text-align:center;">
      <p style="color:#6B7280;font-size:12px;line-height:1.6;margin:0;">
        Você recebeu este email porque criou uma conta no ${APP_NAME}.<br/>
        Treine consistente. Nunca desista. 🏋️
      </p>
      <p style="color:#4B5563;font-size:11px;margin-top:12px;">
        <a href="${APP_SCHEME}://settings/notifications" style="color:#4B5563;">Gerenciar preferências</a>
      </p>
    </div>

  </div>
</body>
</html>
`;

serve(async (req: Request) => {
  // CORS headers
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  };

  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    if (!RESEND_API_KEY) {
      console.error('[welcome-email] RESEND_API_KEY not configured');
      return new Response(JSON.stringify({ error: 'Email service not configured' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const payload: WelcomeEmailPayload = await req.json();
    const { email, display_name } = payload;

    if (!email) {
      return new Response(JSON.stringify({ error: 'Email is required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log(`[welcome-email] Sending to: ${email}`);

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: SENDER_EMAIL,
        to: email,
        subject: `🔥 Bem-vindo ao ${APP_NAME}! Oferta especial de boas-vindas`,
        html: emailTemplate(display_name),
      }),
    });

    const resData = await res.json();

    if (!res.ok) {
      console.error('[welcome-email] Resend error:', resData);
      return new Response(JSON.stringify({ error: 'Failed to send email', details: resData }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log(`[welcome-email] Sent successfully:`, resData);

    return new Response(JSON.stringify({ success: true, id: resData.id }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('[welcome-email] Error:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
