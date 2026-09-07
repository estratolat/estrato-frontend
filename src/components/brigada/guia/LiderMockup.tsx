export default function LiderMockup() {
  return (
    <div className="mx-auto w-full max-w-[280px]">
      {/* Phone frame */}
      <div className="rounded-[28px] border-[3px] border-gray-800 bg-white p-2 shadow-xl">
        {/* Screen */}
        <div className="rounded-[20px] bg-secondary-50 px-3 pb-3 pt-2">
          {/* Tab header */}
          <div className="mb-2 flex items-center gap-2">
            <span className="text-sm font-bold text-red-600">👥 Líder</span>
          </div>

          {/* Form fields mockup */}
          <div className="space-y-2">
            {/* Nombre */}
            <div>
              <p className="mb-0.5 text-[9px] font-medium text-gray-500">Nombre completo</p>
              <div className="rounded-md border border-gray-200 bg-white px-2 py-1.5 text-[10px] text-gray-800">
                Carlos Ramírez Herrera
              </div>
            </div>

            {/* Teléfono + Sección */}
            <div className="grid grid-cols-2 gap-1.5">
              <div>
                <p className="mb-0.5 text-[9px] font-medium text-gray-500">Teléfono</p>
                <div className="rounded-md border border-gray-200 bg-white px-2 py-1.5 text-[10px] text-gray-800">
                  477 987 6543
                </div>
              </div>
              <div>
                <p className="mb-0.5 text-[9px] font-medium text-gray-500">Sección</p>
                <div className="rounded-md border border-gray-200 bg-white px-2 py-1.5 text-[10px] text-gray-800">
                  0456
                </div>
              </div>
            </div>

            {/* Alcance + Líder padre */}
            <div className="grid grid-cols-2 gap-1.5">
              <div>
                <p className="mb-0.5 text-[9px] font-medium text-gray-500">Alcance estimado</p>
                <div className="rounded-md border border-gray-200 bg-white px-2 py-1.5 text-[10px] text-gray-800">
                  150 personas
                </div>
              </div>
              <div>
                <p className="mb-0.5 text-[9px] font-medium text-gray-500">Líder padre</p>
                <div className="rounded-md border border-gray-200 bg-white px-2 py-1.5 text-[10px] text-gray-400">
                  Sin líder padre
                </div>
              </div>
            </div>

            {/* Mini mapa placeholder */}
            <div className="relative h-20 overflow-hidden rounded-lg border border-gray-200 bg-green-50">
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-[9px] text-gray-400">📍 Ubicación en el mapa</span>
              </div>
            </div>

            {/* Button */}
            <button className="w-full rounded-lg bg-red-600 py-1.5 text-[10px] font-bold text-white">
              Guardar líder
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}