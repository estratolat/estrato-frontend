export default function ApoyoMockup() {
  return (
    <div className="mx-auto w-full max-w-[280px]">
      {/* Phone frame */}
      <div className="rounded-[28px] border-[3px] border-gray-800 bg-white p-2 shadow-xl">
        {/* Screen */}
        <div className="rounded-[20px] bg-secondary-50 px-3 pb-3 pt-2">
          {/* Tab header */}
          <div className="mb-2 flex items-center gap-2">
            <span className="text-sm font-bold text-amber-500">🤝 Apoyo</span>
          </div>

          {/* Form fields mockup */}
          <div className="space-y-2">
            {/* Beneficiario */}
            <div>
              <p className="mb-0.5 text-[9px] font-medium text-gray-500">Beneficiario</p>
              <div className="rounded-md border border-gray-200 bg-white px-2 py-1.5 text-[10px] text-gray-800">
                María González — Secc. 0123
              </div>
            </div>

            {/* Tipo de apoyo */}
            <div>
              <p className="mb-1 text-[9px] font-medium text-gray-500">Tipo de apoyo</p>
              <div className="flex gap-1">
                {[
                  { label: 'Despensa', active: true },
                  { label: 'Medicamento', active: false },
                  { label: 'Lámina', active: false },
                  { label: 'Otro', active: false },
                ].map((t) => (
                  <span
                    key={t.label}
                    className={`rounded-full px-1.5 py-0.5 text-[7px] font-bold ${
                      t.active
                        ? 'bg-amber-500 text-white'
                        : 'bg-gray-100 text-gray-400'
                    }`}
                  >
                    {t.label}
                  </span>
                ))}
              </div>
            </div>

            {/* Cantidad */}
            <div>
              <p className="mb-0.5 text-[9px] font-medium text-gray-500">Cantidad</p>
              <div className="rounded-md border border-gray-200 bg-white px-2 py-1.5 text-[10px] text-gray-800">
                1
              </div>
            </div>

            {/* Foto placeholder */}
            <div className="flex items-center gap-2 rounded-lg border border-dashed border-gray-300 bg-white py-1.5 px-2">
              <span className="text-[10px]">📷</span>
              <span className="text-[9px] text-gray-400">Tomar o subir foto de evidencia</span>
            </div>

            {/* Mini mapa placeholder */}
            <div className="relative h-16 overflow-hidden rounded-lg border border-gray-200 bg-green-50">
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-[9px] text-gray-400">📍 Ubicación de entrega</span>
              </div>
            </div>

            {/* Button */}
            <button className="w-full rounded-lg bg-amber-500 py-1.5 text-[10px] font-bold text-white">
              Registrar apoyo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}