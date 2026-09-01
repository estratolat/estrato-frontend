import Link from 'next/link';
import Image from 'next/image';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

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
}

async function getPublicaciones(): Promise<Publicacion[]> {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://estrato-backend.vercel.app';
    const res = await fetch(`${apiUrl}/blog/posts`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

function extracto(html: string, maxLength = 160): string {
  const text = html.replace(/<[^>]*>?/gm, '').replace(/\s+/g, ' ').trim();
  return text.length > maxLength ? text.slice(0, maxLength) + '…' : text;
}

export default async function PublicacionesPage() {
  const publicaciones = await getPublicaciones();

  return (
    <main className="min-h-screen bg-[#16171e]">
      {/* Navbar */}
      <nav className="relative z-30 border-b border-white/5 bg-[#15161d]/80 px-6 py-4 backdrop-blur-sm lg:px-12">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <Image
              src="/estratobcl.svg"
              alt="ESTRATO"
              width={140}
              height={60}
              className="h-8 w-auto"
              priority
            />
          </Link>

          <div className="hidden items-center gap-8 text-sm font-medium text-white/70 md:flex">
            <Link href="/#servicios" className="transition hover:text-white">
              Servicios
            </Link>
            <Link href="/radiografias" className="transition hover:text-white">
              Radiografías
            </Link>
            <Link href="/nosotros" className="transition hover:text-white">
              Nosotros
            </Link>
            <Link href="/libros" className="transition hover:text-white">
              Libros
            </Link>
            <Link href="/publicaciones" className="text-white transition">
              Publicaciones
            </Link>
            <Link href="/contacto" className="transition hover:text-white">
              Contacto
            </Link>
          </div>

          <Link
            href="/login"
            className="rounded-lg bg-[#d73216] px-5 py-2 text-xs font-bold text-white transition hover:bg-[#b82412] lg:px-7 lg:text-sm"
          >
            ACCEDER
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden px-6 py-16 text-center lg:px-12 lg:py-20">
        <div className="pointer-events-none absolute inset-0 opacity-20">
          <div className="absolute -left-1/4 -top-1/4 h-[60vw] w-[60vw] rounded-full bg-[#d73216]/10 blur-[120px]" />
          <div className="absolute -bottom-1/4 -right-1/4 h-[50vw] w-[50vw] rounded-full bg-[#d73216]/5 blur-[100px]" />
        </div>

        <div className="relative mx-auto max-w-4xl">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#d73216]">
            Blog ESTRATO
          </p>
          <h1 className="mt-3 text-3xl font-black text-white lg:text-5xl">
            PUBLICACIONES
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-white/60 lg:text-lg">
            Análisis, estrategia y comunicación política. Pensamiento aplicado a campañas que ganan.
          </p>
        </div>
      </section>

      {/* Grid de publicaciones */}
      <section className="relative z-10 px-6 pb-20 lg:px-12">
        <div className="mx-auto max-w-6xl">
          {publicaciones.length === 0 ? (
            <div className="py-20 text-center">
              <p className="text-lg text-white/50">Aún no hay publicaciones disponibles.</p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {publicaciones.map((pub) => (
                <Link
                  key={pub.id}
                  href={`/publicaciones/${pub.slug}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02] transition hover:border-[#d73216]/30 hover:bg-white/[0.04]"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0f1015]">
                    {pub.imagen_portada ? (
                      <Image
                        src={pub.imagen_portada}
                        alt={pub.titulo}
                        fill
                        className="object-cover transition duration-500 group-hover:scale-105"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <Image
                          src="/estratobcl.svg"
                          alt="ESTRATO"
                          width={80}
                          height={34}
                          className="h-6 w-auto opacity-20"
                        />
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#d73216]">
                      {pub.fecha_publicacion
                        ? format(new Date(pub.fecha_publicacion), "d 'de' MMMM, yyyy", { locale: es })
                        : format(new Date(pub.created_at), "d 'de' MMMM, yyyy", { locale: es })}
                    </p>
                    <h2 className="mt-2 text-lg font-bold text-white transition group-hover:text-[#d73216]">
                      {pub.titulo}
                    </h2>
                    {pub.subtitulo && (
                      <p className="mt-1 text-sm font-medium text-white/60">{pub.subtitulo}</p>
                    )}
                    <p className="mt-3 text-sm leading-relaxed text-white/50">
                      {extracto(pub.contenido, 140)}
                    </p>
                    <div className="mt-4 flex items-center gap-2 text-sm font-bold text-[#d73216]">
                      <span>Leer más</span>
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M5 12h14M12 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-[#1a1b24] px-6 py-8 lg:px-12">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row">
          <Image
            src="/estratobcl.svg"
            alt="ESTRATO"
            width={120}
            height={50}
            className="h-8 w-auto"
          />
          <p className="text-xs text-white/40">
            © 2026 ESTRATO. Todos los derechos reservados. estrato.lat
          </p>
        </div>
      </footer>
    </main>
  );
}
