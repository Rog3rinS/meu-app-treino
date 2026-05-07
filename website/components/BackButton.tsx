'use client';

import { useRouter } from 'next/navigation';

type Props = {
  label: string;
  fallbackHref?: string;
  className?: string;
};

export default function BackButton({ label, fallbackHref = '/', className }: Props) {
  const router = useRouter();

  return (
    <button
      type="button"
      onClick={() => {
        // Prefer history back; fall back to a safe route.
        try {
          router.back();
        } catch {
          window.location.href = fallbackHref;
        }
      }}
      className={
        className ??
        'inline-flex items-center gap-2 text-gray-300 hover:text-white transition-colors text-sm font-semibold'
      }
      aria-label={label}
      title={label}
    >
      <span aria-hidden>←</span>
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}
