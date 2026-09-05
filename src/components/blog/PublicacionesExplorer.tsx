'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export interface PublicacionCard {
  id: string;
  slug: string;
  titulo: string;
  subtitulo: string | null;
  extracto: string;
  textoBusqueda: string;
  imagen_portada: string | null;
  fecha: string;
  categoria: { nombre: string; slug: string } | null;
  autor: string | null;
}

interface CategoriaChip {
  nombre: string;
  slug: string;
}

interface PublicacionesExplorerProps {
  publicaciones: PublicacionCard[];
  categorias: CategoriaChip[];
  categoriaActiva?: string;
}

export default function PublicacionesExplorer({
  publicaciones,
  categorias,
  categoriaActiva,
}: PublicacionesExplorerProps) {
  const [busqueda, setBusqueda] = useState('');

  const resultados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return publicaciones;
    return publicaciones.filter((pub) =>
      `${pub.titulo} ${pub.subtitulo || ''} ${pub.textoBusqueda} ${pub.categoria?.nombre || ''}`
        .toLowerCase()
        .includes(q)
    );
  }, [busqueda, publicaciones]);

  return (
    <div>
      {/* Buscador */}
      <div className="mx-auto mb-8 max-w-xl">
        <div className="relative">
          <svg
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/30"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar publicaciones, temas, palabras clave…"
            className="w-full rounded-full border border-white/10 bg-white/5 py-3 pl-11 pr-4 text-sm text-white placeholder:text-white/30 focus:border-[#d73216] focus:outline-none"
          />
          {busqueda && (
            <button
              type="button"
              onClick={() => setBusqueda('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 transition hover:text-white"
              aria-label="Limpiar búsqueda"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Chips de categorías (URLs filtrables) */}
      <div className="mb-10 flex flex-wrap items-center justify-center gap-2">
        <Link
          href="/publicaciones"
          className={`rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition ${
            !categoriaActiva
              ? 'bg-[#d73216] text-white'
              : 'border border-white/10 bg-white/5 text-white/60 hover:border-[#d73216]/40 hover:text-white'
          }`}
        >
          Todos
        </Link>
        {categorias.map((cat) => (
          <Link
            key={cat.slug}
            href={`/publicaciones/categoria/${cat.slug}`}
            className={`rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition ${
              categoriaActiva === cat.slug
                ? 'bg-[#d73216] text-white'
                : 'border border-white/10 bg-white/5 text-white/60 hover:border-[#d73216]/40 hover:text-white'
            }`}
          >
            {cat.nombre}
          </Link>
        ))}
      </div>

      {/* Resultados */}
      {resultados.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-lg text-white/50">
            {busqueda
              ? `No encontramos publicaciones con “${busqueda}”.`
              : 'Aún no hay publicaciones en esta categoría.'}
          </p>
          {busqueda && (
            <button
              type="button"
              onClick={() => setBusqueda('')}
              className="mt-3 text-sm font-bold text-[#d73216] transition hover:text-[#ff6a4d]"
            >
              Limpiar búsqueda
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {resultados.map((pub) => (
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
                <div className="flex items-center gap-2">
                  <p className="text-xs font-semibold uppercase tracking-[.15em] text-[#d73216]">
                    {format(new Date(pub.fecha), "d 'de' MMMM, yyyy", { locale: es })}
                  </p>
                  {pub.categoria && (
                    <>
                      <span className="text-white/20">·</span>
                      <span className="rounded-full border border-white/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white/60">
                        {pub.categoria.nombre}
                      </span>
                    </>
                  )}
                </div>
                <h2 className="mt-2 text-lg font-bold text-white transition group-hover:text-[#d73216]">
                  {pub.titulo}
                </h2>
                {pub.subtitulo && (
                  <p className="mt-1 text-sm font-medium text-white/60">{pub.subtitulo}</p>
                )}
                <p className="mt-3 text-sm leading-relaxed text-white/50">{pub.extracto}</p>
                <div className="mt-auto flex items-center justify-between pt-4">
                  <span className="text-xs font-medium text-white/40">
                    Por {pub.autor || 'Estrato'}
                  </span>
                  <span className="flex items-center gap-2 text-sm font-bold text-[#d73216]">
                    Leer más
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
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}