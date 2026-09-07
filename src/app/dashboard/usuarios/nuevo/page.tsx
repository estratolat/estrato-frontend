'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { usersApi, zonasApi } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { puedeAcceder } from '@/lib/permisos';
import UsuarioForm from '@/components/usuarios/UsuarioForm';
import BrigadaGuideCard from '@/components/usuarios/BrigadaGuideCard';

const APP_URL = 'estrato.lat/brigada/login';
const GUIA_URL = 'estrato.lat/brigada/guia';

function generarMensajeWhatsApp(nombre: string, telefono: string, pin: string): string {
  return `🇲🇽 *ESTRATO — App de Brigada*

Hola ${nombre}, ya tienes acceso a la App de Brigada.

📲 *Entra desde tu celular:*
🔗 ${APP_URL}

🔑 *Tus datos de acceso:*
📱 Teléfono: ${telefono}
🔐 PIN: ${pin}

📋 *¿Qué puedes hacer en la app?*
• Votante — Registra personas y su nivel de apoyo
• Líder — Registra líderes de opinión
• Apoyo — Registra entregas (despensas, medicamentos, etc.)
• Petición — Reporta problemas del territorio

📖 Guía completa: ${GUIA_URL}

_No compartas tu PIN con nadie_`;
}

export default function NuevoUsuarioPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [zonas, setZonas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [brigadaCreada, setBrigadaCreada] = useState<any>(null);
  const [copiado, setCopiado] = useState<'url' | 'telefono' | 'pin' | 'whatsapp' | null>(null);

  useEffect(() => {
    if (!authLoading && user && !puedeAcceder(user.permisos, 'usuarios', user.rol)) {
      router.replace('/dashboard');
      return;
    }
    zonasApi.getAll().then((res) => setZonas(res.data)).catch(() => setZonas([]));
  }, [user, authLoading, router]);

  const copiarAlPortapapeles = async (texto: string, tipo: 'url' | 'telefono' | 'pin' | 'whatsapp') => {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(tipo);
      setTimeout(() => setCopiado(null), 2000);
    } catch {
      // Fallback para navegadores sin clipboard API
      const textarea = document.createElement('textarea');
      textarea.value = texto;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiado(tipo);
      setTimeout(() => setCopiado(null), 2000);
    }
  };

  const handleSubmit = async (data: any) => {
    try {
      setLoading(true);
      setError('');
      const res = await usersApi.create(data);
      const usuario = res.data;

      // Si el backend generó un PIN para brigada, mostrarlo antes de redirigir
      if (usuario?.pin_generado && usuario?.telefono) {
        setBrigadaCreada({
          nombre: usuario.nombre,
          email: usuario.email,
          telefono: usuario.telefono,
          pin: usuario.pin_generado,
        });
        setLoading(false);
        return;
      }

      router.push('/dashboard/usuarios');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al crear usuario');
      setLoading(false);
    }
  };

  const handleCloseBrigadaModal = () => {
    setBrigadaCreada(null);
    router.push('/dashboard/usuarios');
  };

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6">
        <Link href="/dashboard/usuarios" className="text-sm text-secondary-500 hover:text-primary-600">
          ← Volver a accesos
        </Link>
        <h2 className="mt-2 text-2xl font-bold text-secondary-800">Nuevo acceso</h2>
        <p className="text-secondary-500">Crea una cuenta y define a qué secciones puede entrar.</p>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      <div className="rounded-xl border border-secondary-200 bg-white p-6 shadow-sm">
        <UsuarioForm zonas={zonas} onSubmit={handleSubmit} onCancel={() => router.push('/dashboard/usuarios')} loading={loading} />
      </div>

      {brigadaCreada && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4 pt-8 pb-8">
          <div className="w-full max-w-lg rounded-2xl border border-secondary-200 bg-white shadow-xl">
            {/* Header */}
            <div className="rounded-t-2xl bg-primary-600 px-6 py-5 text-center text-white">
              <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-white/20 text-2xl">
                ✅
              </div>
              <h3 className="text-xl font-bold">Brigadista registrado</h3>
              <p className="mt-1 text-sm text-white/80">
                Comparte estos datos con <strong className="text-white">{brigadaCreada.nombre}</strong>
              </p>
            </div>

            <div className="space-y-5 p-6">
              {/* Credenciales */}
              <div className="space-y-2 rounded-xl bg-secondary-50 p-4">
                {/* URL */}
                <div className="flex items-center justify-between gap-3 rounded-lg bg-white p-3 border border-secondary-200">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-secondary-500">Dirección de la app</p>
                    <p className="text-sm font-bold text-secondary-800">{APP_URL}</p>
                  </div>
                  <button
                    onClick={() => copiarAlPortapapeles(APP_URL, 'url')}
                    className="shrink-0 rounded-lg border border-secondary-200 px-3 py-1.5 text-xs font-medium text-secondary-600 transition hover:bg-secondary-100"
                  >
                    {copiado === 'url' ? '✓ Copiado' : 'Copiar'}
                  </button>
                </div>

                {/* Teléfono */}
                <div className="flex items-center justify-between gap-3 rounded-lg bg-white p-3 border border-secondary-200">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-secondary-500">Teléfono</p>
                    <p className="text-sm font-bold text-secondary-800">{brigadaCreada.telefono}</p>
                  </div>
                  <button
                    onClick={() => copiarAlPortapapeles(brigadaCreada.telefono, 'telefono')}
                    className="shrink-0 rounded-lg border border-secondary-200 px-3 py-1.5 text-xs font-medium text-secondary-600 transition hover:bg-secondary-100"
                  >
                    {copiado === 'telefono' ? '✓ Copiado' : 'Copiar'}
                  </button>
                </div>

                {/* PIN */}
                <div className="flex items-center justify-between gap-3 rounded-lg bg-white p-3 border border-primary-200">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-primary-600">PIN de acceso</p>
                    <p className="text-2xl font-black tracking-widest text-primary-600">{brigadaCreada.pin}</p>
                  </div>
                  <button
                    onClick={() => copiarAlPortapapeles(brigadaCreada.pin, 'pin')}
                    className="shrink-0 rounded-lg border border-primary-200 bg-primary-50 px-3 py-1.5 text-xs font-bold text-primary-600 transition hover:bg-primary-100"
                  >
                    {copiado === 'pin' ? '✓ Copiado' : 'Copiar'}
                  </button>
                </div>
              </div>

              {/* Mensaje WhatsApp */}
              <div>
                <p className="mb-2 text-sm font-bold text-secondary-800">📱 Mensaje para WhatsApp</p>
                <div className="rounded-xl border border-green-200 bg-green-50 p-4">
                  <pre className="whitespace-pre-wrap text-xs text-green-900 font-sans leading-relaxed">
                    {generarMensajeWhatsApp(brigadaCreada.nombre, brigadaCreada.telefono, brigadaCreada.pin)}
                  </pre>
                </div>
                <button
                  onClick={() => copiarAlPortapapeles(
                    generarMensajeWhatsApp(brigadaCreada.nombre, brigadaCreada.telefono, brigadaCreada.pin),
                    'whatsapp'
                  )}
                  className={`mt-3 w-full rounded-lg py-3 text-sm font-bold transition ${
                    copiado === 'whatsapp'
                      ? 'bg-green-600 text-white'
                      : 'bg-green-500 text-white hover:bg-green-600'
                  }`}
                >
                  {copiado === 'whatsapp' ? '✓ Mensaje copiado' : '📋 Copiar mensaje para WhatsApp'}
                </button>
              </div>

              {/* Guía rápida */}
              <div>
                <p className="mb-2 text-sm font-bold text-secondary-800">📋 ¿Qué puede hacer en la app?</p>
                <BrigadaGuideCard compact />
                <p className="mt-2 text-center">
                  <a
                    href={`https://${GUIA_URL}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-medium text-primary-600 hover:text-primary-700"
                  >
                    Ver guía completa →
                  </a>
                </p>
              </div>

              {/* Correo info */}
              <p className="text-center text-xs text-secondary-500">
                También se envió un correo a <strong>{brigadaCreada.email}</strong> con estos datos y la guía.
              </p>

              {/* Botón cerrar */}
              <button
                onClick={handleCloseBrigadaModal}
                className="w-full rounded-lg border border-secondary-200 px-5 py-3 text-sm font-medium text-secondary-600 transition hover:bg-secondary-50"
              >
                Cerrar y volver al listado
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
