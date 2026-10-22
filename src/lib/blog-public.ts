import type { PublicacionCard } from '@/components/blog/PublicacionesExplorer';

// SSR directo al backend sin el prefijo /api (el rewrite de Next solo aplica
// en el navegador). Ver blog-api.ts y next.config.js.
const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.estrato.lat';

interface PublicacionRaw {
  id: string;
  slug: string;
  titulo: string;
  subtitulo: string | null;
  contenido: string;
  imagen_portada: string | null;
  fecha_publicacion: string | null;
  created_at: string;
  vistas: number;
  categoria: { nombre: string; slug: string } | null;
  autor: { nombre: string } | null;
}

export interface CategoriaBlog {
  id: string;
  nombre: string;
  slug: string;
  _count: { publicaciones: number };
}

export function textoPlano(html: string, maxLength: number): string {
  const text = html.replace(/<[^>]*>?/gm, ' ').replace(/\s+/g, ' ').trim();
  return text.length > maxLength ? text.slice(0, maxLength) + '…' : text;
}

export async function getPublicaciones(categoria?: string): Promise<PublicacionRaw[]> {
  try {
    const query = categoria ? `?categoria=${encodeURIComponent(categoria)}` : '';
    const res = await fetch(`${apiUrl}/blog/posts${query}`, {
      next: { revalidate: 86400 }, // 24h: el blog se actualiza a mano, evita escrituras ISR
    });
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

export async function getCategorias(): Promise<CategoriaBlog[]> {
  try {
    const res = await fetch(`${apiUrl}/blog/categorias`, {
      next: { revalidate: 86400 }, // 24h: el blog se actualiza a mano, evita escrituras ISR
    });
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

export async function getCategoriaBySlug(slug: string): Promise<CategoriaBlog | null> {
  try {
    const res = await fetch(`${apiUrl}/blog/categorias`, {
      next: { revalidate: 86400 }, // 24h: el blog se actualiza a mano, evita escrituras ISR
    });
    if (!res.ok) return null;
    const categorias: CategoriaBlog[] = await res.json();
    return categorias.find((c) => c.slug === slug) || null;
  } catch {
    return null;
  }
}

// Versión ligera de la publicación para el grid cliente (sin contenido HTML
// completo ni base64 pesados repetidos en el payload)
export function toCard(pub: PublicacionRaw): PublicacionCard {
  return {
    id: pub.id,
    slug: pub.slug,
    titulo: pub.titulo,
    subtitulo: pub.subtitulo,
    extracto: textoPlano(pub.contenido, 140),
    textoBusqueda: textoPlano(pub.contenido, 1000),
    imagen_portada: pub.imagen_portada,
    fecha: pub.fecha_publicacion || pub.created_at,
    categoria: pub.categoria ? { nombre: pub.categoria.nombre, slug: pub.categoria.slug } : null,
    autor: pub.autor?.nombre || null,
  };
}