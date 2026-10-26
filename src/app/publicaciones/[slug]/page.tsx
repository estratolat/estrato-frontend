import Link from 'next/link';
import Image from 'next/image';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Metadata } from 'next';
import NavbarPublico from '@/components/navbar-publico';
import VistaTracker from '@/components/blog/VistaTracker';
import CompartirPublicacion from '@/components/blog/CompartirPublicacion';

interface Publicacion {
  id: string;
  slug: string;
  titulo: string;
  subtitulo: string | null;
  contenido: string;
  imagen_portada: string | null;
  publicado: boolean;
  fecha_publicacion: string | null;
  created_at: string;
  updated_at: string;
  vistas: number;
  categoria: { nombre: string; slug: string } | null;
  autor: { nombre: string } | null;
}

async function getPublicacion(slug: string): Promise<Publicacion | null> {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.estrato.lat';
    const res = await fetch(`${apiUrl}/blog/posts/${slug}`, {
      next: { revalidate: 86400 }, // 24h: el blog se actualiza a mano, evita escrituras ISR
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

const SITE_URL = 'https://estrato.lat';

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const pub = await getPublicacion(params.slug);
  if (!pub) {
    return { title: 'Publicación no encontrada | ESTRATO' };
  }
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.estrato.lat';
  // WhatsApp/Facebook no aceptan data URIs base64 en og:image y el preload de la portada
  // inline (>400KB) sepultaba los og: tags al fondo del <head>, rompiendo la
  // vista previa. La URL termina en .jpg porque el pipeline de WhatsApp
  // rechaza imágenes desde URLs sin extensión (Facebook sí las acepta).
  const imagenUrl = `${apiUrl}/blog/posts/${params.slug}/imagen.jpg`;
  const descripcion =
    pub.subtitulo || 'Publicación de ESTRATO — Agencia de Comunicación Política e Inteligencia Electoral';
  return {
    metadataBase: new URL(SITE_URL),
    title: `${pub.titulo} | Publicaciones ESTRATO`,
    description: descripcion,
    alternates: { canonical: `${SITE_URL}/publicaciones/${params.slug}` },
    openGraph: {
      title: pub.titulo,
      description: descripcion,
      type: 'article',
      url: `${SITE_URL}/publicaciones/${params.slug}`,
      siteName: 'ESTRATO',
      ...(pub.autor ? { authors: [pub.autor.nombre] } : {}),
      // Sin width/height declarados: el JPEG real lo genera sharp (dimensiones
      // variables) y anunciar 1200x630 fijos confundía a los scrapers.
      images: [{ url: imagenUrl, type: 'image/jpeg', alt: pub.titulo }],
    },
    twitter: {
      card: 'summary_large_image',
      title: pub.titulo,
      description: descripcion,
      images: [imagenUrl],
    },
  };
}

export default async function PublicacionPage({ params }: { params: { slug: string } }) {
  const pub = await getPublicacion(params.slug);

  if (!pub) {
    return (
      <main className="min-h-screen bg-[#16171e]">
      <NavbarPublico />
        <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
          <h1 className="text-3xl font-black text-white">Publicación no encontrada</h1>
          <p className="mt-3 text-white/60">La publicación que buscas no existe o ha sido eliminada.</p>
          <Link href="/publicaciones" className="mt-6 inline-flex items-center justify-center rounded-lg bg-[#d73216] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#b82412]">
            Ver todas las publicaciones
          </Link>
        </div>
      </main>
    );
  }

  const fechaFormateada = pub.fecha_publicacion
    ? format(new Date(pub.fecha_publicacion), "d 'de' MMMM, yyyy", { locale: es })
    : format(new Date(pub.created_at), "d 'de' MMMM, yyyy", { locale: es });

      // WhatsApp no acepta data URIs base64 en og:image y el preload de la portada
      // inline (>400KB) sepultaba los og: tags al fondo del <head>, rompiendo la
      // vista previa: la portada se sirve SIEMPRE por el endpoint optimizado del
      // backend (JPEG <300KB, la liga que también usa og:image).
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.estrato.lat';
      const portadaUrl = `${apiUrl}/blog/posts/${pub.slug}/imagen`;

      return (
    <main className="min-h-screen bg-[#16171e]">
      {/* Navbar */}
      <NavbarPublico />

      {/* Artículo */}
      <article className="relative z-10">
        {/* Hero imagen */}
        {pub.imagen_portada && (
          <div className="relative aspect-[21/9] w-full overflow-hidden bg-[#0f1015] md:aspect-[21/8]">
            <Image
              src={portadaUrl}
              alt={pub.titulo}
              fill
              className="object-cover"
              priority
              sizes="100vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#16171e] via-transparent to-transparent" />
          </div>
        )}

        {/* Contenido */}
        <div className="mx-auto max-w-3xl px-6 pb-20 pt-8 lg:px-12 lg:pt-12">
          <Link
            href="/publicaciones"
            className="inline-flex items-center gap-2 text-sm font-medium text-white/50 transition hover:text-[#d73216]"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            Volver a publicaciones
          </Link>

          <header className="mt-8">
            <div className="flex flex-wrap items-center gap-2 text-sm font-semibold uppercase tracking-[0.2em]">
              <p className="text-[#d73216]">{fechaFormateada}</p>
              {pub.categoria && (
                <>
                  <span className="text-white/20">·</span>
                  <Link
                    href={`/publicaciones/categoria/${pub.categoria.slug}`}
                    className="rounded-full border border-white/10 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-white/60 transition hover:border-[#d73216]/40 hover:text-[#d73216]"
                  >
                    {pub.categoria.nombre}
                  </Link>
                </>
              )}
            </div>
            <h1 className="mt-3 text-3xl font-black leading-tight text-white lg:text-5xl">
              {pub.titulo}
            </h1>
            {pub.subtitulo && (
              <p className="mt-3 text-xl font-medium leading-relaxed text-white/70 lg:text-2xl">
                {pub.subtitulo}
              </p>
            )}
          </header>

          {/* Autor: quien lo escribió + branding ESTRATO */}
          <div className="mt-8 flex items-center gap-3 border-y border-white/10 py-4">
            {pub.autor ? (
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#d73216]/20 text-sm font-black uppercase text-[#d73216]">
                {pub.autor.nombre
                  .split(' ')
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join('')}
              </div>
            ) : (
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#d73216]/10">
                <Image
                  src="/estratobcl.svg"
                  alt="ESTRATO"
                  width={24}
                  height={10}
                  className="h-4 w-auto"
                />
              </div>
            )}
            <div>
              <p className="text-sm font-bold text-white">
                {pub.autor ? pub.autor.nombre : 'Estrato'}
              </p>
              <p className="text-xs text-white/50">Agencia de Comunicación Política e Inteligencia Electoral</p>
            </div>
          </div>

          {/* Registro silencioso de vista */}
          <VistaTracker slug={pub.slug} />

          {/* Cuerpo del artículo */}
          {/* El editor a veces inserta color negro inline (rgb(0,0,0)) al escribir o
              pegar texto: invisible sobre el fondo oscuro. Se neutraliza para que
              el cuerpo siga los estilos blancos del artículo; otros colores se respetan. */}
          <div
            className="prose prose-invert prose-lg mt-10 max-w-none prose-headings:text-white prose-p:text-white/80 prose-a:text-[#d73216] prose-a:no-underline hover:prose-a:underline prose-strong:text-white prose-ul:text-white/80 prose-ol:text-white/80 prose-li:text-white/80 prose-img:rounded-xl prose-img:border prose-img:border-white/10"
            dangerouslySetInnerHTML={{
              __html: pub.contenido.replace(
                /color:\s*(?:rgb\(\s*0\s*,\s*0\s*,\s*0\s*\)|#000(?:000)?|black)/gi,
                'color: inherit',
              ),
            }}
          />

          {/* Compartir al terminar la lectura */}
          <CompartirPublicacion titulo={pub.titulo} url={`${SITE_URL}/publicaciones/${pub.slug}`} />
        </div>
      </article>

      {/* CTA */}
      <section className="relative z-10 bg-gradient-to-r from-[#d73216] to-[#b82412] px-6 py-14 text-center lg:px-12">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-2xl font-black text-white lg:text-4xl">
            ¿QUIERES QUE TU CAMPAÑA CUENTE CON NOSOTROS?
          </h2>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/" className="inline-flex items-center justify-center rounded-lg bg-white px-7 py-3 text-sm font-bold text-[#d73216] transition hover:bg-white/90 lg:px-9 lg:text-base">
              Volver al inicio
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-[#1a1b24] px-6 py-8 lg:px-12">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row">
          <Image src="/estratobcl.svg" alt="ESTRATO" width={120} height={50} className="h-8 w-auto" />
          <p className="text-xs text-white/40">© 2026 ESTRATO. Todos los derechos reservados. estrato.lat</p>
        </div>
      </footer>
    </main>
  );
}
