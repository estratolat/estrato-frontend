export default function PeticionMockup() {
  return (
    <div className="mx-auto w-full max-w-[280px]">
      {/* Phone frame */}
      <div className="rounded-[28px] border-[3px] border-gray-800 bg-white p-2 shadow-xl">
        {/* Screen */}
        <div className="rounded-[20px] bg-secondary-50 px-3 pb-3 pt-2">
          {/* Tab header */}
          <div className="mb-2 flex items-center gap-2">
            <span className="text-sm font-bold text-cyan-500">📋 Petición</span>
          </div>

          {/* Form fields mockup */}
          <div className="space-y-2">
            {/* Categoría */}
            <div>
              <p className="mb-1 text-[9px] font-medium text-gray-500">Categoría</p>
              <div className="flex flex-wrap gap-1">
                {[
                  { label: 'Bache', active: true },
                  { label: 'Alumbrado', active: false },
                  { label: 'Agua', active: false },
                  { label: 'Seguridad', active: false },
                  { label: 'Limpia', active: false },
                  { label: 'Salud', active: false },
                  { label: 'Otro', active: false },
                ].map((c) => (
                  <span
                    key={c.label}
                    className={`rounded-full px-1.5 py-0.5 text-[7px] font-bold ${
                      c.active
                        ? 'bg-cyan-500 text-white'
                        : 'bg-gray-100 text-gray-400'
                    }`}
                  >
                    {c.label}
                  </span>
                ))}
              </div>
            </div>

            {/* Prioridad */}
            <div>
              <p className="mb-1 text-[9px] font-medium text-gray-500">Prioridad</p>
              <div className="flex gap-1">
                {[
                  { label: 'Baja', color: 'bg-blue-100 text-blue-500' },
                  { label: 'Media', color: 'bg-amber-100 text-amber-600' },
                  { label: 'Alta', color: 'bg-orange-100 text-orange-500' },
                  { label: 'Crítica', color: 'bg-red-100 text-red-500' },
                ].map((p) => (
                  <span
                    key={p.label}
                    className={`rounded-full px-1.5 py-0.5 text-[7px] font-bold ${p.color}`}
                  >
                    {p.label}
                  </span>
                ))}
              </div>
            </div>

            {/* Título */}
            <div>
              <p className="mb-0.5 text-[9px] font-medium text-gray-500">Título</p>
              <div className="rounded-md border border-gray-200 bg-white px-2 py-1.5 text-[10px] text-gray-800">
                Fuga de agua en calle Principal
              </div>
            </div>

            {/* Descripción */}
            <div>
              <p className="mb-0.5 text-[9px] font-medium text-gray-500">Descripción</p>
              <div className="rounded-md border border-gray-200 bg-white px-2 py-1.5 text-[10px] text-gray-500">
                Tubería rota desde hace 3 días…
              </div>
            </div>

            {/* Mini mapa placeholder */}
            <div className="relative h-14 overflow-hidden rounded-lg border border-gray-200 bg-green-50">
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-[9px] text-gray-400">📍 Ubicación del problema</span>
              </div>
            </div>

            {/* Button */}
            <button className="w-full rounded-lg bg-cyan-500 py-1.5 text-[10px] font-bold text-white">
              Registrar petición
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}