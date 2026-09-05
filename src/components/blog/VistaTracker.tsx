'use client';

import { useEffect } from 'react';

/**
 * Registra una vista en el backend al montar el componente.
 * No renderiza nada visible — solo envía POST /blog/posts/:slug/vista.
 */
export default function VistaTracker({ slug }: { slug: string }) {
  useEffect(() => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.estrato.lat';
    fetch(`${apiUrl}/blog/posts/${slug}/vista`, { method: 'POST' }).catch(() => {});
  }, [slug]);

  return null;
}