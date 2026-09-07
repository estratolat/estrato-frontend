import Image from 'next/image';
import Link from 'next/link';

type MockupField =
  | { label: string; value: string; full?: boolean; centered?: boolean }
  | { label: string; row: { label: string; value: string }[] }
  | { label: string; type: 'level'; activeLevel: number }
  | { label: string; type: 'map' };

export const metadata = {
  title: 'Manual de la App de Brigada — ESTRATO',
  description: 'Aprende a usar la App de Brigada de ESTRATO para capturar información territorial desde tu celular.',
};

const SECCIONES = [
  {
    key: 'votante',
    titulo: 'Votante',
    color: 'blue',
    hex: '#3B82F6',
    bgLight: 'bg-blue-50',
    text: 'text-blue-600',
    border: 'border-blue-200',
    desc: 'Captura los datos de cada persona que visitas: nombre, contacto, sección electoral y qué tan probable es que vote por tu candidato. Cada registro se geolocaliza automáticamente en el mapa.',
    campos: [
      { label: 'Nombre completo', req: true },
      { label: 'Teléfono' },
      { label: 'Sección electoral' },
      { label: 'Colonia' },
      { label: 'Municipio' },
      { label: 'Nivel de apoyo (1-5)' },
      { label: 'Etiquetas' },
      { label: 'Ubicación GPS', req: true },
    ],
    mockup: {
      tab: 'Votante',
      fields: [
        { label: 'Nombre completo', value: 'María González López', full: true },
        { row: [
          { label: 'Teléfono', value: '477 123 4567' },
          { label: 'Sección', value: '0123' },
        ]},
        { label: 'Nivel de apoyo', type: 'level', activeLevel: 4 },
        { label: 'Ubicación', type: 'map' },
      ],
      btnLabel: 'Guardar votante',
    },
  },
  {
    key: 'lider',
    titulo: 'Líder',
    color: 'red',
    hex: '#D73216',
    bgLight: 'bg-red-50',
    text: 'text-red-600',
    border: 'border-red-200',
    desc: 'Los líderes son personas con influencia en su comunidad. Registra su nombre, contacto y cuántas personas pueden alcanzar. Puedes asignarles un líder padre para crear estructuras de organización.',
    campos: [
      { label: 'Nombre completo', req: true },
      { label: 'Teléfono' },
      { label: 'Sección electoral' },
      { label: 'Alcance estimado' },
      { label: 'Líder padre' },
      { label: 'Ubicación GPS', req: true },
    ],
    mockup: {
      tab: 'Líder',
      fields: [
        { label: 'Nombre completo', value: 'Carlos Ramírez', full: true },
        { row: [
          { label: 'Teléfono', value: '477 987 6543' },
          { label: 'Sección', value: '0456' },
        ]},
        { label: 'Alcance estimado', value: '100 personas' },
        { label: 'Líder padre', value: 'Seleccionar líder...' },
        { label: 'Ubicación', type: 'map' },
      ],
      btnLabel: 'Guardar líder',
    },
  },
  {
    key: 'apoyo',
    titulo: 'Apoyo',
    color: 'amber',
    hex: '#F59E0B',
    bgLight: 'bg-amber-50',
    text: 'text-amber-600',
    border: 'border-amber-200',
    desc: 'Documenta cada apoyo entregado a un ciudadano: despensas, medicamentos, láminas u otro beneficio. Adjunta una foto como evidencia y registra la ubicación exacta.',
    campos: [
      { label: 'Beneficiario', req: true },
      { label: 'Tipo de apoyo' },
      { label: 'Cantidad' },
      { label: 'Observaciones' },
      { label: 'Foto de evidencia' },
      { label: 'Ubicación GPS', req: true },
    ],
    mockup: {
      tab: 'Apoyo',
      fields: [
        { label: 'Beneficiario', value: 'María González López', full: true },
        { row: [
          { label: 'Tipo de apoyo', value: 'Despensa' },
          { label: 'Cantidad', value: '1' },
        ]},
        { label: 'Observaciones', value: 'Entregada en domicilio...' },
        { label: 'Foto de evidencia', value: 'Tomar foto', centered: true },
        { label: 'Ubicación', type: 'map' },
      ],
      btnLabel: 'Guardar apoyo',
    },
  },
  {
    key: 'peticion',
    titulo: 'Petición',
    color: 'cyan',
    hex: '#06B6D4',
    bgLight: 'bg-cyan-50',
    text: 'text-cyan-600',
    border: 'border-cyan-200',
    desc: 'Documenta problemas que encuentres en tu zona: baches, falta de alumbrado, fugas de agua, problemas de seguridad, limpieza o salud. Asigna prioridad y adjunta fotos como evidencia.',
    campos: [
      { label: 'Categoría' },
      { label: 'Prioridad' },
      { label: 'Título' },
      { label: 'Descripción', req: true },
      { label: 'Ciudadano que reporta' },
      { label: 'Foto de evidencia' },
      { label: 'Ubicación GPS', req: true },
    ],
    mockup: {
      tab: 'Petición',
      fields: [
        { row: [
          { label: 'Categoría', value: 'Bache' },
          { label: 'Prioridad', value: 'Alta' },
        ]},
        { label: 'Título', value: 'Bache en calle principal' },
        { label: 'Descripción', value: 'Bache grande frente a la escuela...' },
        { label: 'Foto de evidencia', value: 'Tomar foto', centered: true },
        { label: 'Ubicación', type: 'map' },
      ],
      btnLabel: 'Guardar petición',
    },
  },
];

const TIPS = [
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><circle cx="12" cy="12" r="3"/><path d="M12 2v4m0 12v4m-10-10h4m12 0h4"/><path d="M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83m0-14.14l-2.83 2.83m-8.48 8.48l-2.83 2.83"/></svg>
    ),
    bg: 'bg-blue-50',
    title: 'Usa "Usar mi ubicación"',
    text: 'En cada registro, toca el botón de GPS para geolocalizar automáticamente sin buscar en el mapa. Asegúrate de tener la ubicación activada en tu celular.',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
    ),
    bg: 'bg-amber-50',
    title: 'Toma fotos como evidencia',
    text: 'En apoyos y peticiones puedes adjuntar una foto directa desde la cámara de tu celular. Toma la foto en el momento para que quede registrada.',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="#D73216" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>
    ),
    bg: 'bg-red-50',
    title: 'Primero registra votantes, luego apoyos',
    text: 'Para registrar un apoyo necesitas seleccionar un votante ya registrado como beneficiario. Registra a las personas primero y después documenta las entregas.',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="#06B6D4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>
    ),
    bg: 'bg-cyan-50',
    title: 'Agrega la app a tu pantalla de inicio',
    text: 'Desde tu navegador, selecciona "Agregar a pantalla de inicio" para acceder rápidamente como si fuera una app nativa. No necesitas descargar nada.',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="#383745" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
    ),
    bg: 'bg-secondary-100',
    title: 'Tu PIN es personal',
    text: 'No compartas tu PIN con nadie. Si necesitas cambiarlo o no lo recuerdas, pide a tu coordinador que te lo proporcione de nuevo.',
  },
];

const SECTION_ICONS: Record<string, JSX.Element> = {
  votante: (
    <svg viewBox="0 0 24 24" fill="none" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
  ),
  lider: (
    <svg viewBox="0 0 24 24" fill="none" stroke="#D73216" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
  ),
  apoyo: (
    <svg viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
  ),
  peticion: (
    <svg viewBox="0 0 24 24" fill="none" stroke="#06B6D4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
  ),
};

function PhoneMockup({ mockup, hex }: { mockup: { tab: string; fields: MockupField[]; btnLabel: string }; hex: string }) {
  const fields = mockup.fields as MockupField[];
  return (
    <div className="mx-auto w-full max-w-[220px]">
      <div className="rounded-[22px] border-[2.5px] border-secondary-700 bg-white p-2.5 shadow-lg shadow-secondary-700/10">
        {/* Tab */}
        <div className="mb-2 flex items-center gap-1.5 border-b border-secondary-200 pb-2">
          <div className="h-[7px] w-[7px] rounded-full" style={{ backgroundColor: hex }} />
          <span className="text-[11px] font-bold" style={{ color: hex }}>{mockup.tab}</span>
        </div>

        {/* Fields */}
        <div className="space-y-1.5">
          {fields.map((field, i) => {
            if ('row' in field && field.row) {
              return (
                <div key={i} className="grid grid-cols-2 gap-1.5">
                  {field.row.map((f, j) => (
                    <div key={j}>
                      <p className="mb-0.5 text-[9px] font-semibold text-secondary-500">{f.label}</p>
                      <div className={`rounded-md border border-secondary-200 bg-secondary-50 px-1.5 py-1 text-[10px] ${f.value ? 'text-secondary-800' : 'text-secondary-400'}`}>
                        {f.value}
                      </div>
                    </div>
                  ))}
                </div>
              );
            }

            if ('type' in field && field.type === 'level') {
              return (
                <div key={i}>
                  <p className="mb-1 text-[9px] font-semibold text-secondary-500">Nivel de apoyo</p>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <span
                        key={n}
                        className={`flex h-[18px] w-[18px] items-center justify-center rounded-full text-[9px] font-bold ${
                          n === (field.activeLevel ?? 4)
                            ? 'border-none text-white'
                            : 'border border-secondary-200 bg-secondary-50 text-secondary-400'
                        }`}
                        style={n === (field.activeLevel ?? 4) ? { backgroundColor: '#3B82F6' } : undefined}
                      >
                        {n}
                      </span>
                    ))}
                  </div>
                </div>
              );
            }

            if ('type' in field && field.type === 'map') {
              return (
                <div key={i} className="relative mt-1.5 h-[40px] overflow-hidden rounded-md bg-gradient-to-br from-green-100 to-green-200">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-[9px] text-green-800">Ubicación</span>
                  </div>
                  <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[6px] w-[6px] rounded-full border-2 border-white bg-primary-500 shadow" />
                </div>
              );
            }

            return (
              <div key={i}>
                <p className="mb-0.5 text-[9px] font-semibold text-secondary-500">{field.label}</p>
                <div className={`rounded-md border border-secondary-200 bg-secondary-50 px-1.5 py-1 text-[10px] ${
                  'value' in field && field.value ? 'text-secondary-800' : 'text-secondary-400'
                } ${'centered' in field && field.centered ? 'text-center' : ''}`}>
                  {'value' in field ? field.value : ''}
                </div>
              </div>
            );
          })}
        </div>

        {/* Button */}
        <div
          className="mt-2 rounded-md py-1 text-center text-[10px] font-bold text-white"
          style={{ backgroundColor: hex }}
        >
          {mockup.btnLabel}
        </div>
      </div>
    </div>
  );
}

export default function BrigadaGuiaPage() {
  return (
    <main className="min-h-screen bg-secondary-50">
      {/* Header */}
      <header className="bg-secondary-700 px-6 py-4">
        <div className="mx-auto flex max-w-3xl items-center gap-3">
          <Image
            src="/estratobcl.svg"
            alt="ESTRATO"
            width={120}
            height={50}
            className="h-8 w-auto"
          />
          <span className="rounded-full bg-primary-500 px-3 py-1 text-xs font-bold text-white">
            App de Brigada
          </span>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-secondary-700 px-6 pb-8 pt-2 text-center">
        <h1 className="text-2xl font-bold text-white md:text-3xl">
          Manual de la App<br />
          <span className="text-primary-500">de Brigada</span>
        </h1>
        <div className="mx-auto my-4 h-[3px] w-12 rounded bg-primary-500" />
        <p className="mx-auto max-w-md text-sm text-secondary-400 md:text-base">
          Captura información territorial directamente desde tu celular. Registra votantes, líderes, apoyos y peticiones en campo.
        </p>
      </section>

      <div className="mx-auto max-w-3xl px-5 md:px-6">
        {/* Cómo entrar */}
        <section className="py-8 md:py-10">
          <h2 className="mb-4 text-lg font-bold text-secondary-800 md:text-xl">
            ¿Cómo entro a la app?
          </h2>
          <div className="space-y-3">
            {[
              {
                num: '1',
                title: 'Abre la app en tu celular',
                desc: (
                  <>
                    Entra a{' '}
                    <code className="rounded border border-secondary-200 bg-secondary-100 px-1.5 py-0.5 font-mono text-xs text-primary-600">
                      estrato.lat/brigada/login
                    </code>{' '}
                    desde cualquier navegador. Puedes agregar la página a tu pantalla de inicio.
                  </>
                ),
              },
              {
                num: '2',
                title: 'Escribe tu teléfono',
                desc: 'Usa el número con el que te registraron, incluyendo lada (ej. 477 123 4567).',
              },
              {
                num: '3',
                title: 'Ingresa tu PIN',
                desc: 'El PIN de 4 dígitos que te asignó tu coordinador. Es personal, no lo compartas.',
              },
            ].map((step) => (
              <div key={step.num} className="flex items-start gap-3 rounded-xl border border-secondary-200 bg-white p-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-primary-500 text-sm font-bold text-white">
                  {step.num}
                </span>
                <div>
                  <p className="font-semibold text-secondary-800">{step.title}</p>
                  <p className="text-sm text-secondary-600">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Secciones */}
        <section className="pb-6">
          <h2 className="mb-4 text-lg font-bold text-secondary-800 md:text-xl">
            ¿Qué puedes hacer?
          </h2>
          <div className="space-y-4">
            {SECCIONES.map((sec) => (
              <div key={sec.key} className="overflow-hidden rounded-2xl border border-secondary-200 bg-white">
                {/* Header */}
                <div className="flex items-center gap-3 border-b border-secondary-200 px-4 py-3 md:px-5">
                  <div className={`${sec.bgLight} flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px]`}>
                    {SECTION_ICONS[sec.key]}
                  </div>
                  <div>
                    <h3 className={`font-bold ${sec.text}`}>{sec.titulo}</h3>
                    <p className="text-xs text-secondary-500 md:text-sm">
                      {sec.key === 'votante' && 'Registra personas y su nivel de apoyo'}
                      {sec.key === 'lider' && 'Registra líderes de opinión con su alcance'}
                      {sec.key === 'apoyo' && 'Registra entregas de beneficios'}
                      {sec.key === 'peticion' && 'Reporta problemas del territorio'}
                    </p>
                  </div>
                </div>

                {/* Body */}
                <div className="px-4 py-3 md:px-5 md:py-4">
                  <p className="mb-3 text-sm text-secondary-600">{sec.desc}</p>

                  {/* Campos */}
                  <div className="mb-4 flex flex-wrap gap-1.5">
                    {sec.campos.map((campo) => (
                      <span
                        key={campo.label}
                        className="inline-flex items-center gap-1 rounded-md border border-secondary-200 bg-secondary-50 px-2 py-1 text-xs text-secondary-600"
                      >
                        {campo.label}
                        {campo.req && <span className="text-primary-500">*</span>}
                      </span>
                    ))}
                  </div>

                  {/* Phone mockup */}
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  <PhoneMockup mockup={sec.mockup as any} hex={sec.hex} />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Tips */}
        <section className="pb-8">
          <h2 className="mb-4 text-lg font-bold text-secondary-800 md:text-xl">
            Consejos prácticos
          </h2>
          <div className="space-y-2.5">
            {TIPS.map((tip, i) => (
              <div key={i} className="flex items-start gap-3 rounded-xl border border-secondary-200 bg-white p-3">
                <div className={`${tip.bg} flex h-8 w-8 shrink-0 items-center justify-center rounded-lg`}>
                  {tip.icon}
                </div>
                <div>
                  <p className="text-sm font-semibold text-secondary-800">{tip.title}</p>
                  <p className="text-xs text-secondary-600 md:text-sm">{tip.text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="pb-10">
          <div className="rounded-2xl bg-secondary-700 px-6 py-8 text-center">
            <h2 className="mb-1 text-xl font-bold text-white">¿Listo para empezar?</h2>
            <p className="mb-5 text-sm text-secondary-400">
              Entra a la app con tu teléfono y PIN y comienza a capturar información territorial.
            </p>
            <Link
              href="/brigada/login"
              className="inline-flex items-center gap-2 rounded-xl bg-primary-500 px-6 py-3 font-bold text-white transition hover:bg-primary-600"
            >
              Entrar a la App de Brigada
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                <path d="M5 12h14"/><path d="M12 5l7 7-7 7"/>
              </svg>
            </Link>
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer className="border-t border-secondary-200 bg-white px-6 py-5">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <Image
            src="/estratobcl-dark.svg"
            alt="ESTRATO"
            width={100}
            height={42}
            className="h-5 w-auto opacity-40"
          />
          <p className="text-[11px] text-secondary-400">
            © 2026 ESTRATO — Inteligencia Electoral
          </p>
        </div>
      </footer>
    </main>
  );
}