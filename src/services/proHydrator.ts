import { setIsPro } from './pro';
import { getSupabaseClient, getSupabaseSessionSafe } from './supabase';

export async function hydrateProFromSupabase(): Promise<boolean> {
  const session = await getSupabaseSessionSafe();
  const userId = session?.user?.id;
  if (!userId) {
    await setIsPro(false);
    return false;
  }

  const { data, error } = await getSupabaseClient()
    .from('profiles')
    .select('is_pro')
    .eq('id', userId)
    .maybeSingle();

  if (error) throw error;

  const isPro = !!data?.is_pro;
  await setIsPro(isPro);
  return isPro;
}
