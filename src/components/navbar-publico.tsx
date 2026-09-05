'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import ModalDiagnostico from './modal-diagnostico';

const LINKS = [
  { href: '/#servicios', label: 'Servicios', activoEn: '/' },
  { href: '/radiografias', label: 'Radiografías', activoEn: '/radiografias' },
  { href: '/nosotros', label: 'Nosotros', activoEn: '/nosotros' },
  { href: '/libros', label: 'Libros', activoEn: '/libros' },
  { href: '/publicaciones', label: 'Publicaciones', activoEn: '/publicaciones' },
  { href: '/contacto', label: 'Contacto', activoEn: '/contacto' },
];

/**
 * Navbar público unificado: mismo menú (escritorio + móvil) en todas las
 * páginas de estrato.lat. Incluye el CTA "Solicitar Diagnóstico" con su
 * propio modal.
 */
export default function NavbarPublico() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const pathname = usePathname();

  const abrirModal = () => {
    setMenuOpen(false);
    setModalOpen(true);
  };

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-white/5 bg-[#16171e]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-12">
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

          <nav className="hidden items-center gap-8 text-sm font-medium text-white/70 md:flex">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`transition hover:text-white ${
                  pathname === l.activoEn ? 'text-white' : ''
                }`}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <Link
              href="/login"
              className="rounded-lg border border-white/20 px-5 py-2 text-sm font-bold text-white transition hover:bg-white/10"
            >
              Iniciar sesión
            </Link>
            <button
              onClick={abrirModal}
              className="rounded-lg bg-[#d73216] px-5 py-2 text-sm font-bold text-white transition hover:bg-[#b82412]"
            >
              Solicitar Diagnóstico
            </button>
          </div>

          <button
            className="text-white md:hidden"
            aria-label="Menú"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Menú móvil */}
        {menuOpen && (
          <nav className="border-t border-white/10 px-6 pb-6 pt-4 md:hidden">
            <div className="flex flex-col gap-1">
              {LINKS.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-3 text-base font-medium text-white/70 transition hover:bg-white/5 hover:text-white"
                >
                  {l.label}
                </Link>
              ))}
            </div>
            <div className="mt-4 flex flex-col gap-3">
              <Link
                href="/login"
                onClick={() => setMenuOpen(false)}
                className="rounded-lg border border-white/20 px-5 py-3 text-center text-sm font-bold text-white transition hover:bg-white/10"
              >
                Iniciar sesión
              </Link>
              <button
                onClick={abrirModal}
                className="rounded-lg bg-[#d73216] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#b82412]"
              >
                Solicitar Diagnóstico
              </button>
            </div>
          </nav>
        )}
      </header>

      <ModalDiagnostico open={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}