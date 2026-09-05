'use client';

import { useEffect, useState, FormEvent } from 'react';
import { X, ArrowRight } from 'lucide-react';

const FORM_VACIO = {
  nombre: '',
  cargo: '',
  territorio: '',
  tipo_eleccion: '',
  telefono: '',
  email: '',
  notas: '',
};

/**
 * Modal de solicitud de diagnóstico territorial. Lo abren el navbar público
 * ("Solicitar Diagnóstico") y los CTAs de la landing.
 */
export default function ModalDiagnostico({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [form, setForm] = useState(FORM_VACIO);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (open) window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  if (!open) return null;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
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
          `Hemos recibido tu solicitud de análisis para ${form.territorio}. Un estratega de ESTRATO se pondrá en contacto contigo vía WhatsApp en las próximas horas para afinar alcances y coordinar la entrega ejecutiva.`,
        );
        setForm(FORM_VACIO);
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
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-white/10 bg-[#0d0e13] p-6 shadow-2xl lg:p-8">
        <button
          onClick={onClose}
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
              onClick={onClose}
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
  );
}