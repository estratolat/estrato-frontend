import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Download, FileText, ShieldCheck } from 'lucide-react';
import NavbarPublico from '@/components/navbar-publico';

interface Documento {
  id: string;
  estado: string;
  eleccion: string;
  titulo: string;
  descripcion: string;
  cover: string;
  pdf: string;
  ano: string;
  entidad: string;
}

const DOCUMENTOS: Documento[] = [
  {
    id: 'sinaloa',
    estado: 'Sinaloa',
    eleccion: 'Gubernatura 2027',
    titulo: 'Radiografía electoral: Sinaloa 2027',
    descripcion:
      'Análisis del comportamiento histórico de los cómputos INE 2018, 2021 y 2024 para la contienda por la gubernatura.',
    cover: '/images/agencia/cover-sinaloa.png',
    pdf: '/docs/radiografias/ESTRATO_Sinaloa_Gubernatura_2027.pdf',
    ano: '2026',
    entidad: 'Estatal',
  },
  {
    id: 'michoacan',
    estado: 'Michoacán',
    eleccion: 'Gubernatura 2027',
    titulo: 'Radiografía electoral: Michoacán 2027',
    descripcion:
      'Cruce seccional de resultados históricos del IEM e INE para proyectar la contienda por la gubernatura.',
    cover: '/images/agencia/cover-michoacan.png',
    pdf: '/docs/radiografias/ESTRATO_Michoacan_Gubernatura_2027.pdf',
    ano: '2026',
    entidad: 'Estatal',
  },
  {
    id: 'slp',
    estado: 'San Luis Potosí',
    eleccion: 'Gubernatura 2027',
    titulo: 'Radiografía electoral: San Luis Potosí 2027',
    descripcion:
      'Diagnóstico territorial de los cómputos INE 2018, 2021 y 2024 para la elección de gobernador.',
    cover: '/images/agencia/cover-slp.png',
    pdf: '/docs/radiografias/ESTRATO_SLP_Gubernatura_2027.pdf',
    ano: '2026',
    entidad: 'Estatal',
  },
  {
    id: 'morelia',
    estado: 'Morelia',
    eleccion: 'Presidencia Municipal 2027',
    titulo: 'Radiografía electoral: Morelia 2027',
    descripcion:
      'Análisis municipal de la capital michoacana con histórico electoral, mapa territorial y proyección.',
    cover: '/images/agencia/cover-morelia.png',
    pdf: '/docs/radiografias/ESTRATO_Morelia_Presidencia_Municipal_2027.pdf',
    ano: '2026',
    entidad: 'Municipal',
  },
  {
    id: 'queretaro',
    estado: 'Querétaro',
    eleccion: 'Gubernatura 2027',
    titulo: 'Radiografía electoral: Querétaro 2027',
    descripcion:
      'Análisis territorial de los cómputos INE 2018, 2021 y 2024 para proyectar la contienda por la gubernatura.',
    cover: '/images/agencia/cover-queretaro.png',
    pdf: '/docs/radiografias/ESTRATO_Queretaro_Gubernatura_2027.pdf',
    ano: '2026',
    entidad: 'Estatal',
  },
  {
    id: 'aguascalientes',
    estado: 'Aguascalientes',
    eleccion: 'Gubernatura 2027',
    titulo: 'Radiografía electoral: Aguascalientes 2027',
    descripcion:
      'Análisis del comportamiento histórico de los cómputos INE 2018, 2021 y 2024 para la contienda por la gubernatura.',
    cover: '/images/agencia/cover-aguascalientes.png',
    pdf: '/docs/radiografias/ESTRATO_Aguascalientes_Gubernatura_2027.pdf',
    ano: '2026',
    entidad: 'Estatal',
  },
  {
    id: 'sonora',
    estado: 'Sonora',
    eleccion: 'Gubernatura 2027',
    titulo: 'Radiografía electoral: Sonora 2027',
    descripcion:
      'Diagnóstico territorial de los cómputos INE 2018, 2021 y 2024 para proyectar la contienda por la gubernatura.',
    cover: '/images/agencia/cover-sonora.png',
    pdf: '/docs/radiografias/ESTRATO_Sonora_Gubernatura_2027.pdf',
    ano: '2026',
    entidad: 'Estatal',
  },
  {
    id: 'baja-california',
    estado: 'Baja California',
    eleccion: 'Gubernatura 2027',
    titulo: 'Radiografía electoral: Baja California 2027',
    descripcion:
      'Diagnóstico territorial de los cómputos INE 2018, 2021 y 2024 para proyectar la contienda por la gubernatura.',
    cover: '/images/agencia/cover-baja-california.png',
    pdf: '/docs/radiografias/ESTRATO_Baja_California_Gubernatura_2027.pdf',
    ano: '2026',
    entidad: 'Estatal',
  },
  {
    id: 'guerrero',
    estado: 'Guerrero',
    eleccion: 'Gubernatura 2027',
    titulo: 'Radiografía electoral: Guerrero 2027',
    descripcion:
      'Diagnóstico territorial de los cómputos INE 2018, 2021 y 2024 para proyectar la contienda por la gubernatura.',
    cover: '/images/agencia/cover-guerrero.png',
    pdf: '/docs/radiografias/ESTRATO_Guerrero_Gubernatura_2027.pdf',
    ano: '2026',
    entidad: 'Estatal',
  },
  {
    id: 'nuevo-leon',
    estado: 'Nuevo León',
    eleccion: 'Gubernatura 2027',
    titulo: 'Radiografía electoral: Nuevo León 2027',
    descripcion:
      'Diagnóstico territorial de los cómputos INE 2018, 2021 y 2024 para proyectar la contienda por la gubernatura.',
    cover: '/images/agencia/cover-nuevo-leon.png',
    pdf: '/docs/radiografias/ESTRATO_Nuevo_Leon_Gubernatura_2027.pdf',
    ano: '2026',
    entidad: 'Estatal',
  },
  {
    id: 'chihuahua',
    estado: 'Chihuahua',
    eleccion: 'Gubernatura 2027',
    titulo: 'Radiografía electoral: Chihuahua 2027',
    descripcion:
      'Diagnóstico territorial de los cómputos INE 2018, 2021 y 2024 para proyectar la contienda por la gubernatura.',
    cover: '/images/agencia/cover-chihuahua.png',
    pdf: '/docs/radiografias/ESTRATO_Chihuahua_Gubernatura_2027.pdf',
    ano: '2026',
    entidad: 'Estatal',
  },
  {
    id: 'baja-california-sur',
    estado: 'Baja California Sur',
    eleccion: 'Gubernatura 2027',
    titulo: 'Radiografía electoral: Baja California Sur 2027',
    descripcion:
      'Diagnóstico territorial de los cómputos INE 2018, 2021 y 2024 para proyectar la contienda por la gubernatura.',
    cover: '/images/agencia/cover-baja-california-sur.png',
    pdf: '/docs/radiografias/ESTRATO_Baja_California_Sur_Gubernatura_2027.pdf',
    ano: '2026',
    entidad: 'Estatal',
  },
  {
    id: 'campeche',
    estado: 'Campeche',
    eleccion: 'Gubernatura 2027',
    titulo: 'Radiografía electoral: Campeche 2027',
    descripcion:
      'Diagnóstico territorial de los cómputos INE 2018, 2021 y 2024 para proyectar la contienda por la gubernatura.',
    cover: '/images/agencia/cover-campeche.png',
    pdf: '/docs/radiografias/ESTRATO_Campeche_Gubernatura_2027.pdf',
    ano: '2026',
    entidad: 'Estatal',
  },
  {
    id: 'colima',
    estado: 'Colima',
    eleccion: 'Gubernatura 2027',
    titulo: 'Radiografía electoral: Colima 2027',
    descripcion:
      'Diagnóstico territorial de los cómputos INE 2018, 2021 y 2024 para proyectar la contienda por la gubernatura.',
    cover: '/images/agencia/cover-colima.png',
    pdf: '/docs/radiografias/ESTRATO_Colima_Gubernatura_2027.pdf',
    ano: '2026',
    entidad: 'Estatal',
  },
  {
    id: 'toluca',
    estado: 'Toluca',
    eleccion: 'Presidencia Municipal 2027',
    titulo: 'Radiografía electoral: Toluca 2027',
    descripcion:
      'Atlas electoral municipal de Toluca con diagnóstico territorial, histórico de votos y proyección para la presidencia municipal.',
    cover: '/images/agencia/cover-toluca.png',
    pdf: '/docs/radiografias/ESTRATO_Toluca_Presidencia_Municipal_2027.pdf',
    ano: '2026',
    entidad: 'Municipal',
  },
  {
    id: 'estado-de-mexico',
    estado: 'Estado de México',
    eleccion: 'Gubernatura 2027',
    titulo: 'Radiografía electoral: Estado de México 2027',
    descripcion:
      'Atlas electoral del Estado de México con diagnóstico territorial, histórico de votos y proyección para la contienda por la gubernatura.',
    cover: '/images/agencia/cover-estado-de-mexico.png',
    pdf: '/docs/radiografias/ESTRATO_Estado_de_Mexico_Gubernatura_2027.pdf',
    ano: '2026',
    entidad: 'Estatal',
  },
];

export default function RadiografiasPage() {
  return (
    <main className="min-h-screen bg-[#16171e]">
      {/* Navbar */}
      <NavbarPublico />


      {/* Hero interno */}
      <section className="relative overflow-hidden px-6 py-16 lg:px-12 lg:py-24">
        <div className="absolute inset-0">
          <Image
            src="/images/agencia/general-mapa.jpg"
            alt="Estrategia electoral"
            fill
            className="object-cover object-center"
            priority
          />
          <div className="absolute inset-0 bg-[#16171e]/75" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#16171e] via-transparent to-[#16171e]/60" />
        </div>

        <div className="relative mx-auto max-w-4xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#d73216]">
            Inteligencia Electoral de Libre Distribución
          </p>
          <h1 className="mt-3 text-3xl font-black text-white lg:text-5xl">
            RADIOGRAFÍAS ELECTORALES
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-white/60 lg:text-lg">
            Diagnósticos territoriales elaborados por ESTRATO para entender dónde están los votos,
            los riesgos y las oportunidades. Documentos de libre distribución con atribución.
          </p>
        </div>
      </section>

      {/* Documentos */}
      <section className="relative z-10 px-6 pb-12 lg:px-12">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 lg:grid-cols-4">
          {DOCUMENTOS.map((doc) => (
            <DocumentoCard key={doc.id} documento={doc} />
          ))}
        </div>
      </section>

      {/* Aviso legal */}
      <section className="border-t border-white/10 px-6 py-16 lg:px-12">
        <div className="mx-auto max-w-4xl rounded-2xl border border-[#d73216]/20 bg-[#0d0e13] p-8 lg:p-10">
          <div className="mb-6 flex items-center gap-3">
            <ShieldCheck className="text-[#d73216]" size={28} />
            <h2 className="text-xl font-bold text-white">Reglas de uso libre con atribución</h2>
          </div>
          <p className="text-base leading-relaxed text-white/60">
            Los documentos de esta sección son de{' '}
            <strong className="text-white">libre distribución</strong>. Puedes reproducir, citar o
            adaptar su información siempre que otorgues crédito expreso a ESTRATO como autor y
            fuente original.
          </p>
          <blockquote className="mt-6 border-l-4 border-[#d73216] bg-white/[0.02] p-5 italic text-white/70">
            “Documento de libre distribución. Toda reproducción, cita o adaptación debe dar crédito
            expreso a Estrato como autor y fuente original, conforme a sus condiciones de uso. ©️
            Agosto 2026 · estrato.lat”
          </blockquote>
          <p className="mt-6 text-sm text-white/40">
            Para usos comerciales, reventa o atribución a terceros, se requiere autorización previa
            y expresa de ESTRATO.
          </p>
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 bg-gradient-to-r from-[#d73216] to-[#b82412] px-6 py-16 text-center lg:px-12">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-2xl font-black text-white lg:text-4xl">
            ¿Necesitas una radiografía de tu territorio?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-white/80 lg:text-lg">
            Elaboramos diagnósticos bajo demanda para cualquier estado, municipio o distrito de
            México.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/#diagnostico"
              className="inline-flex items-center justify-center rounded-lg bg-white px-7 py-3 text-sm font-bold text-[#d73216] transition hover:bg-white/90 lg:px-9 lg:text-base"
            >
              Solicitar diagnóstico
            </Link>
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 rounded-lg border-2 border-white px-7 py-3 text-sm font-bold text-white transition hover:bg-white/10 lg:px-9 lg:text-base"
            >
              <ArrowLeft size={18} />
              Volver al inicio
            </Link>
          </div>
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

function DocumentoCard({ documento }: { documento: Documento }) {
  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0d0e13] transition hover:border-[#d73216]/40 hover:bg-[#0d0e13]/80">
      <div className="relative aspect-[9/16] w-full overflow-hidden bg-[#1a1b24]">
        <Image
          src={documento.cover}
          alt={documento.titulo}
          fill
          className="object-cover object-top transition duration-500 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, 25vw"
        />
        <div className="absolute left-3 top-3 rounded-full border border-white/10 bg-black/60 px-3 py-1 text-xs font-bold text-white backdrop-blur-sm">
          {documento.entidad}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex items-center gap-2 text-xs text-[#d73216]">
          <FileText size={14} />
          <span className="font-bold uppercase tracking-wider">{documento.eleccion}</span>
        </div>

        <h3 className="text-lg font-bold text-white">{documento.titulo}</h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-white/55">
          {documento.descripcion}
        </p>

        <a
          href={documento.pdf}
          download
          className="mt-5 inline-flex items-center justify-center gap-2 rounded-lg bg-[#d73216] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#b82412]"
        >
          <Download size={18} />
          Descargar PDF
        </a>
      </div>
    </div>
  );
}
