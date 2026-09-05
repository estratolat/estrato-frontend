import type { Metadata } from 'next';
import Image from 'next/image';
import PublicacionesExplorer from '@/components/blog/PublicacionesExplorer';
import { getPublicaciones, getCategorias, toCard } from '@/lib/blog-public';
import NavbarPublico from '@/components/navbar-publico';

export const metadata: Metadata = {
  title: 'Publicaciones | ESTRATO',
  description:
    'Análisis, estrategia y comunicación política. Pensamiento aplicado a campañas que ganan.',
};

export default async function PublicacionesPage() {
  const [publicaciones, categorias] = await Promise.all([
    getPublicaciones(),
    getCategorias(),
  ]);

  const cards = publicaciones.map(toCard);
  const categoriasVisibles = categorias.filter((c) => c._count.publicaciones > 0);

  return (
    <main className="min-h-screen bg-[#16171e]">
      {/* Navbar */}
      <NavbarPublico />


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

      {/* Buscador + categorías + grid */}
      <section className="relative z-10 px-6 pb-20 lg:px-12">
        <div className="mx-auto max-w-6xl">
          <PublicacionesExplorer publicaciones={cards} categorias={categoriasVisibles} />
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