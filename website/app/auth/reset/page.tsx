'use client';

import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';

function ResetContent() {
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<'loading' | 'redirecting' | 'fallback'>('loading');

  useEffect(() => {
    const tokenHash = searchParams.get('token_hash');
    const type = searchParams.get('type');

    if (tokenHash && type === 'recovery') {
      const deepLink = `neverdrop://auth/reset?token_hash=${tokenHash}&type=${type}`;

      setStatus('redirecting');
      window.location.href = deepLink;

      setTimeout(() => {
        setStatus('fallback');
      }, 2000);
    } else {
      setStatus('fallback');
    }
  }, [searchParams]);

  if (status === 'loading' || status === 'redirecting') {
    return (
      <main className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <div className="text-center p-8">
          <Image
            src="/icon.png"
            alt="NeverDrop"
            width={64}
            height={64}
            className="mx-auto mb-6 rounded-2xl animate-pulse"
          />
          <h1 className="text-2xl font-bold text-white mb-2">Abrindo NeverDrop...</h1>
          <p className="text-gray-400">Você será redirecionado para redefinir sua senha</p>
          <div className="mt-6 flex justify-center">
            <div className="w-8 h-8 border-2 border-[#06b6d4] border-t-transparent rounded-full animate-spin" />
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
      <div className="text-center p-8 max-w-md">
        <div className="w-20 h-20 bg-gradient-to-br from-[#06b6d4]/20 to-[#3b82f6]/10 border border-[#06b6d4]/30 rounded-2xl mx-auto mb-6 flex items-center justify-center">
          <span className="text-4xl">🔐</span>
        </div>
        <h1 className="text-2xl font-bold text-white mb-4">Redefinir Senha</h1>
        <p className="text-gray-400 mb-8">
          Abra o app NeverDrop para criar uma nova senha para sua conta.
        </p>
        <a
          href="neverdrop://"
          className="inline-block bg-gradient-to-r from-[#06b6d4] to-[#3b82f6] text-white px-8 py-4 rounded-xl font-bold hover:opacity-90 transition-opacity shadow-lg shadow-[#06b6d4]/20"
        >
          Abrir NeverDrop
        </a>
        <p className="text-gray-500 text-sm mt-6">
          Não tem o app?{' '}
          <a
            href="https://play.google.com/store/apps/details?id=com.neverdrop.app"
            className="text-[#06b6d4] hover:underline"
          >
            Baixar na Play Store
          </a>
        </p>
      </div>
    </main>
  );
}

export default function ResetPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
          <div className="text-center p-8">
            <div className="w-16 h-16 bg-gradient-to-r from-[#06b6d4] to-[#3b82f6] rounded-2xl mx-auto mb-6 flex items-center justify-center animate-pulse">
              <span className="text-white font-bold text-xl">ND</span>
            </div>
            <p className="text-gray-400">Carregando...</p>
          </div>
        </main>
      }
    >
      <ResetContent />
    </Suspense>
  );
}
