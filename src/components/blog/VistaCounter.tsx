'use client';

import { useEffect, useState } from 'react';

interface VistaCounterProps {
  slug: string;
  vistas: number;
}

export default function VistaCounter({ slug, vistas }: VistaCounterProps) {
  const [count, setCount] = useState(vistas ?? 0);

  useEffect(() => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.estrato.lat';
    fetch(`${apiUrl}/blog/posts/${slug}/vista`, { method: 'POST' }).catch(() => {});
    // Incrementamos el contador local para que se vea actualizado
    setCount((prev) => prev + 1);
  }, [slug]);

  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-white/40">
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
      {count.toLocaleString('es-MX')} vistas
    </span>
  );
}