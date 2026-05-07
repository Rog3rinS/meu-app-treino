// supabase/functions/revenuecat-webhook/index.ts
import { createClient } from '@supabase/supabase-js';

console.log('RevenueCat Webhook Function iniciada!');

Deno.serve(async (req: Request) => {
  // 1. SEGURANÇA: Verifica se a senha (Bearer Token) está correta
  const authHeader = req.headers.get('Authorization');
  const secret = Deno.env.get('REVENUECAT_WEBHOOK_TOKEN');

  if (authHeader !== `Bearer ${secret}`) {
    return new Response(JSON.stringify({ error: 'Unauthorized: Senha incorreta' }), {
      status: 401,
    });
  }

  try {
    const { event } = await req.json();
    const userId =
      event?.subscriber_attributes?.supabase_user_id?.value ??
      event?.subscriber_attributes?.supabase_user_id ??
      event?.app_user_id ??
      null;

    if (!userId) {
      return new Response(
        JSON.stringify({
          error: 'missing_supabase_user_id',
          hint: "Configure o RevenueCat para enviar o subscriber attribute 'supabase_user_id' com o Supabase UID.",
        }),
        { status: 400 },
      );
    }

    console.log(`Recebido evento: ${event.type} para usuário: ${userId}`);

    // Cria o cliente Supabase com permissão de Admin (Service Role)
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

    // 2. LÓGICA DE ATUALIZAÇÃO
    let isPro = false;
    let expiresAt = null;

    // Eventos que ativam o PRO
    if (
      [
        'INITIAL_PURCHASE',
        'RENEWAL',
        'UNCANCELLATION',
        'NON_RENEWING_PURCHASE',
        'PRODUCT_CHANGE',
      ].includes(event.type)
    ) {
      isPro = true;
      // Converte milissegundos para formato de data ISO
      if (event.expiration_at_ms) {
        expiresAt = new Date(event.expiration_at_ms).toISOString();
      }
    }
    // Eventos que desativam o PRO
    else if (['EXPIRATION', 'CANCELLATION'].includes(event.type)) {
      isPro = false;
      // Se cancelou, mantemos a data de expiração original para ele usar até o fim
      if (event.expiration_at_ms) {
        expiresAt = new Date(event.expiration_at_ms).toISOString();
      }
    } else {
      // Eventos de teste ou irrelevantes
      return new Response(JSON.stringify({ message: 'Evento ignorado' }), { status: 200 });
    }

    // 3. GRAVAR NO BANCO DE DADOS
    const { error } = await supabase
      .from('profiles')
      .update({
        is_pro: isPro,
        // Se expiresAt for null (compra vitalícia ou erro), não atualiza esse campo
        ...(expiresAt && { pro_expires_at: expiresAt }),
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId);

    if (error) {
      console.error('Erro ao atualizar profile:', error);
      return new Response(JSON.stringify({ error: error.message }), { status: 500 });
    }

    return new Response(JSON.stringify({ message: 'Profile atualizado com sucesso!' }), {
      status: 200,
    });
  } catch (err) {
    console.error('Erro geral:', err);
    return new Response(JSON.stringify({ error: 'Erro interno no servidor' }), { status: 400 });
  }
});
