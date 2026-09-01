'use client';

import { useState, useEffect, FormEvent } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import type { LucideIcon } from 'lucide-react';
import {
  ArrowRight,
  Menu,
  X,
  MapPinned,
  Megaphone,
  Flag,
  ChevronRight,
  Download,
  FileText,
  ShieldCheck,
  Target,
  Radio,
  Users,
} from 'lucide-react';

interface Servicio {
  icon: LucideIcon;
  titulo: string;
  subtitulo: string;
  descripcion: string;
  imagen: string;
}

const SERVICIOS: Servicio[] = [
  {
    icon: Target,
    titulo: 'Inteligencia Electoral',
    subtitulo: 'Datos que deciden',
    descripcion:
      'Analizamos histórico electoral por sección, ficha seccional, proyección de votos y mapa territorial. Sabemos dónde están los votos, los riesgos y las oportunidades.',
    imagen: '/images/agencia/general-mapa.jpg',
  },
  {
    icon: Radio,
    titulo: 'Comunicación Política',
    subtitulo: 'Mensaje que convence',
    descripcion:
      'Construimos narrativa, posicionamiento, contención de daños y estrategia de medios. Guerra de mensajes con methodología probada en campañas.',
    imagen: '/images/agencia/comunicacion-war-room.jpg',
  },
  {
    icon: Users,
    titulo: 'Operación de Campo',
    subtitulo: 'Tierra que gana',
    descripcion:
      'Diseñamos estructura de brigadas, coordinación territorial, app de campo y seguimiento del día D. Operamos junto a tu equipo hasta el cierre.',
    imagen: '/images/agencia/estrategia-campo.jpg',
  },
];

interface Documento {
  id: string;
  estado: string;
  eleccion: string;
  cover: string;
  pdf: string;
  entidad: string;
}

const DOCUMENTOS: Documento[] = [
  {
    id: 'sinaloa',
    estado: 'Sinaloa',
    eleccion: 'Gubernatura 2027',
    cover: '/images/agencia/cover-sinaloa.png',
    pdf: '/docs/radiografias/ESTRATO_Sinaloa_Gubernatura_2027.pdf',
    entidad: 'Estatal',
  },
  {
    id: 'michoacan',
    estado: 'Michoacán',
    eleccion: 'Gubernatura 2027',
    cover: '/images/agencia/cover-michoacan.png',
    pdf: '/docs/radiografias/ESTRATO_Michoacan_Gubernatura_2027.pdf',
    entidad: 'Estatal',
  },
  {
    id: 'slp',
    estado: 'San Luis Potosí',
    eleccion: 'Gubernatura 2027',
    cover: '/images/agencia/cover-slp.png',
    pdf: '/docs/radiografias/ESTRATO_SLP_Gubernatura_2027.pdf',
    entidad: 'Estatal',
  },
  {
    id: 'morelia',
    estado: 'Morelia',
    eleccion: 'Presidencia Municipal 2027',
    cover: '/images/agencia/cover-morelia.png',
    pdf: '/docs/radiografias/ESTRATO_Morelia_Presidencia_Municipal_2027.pdf',
    entidad: 'Municipal',
  },
  {
    id: 'queretaro',
    estado: 'Querétaro',
    eleccion: 'Gubernatura 2027',
    cover: '/images/agencia/cover-queretaro.png',
    pdf: '/docs/radiografias/ESTRATO_Queretaro_Gubernatura_2027.pdf',
    entidad: 'Estatal',
  },
];

interface DiagnosticoForm {
  nombre: string;
  cargo: string;
  territorio: string;
  tipo_eleccion: string;
  telefono: string;
  email: string;
  notas: string;
}

export default function Home() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState<DiagnosticoForm>({
    nombre: '',
    cargo: '',
    territorio: '',
    tipo_eleccion: '',
    telefono: '',
    email: '',
    notas: '',
  });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const openModal = () => {
    setStatus('idle');
    setMessage('');
    setIsModalOpen(true);
  };

  const closeModal = () => setIsModalOpen(false);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
    };
    if (isModalOpen) window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isModalOpen]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    setMessage('');

    const mensaje = `
Solicitud: Diagnóstico territorial personalizado

Cargo / Rol: ${form.cargo}
Territorio de interés: ${form.territorio}
Tipo de elección: ${form.tipo_eleccion}
Teléfono / WhatsApp: ${form.telefono}

Notas adicionales:
${form.notas || 'Sin notas adicionales.'}
    `.trim();

    try {
      const res = await fetch('/api/contacto', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: form.nombre,
          email: form.email,
          telefono: form.telefono,
          asunto: 'Solicitud de diagnóstico territorial',
          mensaje,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setStatus('success');
        setMessage(
          `Hemos recibido tu solicitud de análisis para ${form.territorio}. Un estratega de ESTRATO se pondrá en contacto contigo vía WhatsApp en las próximas horas para afinar alcances y coordinar la entrega ejecutiva.`
        );
        setForm({
          nombre: '',
          cargo: '',
          territorio: '',
          tipo_eleccion: '',
          telefono: '',
          email: '',
          notas: '',
        });
      } else {
        setStatus('error');
        setMessage(data.error || 'No se pudo enviar la solicitud.');
      }
    } catch {
      setStatus('error');
      setMessage('Error de conexión. Intenta de nuevo.');
    }
  };

  return (
    <main className="min-h-screen bg-[#16171e]">
      {/* Navbar */}
      <header className="fixed left-0 right-0 top-0 z-50 border-b border-white/5 bg-[#16171e]/90 backdrop-blur-md">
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
            <Link href="#servicios" className="transition hover:text-white">
              Servicios
            </Link>
            <Link href="#documentos" className="transition hover:text-white">
              Radiografías
            </Link>
            <Link href="/nosotros" className="transition hover:text-white">
              Nosotros
            </Link>
            <Link href="/libros" className="transition hover:text-white">
              Libros
            </Link>
            <Link href="/publicaciones" className="transition hover:text-white">
              Publicaciones
            </Link>
            <Link href="/contacto" className="transition hover:text-white">
              Contacto
            </Link>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <Link
              href="/login"
              className="rounded-lg border border-white/20 px-5 py-2 text-sm font-bold text-white transition hover:bg-white/10"
            >
              Iniciar sesión
            </Link>
            <button
              onClick={openModal}
              className="rounded-lg bg-[#d73216] px-5 py-2 text-sm font-bold text-white transition hover:bg-[#b82412]"
            >
              Solicitar Diagnóstico
            </button>
          </div>

          <button className="text-white md:hidden" aria-label="Menú">
            <Menu size={24} />
          </button>
        </div>
      </header>

      {/* Hero */}
      <section
        id="producto"
        className="relative flex min-h-screen items-end overflow-hidden px-6 pb-16 pt-28 lg:px-12"
      >
        <HeroBackground />

        <div className="relative z-10 mx-auto grid w-full max-w-7xl items-end gap-10 lg:grid-cols-2 lg:gap-16">
          {/* Texto alineado a la izquierda */}
          <div className="flex flex-col items-start text-left">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/30 px-4 py-1.5 text-xs font-medium uppercase tracking-wider text-white/80 backdrop-blur-sm">
              <span className="h-2 w-2 rounded-full bg-[#d73216]" />
              Agencia de Comunicación Política + Inteligencia Electoral
            </div>

            <h1 className="max-w-2xl text-4xl font-black leading-[1.05] text-white drop-shadow-2xl sm:text-5xl md:text-6xl">
              Inteligencia electoral y comunicación política para campañas que ganan
            </h1>

            <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/70 drop-shadow">
              ESTRATO diseña la estrategia completa: diagnóstico territorial, narrativa que conecta
              y operación de campo que mueve votos.
            </p>
          </div>

          {/* Botones alineados a la derecha */}
          <div className="flex flex-col items-start gap-4 sm:flex-row lg:items-end lg:justify-end">
            <button
              onClick={openModal}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#d73216] px-8 py-4 text-sm font-bold text-white shadow-lg shadow-[#d73216]/30 transition hover:bg-[#b82412] hover:shadow-[#d73216]/50 lg:text-base"
            >
              Solicitar diagnóstico territorial
              <ArrowRight size={18} />
            </button>
            <Link
              href="/radiografias"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/10 px-8 py-4 text-sm font-bold text-white shadow-lg backdrop-blur-sm transition hover:bg-white/20 lg:text-base"
            >
              <Download size={18} />
              Descargar radiografías
            </Link>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2 animate-bounce text-white/40">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 5v14M5 12l7 7 7-7" />
          </svg>
        </div>
      </section>

      {/* Servicios */}
      <section id="servicios" className="relative overflow-hidden border-t border-white/10 px-6 py-24 lg:px-12">
        <div className="pointer-events-none absolute inset-0 opacity-30">
          <div
            className="absolute -left-1/4 -top-1/4 h-[60vw] w-[60vw] animate-pulse rounded-full bg-[#d73216]/10 blur-[120px]"
            style={{ animationDuration: '8s' }}
          />
        </div>

        <div className="relative mx-auto max-w-6xl">
          <div className="mb-16 text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#d73216]">
              Servicios de campaña
            </p>
            <h2 className="mt-3 text-3xl font-black text-white lg:text-5xl">
              Estrategia, comunicación y operación
            </h2>
            <p className="mx-auto mt-5 max-w-3xl text-base leading-relaxed text-white/60 lg:text-lg">
              No vendemos software. Vendemos victorias electorales construidas con método, datos y
              despliegue territorial.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {SERVICIOS.map((s) => (
              <ServicioCard key={s.titulo} servicio={s} />
            ))}
          </div>
        </div>
      </section>

      {/* Documentos de libre distribución */}
      <section id="documentos" className="border-t border-white/10 bg-[#0d0e13] px-6 py-24 lg:px-12">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#d73216]">
                Inteligencia de libre distribución
              </p>
              <h2 className="mt-3 text-3xl font-black text-white lg:text-5xl">
                Radiografías electorales
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/60 lg:text-lg">
                Descarga nuestros diagnósticos territoriales de libre distribución. Análisis de
                comportamiento histórico, mapa por sección y proyección para las próximas
                contiendas.
              </p>
            </div>
            <Link
              href="/radiografias"
              className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/10"
            >
              Ver todos los documentos
              <ChevronRight size={18} />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {DOCUMENTOS.map((doc) => (
              <DocumentoCard key={doc.id} documento={doc} />
            ))}
          </div>

          <div className="mt-10 flex items-start gap-4 rounded-xl border border-[#d73216]/20 bg-[#d73216]/5 p-5">
            <ShieldCheck className="shrink-0 text-[#d73216]" size={24} />
            <p className="text-sm leading-relaxed text-white/60">
              Estos documentos son de{' '}
              <strong className="text-white">libre distribución con atribución</strong>. Toda
              reproducción, cita o adaptación debe dar crédito expreso a ESTRATO como autor y fuente
              original. ©️ Agosto 2026 · estrato.lat
            </p>
          </div>
        </div>
      </section>

      {/* Puente de 3 fases */}
      <section className="relative overflow-hidden border-t border-white/10 bg-[#0d0e13] px-6 py-24 lg:px-12">
        <div className="mx-auto max-w-6xl">
          <div className="mb-16 text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#d73216]">
              Acompañamiento Integral
            </p>
            <h2 className="mt-3 text-3xl font-black text-white lg:text-5xl">
              Del diagnóstico a la victoria
            </h2>
            <p className="mx-auto mt-5 max-w-3xl text-base leading-relaxed text-white/60 lg:text-lg">
              El análisis territorial es solo el punto de partida. Desde ahí construimos la estrategia
              completa de campaña.
            </p>
          </div>

          <FasesAccordion />

          <div className="mt-16 text-center">
            <Link
              href="/contacto"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/30 bg-white/5 px-8 py-4 text-sm font-bold text-white transition hover:bg-white/10 lg:text-base"
            >
              ¿Ya tienes definido tu territorio? Agenda una sesión estratégica directa
            </Link>
          </div>
        </div>
      </section>

      {/* Diagnóstico bajo demanda */}
      <section id="diagnostico" className="relative overflow-hidden border-t border-white/10 px-6 py-24 lg:px-12">
        <div className="pointer-events-none absolute inset-0 opacity-30">
          <div
            className="absolute -right-1/4 -top-1/4 h-[50vw] w-[50vw] animate-pulse rounded-full bg-[#d73216]/10 blur-[120px]"
            style={{ animationDuration: '10s' }}
          />
        </div>

        <div className="relative mx-auto max-w-5xl">
          <div className="mb-12 text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#d73216]">
              Diagnóstico Estratégico Personalizado
            </p>
            <h2 className="mt-3 text-3xl font-black text-white lg:text-5xl">
              Radiografía territorial: la base de toda estrategia electoral
            </h2>
            <p className="mx-auto mt-5 max-w-3xl text-base leading-relaxed text-white/60 lg:text-lg">
              Antes de definir presupuesto, mensaje o estructura de campo, necesitas certeza. En
              ESTRATO analizamos el comportamiento histórico, rentabilidad por sección y dinámicas
              de poder de tu demarcación.
            </p>
          </div>

          <div className="mx-auto max-w-3xl rounded-2xl border border-white/10 bg-[#16171e] p-8 lg:p-10">
            <ul className="space-y-5">
              <BeneficioItem text="Metodología propia y cruce seccional casilla por casilla" />
              <BeneficioItem text="Entrega confidencial y presentación ejecutiva con nuestros estrategas" />
              <BeneficioItem text="La base para definir tu estrategia de tierra, aire y acompañamiento" />
            </ul>

            <div className="mt-10 flex flex-col items-center gap-4">
              <button
                onClick={openModal}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#d73216] px-8 py-4 text-sm font-bold text-white shadow-lg shadow-[#d73216]/25 transition hover:bg-[#b82412] lg:text-base"
              >
                Solicitar Análisis Territorial por Estado
                <ChevronRight size={18} />
              </button>
              <p className="text-sm text-white/40">
                Tratamos cada solicitud con estricta reserva profesional y confidencialidad.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA final */}
      <section
        id="contacto"
        className="relative z-10 bg-gradient-to-r from-[#d73216] to-[#b82412] px-6 py-20 text-center lg:px-12"
      >
        <div className="mx-auto max-w-3xl">
          <h2 className="text-3xl font-black text-white lg:text-5xl">
            ¿Listo para dejar de improvisar?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-white/80 lg:text-lg">
            Solicita tu diagnóstico estratégico y comienza a construir una campaña con datos, mensaje
            y operación alineados.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <button
              onClick={openModal}
              className="inline-flex items-center justify-center rounded-lg bg-white px-8 py-3.5 text-sm font-bold text-[#d73216] transition hover:bg-white/90 lg:px-10 lg:py-4 lg:text-base"
            >
              Solicitar diagnóstico ahora
            </button>
            <Link
              href="/nosotros"
              className="inline-flex items-center justify-center rounded-lg border-2 border-white px-8 py-3.5 text-sm font-bold text-white transition hover:bg-white/10 lg:px-10 lg:py-4 lg:text-base"
            >
              Conocer al equipo
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-[#1a1b24] px-6 py-12 lg:px-12">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-8 md:flex-row">
          <Image src="/estratobcl.svg" alt="ESTRATO" width={120} height={50} className="h-8 w-auto" />
          <nav className="flex flex-wrap items-center justify-center gap-6 text-sm text-white/50">
            <Link href="/radiografias" className="transition hover:text-white">
              Radiografías
            </Link>
            <Link href="/nosotros" className="transition hover:text-white">
              Nosotros
            </Link>
            <Link href="/contacto" className="transition hover:text-white">
              Contacto
            </Link>
            <Link href="/libros" className="transition hover:text-white">
              Libros
            </Link>
            <Link href="/publicaciones" className="transition hover:text-white">
              Publicaciones
            </Link>
            <Link href="/aviso-de-privacidad" className="transition hover:text-white">
              Aviso de Privacidad
            </Link>
            <Link href="/login" className="transition hover:text-white">
              Iniciar sesión
            </Link>
          </nav>
        </div>
        <p className="mt-8 text-center text-xs text-white/30">
          © 2026 ESTRATO. Todos los derechos reservados. estrato.lat
        </p>
      </footer>

      {/* Modal de solicitud de diagnóstico */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-white/10 bg-[#0d0e13] p-6 shadow-2xl lg:p-8">
            <button
              onClick={closeModal}
              className="absolute right-4 top-4 rounded-lg p-2 text-white/50 transition hover:bg-white/10 hover:text-white"
              aria-label="Cerrar"
            >
              <X size={20} />
            </button>

            <div className="mb-6">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#d73216]">
                Solicitud de diagnóstico
              </p>
              <h3 className="mt-2 text-2xl font-black text-white">Análisis territorial personalizado</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/50">
                Completa los datos y un estratega de ESTRATO se contactará contigo vía WhatsApp.
              </p>
            </div>

            {status === 'success' ? (
              <div className="rounded-xl bg-green-500/10 p-5 text-green-400">
                <p className="text-sm leading-relaxed">{message}</p>
                <button
                  onClick={closeModal}
                  className="mt-4 rounded-lg bg-white/10 px-5 py-2 text-sm font-bold text-white transition hover:bg-white/20"
                >
                  Cerrar
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="nombre"
                    className="block text-xs font-bold uppercase tracking-[0.15em] text-white/50"
                  >
                    Nombre completo
                  </label>
                  <input
                    id="nombre"
                    name="nombre"
                    type="text"
                    required
                    value={form.nombre}
                    onChange={handleChange}
                    placeholder="Tu nombre completo"
                    className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#16171e] px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-[#d73216] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="cargo"
                    className="block text-xs font-bold uppercase tracking-[0.15em] text-white/50"
                  >
                    Cargo / Rol
                  </label>
                  <select
                    id="cargo"
                    name="cargo"
                    required
                    value={form.cargo}
                    onChange={handleChange}
                    className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#16171e] px-4 py-3 text-sm text-white focus:border-[#d73216] focus:outline-none"
                  >
                    <option value="" disabled>
                      Selecciona tu rol
                    </option>
                    <option value="Candidato">Candidato</option>
                    <option value="Coordinador General">Coordinador General</option>
                    <option value="Asesor">Asesor</option>
                    <option value="Dirigencia de partido">Dirigencia de partido</option>
                    <option value="Otro">Otro</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="territorio"
                    className="block text-xs font-bold uppercase tracking-[0.15em] text-white/50"
                  >
                    Territorio de interés
                  </label>
                  <input
                    id="territorio"
                    name="territorio"
                    type="text"
                    required
                    value={form.territorio}
                    onChange={handleChange}
                    placeholder="Estado, municipio o distrito"
                    className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#16171e] px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-[#d73216] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="tipo_eleccion"
                    className="block text-xs font-bold uppercase tracking-[0.15em] text-white/50"
                  >
                    Tipo de elección
                  </label>
                  <select
                    id="tipo_eleccion"
                    name="tipo_eleccion"
                    required
                    value={form.tipo_eleccion}
                    onChange={handleChange}
                    className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#16171e] px-4 py-3 text-sm text-white focus:border-[#d73216] focus:outline-none"
                  >
                    <option value="" disabled>
                      Selecciona el tipo
                    </option>
                    <option value="Alcaldía">Alcaldía</option>
                    <option value="Diputación Local">Diputación Local</option>
                    <option value="Diputación Federal">Diputación Federal</option>
                    <option value="Gubernatura">Gubernatura</option>
                    <option value="Senaduría">Senaduría</option>
                  </select>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="telefono"
                      className="block text-xs font-bold uppercase tracking-[0.15em] text-white/50"
                    >
                      Teléfono / WhatsApp
                    </label>
                    <input
                      id="telefono"
                      name="telefono"
                      type="tel"
                      required
                      value={form.telefono}
                      onChange={handleChange}
                      placeholder="+52 123 456 7890"
                      className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#16171e] px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-[#d73216] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="email"
                      className="block text-xs font-bold uppercase tracking-[0.15em] text-white/50"
                    >
                      Correo electrónico
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      value={form.email}
                      onChange={handleChange}
                      placeholder="correo@ejemplo.com"
                      className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#16171e] px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-[#d73216] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="notas"
                    className="block text-xs font-bold uppercase tracking-[0.15em] text-white/50"
                  >
                    Notas adicionales (opcional)
                  </label>
                  <textarea
                    id="notas"
                    name="notas"
                    rows={3}
                    value={form.notas}
                    onChange={handleChange}
                    placeholder="¿Algo más que debamos saber de tu campaña?"
                    className="mt-1.5 w-full resize-none rounded-xl border border-white/10 bg-[#16171e] px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-[#d73216] focus:outline-none"
                  />
                </div>

                {status !== 'idle' && (
                  <div
                    className={`rounded-xl px-4 py-3 text-sm font-medium ${
                      status === 'error'
                        ? 'bg-[#d73216]/10 text-[#ff6b52]'
                        : 'bg-white/5 text-white/60'
                    }`}
                  >
                    {status === 'loading' ? 'Enviando solicitud...' : message}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={status === 'loading'}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#d73216] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#b82412] disabled:opacity-60"
                >
                  {status === 'loading' ? 'Enviando...' : 'Enviar solicitud'}
                  <ArrowRight size={18} />
                </button>

                <p className="text-center text-xs text-white/40">
                  Tratamos cada solicitud con estricta reserva profesional y confidencialidad.
                </p>
              </form>
            )}
          </div>
        </div>
      )}
    </main>
  );
}

const HERO_IMAGES = [
  '/images/agencia/hero-asedio-redes.jpg',
  '/images/agencia/hero-batalla-general.jpg',
  '/images/agencia/hero-estrategia-campo.jpg',
  '/images/agencia/hero-victoria.jpg',
  '/images/agencia/hero-plaza-romana.jpg',
];

function HeroBackground() {
  const [bottomIndex, setBottomIndex] = useState(0);
  const [topIndex, setTopIndex] = useState(0);
  const [topOpacity, setTopOpacity] = useState(1);

  useEffect(() => {
    const initial = Math.floor(Math.random() * HERO_IMAGES.length);
    setBottomIndex(initial);
    setTopIndex(initial);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      const next = Math.floor(Math.random() * HERO_IMAGES.length);
      setTopIndex(next);
      setTopOpacity(0);
      requestAnimationFrame(() => {
        setTimeout(() => setTopOpacity(1), 50);
      });
      setTimeout(() => {
        setBottomIndex(next);
      }, 1050);
    }, 6000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden">
      <Image
        src={HERO_IMAGES[bottomIndex]}
        alt="Estrategia política"
        fill
        className="object-cover object-center"
        priority
        sizes="100vw"
      />
      <Image
        src={HERO_IMAGES[topIndex]}
        alt="Estrategia política"
        fill
        className="object-cover object-center transition-opacity duration-1000"
        style={{ opacity: topOpacity }}
        priority
        sizes="100vw"
      />
      <div className="absolute inset-0 bg-[#16171e]/70" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,_transparent_0%,_#16171e_90%)]" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#16171e] via-transparent to-[#16171e]/70" />
    </div>
  );
}

function BeneficioItem({ text }: { text: string }) {
  return (
    <li className="flex items-start gap-4 text-white/80">
      <span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#d73216]/15 text-[#d73216]">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      </span>
      <span className="text-base leading-relaxed lg:text-lg">{text}</span>
    </li>
  );
}

const FASES = [
  {
    step: '01',
    icon: MapPinned,
    title: 'Diagnóstico Territorial',
    subtitle: 'Dónde están los votos',
    description:
      'Analizamos el histórico electoral casilla por casilla, rentabilidad por sección, ficha seccional y mapa territorial. Sabemos dónde están tus votos, riesgos y oportunidades.',
  },
  {
    step: '02',
    icon: Megaphone,
    title: 'Narrativa y Mensaje',
    subtitle: 'Qué le dices al votante',
    description:
      'Construimos posicionamiento, contención de daños y guerra de mensajes. Diseñamos la narrativa que conecta con el votante y resiste el embate de la competencia.',
  },
  {
    step: '03',
    icon: Flag,
    title: 'Operación de Campo',
    subtitle: 'Cómo mueves votos',
    description:
      'Estructura de brigadas, app de campo, coordinación territorial y seguimiento del día D. Operamos junto a tu equipo hasta el cierre de casilla.',
  },
];

function FasesAccordion() {
  const [active, setActive] = useState(0);

  return (
    <div className="flex flex-col gap-4 lg:h-[420px] lg:flex-row">
      {FASES.map((fase, i) => {
        const Icon = fase.icon;
        const isActive = active === i;
        return (
          <button
            key={fase.step}
            onClick={() => setActive(i)}
            onMouseEnter={() => setActive(i)}
            className={`group relative flex overflow-hidden rounded-2xl border border-white/10 bg-[#16171e] p-6 text-left transition-all duration-500 ease-out lg:flex-col lg:justify-between ${
              isActive ? 'lg:flex-[3]' : 'lg:flex-[1] hover:bg-white/[0.03]'
            }`}
          >
            {/* Número grande de fondo */}
            <div
              className={`absolute right-4 top-4 text-6xl font-black leading-none transition-colors duration-500 ${
                isActive ? 'text-[#d73216]/20' : 'text-white/5'
              }`}
            >
              {fase.step}
            </div>

            <div className="relative z-10 flex flex-1 items-center gap-4 lg:flex-col lg:items-start">
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition-colors duration-500 ${
                  isActive ? 'bg-[#d73216] text-white' : 'bg-[#d73216]/15 text-[#d73216]'
                }`}
              >
                <Icon size={24} />
              </div>

              <div className="flex flex-col">
                <span className="text-xs font-bold uppercase tracking-wider text-[#d73216]">
                  {fase.subtitle}
                </span>
                <h3 className="mt-1 text-lg font-bold text-white lg:text-xl">{fase.title}</h3>
              </div>
            </div>

            <div
              className={`relative z-10 mt-4 overflow-hidden transition-all duration-500 lg:mt-0 ${
                isActive ? 'max-h-40 opacity-100 lg:max-h-60' : 'max-h-0 opacity-0 lg:max-h-0'
              }`}
            >
              <p className="max-w-md text-sm leading-relaxed text-white/60 lg:text-base">
                {fase.description}
              </p>
            </div>

            {/* Indicador activo */}
            <div
              className={`absolute bottom-0 left-0 h-1 bg-[#d73216] transition-all duration-500 ${
                isActive ? 'w-full' : 'w-0'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}

function ServicioCard({ servicio }: { servicio: Servicio }) {
  const Icon = servicio.icon;
  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0d0e13] transition hover:border-[#d73216]/40">
      <div className="relative h-52 w-full overflow-hidden">
        <Image
          src={servicio.imagen}
          alt={servicio.titulo}
          fill
          className="object-cover transition duration-700 group-hover:scale-105"
          sizes="(max-width: 1024px) 100vw, 33vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0d0e13] via-transparent to-transparent" />
        <div className="absolute bottom-4 left-4 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#d73216]">
          <Icon size={16} />
          {servicio.subtitulo}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-xl font-bold text-white">{servicio.titulo}</h3>
        <p className="mt-3 flex-1 text-sm leading-relaxed text-white/55">{servicio.descripcion}</p>
      </div>
    </div>
  );
}

function DocumentoCard({ documento }: { documento: Documento }) {
  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#16171e] transition hover:border-[#d73216]/40">
      <div className="relative aspect-[9/16] w-full overflow-hidden bg-[#1a1b24]">
        <Image
          src={documento.cover}
          alt={`Radiografía electoral ${documento.estado}`}
          fill
          className="object-cover object-top transition duration-500 group-hover:scale-105"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
        />
        <div className="absolute left-3 top-3 rounded-full border border-white/10 bg-black/60 px-3 py-1 text-xs font-bold text-white backdrop-blur-sm">
          {documento.entidad}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2 flex items-center gap-2 text-xs text-[#d73216]">
          <FileText size={14} />
          <span className="font-bold uppercase tracking-wider">{documento.eleccion}</span>
        </div>
        <h3 className="text-lg font-bold text-white">{documento.estado}</h3>
        <a
          href={documento.pdf}
          download
          className="mt-4 inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#d73216] hover:border-[#d73216]"
        >
          <Download size={16} />
          Descargar PDF
        </a>
      </div>
    </div>
  );
}
