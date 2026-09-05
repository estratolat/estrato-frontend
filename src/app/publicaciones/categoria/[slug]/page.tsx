import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import PublicacionesExplorer from '@/components/blog/PublicacionesExplorer';
import { getPublicaciones, getCategorias, getCategoriaBySlug, toCard } from '@/lib/blog-public';
import NavbarPublico from '@/components/navbar-publico';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const categoria = await getCategoriaBySlug(slug);

  if (!categoria) {
    return { title: 'Categoría no encontrada | ESTRATO' };
  }

  const titulo = `${categoria.nombre} — Publicaciones`;
  const descripcion = `Análisis de ESTRATO sobre ${categoria.nombre}: estrategia y comunicación política aplicados.`;

  return {
    title: titulo,
    description: descripcion,
    alternates: { canonical: `/publicaciones/categoria/${categoria.slug}` },
    openGraph: {
      title: titulo,
      description: descripcion,
      type: 'website',
    },
  };
}

export default async function CategoriaPage({ params }: Props) {
  const { slug } = await params;
  const [categoria, publicaciones, categorias] = await Promise.all([
    getCategoriaBySlug(slug),
    getPublicaciones(slug),
    getCategorias(),
  ]);

  if (!categoria) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#16171e]">
        <div className="text-center">
          <h1 className="text-2xl font-black text-white">Categoría no encontrada</h1>
          <Link
            href="/publicaciones"
            className="mt-4 inline-block text-sm font-bold text-[#d73216] transition hover:text-[#ff6a4d]"
          >
            ← Volver a publicaciones
          </Link>
        </div>
      </main>
    );
  }

  const cards = publicaciones.map(toCard);
  const categoriasVisibles = categorias.filter(
    (c) => c._count.publicaciones > 0 || c.slug === categoria.slug
  );

  return (
    <main className="min-h-screen bg-[#16171e]">
      {/* Navbar */}
      <NavbarPublico />

      {/* Hero de la categoría */}
      <section className="relative overflow-hidden px-6 py-14 text-center lg:px-12 lg:py-16">
        <div className="pointer-events-none absolute inset-0 opacity-20">
          <div className="absolute -left-1/4 -top-1/4 h-[60vw] w-[60vw] rounded-full bg-[#d73216]/10 blur-[120px]" />
          <div className="absolute -bottom-1/4 -right-1/4 h-[50vw] w-[50vw] rounded-full bg-[#d73216]/5 blur-[100px]" />
        </div>

        <div className="relative mx-auto max-w-4xl">
          <Link
            href="/publicaciones"
            className="text-xs font-bold uppercase tracking-[0.2em] text-[#d73216] transition hover:text-[#ff6a4d]"
          >
            ← Todas las publicaciones
          </Link>
          <h1 className="mt-3 text-3xl font-black uppercase text-white lg:text-5xl">
            {categoria.nombre}
          </h1>
        </div>
      </section>

      {/* Buscador + categorías + grid */}
      <section className="relative z-10 px-6 pb-20 lg:px-12">
        <div className="mx-auto max-w-6xl">
          <PublicacionesExplorer
            publicaciones={cards}
            categorias={categoriasVisibles}
            categoriaActiva={categoria.slug}
          />
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-[#1a1b24] px-6 py-8 lg:px-12">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row">
          <Image src="/estratobcl.svg" alt="ESTRATO" width={120} height={50} className="h-8 w-auto" />
          <p className="text-xs text-white/40">
            © 2026 ESTRATO. Todos los derechos reservados. estrato.lat
          </p>
        </div>
      </footer>
    </main>
  );
}